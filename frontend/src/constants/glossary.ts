export interface GlossaryEntry {
  term: string;
  hides: string;
  note: string;
}

/** Common menu words that secretly signal an allergen — a cheat-sheet for diners. */
export const GLOSSARY: GlossaryEntry[] = [
  { term: "Casein / Whey", hides: "Dairy", note: "Milk proteins found in many 'non-dairy' creamers and baked goods." },
  { term: "Ghee", hides: "Dairy", note: "Clarified butter — common in Indian dishes." },
  { term: "Aioli / Mayonnaise", hides: "Egg", note: "Emulsified with raw egg yolk." },
  { term: "Pesto", hides: "Tree nuts", note: "Traditionally made with pine nuts (sometimes cashews/walnuts)." },
  { term: "Satay", hides: "Peanuts", note: "The sauce is peanut-based." },
  { term: "Mole", hides: "Peanuts / Tree nuts", note: "Mexican sauce often thickened with nuts and seeds." },
  { term: "Soy sauce / Tamari", hides: "Soy & Wheat", note: "Most soy sauce contains wheat; tamari is usually wheat-free." },
  { term: "Worcestershire", hides: "Fish", note: "Contains anchovies." },
  { term: "Caesar dressing", hides: "Fish & Egg", note: "Anchovies plus raw egg." },
  { term: "Surimi", hides: "Shellfish & Wheat", note: "Imitation crab — fish paste bound with wheat starch." },
  { term: "Tempura", hides: "Wheat & Egg", note: "Battered and fried; shared fryer risk too." },
  { term: "Semolina / Seitan", hides: "Gluten", note: "Semolina is wheat; seitan is pure wheat gluten." },
  { term: "Marzipan / Frangipane", hides: "Tree nuts", note: "Almond paste." },
  { term: "Tahini", hides: "Sesame", note: "Ground sesame paste — base of hummus and halva." },
  { term: "Roux", hides: "Wheat & Dairy", note: "Flour cooked in butter to thicken sauces." },
  { term: "Fish sauce / Nam pla", hides: "Fish", note: "Fermented fish — common in Thai/Vietnamese cooking." },
];
