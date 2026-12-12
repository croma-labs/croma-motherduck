import { readFile } from "node:fs/promises";

import { DuckDBInstance } from "@duckdb/node-api";

import { loadEnv, required } from "@/lib/env";
import { DATABASE } from "@/lib/motherduck";
import { sources } from "@/lib/sources";

loadEnv();

const instance = await DuckDBInstance.create("md:", { motherduck_token: required("MOTHERDUCK_TOKEN") });
const motherduck = await instance.connect();
const started = performance.now();

await motherduck.run(`CREATE DATABASE IF NOT EXISTS ${DATABASE}`);
await motherduck.run(`USE ${DATABASE}`);

for (const { table } of sources) {
  await motherduck.run(`CREATE OR REPLACE TABLE ${table} AS SELECT * FROM read_json('data/${table}.json')`);
  const count = await motherduck.runAndReadAll(`SELECT count(*) FROM ${table}`);
  console.log(`${table}: ${count.getRows()[0][0]} filas`);
}

await motherduck.run(await readFile("db/documentos.sql", "utf8"));
const documents = await motherduck.runAndReadAll("SELECT count(*) FROM documentos");
console.log(`documentos: ${documents.getRows()[0][0]} filas listas para buscar`);

console.log(`\nBase ${DATABASE} cargada en MotherDuck en ${Math.round(performance.now() - started)} ms`);
