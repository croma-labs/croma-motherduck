CREATE OR REPLACE TABLE documentos AS
SELECT
  'tutelas:' || id AS id,
  'Justicia' AS reto,
  'Sentencia ' || number AS titulo,
  concat_ws(' ', decision, array_to_string(rights_invoked, ' ')) AS texto,
  concat_ws(' · ', 'Corte Constitucional', CAST(ruling_date AS VARCHAR), reporting_judges[1]) AS detalle,
  official_url AS url
FROM tutelas
WHERE decision IS NOT NULL

UNION ALL

SELECT
  'contratos:' || id,
  'Transparencia',
  object,
  concat_ws(' ', entity, contract_type, modality),
  concat_ws(' · ', entity, modality, CAST(sign_date AS VARCHAR)),
  url
FROM contratos
WHERE object IS NOT NULL

UNION ALL

SELECT
  'tramites:' || id,
  'Reconstrucción',
  name,
  concat_ws(' ', purpose, result),
  concat_ws(' · ', entity_name, time_to_obtain),
  official_url
FROM tramites

UNION ALL

SELECT
  'programas:' || program_code,
  'Empleabilidad',
  name,
  concat_ws(' ', degree_title, cine_detailed_field, knowledge_area),
  concat_ws(' · ', institution_name, level, modality, municipality),
  NULL
FROM programas;

ALTER TABLE documentos ADD COLUMN buscable VARCHAR;

UPDATE documentos SET buscable = strip_accents(lower(concat_ws(' ', titulo, texto)));
