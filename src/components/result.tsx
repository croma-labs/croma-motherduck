import { cop, number } from "@/lib/format";
import type { Answer, Cell } from "@/lib/motherduck";
import type { Format } from "@/lib/questions";

const label = (column: string) => column.replaceAll("_", " ");

function show(value: Cell, format: Format | undefined): string {
  if (value === null) return "0";
  if (typeof value === "number") {
    if (format === "money") return cop(value);
    if (format === "percent") return `${number(value)}%`;
    return number(value);
  }
  return String(value);
}

export function Result({
  answer,
  formats = {},
  bar,
}: Readonly<{ answer: Answer; formats?: Record<string, Format>; bar?: string }>) {
  const [first, ...rest] = answer.columns;
  const largest = bar ? Math.max(...answer.rows.map((row) => Number(row[bar] ?? 0)), 1) : 1;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line font-mono text-xs uppercase tracking-wider text-faint">
            <th className="py-2 pr-4 text-left font-normal">{label(first)}</th>
            {rest.map((column) => (
              <th key={column} className="py-2 pl-4 text-right font-normal">
                {label(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {answer.rows.map((row, index) => (
            <tr key={index} className="border-b border-line">
              <td className="py-2.5 pr-4">
                <span>{show(row[first], undefined)}</span>
                {bar ? (
                  <span
                    className="mt-1.5 block h-1 rounded-full bg-signal"
                    style={{ width: `${Math.max((Number(row[bar] ?? 0) / largest) * 100, 1)}%` }}
                  />
                ) : null}
              </td>
              {rest.map((column) => (
                <td key={column} className="py-2.5 pl-4 text-right align-top font-mono tabular-nums">
                  {show(row[column], formats[column])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
