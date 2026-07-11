import { Router } from "express";
import { z } from "zod";
import { analyzeMenuImage } from "../services/openai";

const router = Router();

const profileSchema = z.object({
  personName: z.string().min(1),
  allergies: z.array(z.string()),
  dietaryStyle: z.enum(["none", "vegetarian", "vegan", "pescatarian"]).optional(),
});

const analyzeSchema = z.object({
  imageBase64: z.string().min(100, "imageBase64 looks too short to be a real photo"),
  // Accept an array of profiles (multi-person). Also tolerate a single
  // `profile` object for backward compatibility.
  profiles: z.array(profileSchema).min(1).optional(),
  profile: profileSchema.optional(),
});

router.post("/", async (req, res) => {
  const parsed = analyzeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
  }

  const profiles = parsed.data.profiles ?? (parsed.data.profile ? [parsed.data.profile] : []);
  if (profiles.length === 0) {
    return res.status(400).json({ error: "At least one profile is required" });
  }

  try {
    const result = await analyzeMenuImage(parsed.data.imageBase64, profiles);
    return res.json(result);
  } catch (err) {
    console.error("[analyze] failed:", err);
    return res.status(502).json({ error: "Menu analysis failed. Please try again." });
  }
});

export default router;
