import { unstable_cache } from "next/cache";

import { ask, type Param } from "./motherduck";
import { sources } from "./sources";

const HOUR = 3600;

export const remember = unstable_cache((sql: string, params: Param[] = []) => ask(sql, params), ["motherduck"], {
  revalidate: HOUR,
});

const OVERVIEW = `WITH filas AS (
  ${sources.map(({ table }) => `SELECT '${table}' AS tabla, count(*) AS filas FROM ${table}`).join("\n  UNION ALL ")}
),
columnas AS (
  SELECT table_name AS tabla,
         count(*) AS columnas,
         string_agg(column_name, ', ' ORDER BY ordinal_position) AS nombres
  FROM information_schema.columns
  WHERE table_catalog = current_database() AND table_schema = 'main'
  GROUP BY ALL
)
SELECT tabla, filas, columnas, nombres
FROM filas
JOIN columnas USING (tabla)`;

export interface Table {
  table: string;
  track: string;
  name: string;
  owner: string;
  rows: number;
  columns: number;
  sample: string[];
}

export async function overview(): Promise<Table[]> {
  const answer = await remember(OVERVIEW);
  const byTable = new Map(answer.rows.map((row) => [row.tabla, row]));

  return sources.map(({ table, track, name, owner }) => {
    const row = byTable.get(table);
    return {
      table,
      track,
      name,
      owner,
      rows: Number(row?.filas ?? 0),
      columns: Number(row?.columnas ?? 0),
      sample: String(row?.nombres ?? "").split(", ").filter(Boolean),
    };
  });
}
