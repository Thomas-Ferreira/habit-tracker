import express, { Router, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import Habit, { CreateHabitRequest } from '../models/Habit';
import HabitLog from '../models/HabitLog';
import { sendApiError } from '../utils/apiResponse';

type HabitRequest = AuthRequest<{}, {}, CreateHabitRequest>;

const router: Router = express.Router();

// GET HABITS
router.get("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return sendApiError(res, 401, 'authentication_required', 'Login required');
    const userId = req.user.id;

    const habits = await Habit.find({ userId });
    res.json({ response: habits });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: { code: 'habit_list_failed', message: (error as Error).message } });
  }
})

// GET ONE HABIT WITH ID
router.get("/:habitId", authenticateToken, async (req: AuthRequest<{ habitId: string }>, res: Response) => {
  try {
    if (!req.user) return sendApiError(res, 401, 'authentication_required', 'Login required');
    const habitId = req.params.habitId
    const userId = req.user.id

    const habit = await Habit.findById(habitId)
    if (!habit) return sendApiError(res, 404, 'habit_not_found', 'Habit not found');
    if (habit.userId.toString() !== userId) return sendApiError(res, 403, 'forbidden', 'Unauthorized');

    res.json({ response: habit });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: { code: 'habit_lookup_failed', message: (error as Error).message } });
  }
})

// POST HABIT
router.post("/", authenticateToken, async (req: HabitRequest, res: Response) => {
  try {
    if (!req.user) return sendApiError(res, 401, 'authentication_required', 'Login required');
    const userId = req.user.id

    const { name, category, description, frequency, color } = req.body

    const habit = new Habit({ name, category, userId, description, frequency, color })
    await habit.save()

    res.status(201).json({ response: habit });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: { code: 'habit_creation_failed', message: (error as Error).message } });
  }
})

// DELETE HABIT
router.delete("/:habitId", authenticateToken, async (req: AuthRequest<{ habitId: string }>, res: Response) => {
  try {
    if (!req.user) return sendApiError(res, 401, 'authentication_required', 'Login required');
    const userId = req.user.id;
    const habitId = req.params.habitId;

    const habit = await Habit.findById(habitId)
    if (!habit) return sendApiError(res, 404, 'habit_not_found', 'Habit not found');
    if (habit.userId.toString() !== userId) return sendApiError(res, 403, 'forbidden', 'Unauthorized');

    await HabitLog.deleteMany({ habitId, userId });
    await Habit.deleteOne({ _id: habitId });

    res.status(204).end();

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: { code: 'habit_deletion_failed', message: (error as Error).message } });
  }
})

export default router;
