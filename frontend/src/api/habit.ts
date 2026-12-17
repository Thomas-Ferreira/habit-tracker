import axios from "axios";
import type { Habit, HabitCategory, HabitFrequency, HabitLog } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const HABIT_BASE_URL = `${API_BASE_URL}/api/habits`
const HABIT_LOG_BASE_URL = `${API_BASE_URL}/api/habit-logs`

//HABITS

export async function fetchHabits(token: string | null): Promise<Habit[]> {
  const response = await axios.get<{ response: Habit[] }>(HABIT_BASE_URL, { headers: { Authorization: `Bearer ${token}` } })
  return response.data.response
}

export async function createHabit(
  token: string | null,
  name: string,
  category: HabitCategory,
  description: string,
  frequency: HabitFrequency
): Promise<Habit> {
  const response = await axios.post<{ response: Habit }>(
    HABIT_BASE_URL,
    { name, category, description, frequency },
    { headers: { Authorization: `Bearer ${token}` } }
  )
  return response.data.response
}

export async function deleteHabit(token: string | null, habitId: string): Promise<void> {
  await axios.delete(`${HABIT_BASE_URL}/${habitId}`, { headers: { Authorization: `Bearer ${token}` } })
}

//HABITS LOG

export async function fecthHabitsLogs(token: string | null, startDate: string, endDate: string): Promise<HabitLog[]> {
  const response = await axios.get<{ response: HabitLog[] }>(HABIT_LOG_BASE_URL, { headers: { Authorization: `Bearer ${token}` }, params: { startDate, endDate  }, });
  return response.data.response
}

export async function createHabitLog(token: string | null, habitId: string, completed: boolean): Promise<HabitLog> {
  const response = await axios.post<{ response: HabitLog }>(
    HABIT_LOG_BASE_URL,
    { habitId, completed },
    { headers: { Authorization: `Bearer ${token}` } }
  )
  return response.data.response
}
