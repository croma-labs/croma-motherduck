export interface Source {
  table: string;
  track: string;
  name: string;
  owner: string;
  endpoint: string;
  perPage: number;
  columns?: string[];
  filters: () => Record<string, unknown>;
}

const today = () => new Date().toISOString().slice(0, 10);

export const sources: Source[] = [
  {
    table: "tutelas",
    track: "Justicia",
    name: "Sentencias de tutela de 2026",
    owner: "Corte Constitucional",
    endpoint: "/co/corte-constitucional/rulings-search/v1",
    perPage: 50,
    filters: () => ({ type: "T", year: 2026 }),
  },
  {
    table: "contratos",
    track: "Transparencia",
    name: "Los contratos públicos más recientes",
    owner: "SECOP",
    endpoint: "/co/secop/contracts-search/v1",
    perPage: 100,
    filters: () => ({ sort: "recent", from_date: "2026-11-01", to_date: today() }),
    columns: [
      "id",
      "platform",
      "entity",
      "entity_level",
      "entity_department",
      "entity_city",
      "provider",
      "provider_is_sme",
      "object",
      "contract_type",
      "modality",
      "modality_justification",
      "status",
      "value",
      "additions_value",
      "sign_date",
      "start_date",
      "end_date",
      "duration_days",
      "url",
    ],
  },
  {
    table: "tramites",
    track: "Reconstrucción",
    name: "Trámites del Estado",
    owner: "SUIT",
    endpoint: "/co/suit/procedures-search/v1",
    perPage: 50,
    filters: () => ({}),
  },
  {
    table: "programas",
    track: "Empleabilidad",
    name: "Programas de educación superior registrados en 2026",
    owner: "SNIES",
    endpoint: "/co/snies/programs-search/v1",
    perPage: 100,
    filters: () => ({ status: "active", from_date: "2026-01-01" }),
  },
];
