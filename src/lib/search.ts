export const SEARCH = `SELECT reto, titulo, left(texto, 220) AS texto, detalle, url,
       count(*) OVER (PARTITION BY reto) AS encontrados
FROM documentos
WHERE list_bool_and(list_transform($1::VARCHAR[], lambda palabra: contains(buscable, palabra)))
QUALIFY row_number() OVER (
  PARTITION BY reto
  ORDER BY len(list_filter($1::VARCHAR[], lambda palabra: contains(strip_accents(lower(titulo)), palabra))) DESC, id
) <= 3
ORDER BY reto`;

export const SUGGESTIONS = ["vivienda", "salud", "víctimas", "alimentación escolar", "ciencia de datos"];
export const LONGEST = 80;
const SHORTEST = 3;

export function words(term: string): string[] {
  return term
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= SHORTEST);
}

export function written(list: string[]): string {
  return SEARCH.replaceAll("$1::VARCHAR[]", `[${list.map((word) => `'${word}'`).join(", ")}]`);
}
