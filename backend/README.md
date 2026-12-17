# API backend

API REST Express avec MongoDB/Mongoose. Les routes protégées attendent un token JWT dans l’en-tête `Authorization: Bearer <token>`.

## Routes

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Crée un compte (`email`, `password`) et renvoie un token et l’utilisateur. |
| `POST` | `/api/auth/login` | Ouvre une session et renvoie un token et l’utilisateur. |
| `GET` | `/api/habits` | Liste les habitudes de l’utilisateur. |
| `POST` | `/api/habits` | Crée une habitude (`name`, `category`, `description?`, `frequency?`, `color?`). |
| `GET` | `/api/habits/:habitId` | Récupère une habitude. |
| `DELETE` | `/api/habits/:habitId` | Supprime une habitude et ses logs; réponse `204` en cas de succès. |
| `GET` | `/api/habit-logs` | Liste les logs. Accepte `startDate`, `endDate` et `habitId`; les deux dates doivent être fournies ensemble. Sans dates, liste les logs du jour. |
| `POST` | `/api/habit-logs` | Crée ou met à jour le log du jour (`habitId`, `completed`). |
| `GET` | `/api/analytics` | Renvoie les statistiques générales et par habitude. Accepte `startDate` et `endDate`; par défaut, couvre les sept derniers jours. |
| `GET` | `/api/analytics/:habitId` | Renvoie les statistiques d’une habitude sur la période choisie. |
| `GET` | `/api/ai-models` | Liste les couples fournisseur/modèle disponibles. |
| `GET` | `/api/coach/analysis` | Récupère l’analyse coach disponible; renvoie `204` si aucune analyse n’est disponible pour aujourd’hui. |
| `POST` | `/api/coach/analysis` | Génère une analyse à partir de `{ "provider": "ollama", "model": "qwen:7b" }`. Vérifie les habitudes et le quota avant l’appel au modèle. |
| `GET` | `/api/coach/quota` | Renvoie le quota du jour (`used`, `limit`, `remaining`). |
| `GET` | `/api/health` | Vérifie que le serveur répond. |

Les réponses JSON utilisent `{ "response": ... }`. Les erreurs utilisent `{ "error": { "code": "...", "message": "..." } }`. La création d’une ressource renvoie `201`; une suppression réussie ou une analyse absente peut renvoyer `204` sans corps.

Les anciens chemins `/api/habit`, `/api/habit-log`, `/api/analyze/coach` et `/api/llms` restent disponibles comme alias. L’ancien `POST /api/analyze/coach` accepte aussi `provider` et `model` en query string; les nouvelles requêtes doivent utiliser le corps JSON.

## Configuration et commandes

Variables d’environnement utilisées : `PORT` (5001 par défaut), `MONGODB_URI`, `JWT_SECRET`, `MAX_ANALYSIS` (3 par défaut), `OLLAMA_URL` et `GEMINI_API_KEY`.

Depuis `backend/` : `npm run dev` lance le serveur de développement, `npm run build` compile TypeScript et `npm start` lance la version compilée.
