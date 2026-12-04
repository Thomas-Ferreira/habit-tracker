import express, { Response, Router } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { generateCoachAnalysis } from "../services/coach";
import {
  getLLMProviderAndModel,
  LLMSelectionError,
} from "../services/llm";
import CoachAnalysis from "../models/CoachAnalysis";
import CoachQuota from "../models/CoachQuota";

const router: Router = express.Router();

router.post("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(400).json({ error: "login required" });

    const { model: modelQuery, provider: providerQuery } = req.query;
    if (typeof modelQuery !== "string" || typeof providerQuery !== "string") {
      return res
        .status(400)
        .json({ error: "provider and model must be strings" });
    }
    const model = modelQuery.trim();
    const providerId = providerQuery.trim();
    if (!model || !providerId) {
      return res
        .status(400)
        .json({ error: "you must provide model and provider" });
    }

    try {
      getLLMProviderAndModel(providerId, model);
    } catch (error) {
      if (error instanceof LLMSelectionError) {
        return res.status(400).json({
          error: error.code,
          message: error.message,
        });
      }
      throw error;
    }

    const result = await generateCoachAnalysis(req.user.id, providerId, model);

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

router.get(
  "/quota",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) return res.status(400).json({ error: "login required" });

      const configuredLimit = Number(process.env.MAX_ANALYSIS);
      const limit =
        Number.isInteger(configuredLimit) && configuredLimit > 0
          ? configuredLimit
          : 3;

      const day = new Date().toISOString().slice(0, 10);
      const result = await CoachQuota.findOne({
        userId: req.user.id,
        day: day,
      });

      if (!result) {
        return res.json({
          response: { used: 0, limit, remaining: limit },
        });
      }

      return res.json({
        response: {
          used: result.count,
          limit: limit,
          remaining: limit - result.count,
        },
      });
    } catch (error) {
      console.error("Saved coach analysis quota check failed:", error);
      return res.status(500).json({ error: "Unable to retrive quota" });
    }
  },
);

export default router;
