import { Router } from "express";
import { z } from "zod";
import { askWaiter } from "../services/openai";

const router = Router();

const profileSchema = z.object({
  personName: z.string().min(1),
  allergies: z.array(z.string()),
  dietaryStyle: z.enum(["none", "vegetarian", "vegan", "pescatarian"]).optional(),
});

const waiterSchema = z.object({
  // Menu shape is validated loosely — the analysis service already produced it.
  menu: z.object({
    restaurantNotes: z.string().default(""),
    detectedLanguage: z.string().default("English"),
    wasTranslated: z.boolean().default(false),
    dishes: z.array(z.object({ dish: z.string() }).passthrough()),
  }),
  profiles: z.array(profileSchema).min(1),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .default([]),
  question: z.string().min(1),
});

router.post("/", async (req, res) => {
  const parsed = waiterSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
  }

  try {
    const answer = await askWaiter(
      parsed.data.menu as any,
      parsed.data.profiles,
      parsed.data.history,
      parsed.data.question
    );
    return res.json({ answer });
  } catch (err) {
    console.error("[waiter] failed:", err);
    return res.status(502).json({ error: "The AI waiter is unavailable right now. Please try again." });
  }
});

export default router;
