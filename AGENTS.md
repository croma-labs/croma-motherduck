<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


# Croma + MotherDuck

Plantilla del GovTech Hackathon 2026. Trae registros oficiales de Colombia con la API de Croma, los carga en MotherDuck (DuckDB en la nube) y los muestra en una página en Next.js con búsqueda y preguntas listas. La interfaz y los textos van en español; el código en inglés.

## Mapa

- `src/lib/sources.ts`: las cuatro fuentes. Cada una dice qué endpoint de Croma usa, con qué filtros y a qué tabla va.
- `scripts/ingest.ts`: `pnpm ingest` descarga cada fuente a `data/<tabla>.json`. Opciones: `--paginas 8`, `--tabla contratos`.
- `scripts/load.ts`: `pnpm load` crea la base en MotherDuck y una tabla por archivo con `read_json`. Luego corre `db/documentos.sql`.
- `db/documentos.sql`: une las cuatro tablas en `documentos` (id, reto, titulo, texto, detalle, url) y agrega `buscable`, el texto en minúsculas y sin tildes sobre el que corre la búsqueda.
- `src/lib/motherduck.ts`: `ask(sql, params)` consulta MotherDuck por su entrada compatible con Postgres, con el paquete `pg`. Devuelve columnas, filas y milisegundos.
- `src/lib/data.ts`: `remember(sql, params)` es `ask` con memoria de una hora, para no gastar cómputo en cada visita. `overview()` cuenta filas y columnas de cada tabla.
- `src/lib/questions.ts`: las preguntas listas. Cada una es un objeto con título, explicación y su SQL.
- `src/lib/search.ts`: la consulta de búsqueda, las palabras sugeridas y `words()`, que parte lo que escribe la persona en palabras limpias.
- `src/app/page.tsx` y `src/components/`: la página, toda con componentes de servidor. `result.tsx` pinta cualquier resultado como tabla; `query.tsx` muestra la consulta y el tiempo.

## Comandos

```bash
pnpm ingest      # Croma -> data/*.json (gasta créditos de Croma)
pnpm load        # data/*.json -> MotherDuck
pnpm dev         # http://localhost:3022
pnpm typecheck && pnpm lint
```

## MotherDuck

- Dos caminos de conexión. La carga usa `@duckdb/node-api` con `md:` porque necesita leer archivos de este computador. La página usa `pg` contra `pg.us-east-1-aws.motherduck.com:5432` (usuario `postgres`, contraseña el token), que no necesita binarios y funciona en Vercel. Si tu cuenta está en otra región, cambia `MOTHERDUCK_HOST`.
- Se escribe SQL de DuckDB, no de Postgres, aunque la conexión sea `pg`. Sirven `GROUP BY ALL`, `FILTER`, `PIVOT`, `QUALIFY`, `unnest`, `read_json`.
- Los valores de quien visita van como parámetros (`$1`) con `ask(sql, [valor])`, nunca pegados al SQL.
- Por la entrada de Postgres no se pueden leer archivos locales ni usar `INSTALL`, `LOAD` o tablas temporales. Eso va en `scripts/load.ts`.
- La búsqueda de texto completo de DuckDB (extensión `fts`) no está disponible por la entrada de Postgres. Por eso la búsqueda usa `contains` sobre la columna `buscable` y recibe las palabras como una lista (`$1::VARCHAR[]`).
- Un parámetro dentro de un `WITH` junto con funciones de ventana devolvió un error interno de MotherDuck en diciembre de 2026. Pasar la lista ya armada desde el código lo evita.
- El token de la plantilla es de lectura y escritura y solo vive en el servidor. Nunca lo pases a un componente de cliente ni a una variable `NEXT_PUBLIC_`. Si tu plan tiene tokens Read Scaling, usa uno de esos en producción.
- Para explorar la base conversando: `claude mcp add --transport http MotherDuck https://api.motherduck.com/mcp`.
- Documentación para agentes: `https://motherduck.com/docs/llms.txt`.

## Croma

- Catálogo de endpoints, con el esquema de cada uno y sin llave: `https://api.croma.run/catalog`. Documentación: `https://docs.usecroma.com`.
- Cada llamada gasta créditos y cada endpoint acepta 100 llamadas por día. El encabezado `x-ratelimit-remaining` dice cuántos créditos quedan. No reintentes en bucle.
- `columns` en una fuente deja solo esas columnas. Los contratos lo usan para no copiar números de documento de personas.

## Agregar una pregunta

1. Agrega un objeto en `src/lib/questions.ts` con `id`, `track`, `title`, `note`, `trick` y `sql`.
2. `formats` marca columnas de plata (`money`) o porcentaje (`percent`). `bar` dice qué columna dibuja la barra.
3. La primera columna del resultado es el nombre de cada fila; las demás se alinean a la derecha.

## Agregar una fuente

1. Busca el endpoint en el catálogo y agrégalo en `src/lib/sources.ts`.
2. `pnpm ingest --tabla <tabla>` y `pnpm load`.
3. Si quieres que aparezca en la búsqueda, súmala con otro `UNION ALL` en `db/documentos.sql`.

## Reglas

- No inventes datos. Si la base no está cargada, la página muestra los pasos para cargarla.
- Los nombres de entidades, modalidades y estados se dejan como los publica la fuente.
- `.env.local` no se sube.
- Código ordenado y sin comentarios. Textos en lenguaje sencillo, sin jerga.
