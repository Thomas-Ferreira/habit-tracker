import express, { Response, Router } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { generateCoachAnalysis, generateCoachWeekly } from "../services/coach";
import { getLLMProviderAndModel, LLMSelectionError } from "../services/llm";
import CoachAnalysis from "../models/CoachAnalysis";
import CoachQuota from "../models/CoachQuota";
import { sendApiError } from "../utils/apiResponse";
import CoachWeekly from "../models/CoachWeekly";

const router: Router = express.Router();

const createAnalysis = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user)
      return sendApiError(
        res,
        401,
        "authentication_required",
        "Login required",
      );

    const body: unknown = req.body;
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return sendApiError(
        res,
        400,
        "invalid_model_selection",
        "Provider and model must be provided in the request body",
      );
    }

    const { model, provider } = body as {
      model?: unknown;
      provider?: unknown;
    };
    if (
      typeof model !== "string" ||
      typeof provider !== "string" ||
      model.trim() === "" ||
      provider.trim() === ""
    ) {
      return sendApiError(
        res,
        400,
        "invalid_model_selection",
        "Provider and model must be non-empty strings",
      );
    }
    const modelId = model.trim();
    const providerId = provider.trim();

    try {
      getLLMProviderAndModel(providerId, modelId);
    } catch (error) {
      if (error instanceof LLMSelectionError) {
        return sendApiError(res, 400, error.code, error.message);
      }
      throw error;
    }

    const result = await generateCoachAnalysis(
      req.user.id,
      providerId,
      modelId,
    );

    if (result.status === "no_habits") {
      return sendApiError(res, 400, "no_habits", "No habits found");
    }
    if (result.status === "quota_exceeded") {
      return sendApiError(
        res,
        429,
        "quota_exceeded",
        "Daily analysis quota reached",
      );
    }

    return res.json({ response: result.response });
  } catch (error) {
    console.error("Coach analysis request failed:", error);
    return sendApiError(
      res,
      502,
      "ai_generation_failed",
      "Unable to get an AI response",
    );
  }
};
const getLatestAnalysis = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user)
      return sendApiError(
        res,
        401,
        "authentication_required",
        "Login required",
      );

    const result = await CoachAnalysis.findOne({ userId: req.user.id });
    if (!result) return res.status(204).end();

    const today = new Date().getDay();
    if (result.createdAt.getDay() !== today) return res.status(204).end();

    return res.json({ response: result.analysis });
  } catch (error) {
    console.error("Saved coach analysis lookup failed:", error);
    return sendApiError(
      res,
      500,
      "analysis_lookup_failed",
      "Unable to get saved analysis",
    );
  }
};

router.post("/analysis", authenticateToken, createAnalysis);
router.get("/analysis", authenticateToken, getLatestAnalysis);

const createWeekly = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user)
      return sendApiError(
        res,
        401,
        "authentication_required",
        "Login required",
      );
    const body: unknown = req.body;
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return sendApiError(
        res,
        400,
        "invalid_model_selection",
        "Provider and model must be provided in the request body",
      );
    }

    const { model, provider } = body as {
      model?: unknown;
      provider?: unknown;
    };
    if (
      typeof model !== "string" ||
      typeof provider !== "string" ||
      model.trim() === "" ||
      provider.trim() === ""
    ) {
      return sendApiError(
        res,
        400,
        "invalid_model_selection",
        "Provider and model must be non-empty strings",
      );
    }
    const modelId = model.trim();
    const providerId = provider.trim();

    try {
      getLLMProviderAndModel(providerId, modelId);
    } catch (error) {
      if (error instanceof LLMSelectionError) {
        return sendApiError(res, 400, error.code, error.message);
      }
      throw error;
    }

    const result = await generateCoachWeekly(req.user.id, providerId, modelId);

    if (result.status === "no_habits") {
      return sendApiError(res, 400, "no_habits", "No habits found");
    }
    if (result.status === "quota_exceeded") {
      return sendApiError(
        res,
        429,
        "quota_exceeded",
        "Daily analysis quota reached",
      );
    }

    return res.json({ response: result.response });
  } catch (error) {
    console.error("Coach analysis request failed:", error);
    return sendApiError(
      res,
      502,
      "ai_generation_failed",
      "Unable to get an AI response",
    );
  }
};
const getLatestWeekly = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user)
      return sendApiError(
        res,
        401,
        "authentication_required",
        "Login required",
      );
    const result = await CoachWeekly.findOne({ userId: req.user.id });
    if (!result) return res.status(204).end();

    const today = new Date().getDay();
    if (result.createdAt.getDay() !== today) return res.status(204).end();

    return res.json({ response: result.weekly });
  } catch (error) {
    console.error("Saved coach weekly lookup failed:", error);
    return sendApiError(
      res,
      500,
      "weekly_lookup_failed",
      "Unable to get saved weekly",
    );
  }
};
router.post("/weekly", authenticateToken, createWeekly);
router.get("/weekly", authenticateToken, getLatestWeekly);

router.get(
  "/quota",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user)
        return sendApiError(
          res,
          401,
          "authentication_required",
          "Login required",
        );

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
      return sendApiError(
        res,
        500,
        "quota_lookup_failed",
        "Unable to retrieve quota",
      );
    }
  },
);

export default router;
