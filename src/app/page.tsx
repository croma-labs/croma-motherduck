import Image from "next/image";
import Link from "next/link";

import { Query } from "@/components/query";
import { Repo } from "@/components/repo";
import { Result } from "@/components/result";
import { Search } from "@/components/search";
import { Section } from "@/components/section";
import { overview, remember } from "@/lib/data";
import { number, sentence } from "@/lib/format";
import { DATABASE, type Row } from "@/lib/motherduck";
import { questionById, questions } from "@/lib/questions";
import { LONGEST, SEARCH, words, written } from "@/lib/search";
import { SHARE } from "@/lib/share";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const STEPS = [
  { name: "Croma trae el dato", body: "Sentencias, contratos, trámites y programas, directo de la fuente oficial." },
  { name: "MotherDuck lo guarda", body: "Lee cada archivo y arma la tabla sola. No hay servidor que montar ni columnas que definir." },
  { name: "Tú preguntas", body: "Cada respuesta llega en menos de un segundo y puede cruzar fuentes que no se hablan entre sí." },
];

const LOAD = "CREATE TABLE contratos AS\nSELECT * FROM read_json('data/contratos.json')";
const SHOUTING = 0.6;

function tidy(title: string): string {
  const letters = title.replace(/[^\p{L}]/gu, "");
  const upper = letters.replace(/[^\p{Lu}]/gu, "");
  return upper.length > letters.length * SHOUTING ? sentence(title, 120) : title;
}

function groups(rows: Row[]): [string, Row[]][] {
  const byTrack = new Map<string, Row[]>();
  for (const row of rows) byTrack.set(String(row.reto), [...(byTrack.get(String(row.reto)) ?? []), row]);
  return [...byTrack];
}

const text = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

async function load(list: string[], sql: string) {
  try {
    const [base, answer, found] = await Promise.all([
      overview(),
      remember(sql),
      list.length ? remember(SEARCH, [list]) : null,
    ]);
    return { base, answer, found };
  } catch (error) {
    return { problem: error instanceof Error ? error.message : String(error) };
  }
}

export default async function Page({ searchParams }: Readonly<{ searchParams: SearchParams }>) {
  const params = await searchParams;
  const question = questionById(text(params.pregunta));
  const term = text(params.q).trim().slice(0, LONGEST);
  const list = words(term);
  const data = await load(list, question.sql);
  const total = "base" in data && data.base ? data.base.reduce((sum, table) => sum + table.rows, 0) : 0;

  return (
    <main className="mx-auto max-w-5xl px-6 pb-24">
      <header className="flex items-center gap-4 py-8">
        <Image src="/croma.svg" alt="Croma" width={103} height={14} />
        <span className="text-faint">×</span>
        <Image src="/motherduck.svg" alt="MotherDuck" width={126} height={22} />
        <Repo />
      </header>

      <section className="pb-12 pt-8">
        <p className="font-mono text-xs uppercase tracking-wider text-faint">
          GovTech Hackathon 2026 · cuatro retos{total ? ` · ${number(total)} registros oficiales` : ""}
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight">
          Cuatro fuentes públicas en una sola base, listas para cruzar
        </h1>
        <p className="mt-4 max-w-2xl text-soft">
          Croma trae registros oficiales de Colombia. MotherDuck los guarda en la nube sin montar nada y responde
          preguntas sobre todos a la vez: buscar una palabra en las cuatro fuentes o unir contratos con educación.
        </p>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.name} className="border-l border-line pl-4">
              <p className="font-mono text-xs text-faint">0{index + 1}</p>
              <p className="mt-2 font-medium">{step.name}</p>
              <p className="mt-1 text-sm text-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {"problem" in data ? (
        <Section label="Falta un paso" title="La base todavía no está cargada">
          <p className="max-w-2xl text-sm text-soft">
            Pon MOTHERDUCK_TOKEN en .env.local y corre <span className="font-mono">pnpm load</span>. Los archivos de
            la carpeta data ya traen los registros, así que no necesitas nada más para empezar.
          </p>
          <p className="mt-3 max-w-2xl font-mono text-xs text-faint">{data.problem}</p>
        </Section>
      ) : (
        <>
          <Section
            label="La base"
            title="Un archivo por fuente, una tabla por archivo"
            note="Nadie escribió las columnas. MotherDuck abrió cada archivo, entendió qué traía y armó la tabla."
          >
            <ul className="grid gap-6 md:grid-cols-2">
              {data.base.map((table) => (
                <li key={table.table} className="border-l border-line pl-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-faint">
                    Reto de {table.track} · {table.owner}
                  </p>
                  <p className="mt-2 font-mono text-2xl tracking-tight">{table.table}</p>
                  <p className="mt-1 text-sm text-soft">{table.name}</p>
                  <p className="mt-3 font-mono text-xs text-soft">
                    {number(table.rows)} filas · {number(table.columns)} columnas
                  </p>
                  <p className="mt-1 font-mono text-xs text-faint">{table.sample.slice(0, 6).join(", ")}…</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-soft">Esto es todo lo que hizo falta para cargar cada tabla:</p>
            <pre className="mt-3 overflow-x-auto rounded-md border border-line px-4 py-4 font-mono text-xs leading-relaxed text-soft">
              {LOAD}
            </pre>
          </Section>

          <div id="buscar" className="scroll-mt-4">
            <Section
              label="Buscar"
              title="Una palabra, las cuatro fuentes a la vez"
              note="No importan las tildes ni las mayúsculas. Primero salen los registros que traen la palabra en el título."
            >
              <Search term={term} question={question.id} />

              {data.found ? (
                <>
                  {data.found.rows.length === 0 ? (
                    <p className="mt-8 text-sm text-soft">Nada menciona “{term}”. Prueba con otra palabra.</p>
                  ) : (
                    <div className="mt-8 grid gap-8 md:grid-cols-3">
                      {groups(data.found.rows).map(([track, rows]) => (
                        <div key={track}>
                          <p className="border-b border-line pb-2 font-mono text-xs uppercase tracking-wider text-faint">
                            {track} · {number(Number(rows[0].encontrados))} encontrados
                          </p>
                          <ul>
                            {rows.map((row, index) => (
                              <li key={index} className="border-b border-line py-4">
                                <p className="line-clamp-2">
                                  {row.url ? (
                                    <a
                                      href={String(row.url)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="underline-offset-4 hover:underline"
                                    >
                                      {tidy(String(row.titulo))}
                                    </a>
                                  ) : (
                                    tidy(String(row.titulo))
                                  )}
                                </p>
                                <p className="mt-1 line-clamp-2 text-sm text-soft">{row.texto}</p>
                                <p className="mt-2 line-clamp-1 font-mono text-xs text-faint">{row.detalle}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  <Query
                    sql={written(list)}
                    milliseconds={data.found.milliseconds}
                    rows={data.found.rows.length}
                  />
                </>
              ) : null}
            </Section>
          </div>

          <div id="preguntas" className="scroll-mt-4">
            <Section
              label="Preguntas"
              title="Una pregunta por reto, y una que los cruza"
              note="Cada una es una consulta corta. Ábrela para ver cómo está escrita y cámbiala a tu gusto."
            >
              <nav className="flex gap-1 overflow-x-auto border-y border-line py-2">
                {questions.map(({ id, track }) => (
                  <Link
                    key={id}
                    href={{ pathname: "/", query: term ? { pregunta: id, q: term } : { pregunta: id }, hash: "preguntas" }}
                    scroll={false}
                    aria-current={id === question.id ? "page" : undefined}
                    className={`rounded-md px-3 py-1.5 text-sm transition-colors ${id === question.id ? "bg-paper text-ink" : "text-soft hover:text-paper"}`}
                  >
                    {track}
                  </Link>
                ))}
              </nav>

              <h3 className="mt-8 max-w-3xl text-2xl font-medium tracking-tight">{question.title}</h3>
              <p className="mt-2 max-w-2xl text-sm text-soft">{question.note}</p>

              <div className="mt-6">
                <Result answer={data.answer} formats={question.formats} bar={question.bar} />
              </div>
              <p className="mt-4 max-w-2xl text-sm text-faint">{question.trick}</p>
              <Query sql={question.sql} milliseconds={data.answer.milliseconds} rows={data.answer.rows.length} />
            </Section>
          </div>

          <Section
            label="Llévatela"
            title="La misma base, en tu cuenta"
            note="No tienes que repetir la carga para empezar a preguntar."
          >
            <ul className="grid gap-6 md:grid-cols-2">
              {SHARE ? (
                <li className="border-l border-line pl-4">
                  <p className="font-medium">Con una línea</p>
                  <p className="mt-1 text-sm text-soft">
                    Pégala en MotherDuck y la base aparece en tu cuenta, lista para consultar. No ocupa espacio tuyo.
                  </p>
                  <pre className="mt-3 overflow-x-auto font-mono text-xs text-soft">{`ATTACH '${SHARE}' AS ${DATABASE};`}</pre>
                </li>
              ) : null}
              <li className="border-l border-line pl-4">
                <p className="font-medium">Con tus propios datos</p>
                <p className="mt-1 text-sm text-soft">
                  Copia la plantilla, cambia qué trae de Croma y vuelve a cargar. Son dos comandos.
                </p>
                <pre className="mt-3 overflow-x-auto font-mono text-xs text-soft">{`pnpm ingest\npnpm load`}</pre>
              </li>
            </ul>
          </Section>
        </>
      )}

      <footer className="border-t border-line pt-8 text-sm text-faint">
        Datos traídos con{" "}
        <a href="https://usecroma.com/es" className="underline-offset-4 hover:text-paper hover:underline">
          Croma
        </a>
        , guardados y consultados en{" "}
        <a href="https://motherduck.com" className="underline-offset-4 hover:text-paper hover:underline">
          MotherDuck
        </a>
        . Plantilla abierta de Croma Labs para el GovTech Hackathon 2026.
      </footer>
    </main>
  );
}
