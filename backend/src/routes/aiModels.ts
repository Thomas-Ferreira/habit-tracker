import express, { Response, Router } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { AvailableLLMs } from "../services/llm/types";
import { llms } from "../services/llm";

const router: Router = express.Router();

router.get("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(400).json({ error: "login required" });
    const result: AvailableLLMs[] = llms;
    return res.json({ response: result });
  } catch (error) {
    console.error("Error fetching available LLMs:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
