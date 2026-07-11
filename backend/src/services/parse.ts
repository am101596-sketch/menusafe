/**
 * Robustly turn a model's text response into a JSON object.
 *
 * Order of attempts:
 *   1. Parse as-is (works when the provider honored JSON mode).
 *   2. Strip ```json / ``` code fences and parse.
 *   3. Extract the first {...} block and parse.
 *
 * Throws if none of these yield valid JSON — callers turn that into a
 * graceful "couldn't analyze" response rather than crashing.
 */
export function parseModelJson(raw: string): unknown {
  const attempts: string[] = [];

  attempts.push(raw);

  const fenced = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  attempts.push(fenced);

  const braceMatch = fenced.match(/\{[\s\S]*\}/);
  if (braceMatch) attempts.push(braceMatch[0]);

  for (const candidate of attempts) {
    try {
      return JSON.parse(candidate);
    } catch {
      // try the next strategy
    }
  }

  throw new Error("Model did not return valid JSON");
}

/** Coerce anything to a trimmed string, with a fallback. */
export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

/** Coerce anything to an array of trimmed, non-empty strings. */
export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((v) => v.length > 0);
}

/** Return `value` if it's one of `allowed` (case-insensitive), else `fallback`. */
export function asEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  if (typeof value === "string") {
    const upper = value.trim().toUpperCase();
    const match = allowed.find((a) => a.toUpperCase() === upper);
    if (match) return match;
  }
  return fallback;
}
