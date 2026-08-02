# System Architecture & Data Flow

This document details the end-to-end architecture, pipeline execution, and data flow of **CoursePulse AI**.

---

## High-Level Architecture Diagram

```
+-----------------------------------------------------------------------+
|                             USER CLIENT                               |
|   (Browser SPA: HTML5 / Glassmorphism CSS / ES6 JS / Web Crypto API)  |
+-----------------------------------------------------------------------+
        |                                                       ^
        | 1. Submit Diagnostic / Query                         | 6. Render Output
        v                                                       |
+-----------------------------------------------------------------------+
|                        FLASK REST API SERVER                          |
|                       (app.py - Python 3.10+)                         |
+-----------------------------------------------------------------------+
        |                                                       ^
        | 2. Pass Parameters                                   | 5. Formatted JSON
        v                                                       |
+-----------------------------------------------------------------------+
|                         RECOMMENDATION & AI ENGINE                    |
+-----------------------------------------------------------------------+
   |                                                                 |
   | 3a. Search Catalog & Evaluate Skills                             | 3b. Natural Language Prompt
   v                                                                 v
+-----------------------+                                +-----------------------+
|  IN-MEMORY DATASETS   |                                |  AI ADVISOR ENGINE    |
| (data/courses_db.py)  |                                | (services/ai_advisor) |
| (data/career_roles)   |                                +-----------------------+
+-----------------------+                                            |
   |                                                      +----------+----------+
   |                                                      |                     |
   v                                                      v (With API Key)      v (Fallback)
+------------------------------------+          +------------------+  +-------------------+
|     4. ROADMAP GENERATOR           |          |  OPENAI GPT API  |  | HEURISTIC ENGINE  |
|  - Skill Gap Matrix Calculation    |          |   (gpt-4o-mini)  |  |  (Local NLP)      |
|  - Prerequisite Ordering           |          +------------------+  +-------------------+
|  - Timeline & Budget Filtering     |                    |                     |
+------------------------------------+                    +----------+----------+
   |                                                                 |
   +---------------------------------+-------------------------------+
                                     |
                                     v
                       +---------------------------+
                       | 4. FINAL JSON RESPONSE    |
                       | - Recommendations List    |
                       | - 4-Phase Career Roadmap  |
                       | - Conversational Advice   |
                       +---------------------------+
```

---

## Detailed Data Processing Pipeline

```
[ User Input ]
      │
      ▼
[ 1. Input Validation ] ──► Validates structure, skill ranges (0-10), weekly hours (>0)
      │
      ▼
[ 2. Course Database Lookup ] ──► Queries in-memory catalog (`data/courses_db.py`)
      │
      ▼
[ 3. Skill Gap Calculation ] ──► `Gap = Max(0, TargetBenchmark - UserSkillLevel)`
      │
      ▼
[ 4. Prompt & Intent Engine ] ──► Detects intent (Free, YouTube, Comparison, Career)
      │
      ▼
[ 5. LLM / Local Processing ] ──► Sends prompt to OpenAI GPT-4o-mini (or Local Engine)
      │
      ▼
[ 6. Recommendation Engine ] ──► Ranks courses by match score & orders prerequisites
      │
      ▼
[ 7. Final Output Delivery ] ──► Serializes structured JSON payload & renders on Client UI
```

---

## Pipeline Execution Steps Explained

1. **User Input**:
   - The user provides target role selection, self-assessed skill levels (0–10), weekly study hours, budget constraints, or natural language query.

2. **Validation**:
   - `app.py` checks incoming JSON schema, sanitizes search strings, and enforces default values if optional parameters are omitted.

3. **Course Database**:
   - Queries `data/courses_db.py` filtering by skill tags, provider, pricing category, and prerequisite flags.

4. **Skill Gap Analysis**:
   - Compares user proficiency against target role benchmarks defined in `data/career_roles.py`:
     $$\text{Readiness \%} = \frac{\sum \text{UserSkillScore}}{\sum \text{TargetBenchmark}} \times 100$$

5. **Prompt Engineering & LLM Execution**:
   - Constructs a structured system prompt containing catalog context and user profile.
   - Dispatches request to `https://api.openai.com/v1/chat/completions` using `gpt-4o-mini`.
   - On error or missing key, falls back seamlessly to internal heuristic engine.

6. **Recommendation Engine**:
   - Groups matching courses into a progressive **4-Phase Learning Path**:
     - *Phase 1: Foundations*
     - *Phase 2: Core Competencies*
     - *Phase 3: Applied Projects*
     - *Phase 4: Capstone & Career Prep*

7. **Final Output**:
   - Renders interactive course grid, video modal, and roadmap visualization on the client UI.
