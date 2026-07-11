import "dotenv/config";
import express from "express";
import cors from "cors";
import analyzeRouter from "./routes/analyze";
import waiterRouter from "./routes/waiter";

const app = express();

app.use(cors());
// Menu photos as base64 JSON can be a few MB; raise the default 100kb limit.
app.use(express.json({ limit: "15mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/analyze", analyzeRouter);
app.use("/api/waiter", waiterRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`AllergyLens API listening on http://localhost:${port}`);
  if (!process.env.LLM_API_KEY) {
    console.warn("WARNING: LLM_API_KEY is not set. Requests to /api/analyze will fail.");
  }
});
