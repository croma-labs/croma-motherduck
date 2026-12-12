# Croma + MotherDuck

![Croma × MotherDuck: datos de gobierno, ahora en MotherDuck](docs/croma-motherduck.png)

![Cuatro fuentes públicas en una sola base](docs/inicio.png)

**Cuatro fuentes oficiales de Colombia guardadas en una sola base, para buscar en todas a la vez y cruzarlas entre sí.**

Míralo funcionando en **[motherduck.usecroma.com](https://motherduck.usecroma.com)**.

Es una plantilla abierta del GovTech Hackathon 2026. Trae un ejemplo por cada reto: Justicia, Transparencia, Reconstrucción y Empleabilidad. Puedes copiarla, cambiar las fuentes o las preguntas, y tener la tuya en minutos.

## La idea, sin jerga

Los datos públicos viven en portales distintos que no se hablan entre sí. Para responder algo tan sencillo como "en qué departamentos se contrata mucho y se abre poca educación nueva" hay que juntar dos fuentes a mano.

```mermaid
flowchart LR
    A["Corte Constitucional, SECOP,<br/>SUIT y SNIES"] -->|Croma los entrega<br/>ordenados| B["Un archivo<br/>por fuente"]
    B -->|MotherDuck arma<br/>las tablas sola| C["Una sola base<br/>en la nube"]
    C -->|respuestas en<br/>menos de un segundo| D["La página:<br/>buscar y preguntar"]
```

1. **Croma trae los datos.** Croma es una API que entrega registros oficiales limpios y en un solo formato, sin descargar archivos de cada portal.
2. **MotherDuck los guarda.** MotherDuck es una base de datos en la nube hecha para hacer cuentas sobre muchos datos. No hay que montar un servidor ni decirle qué columnas trae cada archivo: abre el archivo y arma la tabla sola.
3. **La página pregunta.** Es un sitio en Next.js que le hace preguntas a MotherDuck y muestra la respuesta, cuánto tardó y cómo estaba escrita la pregunta.

## Qué trae

| Reto | Tabla | Qué hay adentro | Fuente |
|---|---|---|---|
| Justicia | `tutelas` | 234 sentencias de tutela de 2026 | Corte Constitucional |
| Transparencia | `contratos` | Los 800 contratos públicos más recientes | SECOP |
| Reconstrucción | `tramites` | 400 trámites del Estado | SUIT |
| Empleabilidad | `programas` | 800 programas de educación superior registrados en 2026 | SNIES |

Son 2.234 registros reales. Es una muestra para aprender, no el universo completo de cada fuente.

## Qué vas a ver

**Buscar en las cuatro fuentes a la vez.** Escribes una palabra, por ejemplo "vivienda", y aparecen las sentencias, los trámites y los contratos que la mencionan, separados por reto.

![Búsqueda de la palabra vivienda en las cuatro fuentes](docs/buscar.png)

**Una pregunta lista por reto, y una que los cruza.**

- Transparencia: en qué departamentos se contrata más sin competencia.
- Justicia: qué derechos se piden más en las tutelas.
- Reconstrucción: qué entidades dejan hacer sus trámites en línea.
- Empleabilidad: qué se puede estudiar a distancia.
- Cruce: dónde llega la plata y dónde llega la educación, uniendo contratos y programas por departamento.

Debajo de cada respuesta dice cuánto tardó MotherDuck. Si la abres, ves la consulta completa para copiarla o cambiarla.

![Pregunta que cruza contratos con programas de educación](docs/cruce.png)

## Ponlo a correr

Necesitas tres cosas, todas gratis:

| Qué | Para qué | Dónde |
|---|---|---|
| Node.js 22 o más nuevo, y pnpm | Correr el proyecto | [nodejs.org](https://nodejs.org) y `npm install -g pnpm` |
| Una cuenta de MotherDuck | Guardar los datos | [motherduck.com](https://motherduck.com), el plan gratis alcanza |
| Una llave de Croma (opcional) | Traer datos nuevos | [platform.usecroma.com](https://platform.usecroma.com), con el correo con el que te registraste al hackathon |

La llave de Croma es opcional porque la carpeta `data` ya trae los 2.234 registros. Solo la necesitas cuando quieras traer otros.

### 1. Crea tu token de MotherDuck

El token es la contraseña con la que el proyecto entra a tu cuenta.

1. En MotherDuck, abre **Settings** y luego **Access Tokens**, en la sección Integrations.
2. Toca **Create token**.
3. Ponle un nombre, deja el tipo en **Read/Write Token** y toca **Create token**.
4. Copia el token que aparece. Solo se muestra una vez.

![Ventana para crear un token en MotherDuck](docs/token.png)

Hay dos tipos de token. **Read/Write** puede leer y también crear tablas, y es el que necesitas para cargar los datos. **Read Scaling** solo puede leer, y es el ideal para un sitio publicado, pero solo está en el plan Business. Con el plan gratis se usa el Read/Write para todo, y por eso el proyecto lo mantiene siempre en el servidor, donde quien visita la página no lo puede ver.

### 2. Descarga el proyecto

```bash
git clone https://github.com/croma-labs/croma-motherduck
cd croma-motherduck
pnpm install
cp .env.example .env.local
```

Abre el archivo `.env.local` y pega tu token:

```bash
CROMA_API_KEY=
MOTHERDUCK_TOKEN=tu_token_de_motherduck
```

### 3. Carga los datos y abre la página

```bash
pnpm load   # sube los cuatro archivos a MotherDuck
pnpm dev    # abre la página en http://localhost:3022
```

`pnpm load` tarda unos segundos y va contando lo que carga:

```
tutelas: 234 filas
contratos: 800 filas
tramites: 400 filas
programas: 800 filas
documentos: 2234 filas listas para buscar

Base croma_govtech cargada en MotherDuck en 3303 ms
```

Si entras a MotherDuck vas a ver la base `croma_govtech` con sus tablas, y puedes hacerle preguntas ahí mismo.

## Hazla tuya

**Otros datos.** Pon tu llave de Croma en `.env.local` y corre:

```bash
pnpm ingest   # trae los registros de Croma a la carpeta data
pnpm load     # los sube a MotherDuck
```

Para cambiar qué trae, edita `src/lib/sources.ts`. Cada fuente es un bloque corto que dice de dónde sale y con qué filtros. Por ejemplo, para traer solo contratos de Chocó agrega `department: "Chocó"` a los filtros de `contratos`.

**Otra pregunta.** Si trabajas con Claude Code, Cursor u otro agente, pídeselo en tus palabras. El archivo `AGENTS.md` ya le explica el proyecto. Ideas para empezar:

- "Agrega una pregunta con los contratistas que más contratos recibieron."
- "Muestra cuántas tutelas se resolvieron cada mes."
- "Agrega las sanciones a contratistas como una quinta fuente."
- "Cruza los trámites que no se pueden hacer en línea con los municipios más pobres."

**Preguntarle a la base conversando.** MotherDuck tiene un conector para agentes. Con este comando Claude Code puede consultar tu base directamente:

```bash
claude mcp add --transport http MotherDuck https://api.motherduck.com/mcp
```

**Cuidar los créditos.** Cada llamada a Croma gasta créditos de tu plan, y cada fuente acepta 100 llamadas por día. `pnpm ingest` hace 32 llamadas. Para traer menos usa `pnpm ingest --paginas 2`.

## Para quien quiere ver el código

| Archivo | Qué hace |
|---|---|
| `src/lib/sources.ts` | Las cuatro fuentes: qué se trae de Croma y a qué tabla va |
| `scripts/ingest.ts` | Descarga cada fuente a un archivo en `data` |
| `scripts/load.ts` | Sube los archivos a MotherDuck, una tabla por archivo |
| `db/documentos.sql` | Junta las cuatro tablas en una sola para poder buscar en todas |
| `src/lib/questions.ts` | Las preguntas listas, cada una con su consulta |
| `src/lib/search.ts` | La consulta de búsqueda |
| `src/lib/motherduck.ts` | La conexión de la página con MotherDuck |
| `src/app/page.tsx` | La página |

## Lee los números con cuidado

- **Es una muestra.** Los contratos son los 800 más recientes, de pocos días. Sirven para aprender a preguntar, no para sacar conclusiones sobre un departamento.
- **El departamento es el de la entidad que contrata**, que no siempre es donde se ejecuta el contrato.
- **Un contrato firmado no es plata ya pagada** ni obra terminada.
- **Las sentencias y los contratos son documentos públicos y pueden nombrar personas.** La plantilla no guarda números de documento de nadie.
- **Las respuestas se guardan una hora** para no gastar tu cuota de MotherDuck en cada visita. El tiempo que se muestra es el de la última vez que se calculó.

## Créditos

Datos de la Corte Constitucional, SECOP (Colombia Compra Eficiente), SUIT (Función Pública) y SNIES (Ministerio de Educación), vía [Croma](https://usecroma.com/es). Base de datos: [MotherDuck](https://motherduck.com). Licencia MIT.
