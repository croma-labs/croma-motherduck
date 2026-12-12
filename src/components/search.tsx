import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LONGEST, SUGGESTIONS } from "@/lib/search";

export function Search({ term, question }: Readonly<{ term: string; question: string }>) {
  return (
    <div>
      <form action="/#buscar" className="flex max-w-xl gap-2">
        <input type="hidden" name="pregunta" value={question} />
        <Input
          name="q"
          defaultValue={term}
          maxLength={LONGEST}
          placeholder="Escribe una palabra: vivienda, salud, víctimas"
          aria-label="Palabra para buscar en las cuatro fuentes"
        />
        <Button type="submit">Buscar</Button>
      </form>
      <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-faint">
        Prueba con
        {SUGGESTIONS.map((suggestion) => (
          <Link
            key={suggestion}
            href={{ pathname: "/", query: { pregunta: question, q: suggestion }, hash: "buscar" }}
            scroll={false}
            className="text-soft underline-offset-4 hover:text-paper hover:underline"
          >
            {suggestion}
          </Link>
        ))}
      </p>
    </div>
  );
}
