import express, { Response, Router } from "express";
import { getOllamaResponse } from "../services/llm/ollma";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { Schema } from "mongoose";
import HabitLog from "../models/HabitLog";
import Habit from "../models/Habit";
import { calculatePromptStats, reserveCoachQuota } from "../utils/habitStats";
import { getDateRange } from "../utils/dateRange";
import { buildCoachPrompt } from "../utils/buildCoachPrompt";
import { AnalyticsStats } from "../models/Stat";
import CoachAnalysis from "../models/CoachAnalysis";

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

    const userId = new Schema.Types.ObjectId(req.user.id);

    //STATS CALCUL
    const dateRange = getDateRange();
    if ("error" in dateRange)
      throw new Error("Unable to create the default date range");
    const { start, end, endExclusive } = dateRange;

    const [habits, logs] = await Promise.all([
      Habit.find({ userId } as any),
      HabitLog.find({
        userId,
        date: { $gte: start, $lt: endExclusive },
      } as any),
    ]);

    const stats: AnalyticsStats = calculatePromptStats(
      habits,
      logs,
      start,
      end,
    );

    //SIGNATURE CALCUL TODO
    const statSignature = "123";

    //NO HABITS => ERROR
    if (habits.length === 0) {
      return res.status(400).json({ error: "No habits found" });
    }

    //CHECK CACHE VALIDITY
    const cacheAnalysis = await CoachAnalysis.findOne({
      userId,
      statSignature,
    } as any);
    if (cacheAnalysis) {
      return res.json({ analysis: cacheAnalysis.analysis });
    }

    //CHECK QUOTA
    const startDateFormated = start.toISOString().slice(0, 10);
    reserveCoachQuota(userId, startDateFormated, 3);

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
    const analysis = await CoachAnalysis.create({
      userId,
      analysis: response,
      statSignature,
      createdAt: Date.now(),
    });

    return res.json({ response });
  } catch (error) {
    console.error("Ollama request failed:", error);
    return res
      .status(502)
      .json({ error: "Unable to get a response from Ollama" });
  }
});

export default router;
