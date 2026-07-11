# AllergyLens

Scan a restaurant menu, get an instant color-coded read on which dishes are likely safe for your allergy profile — green (safe), yellow (verify with restaurant), red (avoid) — plus questions you can ask staff.

The home screen is a big animated tree (leaves drift down, canopy sways) with the **Scan Menu** button sitting on the trunk.

## Features

- 🌳 **Animated tree home screen** — colorful gradient sky, falling leaves, scan button on the trunk.
- 👥 **Allergy profiles** — save multiple people (Me, Mom, a kid…) each with an emoji avatar, the 11 common allergens, custom allergies, and a dietary style (veg/vegan/pescatarian).
- 📷 **Scan any menu** — take a photo or pick from your library; the vision model reads the menu itself (no OCR library needed).
- 🚦 **Color-coded results** — each dish is a card (safe / verify / avoid) that expands to show the reasoning, possible + hidden allergens, a confidence bar, and questions to ask.
- 🧑‍🤝‍🧑 **Multi-person mode** — select several people and the app finds dishes safe for *everyone*, and lists who each dish is safe for.
- 💬 **AI Waiter** — chat about the scanned menu ("what should I order?", "can this be made dairy-free?").
- 🌍 **Travel mode** — non-English menus are auto-detected, translated, and each dish shows its original name.
- 🪧 **Full-screen questions** — tap any suggested question to show it large to restaurant staff, or share/copy it.
- 🕘 **Scan history** — past scans are saved locally; reopen or compare them.
- 📖 **Ingredient glossary** — a searchable cheat-sheet of menu words that secretly hide allergens (pesto → tree nuts, satay → peanuts…).
- ⇪ **Share safe list** and light/dark mode throughout.

Every results screen carries the disclaimer that this is AI inference over available menu info and that allergies must always be confirmed with staff.

## How it works

1. You set up an allergy profile (name, allergies, dietary style). You can save more than one person (e.g. "Me", "Mom").
2. You take a photo of a menu (or pick one from your photo library).
3. The photo is sent to the backend, which sends it directly to a vision-capable LLM along with your allergy profile. This project is currently configured to use **Groq** (`meta-llama/llama-4-scout-17b-16e-instruct`) for fast, free-tier-friendly inference, but it works with any OpenAI-compatible provider — see "Backend setup" below.
4. The model reads every dish off the menu image, reasons about hidden ingredients and cross-contamination risk, and returns structured JSON.
5. The app shows each dish as a card: green/yellow/red, with an expandable explanation, flagged ingredients, a confidence score, and suggested questions to ask staff.

No OCR library, no database setup required — the vision model reads the menu text itself, and profiles are stored on-device with AsyncStorage. This was a deliberate scope cut for hackathon reliability (see "Why this architecture" below).

## Project structure

```
AllergyLens/
  backend/     Express API that talks to the OpenAI API
  frontend/    Expo (React Native + TypeScript) mobile app
```

## Prerequisites

- Node.js 18+
- An API key from a vision-capable LLM provider — this project defaults to [Groq](https://console.groq.com/keys) (free tier, very fast, keys start with `gsk_`), but any OpenAI-compatible provider works
- Expo Go app on your phone (easiest way to run the frontend), or an iOS/Android simulator

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set `LLM_API_KEY` to your Groq (or OpenAI) key — `.env.example` has both options laid out, just uncomment the one you want. Three env vars control the provider:

| Var | Groq | OpenAI |
|---|---|---|
| `LLM_API_KEY` | `gsk_...` | `sk-...` |
| `LLM_BASE_URL` | `https://api.groq.com/openai/v1` | (leave unset) |
| `LLM_MODEL` | `meta-llama/llama-4-scout-17b-16e-instruct` | `gpt-4o-mini` |

Note: Groq caps base64-encoded images at 4MB — the frontend already resizes photos to stay under this before uploading, so you don't need to think about it further.

Then run:

```bash
npm run dev
```

This starts the API on `http://localhost:4000`. Confirm it's up:

```bash
curl http://localhost:4000/health
# => {"status":"ok"}
```

## 2. Frontend setup

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

**You do not need to configure a backend URL.** On a physical phone in Expo Go, the app
auto-detects your computer's LAN IP from the Expo connection and talks to the backend on
port 4000 automatically — this is the fix for the classic "localhost won't reach my laptop"
problem. Just make sure the backend (step 1) is running and your phone is on the same Wi-Fi.

Override it only if you need to (see `frontend/.env.example`):
- **Android Emulator**: `EXPO_PUBLIC_API_URL=http://10.0.2.2:4000`
- **Deployed backend**: `EXPO_PUBLIC_API_URL=https://your-backend.example.com`

`npm start` opens the Expo dev tools. Scan the QR code with Expo Go (Android) or the Camera
app (iOS) to launch on your phone. Press `i`/`a` for a simulator/emulator if you have one.

> Note: `--legacy-peer-deps` is needed on install because React Navigation 6 and React Native
> 0.74 have a peer-range mismatch that npm 7+ rejects by default. It's harmless here.

## 3. Try it

1. On first launch, create a profile (e.g. "Me"), pick an avatar, and select allergies.
2. On the tree home screen, tap **Scan Menu** on the trunk (or "Choose from photos").
3. Browse the color-coded results; tap a card to expand the reasoning; tap a question to show staff.
4. Tap the 🕘 / 📖 buttons for history and the ingredient glossary. Select multiple people in
   the "Scanning for" row for multi-person mode. Open the **AI Waiter** from a results screen.

## Why this architecture (for judges / your own notes)

- **Vision LLM instead of separate OCR + text LLM step**: one API call does menu-reading and allergen-reasoning together, and it runs fine inside Expo Go with zero native modules to compile — important when you only have one night before demo day.
- **AsyncStorage instead of Supabase/Firebase**: profiles and history are personal, small, and don't need to sync across devices for a demo. This cut an entire backend service (schema, auth, hosting) out of the critical path. Swapping in Supabase later means replacing the storage calls in `frontend/src/context/*Context.tsx` — the rest of the app doesn't care where data lives.
- **Provider-agnostic backend**: the LLM is configured purely by three env vars (`LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`), so Groq / OpenAI / any OpenAI-compatible host is a one-line change.
- **Animations use React Native's built-in `Animated`** (falling leaves, swaying canopy, card entrances) rather than a native animation lib, so there's nothing extra to compile and it runs in plain Expo Go.

## What's next (talking points for judges)

- Barcode scanning of packaged ingredients via the Open Food Facts API
- Favorite restaurants & cross-visit comparison
- Voice input for the AI Waiter
- Account sync across devices (drop-in Supabase)

## Deployment (optional, only if you want a public demo link)

The backend is a plain Express app — deploy it anywhere that runs Node (Render, Railway, Fly.io). Set `LLM_API_KEY` (and `LLM_BASE_URL` / `LLM_MODEL`) as environment variables on the host. Then set the frontend's `EXPO_PUBLIC_API_URL` to the deployed URL. For a same-day hackathon demo, running the backend on your laptop and connecting your phone over Wi-Fi (auto-detected, as above) is simpler and has zero deploy risk.

## Safety note

Every result screen includes the disclaimer: *"This analysis is based on available menu information and AI inference. Always confirm allergies with restaurant staff before ordering."* The app never states a dish is guaranteed safe — only "likely compatible," "verify," or "likely contains allergens." Keep this framing if you extend the app; it's the responsible way to build anything allergy-related.
