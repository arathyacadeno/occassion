import mysql, {
  Pool,
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";

if (typeof window !== "undefined") {
  throw new Error(
    "src/lib/db/mysql.ts is server-only and must never be imported in client-side code."
  );
}

declare global {
  var __occasionsMysqlPool: Pool | undefined;
}

interface MysqlConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

function loadMysqlConfig(): MysqlConfig {
  const host = process.env.HOSTINGER_DB_HOST?.trim();
  const portRaw = process.env.HOSTINGER_DB_PORT?.trim();
  const user = process.env.HOSTINGER_DB_USER?.trim();
  const password = process.env.HOSTINGER_DB_PASSWORD;
  const database = process.env.HOSTINGER_DB_NAME?.trim();

  const missing: string[] = [];
  if (!host) missing.push("HOSTINGER_DB_HOST");
  if (!user) missing.push("HOSTINGER_DB_USER");
  if (password === undefined || password === "") missing.push("HOSTINGER_DB_PASSWORD");
  if (!database) missing.push("HOSTINGER_DB_NAME");

  if (missing.length > 0) {
    throw new Error(
      `Missing required Hostinger MySQL environment variables: ${missing.join(", ")}`
    );
  }

  const port = portRaw ? Number(portRaw) : 3306;
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("Invalid HOSTINGER_DB_PORT value.");
  }

  return {
    host: host!,
    port,
    user: user!,
    password: password!,
    database: database!,
  };
}

function sanitizeDbError(err: unknown, context: string): Error {
  const anyErr = err as { code?: string } | null;
  const codePart =
    typeof anyErr?.code === "string" && anyErr.code.trim()
      ? ` (${anyErr.code.trim()})`
      : "";
  return new Error(`${context}${codePart}`);
}

export function getMysqlPool(): Pool {
  if (!globalThis.__occasionsMysqlPool) {
    const cfg = loadMysqlConfig();
    const limit = Number(process.env.HOSTINGER_DB_CONNECTION_LIMIT || 5);
    const connectionLimit = Number.isInteger(limit) && limit > 0 ? limit : 5;

    globalThis.__occasionsMysqlPool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      timezone: "Z",
      charset: "utf8mb4",
      waitForConnections: true,
      connectionLimit,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      multipleStatements: false,
    });
  }
  return globalThis.__occasionsMysqlPool;
}

export type MysqlParams = Parameters<Pool["execute"]>[1];

export async function query<T extends RowDataPacket[] = RowDataPacket[]>(
  sqlText: string,
  params?: MysqlParams
): Promise<T> {
  try {
    const pool = getMysqlPool();
    const [rows] = await pool.execute<T>(sqlText, params);
    return rows;
  } catch (err) {
    throw sanitizeDbError(err, "MySQL query failed");
  }
}

export async function execute(
  sqlText: string,
  params?: MysqlParams
): Promise<ResultSetHeader> {
  try {
    const pool = getMysqlPool();
    const [result] = await pool.execute<ResultSetHeader>(sqlText, params);
    return result;
  } catch (err) {
    throw sanitizeDbError(err, "MySQL execute failed");
  }
}

export async function withTransaction<T>(
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const pool = getMysqlPool();
  let conn: PoolConnection;

  try {
    conn = await pool.getConnection();
  } catch (err) {
    throw sanitizeDbError(err, "Failed to acquire MySQL connection");
  }

  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    try {
      await conn.rollback();
    } catch {
      // Ignore rollback errors so original failure surfaces
    }
    throw sanitizeDbError(err, "MySQL transaction failed");
  } finally {
    conn.release();
  }
}
