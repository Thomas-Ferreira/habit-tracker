import express, { Response, Router } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { generateCoachAnalysis } from "../services/coach";
import { getLLMProvider } from "../services/llm";
import CoachAnalysis from "../models/CoachAnalysis";

const router: Router = express.Router();

router.post("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(400).json({ error: "login required" });

    const model = req.query.model;
    if (typeof model !== "string" || model.trim() === "") {
      return res
        .status(400)
        .json({ error: "model must be a non-empty string" });
    }

    const providerQuery = req.query.provider;
    const providerId =
      typeof providerQuery === "string" && providerQuery.trim() !== ""
        ? providerQuery.trim()
        : "ollama";
    try {
      getLLMProvider(providerId);
    } catch {
      return res.status(400).json({ error: "Unsupported LLM provider" });
    }

    const result = await generateCoachAnalysis(
      req.user.id,
      providerId,
      model.trim(),
    );

    if (result.status === "no_habits") {
      return res.status(400).json({ error: "No habits found" });
    }
    if (result.status === "quota_exceeded") {
      return res.status(429).json({
        error: "Quota d'analyses atteint pour aujourd'hui",
        remaining: 0,
      });
    }

    return res.json({ response: result.response });
  } catch (error) {
    console.error("Coach analysis request failed:", error);
    return res.status(502).json({ error: "Unable to get an AI response" });
  }
});

router.get("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(400).json({ error: "login required" });

    const result = await CoachAnalysis.findOne({ userId: req.user.id });
    if (!result) return res.status(204).end();

    const today = new Date().getDay();
    if (result.createdAt.getDay() !== today) return res.status(204).end();

    return res.json({ response: result.analysis });
  } catch (error) {
    console.error("Saved coach analysis lookup failed:", error);
    return res.status(500).json({ error: "Unable to get saved analysis" });
  }
});

export default router;
