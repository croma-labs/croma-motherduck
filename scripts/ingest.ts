import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { croma, usage } from "@/lib/croma";
import { loadEnv } from "@/lib/env";
import { sources } from "@/lib/sources";

loadEnv();

const { values } = parseArgs({
  options: { paginas: { type: "string", default: "8" }, tabla: { type: "string" } },
});
const pages = Array.from({ length: Number(values.paginas) }, (_, index) => index + 1);
const LONGEST = 4000;

const trim = (value: unknown): unknown => {
  if (typeof value === "string") return value.length > LONGEST ? value.slice(0, LONGEST) : value;
  if (Array.isArray(value)) return value.map(trim);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, trim(inner)]));
  }
  return value;
};

await mkdir("data", { recursive: true });

for (const source of sources) {
  if (values.tabla && values.tabla !== source.table) continue;

  const results = await Promise.all(
    pages.map((page) =>
      croma<Record<string, unknown>>(source.endpoint, { ...source.filters(), per_page: source.perPage, page }),
    ),
  );
  const rows = results
    .flatMap((result) => result.results)
    .map((row) => (source.columns ? Object.fromEntries(source.columns.map((column) => [column, row[column]])) : row))
    .map(trim);

  await writeFile(`data/${source.table}.json`, JSON.stringify(rows));
  console.log(`${source.table}: ${rows.length} registros de ${source.owner} en data/${source.table}.json`);
}

console.log(`\n${usage.requests} llamadas a Croma. Créditos restantes: ${usage.creditsLeft ?? "sin dato"}`);
