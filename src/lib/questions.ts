export type Format = "money" | "percent";

export interface Question {
  id: string;
  track: string;
  title: string;
  note: string;
  trick: string;
  sql: string;
  formats?: Record<string, Format>;
  bar?: string;
}

export const questions: Question[] = [
  {
    id: "sin-competencia",
    track: "Transparencia",
    title: "En qué departamentos se contrata más sin competencia",
    note: "Plata contratada por departamento y qué parte de los contratos se entregó de forma directa, sin comparar ofertas.",
    trick: "GROUP BY ALL agrupa sin repetir columnas y FILTER cuenta solo lo que cumple una condición.",
    sql: `SELECT
  entity_department AS departamento,
  count(*) AS contratos,
  sum(value) AS valor,
  round(100 * count(*) FILTER (WHERE modality ILIKE '%directa%') / count(*)) AS directa
FROM contratos
WHERE entity_department IS NOT NULL
GROUP BY ALL
ORDER BY valor DESC
LIMIT 10`,
    formats: { valor: "money", directa: "percent" },
    bar: "valor",
  },
  {
    id: "derechos",
    track: "Justicia",
    title: "Qué derechos se piden más en las tutelas",
    note: "Cada sentencia trae una lista de derechos. Aquí se cuenta en cuántas sentencias aparece cada uno.",
    trick: "unnest abre la lista de derechos de cada sentencia en una fila por derecho, sin tablas auxiliares.",
    sql: `SELECT
  trim(split_part(derecho, '¦', 1)) AS derecho,
  count(DISTINCT id) AS sentencias
FROM tutelas, unnest(rights_invoked) AS lista(derecho)
GROUP BY ALL
ORDER BY sentencias DESC
LIMIT 10`,
    bar: "sentencias",
  },
  {
    id: "en-linea",
    track: "Reconstrucción",
    title: "Qué entidades dejan hacer sus trámites en línea",
    note: "Para alguien que perdió su casa o sus papeles, un trámite presencial es un viaje más. Aquí se ve quién ya lo resolvió.",
    trick: "Una sola pasada por la tabla saca el total y el porcentaje al mismo tiempo.",
    sql: `SELECT
  entity_name AS entidad,
  count(*) AS tramites,
  round(100 * count(*) FILTER (WHERE online = 'TOTALMENTE') / count(*)) AS en_linea
FROM tramites
GROUP BY ALL
ORDER BY tramites DESC
LIMIT 10`,
    formats: { en_linea: "percent" },
    bar: "tramites",
  },
  {
    id: "modalidad",
    track: "Empleabilidad",
    title: "Qué se puede estudiar a distancia",
    note: "Programas registrados en 2026 por nivel de formación, con una columna por modalidad.",
    trick: "PIVOT convierte los valores de una columna en columnas, como una tabla dinámica de Excel.",
    sql: `PIVOT (SELECT level AS nivel, modality FROM programas)
ON modality
USING count(*)
GROUP BY nivel
ORDER BY nivel`,
  },
  {
    id: "cruce",
    track: "Cruce",
    title: "Dónde llega la plata y dónde llega la educación",
    note: "Dos fuentes que no se hablan entre sí, unidas por departamento: contratos de SECOP y programas nuevos del SNIES.",
    trick: "Las dos tablas escriben los departamentos distinto. Una función las empareja sin limpiar nada a mano.",
    sql: `WITH plata AS (
  SELECT regexp_replace(strip_accents(lower(entity_department)), '[^a-z ]', '', 'g') AS llave,
         any_value(entity_department) AS departamento,
         count(*) AS contratos,
         sum(value) AS valor
  FROM contratos
  GROUP BY ALL
),
estudio AS (
  SELECT regexp_replace(strip_accents(lower(department)), '[^a-z ]', '', 'g') AS llave,
         count(*) AS programas,
         count(*) FILTER (WHERE modality = 'Virtual') AS virtuales
  FROM programas
  GROUP BY ALL
)
SELECT departamento, contratos, valor, programas, virtuales
FROM plata
JOIN estudio USING (llave)
ORDER BY valor DESC
LIMIT 10`,
    formats: { valor: "money" },
    bar: "valor",
  },
];

export function questionById(id: string | undefined): Question {
  return questions.find((question) => question.id === id) ?? questions[0];
}
