export type Status = "SAFE" | "WARNING" | "DANGEROUS";
export type Confidence = "HIGH" | "MEDIUM" | "LOW";
export type ReasoningType =
  | "EXPLICIT_INGREDIENT"
  | "LIKELY_INFERENCE"
  | "SHARED_EQUIPMENT_RISK"
  | "NONE";

export type DietaryStyle = "none" | "vegetarian" | "vegan" | "pescatarian";

export interface AllergyProfile {
  personName: string;
  allergies: string[];
  dietaryStyle?: DietaryStyle;
}

export interface AnalyzeRequestBody {
  imageBase64: string;
  profiles: AllergyProfile[];
}

/** How one dish reads for one person. */
export interface PersonDishResult {
  personName: string;
  status: Status;
  flaggedIngredients: string[];
  confidence: Confidence;
  reasoningType: ReasoningType;
  explanation: string;
  /** Populated in Feature 4 when there's a real risk to clarify with staff. */
  clarifyingQuestion?: string;
}

export interface DishAnalysis {
  dish: string;
  originalDish?: string;
  /** Strictest status across everyone (drives the headline color). */
  overallStatus: Status;
  perPerson: PersonDishResult[];
}

export interface MenuAnalysisResult {
  restaurantNotes: string;
  detectedLanguage: string;
  wasTranslated: boolean;
  dishes: DishAnalysis[];
}

export interface WaiterMessage {
  role: "user" | "assistant";
  content: string;
}

export interface WaiterRequestBody {
  menu: MenuAnalysisResult;
  profiles: AllergyProfile[];
  history: WaiterMessage[];
  question: string;
}
