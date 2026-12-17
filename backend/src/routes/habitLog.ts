import express, { Router, Response } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import HabitLog, { CreateHabitLogRequest } from "../models/HabitLog";
import mongoose from "mongoose";
import Habit from "../models/Habit";
import { parseQueryDate } from "../utils/date";
import { sendApiError } from "../utils/apiResponse";

type HabitLogRequest = AuthRequest<{}, {}, CreateHabitLogRequest>;

const router: Router = express.Router();

// GET HABITLOGS
router.get("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return sendApiError(res, 401, "authentication_required", "Login required");
    const userId = req.user.id;
    const { startDate, endDate, habitId } = req.query as {
      startDate?: string;
      endDate?: string;
      habitId?: string;
    };

    if ((startDate && !endDate) || (!startDate && endDate)) {
      return sendApiError(res, 400, "date_range_required", "startDate and endDate are required together");
    }

    const today = new Date();
    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const start = startDate ? parseQueryDate(startDate) : todayDate;
    const end = endDate ? parseQueryDate(endDate) : todayDate;

    if (!start || !end) {
      return sendApiError(res, 400, "invalid_date_range", "startDate and endDate must be valid dates");
    }

    if (start > end) {
      return sendApiError(res, 400, "invalid_date_range", "startDate must be before or equal to endDate");
    }

    if (habitId && !mongoose.Types.ObjectId.isValid(habitId)) {
      return sendApiError(res, 400, "invalid_habit_id", "habitId must be a valid id");
    }

    const startOfDay = new Date(start);
    startOfDay.setHours(0, 0, 0, 0);

    const startOfDayAfterEnd = new Date(end);
    startOfDayAfterEnd.setHours(0, 0, 0, 0);
    startOfDayAfterEnd.setDate(startOfDayAfterEnd.getDate() + 1);

    const filter: Record<string, unknown> = {
      userId,
      date: { $gte: startOfDay, $lt: startOfDayAfterEnd },
    };

    if (habitId) filter.habitId = new mongoose.Types.ObjectId(habitId);

    const habitLogs = await HabitLog.find(filter);
    res.json({ response: habitLogs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: { code: "habit_logs_lookup_failed", message: (error as Error).message } });
  }
});

// POST HABITLOG
router.post(
  "/",
  authenticateToken,
  async (req: HabitLogRequest, res: Response) => {
    try {
      if (!req.user) return sendApiError(res, 401, "authentication_required", "Login required");
      const userId = req.user.id;

      const { completed, habitId } = req.body;
      if (!habitId || !mongoose.Types.ObjectId.isValid(habitId)) {
        return sendApiError(res, 400, "invalid_habit_id", "habitId must be a valid id");
      }

      if (typeof completed !== "boolean") {
        return sendApiError(res, 400, "invalid_completed_value", "completed must be a boolean");
      }

      const habit = await Habit.findOne({
        _id: new mongoose.Types.ObjectId(habitId),
        userId,
      });

      if (!habit) {
        return sendApiError(res, 404, "habit_not_found", "Habit not found");
      }

      const today = new Date();
      const startOfDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
      );
      const startOfNextDay = new Date(startOfDay);
      startOfNextDay.setDate(startOfNextDay.getDate() + 1);
      const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        12,
      );

      const existingHabitLog = await HabitLog.findOne({
        userId,
        habitId,
        date: { $gte: startOfDay, $lt: startOfNextDay },
      });

      if (existingHabitLog) {
        existingHabitLog.completed = completed;
        await existingHabitLog.save();

        return res.json({ response: existingHabitLog });
      }

      const habitLog = new HabitLog({ completed, habitId, userId, date });
      await habitLog.save();

      res.status(201).json({ response: habitLog });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: { code: "habit_log_write_failed", message: (error as Error).message } });
    }
  },
);

export default router;
