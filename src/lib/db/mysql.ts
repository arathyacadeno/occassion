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

function isDatabaseError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const anyErr = err as { code?: unknown; errno?: unknown; sqlState?: unknown };
  return (
    typeof anyErr.errno === "number" ||
    typeof anyErr.sqlState === "string" ||
    typeof anyErr.code === "string"
  );
}

function sanitizeDbError(err: unknown, context: string): Error {
  const anyErr = err as {
    code?: unknown;
    errno?: unknown;
    sqlState?: unknown;
  } | null;
  const code =
    typeof anyErr?.code === "string" && anyErr.code.trim()
      ? anyErr.code.trim()
      : undefined;
  const errno =
    typeof anyErr?.errno === "number" && Number.isFinite(anyErr.errno)
      ? anyErr.errno
      : undefined;
  const sqlState =
    typeof anyErr?.sqlState === "string" && anyErr.sqlState.trim()
      ? anyErr.sqlState.trim()
      : undefined;

  console.error("[MySQL Diagnostic]", {
    context,
    code: code ?? null,
    errno: errno ?? null,
    sqlState: sqlState ?? null,
  });

  const codePart = code ? ` (${code})` : "";
  const sanitized = new Error(`${context}${codePart}`) as Error & {
    code?: string;
    errno?: number;
  };
  if (code !== undefined) sanitized.code = code;
  if (errno !== undefined) sanitized.errno = errno;
  return sanitized;
}

export class AdvisoryLockTimeoutError extends Error {
  status = 409;
  constructor(message = "Concurrent operation in progress. Please try again.") {
    super(message);
    this.name = "AdvisoryLockTimeoutError";
  }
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

async function runTransactionOnConnection<T>(
  conn: PoolConnection,
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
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
    if (isDatabaseError(err)) {
      throw sanitizeDbError(err, "MySQL transaction failed");
    }
    throw err;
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
    return await runTransactionOnConnection(conn, fn);
  } finally {
    conn.release();
  }
}

export async function withAdvisoryLockTransaction<T>(
  lockName: string,
  timeoutSeconds: number,
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const safeLockName = lockName.slice(0, 64);
  const safeTimeout = Math.max(1, Math.floor(timeoutSeconds));
  const pool = getMysqlPool();
  let conn: PoolConnection;

  try {
    conn = await pool.getConnection();
  } catch (err) {
    throw sanitizeDbError(err, "Failed to acquire MySQL connection");
  }

  let lockAcquired = false;
  try {
    try {
      const [lockRows] = await conn.query<RowDataPacket[]>(
        `SELECT GET_LOCK(?, ?) AS acquired`,
        [safeLockName, safeTimeout]
      );
      if (Number(lockRows[0]?.acquired) !== 1) {
        throw new AdvisoryLockTimeoutError(
          "Another order request is currently being processed. Please try again."
        );
      }
      lockAcquired = true;
    } catch (err) {
      if (err instanceof AdvisoryLockTimeoutError) {
        throw err;
      }
      throw sanitizeDbError(err, "Failed to acquire MySQL advisory lock");
    }

    return await runTransactionOnConnection(conn, fn);
  } finally {
    if (lockAcquired) {
      try {
        await conn.query(`SELECT RELEASE_LOCK(?)`, [safeLockName]);
      } catch {
        // Ignore release errors so connection still returns cleanly to pool
      }
    }
    conn.release();
  }
}
