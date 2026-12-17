import express, { Response, Router } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import type { AvailableLLMs } from "../services/llm/types";
import { llms } from "../services/llm";
import { sendApiError } from "../utils/apiResponse";

const router: Router = express.Router();

router.get("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user)
      return sendApiError(res, 401, "authentication_required", "Login required");
    const result: AvailableLLMs[] = llms;
    return res.json({ response: result });
  } catch (error) {
    console.error("Error fetching available LLMs:", error);
    return sendApiError(
      res,
      500,
      "model_list_unavailable",
      "Unable to retrieve available models",
    );
  }
});

export default router;
