import { required } from "./env";

const BASE = "https://api.croma.run";

export interface Page<T> {
  total: number;
  count: number;
  results: T[];
}

export const usage: { requests: number; creditsLeft: number | null } = { requests: 0, creditsLeft: null };

export async function croma<T>(path: string, body: Record<string, unknown>): Promise<Page<T>> {
  const response = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${required("CROMA_API_KEY")}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  usage.requests += 1;
  const left = response.headers.get("x-ratelimit-remaining");
  if (left !== null) usage.creditsLeft = Number(left);

  if (!response.ok) {
    throw new Error(`Croma respondió ${response.status} en ${path}: ${(await response.text()).slice(0, 300)}`);
  }

  const payload = (await response.json()) as { data: Page<T> };
  return payload.data;
}
