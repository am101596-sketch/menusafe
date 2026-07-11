export type Status = "SAFE" | "WARNING" | "DANGEROUS";
export type Confidence = "HIGH" | "MEDIUM" | "LOW";
export type ReasoningType =
  | "EXPLICIT_INGREDIENT"
  | "LIKELY_INFERENCE"
  | "SHARED_EQUIPMENT_RISK"
  | "NONE";

export type DietaryStyle = "none" | "vegetarian" | "vegan" | "pescatarian";

export interface AllergyProfile {
  id: string;
  personName: string;
  allergies: string[];
  dietaryStyle: DietaryStyle;
  emoji: string;
}

/** How one dish reads for one person. */
export interface PersonDishResult {
  personName: string;
  status: Status;
  flaggedIngredients: string[];
  confidence: Confidence;
  reasoningType: ReasoningType;
  explanation: string;
  clarifyingQuestion?: string;
}

export interface DishAnalysis {
  dish: string;
  originalDish?: string;
  overallStatus: Status;
  perPerson: PersonDishResult[];
}

export interface MenuAnalysisResult {
  restaurantNotes: string;
  detectedLanguage: string;
  wasTranslated: boolean;
  dishes: DishAnalysis[];
}

export interface ScanRecord {
  id: string;
  createdAt: number;
  imageUri: string;
  profileNames: string[];
  result: MenuAnalysisResult;
}

export interface WaiterMessage {
  role: "user" | "assistant";
  content: string;
}
