import Constants from "expo-constants";
import { AllergyProfile, MenuAnalysisResult, WaiterMessage } from "@/types";
import { normalizeResult } from "./normalize";

/**
 * Resolve the backend base URL.
 *
 * Priority:
 *   1. EXPO_PUBLIC_API_URL (explicit override in .env)
 *   2. Auto-derived from the Expo dev server host — when you run `expo start`
 *      and open the app on a physical phone, Expo already knows your computer's
 *      LAN IP (that's how the phone loaded the bundle). We reuse that host and
 *      just swap the port, so the backend "just works" without you hunting for
 *      your IP address. This is the fix for "localhost won't reach my laptop".
 *   3. Fallback to localhost (works on simulators).
 */
function resolveApiUrl(): string {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  // hostUri looks like "192.168.1.42:8081" (LAN) or "localhost:8081".
  // Fall back across Expo manifest shapes (SDK versions differ).
  const anyConstants = Constants as any;
  const hostUri: string | undefined =
    Constants.expoConfig?.hostUri ||
    anyConstants.manifest?.debuggerHost ||
    anyConstants.manifest2?.extra?.expoGo?.debuggerHost;

  if (typeof hostUri === "string" && hostUri.length > 0) {
    const host = hostUri.split(":")[0];
    if (host) return `http://${host}:${BACKEND_PORT}`;
  }

  return `http://localhost:${BACKEND_PORT}`;
}

const BACKEND_PORT = 4000;
export const API_URL = resolveApiUrl();

/** Thrown when the server responded but with an error status. */
export class ApiError extends Error {}
/** Thrown when we couldn't reach the server at all (network/DNS/timeout). */
export class NetworkError extends Error {}

async function postJson<T>(path: string, body: unknown, timeoutMs = 45000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    throw new NetworkError(
      `Couldn't reach the AllergyLens server at ${API_URL}. Make sure the backend is running and your phone is on the same Wi-Fi.`
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new ApiError(errBody.error || `Request failed (${response.status})`);
  }

  return response.json();
}

function serializeProfile(p: AllergyProfile) {
  return { personName: p.personName, allergies: p.allergies, dietaryStyle: p.dietaryStyle };
}

export async function analyzeMenu(
  imageBase64: string,
  profiles: AllergyProfile[]
): Promise<MenuAnalysisResult> {
  const raw = await postJson<unknown>("/api/analyze", {
    imageBase64,
    profiles: profiles.map(serializeProfile),
  });
  // Normalize defensively so a slightly-malformed response never crashes the UI.
  return normalizeResult(raw);
}

export async function askWaiter(
  menu: MenuAnalysisResult,
  profiles: AllergyProfile[],
  history: WaiterMessage[],
  question: string
): Promise<string> {
  const data = await postJson<{ answer: string }>("/api/waiter", {
    menu,
    profiles: profiles.map(serializeProfile),
    history,
    question,
  });
  return data.answer;
}
