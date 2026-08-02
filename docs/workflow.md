# Workflow Documentation

## User Journey & Execution Workflows

```
  [ Student Landing ]
           │
           ▼
  [ Conversational Onboarding ]
  ├── 1. Name Entry
  ├── 2. Qualification (e.g. B.Tech, BCA, High School)
  ├── 3. Passout Year / Status
  └── 4. Target Interest / Domain
           │
           ▼
  [ Automated Diagnostic Execution ]
  ├── Calculates Skill Gaps vs Target Benchmark
  ├── Ranks Courses by Relevance & Availability
  └── Generates 4-Phase Learning Path
           │
           ▼
  [ Interactive Exploration ]
  ├── Course Explorer (4-Column Responsive Grid)
  ├── Real-time YouTube Video Playback
  ├── Interactive Skill Sliders Matrix
  └── Verified Student History & Credentials Log
```

---

## Key Workflows

### 1. Interactive Onboarding Flow
1. Student lands on the main AI Agent Chat view.
2. The AI Agent greets the user and prompts for their **Name**.
3. Student responds; AI requests **Educational Qualification**.
4. Student responds; AI requests **Passout Year / Current Status**.
5. Student responds; AI requests **Interested Domain / Course Topic**.
6. The AI summarizes the student profile, sets target defaults, and presents a curated list of recommendations.

### 2. Skill Gap Diagnostic Workflow
1. User clicks the **Skill Gap** tab.
2. User selects a Target Career Position (*e.g., AI & Machine Learning Engineer*).
3. System compares user ratings against target benchmark levels.
4. User adjusts live skill sliders (0–10).
5. Score ring and skill gap bars recalculate dynamically in real time.

### 3. YouTube Video Learning Workflow
1. User navigates to **Explore Courses**.
2. User filters by `▶ YouTube` platform pill.
3. User clicks on any YouTube video course card.
4. Embedded HTML5 modal opens with responsive 16:9 YouTube video player.
5. User plays the course directly inside the app interface.
