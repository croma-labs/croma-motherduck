import { attachDatabasePool } from "@vercel/functions";
import { Pool, types } from "pg";

import { required } from "./env";

export const DATABASE = process.env.MOTHERDUCK_DB ?? "croma_govtech";
const HOST = process.env.MOTHERDUCK_HOST ?? "pg.us-east-1-aws.motherduck.com";
const BIGINT = 20;
const NUMERIC = 1700;
const DATE = 1082;

types.setTypeParser(BIGINT, Number);
types.setTypeParser(NUMERIC, Number);
types.setTypeParser(DATE, String);

export type Cell = string | number | boolean | null;
export type Row = Record<string, Cell>;

export interface Answer {
  columns: string[];
  rows: Row[];
  milliseconds: number;
}

let pool: Pool | undefined;

function connect(): Pool {
  if (pool) return pool;

  pool = new Pool({
    host: HOST,
    port: 5432,
    user: "postgres",
    password: required("MOTHERDUCK_TOKEN"),
    database: DATABASE,
    ssl: { rejectUnauthorized: true },
    max: 5,
    idleTimeoutMillis: 5000,
    query_timeout: 20_000,
  });
  attachDatabasePool(pool);

  return pool;
}

export type Param = Cell | string[];

export async function ask(sql: string, params: Param[] = []): Promise<Answer> {
  const started = performance.now();
  const result = await connect().query<Row>(sql, params);

  return {
    columns: result.fields.map((field) => field.name),
    rows: result.rows,
    milliseconds: Math.round(performance.now() - started),
  };
}
