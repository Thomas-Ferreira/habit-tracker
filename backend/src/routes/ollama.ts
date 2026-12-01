import express, { Response, Router } from "express";
import { getOllamaResponse } from "../services/llm/ollma";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import HabitLog from "../models/HabitLog";
import Habit from "../models/Habit";
import {
  calculatePromptStats,
  calculateSignature,
  reserveCoachQuota,
} from "../utils/coach";
import { getDateRange } from "../utils/dateRange";
import { buildCoachPrompt } from "../utils/buildCoachPrompt";
import { AnalyticsStats } from "../models/Stat";
import CoachAnalysis from "../models/CoachAnalysis";
import CoachQuota from "../models/CoachQuota";
import { count } from "node:console";

const router: Router = express.Router();

router.post("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    //AUTH
    if (!req.user) return res.status(400).json({ error: "login required" });

    const model = req.query.model;
    if (typeof model !== "string" || model.trim() === "") {
      return res
        .status(400)
        .json({ error: "model must be a non-empty string" });
    }
    const selectedModel = model.trim();

    const userId = req.user.id;

    //STATS CALCUL
    const dateRange = getDateRange();
    if ("error" in dateRange)
      throw new Error("Unable to create the default date range");
    const { start, end, endExclusive } = dateRange;

    const [habits, logs] = await Promise.all([
      Habit.find({ userId }),
      HabitLog.find({
        userId,
        date: { $gte: start, $lt: endExclusive },
      }),
    ]);

    const stats: AnalyticsStats = calculatePromptStats(
      habits,
      logs,
      start,
      end,
    );

    //SIGNATURE CALCUL
    const statSignature = calculateSignature(stats);

    //NO HABITS => ERROR
    if (habits.length === 0) {
      return res.status(400).json({ error: "No habits found" });
    }

    //CHECK CACHE VALIDITY
    const cacheAnalysis = await CoachAnalysis.findOne({
      userId,
    });
    if (cacheAnalysis && cacheAnalysis.statSignature === statSignature) {
      const response = cacheAnalysis.analysis;
      return res.json({ response });
    }

    //CHECK QUOTA
    const startDateFormated = start.toISOString().slice(0, 10);
    const reserved = await reserveCoachQuota(userId, startDateFormated, 3);
    if (!reserved) {
      return res.status(429).json({
        error: "Quota d'analyses atteint pour aujourd'hui",
        remaining: 0,
      });
    }

    //BUILD PROMPT
    const contextualPrompt = buildCoachPrompt(
      {
        overallStats: stats.overallStats,
        habits: stats.habits,
      },
      start,
      end,
    );

    //CALL MODEL
    const response = await getOllamaResponse(contextualPrompt, selectedModel);

    //SAVE ANALYSIS
    if (cacheAnalysis) {
      await CoachAnalysis.updateOne(
        { userId },
        {
          analysis: response,
          statSignature,
          createdAt: Date.now(),
        },
      );
    } else {
      await CoachAnalysis.create({
        userId,
        analysis: response,
        statSignature,
        createdAt: Date.now(),
      });
    }

    const coachQuota = await CoachQuota.findOne({ userId });
    if (coachQuota) {
      await CoachQuota.updateOne(
        { userId },
        {
          count: coachQuota.count + 1,
          updatedAt: Date.now(),
        },
      );
    }

    return res.json({ response });
  } catch (error) {
    console.error("Ollama request failed:", error);
    return res
      .status(502)
      .json({ error: "Unable to get a response from Ollama" });
  }
});

export default router;
