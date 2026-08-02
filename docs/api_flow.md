# REST API Flow & Endpoint Specifications

CoursePulse AI exposes clean, RESTful JSON endpoints.

---

## 1. GET `/api/courses`
Fetches all available course catalog data, career roles, and quick prompt suggestions.

### Response `200 OK`:
```json
{
  "status": "success",
  "courses": [ ... ],
  "careerRoles": [ ... ],
  "samplePrompts": [ ... ]
}
```

---

## 2. POST `/api/recommend`
Calculates customized recommendations and generates a 4-phase learning roadmap.

### Request Body:
```json
{
  "targetRole": { "id": "ai-engineer", "title": "AI Engineer" },
  "userSkills": { "Python": 3, "SQL": 2 },
  "weeklyHours": 10,
  "budgetPreference": "Any",
  "learningStyle": "Project-Based",
  "promptQuery": "Machine Learning"
}
```

### Response `200 OK`:
```json
{
  "status": "success",
  "recommendations": [ ... ],
  "roadmap": {
    "phases": [
      { "phase": 1, "title": "Foundations & Prerequisites", "courses": [ ... ] },
      { "phase": 2, "title": "Core Competencies & Deep Dives", "courses": [ ... ] },
      { "phase": 3, "title": "Applied Hands-on Projects", "courses": [ ... ] },
      { "phase": 4, "title": "Industry Capstones & Interview Prep", "courses": [ ... ] }
    ]
  }
}
```

---

## 3. POST `/api/advisor`
Submits a conversational message to the AI Advisor chatbot.

### Request Body:
```json
{
  "userQuery": "Recommend Python courses for beginners",
  "targetRole": null,
  "studentProfile": {
    "name": "Alex",
    "qualification": "B.Tech",
    "passoutYear": "2024",
    "interestedField": "AI"
  }
}
```

### Response `200 OK`:
```json
{
  "status": "success",
  "response": {
    "id": "msg-1712345678",
    "sender": "agent",
    "text": "Markdown formatted advice...",
    "timestamp": "07:45 PM",
    "recommendedCourseIds": ["yt-01", "ai-01"]
  }
}
```
