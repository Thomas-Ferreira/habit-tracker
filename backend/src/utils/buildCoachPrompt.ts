import { AnalyticsStats, HabitWeekSummary } from "../models/Stat";

export function buildCoachPrompt(
  stats: AnalyticsStats,
  start: Date,
  end: Date,
): string {
  let contextualPrompt: string = `Tu es un coach d'habitudes bienveillant. Tu écris en français.\n`;
  //build contextualprompt
  contextualPrompt += "\n";

  //ADD DATE
  contextualPrompt += `Voici les habitudes de l'utilisateurs de ${start} à ${end}\n`;
  //ADD COMPLETION RATE
  const completionRate = stats.overallStats.completionRate;
  contextualPrompt += `Taux de complétion global: ${completionRate} %`;

  //ADD HABITS
  for (const habit of stats.habits) {
    const habitName = habit.name;
    const habitCategory = habit.category;
    const habitStreak = habit.streak;
    const habitCompletionRate = habit.completionRate;
    contextualPrompt += `- ${habitName} (${habitCategory}): série de ${habitStreak}, complétée à ${habitCompletionRate}%\n`;
  }

  //ADD END
  contextualPrompt += `\n\nTa tâche : proposer 3 actions concrètes pour progresser. Chaque action doit :\n1. nommer une habitude de la liste ci-dessus,\n2. rappeler le constat chiffré qui la motive,\n3. proposer une action précise à faire demain.\n\nExemple de format (ne le recopie pas, adapte-le aux données) :\n1. Lecture (catégorie learning, taux 40 %) : tu n'as lu que 2 jours sur 7. Essaie de lire 10 minutes juste après le dîner, à heure fixe.\n\nInterdit : reformuler les statistiques sans recommandation, ajouter une introduction ou une conclusion, inventer une habitude absente de la liste.\n`;

  return contextualPrompt;
}

export function buildCoachWeeklyPrompt(
  stats: HabitWeekSummary[],
  start: Date,
  end: Date,
): string {
  let contextualPrompt: string = `Tu es un coach d'habitudes bienveillant. Tu écris en français.\n`;
  contextualPrompt += "\n";

  //ADD DATE
  contextualPrompt += `Voici le bilan de la semaine du ${start.toLocaleDateString("fr-FR")} au ${end.toLocaleDateString("fr-FR")}\n`;

  //ADD COMPLETION RATE
  const totalDays = stats.reduce((sum, habit) => sum + habit.days.length, 0);
  const totalDone = stats.reduce((sum, habit) => sum + habit.doneCount, 0);
  const completionRate =
    totalDays === 0 ? 0 : Math.round((totalDone / totalDays) * 100);
  contextualPrompt += `Taux de complétion global: ${completionRate} %\n`;

  //ADD HABITS
  for (const habit of stats) {
    const habitName = habit.name;
    const habitCategory = habit.category;
    const habitDoneCount = habit.doneCount;
    const habitTotalDays = habit.days.length;
    const days = habit.days
      .map((day) => `${day.date}: ${day.completed ? "fait" : "non fait"}`)
      .join(", ");
    contextualPrompt += `- ${habitName} (${habitCategory}): ${habitDoneCount}/${habitTotalDays} jours complétés (${days})\n`;
  }

  //ADD END
  contextualPrompt += `\n\nTa tâche : proposer 3 actions concrètes pour la semaine prochaine. Chaque action doit :\n1. nommer une habitude de la liste ci-dessus,\n2. rappeler le constat chiffré qui la motive (jours complétés et jours manqués),\n3. proposer une action précise à mettre en place la semaine prochaine.\n\nExemple de format (ne le recopie pas, adapte-le aux données) :\n1. Lecture (catégorie learning, 2/7 jours) : tu n'as lu que 2 jours sur 7. Bloquer 15 minutes de lecture après le dîner, trois soirs de la semaine.\n\nInterdit : reformuler les statistiques sans recommandation, ajouter une introduction ou une conclusion, inventer une habitude absente de la liste.\n`;

  return contextualPrompt;
}
