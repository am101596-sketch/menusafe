import OpenAI from "openai";
import {
  AllergyProfile,
  Confidence,
  DishAnalysis,
  MenuAnalysisResult,
  PersonDishResult,
  ReasoningType,
  Status,
  WaiterMessage,
} from "../types";
import { asEnum, asString, asStringArray, parseModelJson } from "./parse";

// LLM_BASE_URL lets this point at any OpenAI-compatible provider (e.g. Groq's
// https://api.groq.com/openai/v1) instead of OpenAI directly.
const client = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
  baseURL: process.env.LLM_BASE_URL || undefined,
});
const MODEL = process.env.LLM_MODEL || "gpt-4o-mini";

const STATUSES: readonly Status[] = ["SAFE", "WARNING", "DANGEROUS"];
const CONFIDENCES: readonly Confidence[] = ["HIGH", "MEDIUM", "LOW"];
const REASONING: readonly ReasoningType[] = [
  "EXPLICIT_INGREDIENT",
  "LIKELY_INFERENCE",
  "SHARED_EQUIPMENT_RISK",
  "NONE",
];

function describeProfile(p: AllergyProfile): string {
  const allergies = p.allergies.length > 0 ? p.allergies.join(", ") : "no listed allergies";
  const diet = p.dietaryStyle && p.dietaryStyle !== "none" ? `, ${p.dietaryStyle} diet` : "";
  return `- ${p.personName}: ${allergies}${diet}`;
}

function buildAnalysisSystemPrompt(profiles: AllergyProfile[]): string {
  const people = profiles.map(describeProfile).join("\n");

  return `You are MenuSafe AI, a careful food-safety assistant. You are shown a photo of a restaurant menu.

Read EVERY dish you can see on the menu. For each dish, evaluate it separately for EACH of these people:
${people}

For each (dish, person) pair decide:

STATUS:
- "DANGEROUS": the dish clearly contains, or almost certainly contains, something this person must avoid.
- "WARNING": there is a real but unconfirmed risk (a commonly-present but unstated ingredient, or a cross-contamination / shared-equipment risk).
- "SAFE": nothing about the dish suggests a problem for this person.

CONFIDENCE — how sure you are, based ONLY on what the menu tells you:
- "HIGH": the flagged ingredient is explicitly named in the dish or its description.
- "MEDIUM": the dish very commonly contains it, but it is not actually stated.
- "LOW": a weaker inference or a general cross-contamination possibility.

REASONING_TYPE — why it was flagged:
- "EXPLICIT_INGREDIENT": the ingredient is written on the menu.
- "LIKELY_INFERENCE": typical of this dish but not stated (e.g. pesto usually has pine nuts, baked goods usually have butter/eggs).
- "SHARED_EQUIPMENT_RISK": shared fryer, grill, or prep surface — cross-contamination rather than an ingredient.
- Use "NONE" only when STATUS is "SAFE".

Also give:
- flagged_ingredients: the specific things that triggered the flag (empty array if SAFE).
- explanation: ONE short, plain-language sentence a diner would understand.

TRANSLATION: If the menu is not in English, set detectedLanguage to that language and wasTranslated to true; put the English dish name in "dish" and the original-language name in "original_dish". Otherwise wasTranslated is false and omit original_dish.

Respond with ONLY a JSON object of EXACTLY this shape (no markdown, no commentary):
{
  "restaurantNotes": string,
  "detectedLanguage": string,
  "wasTranslated": boolean,
  "dishes": [
    {
      "dish": string,
      "original_dish": string (optional),
      "overall_status": "SAFE" | "WARNING" | "DANGEROUS",
      "per_person": [
        {
          "person_name": string,
          "status": "SAFE" | "WARNING" | "DANGEROUS",
          "flagged_ingredients": string[],
          "confidence": "HIGH" | "MEDIUM" | "LOW",
          "reasoning_type": "EXPLICIT_INGREDIENT" | "LIKELY_INFERENCE" | "SHARED_EQUIPMENT_RISK" | "NONE",
          "explanation": string
        }
      ]
    }
  ]
}

Include one per_person entry for every person listed above, in the same order.`;
}

const STATUS_RANK: Record<Status, number> = { SAFE: 0, WARNING: 1, DANGEROUS: 2 };

/** Normalize one raw per-person object into a safe, fully-typed result. */
function normalizePerson(raw: any, fallbackName: string): PersonDishResult {
  const status = asEnum<Status>(raw?.status, STATUSES, "WARNING");
  return {
    personName: asString(raw?.person_name ?? raw?.personName, fallbackName),
    status,
    flaggedIngredients: asStringArray(raw?.flagged_ingredients ?? raw?.flaggedIngredients),
    confidence: asEnum<Confidence>(raw?.confidence, CONFIDENCES, "MEDIUM"),
    reasoningType: asEnum<ReasoningType>(
      raw?.reasoning_type ?? raw?.reasoningType,
      REASONING,
      status === "SAFE" ? "NONE" : "LIKELY_INFERENCE"
    ),
    explanation: asString(raw?.explanation),
    clarifyingQuestion: asString(raw?.clarifying_question ?? raw?.clarifyingQuestion) || undefined,
  };
}

/** Normalize one raw dish, filling per-person gaps for every requested profile. */
function normalizeDish(raw: any, profiles: AllergyProfile[]): DishAnalysis {
  const rawPeople: any[] = Array.isArray(raw?.per_person)
    ? raw.per_person
    : Array.isArray(raw?.perPerson)
      ? raw.perPerson
      : [];

  // Ensure exactly one result per requested profile (match by name, else by index).
  const perPerson: PersonDishResult[] = profiles.map((p, i) => {
    const match =
      rawPeople.find(
        (r) => asString(r?.person_name ?? r?.personName).toLowerCase() === p.personName.toLowerCase()
      ) ?? rawPeople[i];
    return { ...normalizePerson(match, p.personName), personName: p.personName };
  });

  const computedOverall = perPerson.reduce<Status>(
    (worst, r) => (STATUS_RANK[r.status] > STATUS_RANK[worst] ? r.status : worst),
    "SAFE"
  );

  return {
    dish: asString(raw?.dish, "Unnamed dish"),
    originalDish: asString(raw?.original_dish ?? raw?.originalDish) || undefined,
    overallStatus: asEnum<Status>(raw?.overall_status ?? raw?.overallStatus, STATUSES, computedOverall),
    perPerson,
  };
}

export async function analyzeMenuImage(
  imageBase64: string,
  profiles: AllergyProfile[]
): Promise<MenuAnalysisResult> {
  const response = await client.chat.completions.create({
    model: MODEL,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: buildAnalysisSystemPrompt(profiles) },
      {
        role: "user",
        content: [
          { type: "text", text: "Here is the menu photo. Analyze every dish you can read." },
          {
            type: "image_url",
            image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
          },
        ],
      },
    ],
    max_tokens: 3500,
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("No content returned from model");

  const parsed = parseModelJson(raw) as any;
  const dishesRaw = Array.isArray(parsed?.dishes) ? parsed.dishes : null;
  if (!dishesRaw) throw new Error("Model response missing dishes array");

  return {
    restaurantNotes: asString(parsed?.restaurantNotes),
    detectedLanguage: asString(parsed?.detectedLanguage, "English"),
    wasTranslated: Boolean(parsed?.wasTranslated),
    dishes: dishesRaw.map((d: any) => normalizeDish(d, profiles)),
  };
}

function buildWaiterSystemPrompt(menu: MenuAnalysisResult, profiles: AllergyProfile[]): string {
  const people = profiles.map(describeProfile).join("\n");
  const menuJson = JSON.stringify(
    menu.dishes.map((d) => ({
      dish: d.dish,
      status: d.overallStatus,
      flagged: Array.from(new Set(d.perPerson.flatMap((p) => p.flaggedIngredients))),
    }))
  );

  return `You are MenuSafe AI's friendly AI Waiter. You help the diner navigate the specific menu they just scanned.

The people at the table:
${people}

The scanned menu (with prior analysis):
${menuJson}

Guidelines:
- Answer ONLY using dishes from this scanned menu. Do not invent dishes.
- Be warm, concise, and practical. When suggesting a dish, say why it fits and note anything to confirm with staff.
- If asked "what should I order?", recommend the safest 1-3 options and briefly why.
- If asked to adapt a dish (e.g. "can this be made dairy free?"), suggest realistic substitutions and the exact question to ask the server.
- Never guarantee safety. Remind them to confirm with staff when there's real risk.
- Keep answers to a few sentences unless a list is clearly warranted.`;
}

export async function askWaiter(
  menu: MenuAnalysisResult,
  profiles: AllergyProfile[],
  history: WaiterMessage[],
  question: string
): Promise<string> {
  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: buildWaiterSystemPrompt(menu, profiles) },
      ...history.map((m) => ({ role: m.role, content: m.content }) as const),
      { role: "user", content: question },
    ],
    max_tokens: 600,
  });

  return (
    response.choices[0]?.message?.content?.trim() ||
    "Sorry, I didn't catch that. Could you rephrase?"
  );
}
