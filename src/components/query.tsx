import { number } from "@/lib/format";

export function Query({
  sql,
  milliseconds,
  rows,
}: Readonly<{ sql: string; milliseconds: number; rows: number }>) {
  return (
    <details className="group mt-4 rounded-md border border-line">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-2.5 font-mono text-xs text-soft">
        <span className="text-signal">●</span>
        <span>
          MotherDuck respondió en {number(milliseconds)} ms · {number(rows)} filas
        </span>
        <span className="ml-auto text-faint group-open:hidden">Ver la consulta</span>
        <span className="ml-auto hidden text-faint group-open:inline">Ocultar</span>
      </summary>
      <pre className="overflow-x-auto border-t border-line px-4 py-4 font-mono text-xs leading-relaxed text-soft">
        {sql}
      </pre>
    </details>
  );
}
