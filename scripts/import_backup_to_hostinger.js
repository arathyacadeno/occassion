"use strict";

/**
 * Safe, non-destructive importer for migrating Neon backup JSON into Hostinger MariaDB.
 *
 * Modes:
 *   node scripts/import_backup_to_hostinger.js --dry-run
 *   node scripts/import_backup_to_hostinger.js --confirm-import
 *
 * Safety guarantees:
 *   - Reads DB credentials from environment variables only (.env.local / .env / process.env)
 *   - Verifies all 30 target tables exist in MariaDB
 *   - Aborts before any insert if ANY target table already contains rows
 *   - Uses plain parameterized INSERTs in foreign-key-safe order inside a transaction
 *   - Never uses DELETE, TRUNCATE, DROP, REPLACE, INSERT IGNORE, or UPDATE
 *   - Never prints customer data, row payloads, or database credentials
 */

const fs = require("node:fs");
const path = require("node:path");

try {
  const dotenv = require("dotenv");
  dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
  dotenv.config({ path: path.resolve(process.cwd(), ".env") });
} catch {
  // dotenv is optional if env vars are already exported
}

const mysql = require("mysql2/promise");

const DEFAULT_BACKUP_PATH = path.resolve(
  process.cwd(),
  "data/backups/backup_before_cloudinary_migration_2026-12-16T03-25-45-377Z.json"
);
const DEFAULT_SCHEMA_PATH = path.resolve(process.cwd(), "hostinger_schema.sql");
const EXPECTED_DB_NAME = "u243071175_occasions_app";
const EXPECTED_TABLE_COUNT = 30;
const EXPECTED_COLUMN_COUNT = 298;
const BATCH_SIZE = 100;

function parseArgs(argv) {
  const args = new Set(argv.slice(2));
  const isDryRun = args.has("--dry-run");
  const isConfirmImport = args.has("--confirm-import");

  if (isDryRun && isConfirmImport) {
    throw new Error("Specify either --dry-run or --confirm-import, not both.");
  }
  if (!isDryRun && !isConfirmImport) {
    throw new Error(
      "Missing mode flag. Run with --dry-run to validate or --confirm-import to insert data."
    );
  }
  return { isDryRun, isConfirmImport };
}

function assertExpectedDatabaseName(dbName) {
  if (dbName !== EXPECTED_DB_NAME) {
    throw new Error(
      `Refusing to connect: target database must be '${EXPECTED_DB_NAME}', got '${dbName || "(empty)"}'.`
    );
  }
}

function getDbConfigFromEnv() {
  const url =
    process.env.HOSTINGER_DATABASE_URL ||
    process.env.MYSQL_URL ||
    process.env.MARIADB_URL;

  if (url) {
    const parsed = new URL(url);
    const database = parsed.pathname.replace(/^\/+/, "");
    assertExpectedDatabaseName(database);
    return {
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database,
      timezone: "Z",
      charset: "utf8mb4",
      multipleStatements: false,
    };
  }

  const host = process.env.HOSTINGER_DB_HOST || process.env.MYSQL_HOST;
  const port = Number(process.env.HOSTINGER_DB_PORT || process.env.MYSQL_PORT || 3306);
  const user = process.env.HOSTINGER_DB_USER || process.env.MYSQL_USER;
  const password = process.env.HOSTINGER_DB_PASSWORD || process.env.MYSQL_PASSWORD;
  const database = process.env.HOSTINGER_DB_NAME || process.env.MYSQL_DATABASE;

  if (!host || !user || password === undefined || !database) {
    throw new Error(
      "Missing MariaDB environment variables. Set HOSTINGER_DATABASE_URL / MYSQL_URL or MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE."
    );
  }

  assertExpectedDatabaseName(database);

  return {
    host,
    port,
    user,
    password,
    database,
    timezone: "Z",
    charset: "utf8mb4",
    multipleStatements: false,
  };
}

function parseSchemaSql(schemaPath) {
  const sqlText = fs.readFileSync(schemaPath, "utf8");
  const tables = [];
  const tableRegex = /CREATE TABLE `([^`]+)` \(([\s\S]*?)\) ENGINE=InnoDB(?:\s+AUTO_INCREMENT=(\d+))?/g;
  let totalColumns = 0;

  for (const match of sqlText.matchAll(tableRegex)) {
    const tableName = match[1];
    const body = match[2];
    const autoIncrement = match[3] ? Number(match[3]) : null;
    const columns = [];
    const foreignKeys = [];

    for (const line of body.split(/\r?\n/)) {
      const colMatch = line.match(
        /^\s+`([a-z0-9_]+)`\s+([A-Z0-9(),]+)\s+(NULL|NOT NULL)/
      );
      if (colMatch) {
        columns.push({
          name: colMatch[1],
          type: colMatch[2],
          nullable: colMatch[3] === "NULL",
          autoIncrement: /\bAUTO_INCREMENT\b/i.test(line),
        });
        totalColumns++;
        continue;
      }
      const fkMatch = line.match(/FOREIGN KEY\s*\(`([^`]+)`\)\s+REFERENCES\s+`([^`]+)`\s*\(`([^`]+)`\)/i);
      if (fkMatch) {
        foreignKeys.push({
          column: fkMatch[1],
          refTable: fkMatch[2],
          refColumn: fkMatch[3],
        });
      }
    }

    tables.push({ name: tableName, columns, foreignKeys, autoIncrement });
  }

  if (tables.length !== EXPECTED_TABLE_COUNT) {
    throw new Error(`Expected ${EXPECTED_TABLE_COUNT} tables in schema SQL, found ${tables.length}.`);
  }
  if (totalColumns !== EXPECTED_COLUMN_COUNT) {
    throw new Error(`Expected ${EXPECTED_COLUMN_COUNT} columns in schema SQL, found ${totalColumns}.`);
  }

  // Verify foreign-key-safe CREATE/INSERT ordering (every parent precedes every child)
  const seenTables = new Set();
  for (const tbl of tables) {
    for (const fk of tbl.foreignKeys) {
      if (!seenTables.has(fk.refTable)) {
        throw new Error(
          `Foreign-key ordering error: '${tbl.name}.${fk.column}' references '${fk.refTable}' before it is defined.`
        );
      }
    }
    seenTables.add(tbl.name);
  }

  return tables;
}

function loadAndValidateBackup(backupPath, schemaTables) {
  const raw = fs.readFileSync(backupPath, "utf8");
  const parsed = JSON.parse(raw);

  if (!parsed || typeof parsed !== "object" || !parsed.tables || typeof parsed.tables !== "object") {
    throw new Error("Invalid backup JSON structure: missing 'tables' object.");
  }

  let totalRows = 0;
  for (const { name, columns } of schemaTables) {
    const rows = parsed.tables[name];
    if (!Array.isArray(rows)) {
      throw new Error(`Backup JSON is missing array for table '${name}'.`);
    }
    const colSet = new Set(columns.map((c) => c.name));
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        throw new Error(`Invalid row object in '${name}' at index ${i}.`);
      }
      for (const col of columns) {
        if (!col.nullable && (row[col.name] === undefined || row[col.name] === null)) {
          throw new Error(
            `Null/missing required column '${name}.${col.name}' at row index ${i}.`
          );
        }
        // Dry-validate conversion for every value to guarantee lossless import
        const converted = convertValueForMariaDb(row[col.name], col);
        validateConvertedValue(name, col, converted, i);
      }
      for (const key of Object.keys(row)) {
        if (!colSet.has(key)) {
          throw new Error(`Unexpected column '${key}' in backup table '${name}'.`);
        }
      }
    }
    totalRows += rows.length;
  }

  return { tables: parsed.tables, totalRows };
}

function toMariaDbDateTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Encountered unparseable timestamp for DATETIME(3) column.");
  }
  return d.toISOString().slice(0, 23).replace("T", " ");
}

function convertValueForMariaDb(value, colDef) {
  if (value === undefined || value === null) {
    return null;
  }

  const colType = colDef.type;

  if (colType === "JSON") {
    return typeof value === "string" ? value : JSON.stringify(value);
  }

  if (colType.startsWith("DATETIME")) {
    return toMariaDbDateTime(value);
  }

  if (colType === "TINYINT(1)") {
    if (typeof value === "boolean") return value ? 1 : 0;
    if (typeof value === "number") return value ? 1 : 0;
    const s = String(value).trim().toLowerCase();
    return s === "true" || s === "1" ? 1 : 0;
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return value;
}

function validateConvertedValue(tableName, colDef, converted, rowIndex) {
  if (converted === null) return;
  const colType = colDef.type;

  const varcharMatch = colType.match(/^VARCHAR\((\d+)\)$/);
  if (varcharMatch) {
    const limit = Number(varcharMatch[1]);
    if (String(converted).length > limit) {
      throw new Error(
        `Value exceeds ${colType} in '${tableName}.${colDef.name}' at row index ${rowIndex}.`
      );
    }
    return;
  }

  if (colType === "JSON") {
    JSON.parse(String(converted));
    return;
  }

  if (colType === "INT" || colType === "BIGINT") {
    const n = Number(converted);
    if (!Number.isInteger(n)) {
      throw new Error(
        `Non-integer value for ${colType} in '${tableName}.${colDef.name}' at row index ${rowIndex}.`
      );
    }
    return;
  }

  if (colType.startsWith("DECIMAL(") || colType === "DOUBLE") {
    const n = Number(converted);
    if (!Number.isFinite(n)) {
      throw new Error(
        `Non-numeric value for ${colType} in '${tableName}.${colDef.name}' at row index ${rowIndex}.`
      );
    }
  }
}

function isCompatibleMariaDbType(expectedType, liveDataType, liveColumnType) {
  const dt = String(liveDataType || "").toLowerCase();
  const ct = String(liveColumnType || "").toLowerCase();

  if (expectedType.startsWith("VARCHAR")) return dt === "varchar";
  if (expectedType === "TEXT") return dt === "text" || dt === "mediumtext" || dt === "longtext";
  if (expectedType === "LONGTEXT") return dt === "longtext";
  if (expectedType === "JSON") return dt === "longtext" || dt === "json";
  if (expectedType === "INT") return dt === "int";
  if (expectedType === "BIGINT") return dt === "bigint";
  if (expectedType === "TINYINT(1)") return dt === "tinyint";
  if (expectedType === "DOUBLE") return dt === "double" || dt === "float";
  if (expectedType.startsWith("DECIMAL")) return dt === "decimal";
  if (expectedType.startsWith("DATETIME")) return dt === "datetime" || dt === "timestamp";
  return ct === expectedType.toLowerCase();
}

async function verifyTargetTablesExistAndEmpty(conn, dbName, schemaTables) {
  const [dbRows] = await conn.query("SELECT DATABASE() AS db_name");
  const activeDb = dbRows[0]?.db_name;
  assertExpectedDatabaseName(activeDb);

  const [existingRows] = await conn.execute(
    `SELECT TABLE_NAME AS table_name
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'`,
    [dbName]
  );

  const existingSet = new Set(existingRows.map((r) => r.table_name));
  const missingTables = schemaTables
    .map((t) => t.name)
    .filter((name) => !existingSet.has(name));

  if (missingTables.length > 0) {
    throw new Error(
      `Missing target tables in MariaDB (${missingTables.length}): ${missingTables.join(", ")}`
    );
  }

  // Verify live columns and compatible data types via information_schema.COLUMNS
  const [liveColRows] = await conn.execute(
    `SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, COLUMN_TYPE, IS_NULLABLE, EXTRA
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ?`,
    [dbName]
  );

  const liveColsByTable = new Map();
  for (const r of liveColRows) {
    if (!liveColsByTable.has(r.TABLE_NAME)) {
      liveColsByTable.set(r.TABLE_NAME, new Map());
    }
    liveColsByTable.get(r.TABLE_NAME).set(r.COLUMN_NAME, r);
  }

  for (const tbl of schemaTables) {
    const liveCols = liveColsByTable.get(tbl.name);
    if (!liveCols) {
      throw new Error(`No columns found in information_schema for '${tbl.name}'.`);
    }
    for (const col of tbl.columns) {
      const liveCol = liveCols.get(col.name);
      if (!liveCol) {
        throw new Error(`Missing column '${tbl.name}.${col.name}' in target MariaDB.`);
      }
      if (!isCompatibleMariaDbType(col.type, liveCol.DATA_TYPE, liveCol.COLUMN_TYPE)) {
        throw new Error(
          `Incompatible type for '${tbl.name}.${col.name}': expected ${col.type}, found ${liveCol.COLUMN_TYPE}.`
        );
      }
      if (col.nullable && liveCol.IS_NULLABLE === "NO") {
        throw new Error(
          `Nullability mismatch for '${tbl.name}.${col.name}': schema allows NULL, target is NOT NULL.`
        );
      }
      if (col.autoIncrement && !String(liveCol.EXTRA || "").toLowerCase().includes("auto_increment")) {
        throw new Error(
          `Missing AUTO_INCREMENT on '${tbl.name}.${col.name}' in target MariaDB.`
        );
      }
    }
  }

  const nonEmptyTables = [];
  for (const { name } of schemaTables) {
    const [countRows] = await conn.query(
      `SELECT COUNT(*) AS cnt FROM \`${name}\``
    );
    const cnt = Number(countRows[0]?.cnt || 0);
    if (cnt > 0) {
      nonEmptyTables.push(`${name} (${cnt} rows)`);
    }
  }

  if (nonEmptyTables.length > 0) {
    throw new Error(
      `Aborting import: target tables are not empty: ${nonEmptyTables.join(", ")}`
    );
  }
}

async function insertTableBatch(conn, tableName, columns, rows) {
  if (rows.length === 0) return;

  const colNamesSql = columns.map((c) => `\`${c.name}\``).join(", ");
  const rowPlaceholder = `(${columns.map(() => "?").join(", ")})`;

  for (let offset = 0; offset < rows.length; offset += BATCH_SIZE) {
    const chunk = rows.slice(offset, offset + BATCH_SIZE);
    const placeholders = chunk.map(() => rowPlaceholder).join(", ");
    const values = [];

    for (const row of chunk) {
      for (const col of columns) {
        values.push(convertValueForMariaDb(row[col.name], col));
      }
    }

    const insertSql = `INSERT INTO \`${tableName}\` (${colNamesSql}) VALUES ${placeholders}`;
    await conn.execute(insertSql, values);
  }
}

async function main() {
  const { isDryRun } = parseArgs(process.argv);

  const schemaTables = parseSchemaSql(DEFAULT_SCHEMA_PATH);
  const { tables: backupTables, totalRows } = loadAndValidateBackup(
    DEFAULT_BACKUP_PATH,
    schemaTables
  );

  console.log(`Schema validated: ${schemaTables.length} tables`);
  console.log(`Backup validated: ${totalRows} total rows across ${schemaTables.length} tables`);

  const dbConfig = getDbConfigFromEnv();
  const conn = await mysql.createConnection(dbConfig);

  try {
    await conn.query("SET time_zone = '+00:00'");
    await verifyTargetTablesExistAndEmpty(conn, dbConfig.database, schemaTables);
    console.log("Target database check passed: all 30 tables exist and are empty.");

    if (isDryRun) {
      console.log("DRY-RUN COMPLETE (no data inserted):");
      for (const { name } of schemaTables) {
        console.log(`  ${name}: ${backupTables[name].length} rows ready`);
      }
      return;
    }

    await conn.beginTransaction();
    try {
      for (const { name, columns } of schemaTables) {
        const rows = backupTables[name];
        await insertTableBatch(conn, name, columns, rows);
      }

      // Verify exact row counts inside the transaction before committing
      for (const { name } of schemaTables) {
        const expected = backupTables[name].length;
        const [countRows] = await conn.query(
          `SELECT COUNT(*) AS cnt FROM \`${name}\``
        );
        const actual = Number(countRows[0]?.cnt || 0);
        if (actual !== expected) {
          throw new Error(
            `Row count mismatch for '${name}': expected ${expected}, got ${actual}`
          );
        }
      }

      // Verify AUTO_INCREMENT values on SERIAL-mapped tables inside the transaction before committing
      const autoIncSummary = [];
      for (const tbl of schemaTables) {
        if (tbl.autoIncrement !== null) {
          const [aiRows] = await conn.execute(
            `SELECT AUTO_INCREMENT AS next_ai
             FROM information_schema.TABLES
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
            [dbConfig.database, tbl.name]
          );
          const nextAi = Number(aiRows[0]?.next_ai || 0);
          if (nextAi < tbl.autoIncrement) {
            throw new Error(
              `AUTO_INCREMENT verification failed for '${tbl.name}': expected >= ${tbl.autoIncrement}, got ${nextAi}`
            );
          }
          autoIncSummary.push(`${tbl.name}=${nextAi}`);
        }
      }

      await conn.commit();

      console.log("IMPORT COMMITTED SUCCESSFULLY:");
      for (const { name } of schemaTables) {
        console.log(`  ${name}: ${backupTables[name].length} rows`);
      }
      console.log(`AUTO_INCREMENT verified: ${autoIncSummary.join(", ")}`);
      console.log(`Total rows imported and verified: ${totalRows}`);
    } catch (txErr) {
      await conn.rollback();
      throw new Error(`Import failed and was rolled back: ${txErr.message}`);
    }
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
