import type {
  Confidence,
  DishAnalysis,
  MenuAnalysisResult,
  PersonDishResult,
  ReasoningType,
  Status,
} from "@/types";

const STATUSES: Status[] = ["SAFE", "WARNING", "DANGEROUS"];
const CONFIDENCES: Confidence[] = ["HIGH", "MEDIUM", "LOW"];
const REASONING: ReasoningType[] = [
  "EXPLICIT_INGREDIENT",
  "LIKELY_INFERENCE",
  "SHARED_EQUIPMENT_RISK",
  "NONE",
];
const STATUS_RANK: Record<Status, number> = { SAFE: 0, WARNING: 1, DANGEROUS: 2 };

// Legacy (pre-F1) status strings → new schema, so old history still renders.
const LEGACY_STATUS: Record<string, Status> = {
  safe: "SAFE",
  caution: "WARNING",
  avoid: "DANGEROUS",
};

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}
function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}
function oneOf<T extends string>(v: unknown, allowed: T[], fallback: T): T {
  if (typeof v === "string") {
    const up = v.toUpperCase();
    const hit = allowed.find((a) => a.toUpperCase() === up);
    if (hit) return hit;
  }
  return fallback;
}

function normalizePerson(raw: any, fallbackName: string): PersonDishResult {
  const status = oneOf<Status>(raw?.status, STATUSES, "WARNING");
  return {
    personName: str(raw?.personName ?? raw?.person_name, fallbackName),
    status,
    flaggedIngredients: strArray(raw?.flaggedIngredients ?? raw?.flagged_ingredients),
    confidence: oneOf<Confidence>(raw?.confidence, CONFIDENCES, "MEDIUM"),
    reasoningType: oneOf<ReasoningType>(
      raw?.reasoningType ?? raw?.reasoning_type,
      REASONING,
      status === "SAFE" ? "NONE" : "LIKELY_INFERENCE"
    ),
    explanation: str(raw?.explanation),
    clarifyingQuestion: str(raw?.clarifyingQuestion ?? raw?.clarifying_question) || undefined,
  };
}

export function normalizeDish(raw: any): DishAnalysis {
  let perPerson: PersonDishResult[] = [];

  if (Array.isArray(raw?.perPerson)) {
    perPerson = raw.perPerson.map((p: any) => normalizePerson(p, str(p?.personName, "You")));
  } else if (Array.isArray(raw?.per_person)) {
    perPerson = raw.per_person.map((p: any) => normalizePerson(p, str(p?.person_name, "You")));
  } else if (raw && (raw.status || raw.reason)) {
    // Legacy single-result dish (pre-F1): synthesize one per-person entry.
    const status = LEGACY_STATUS[str(raw.status).toLowerCase()] ?? "WARNING";
    perPerson = [
      {
        personName: "You",
        status,
        flaggedIngredients: strArray(raw.possibleAllergens),
        confidence: "MEDIUM",
        reasoningType: status === "SAFE" ? "NONE" : "LIKELY_INFERENCE",
        explanation: str(raw.reason),
        clarifyingQuestion: strArray(raw.questionsToAsk)[0],
      },
    ];
  }

  if (perPerson.length === 0) {
    perPerson = [
      {
        personName: "You",
        status: "WARNING",
        flaggedIngredients: [],
        confidence: "LOW",
        reasoningType: "LIKELY_INFERENCE",
        explanation: "We couldn't fully read this item — please verify with staff.",
      },
    ];
  }

  const computedOverall = perPerson.reduce<Status>(
    (worst, r) => (STATUS_RANK[r.status] > STATUS_RANK[worst] ? r.status : worst),
    "SAFE"
  );

  return {
    dish: str(raw?.dish, "Unnamed dish"),
    originalDish: str(raw?.originalDish ?? raw?.original_dish) || undefined,
    overallStatus: oneOf<Status>(raw?.overallStatus ?? raw?.overall_status, STATUSES, computedOverall),
    perPerson,
  };
}

/** Turn any raw/legacy analysis object into a safe, fully-typed result. */
export function normalizeResult(raw: any): MenuAnalysisResult {
  const dishes = Array.isArray(raw?.dishes) ? raw.dishes.map(normalizeDish) : [];
  return {
    restaurantNotes: str(raw?.restaurantNotes),
    detectedLanguage: str(raw?.detectedLanguage, "English"),
    wasTranslated: Boolean(raw?.wasTranslated),
    dishes,
  };
}
