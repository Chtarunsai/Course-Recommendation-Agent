# CoursePulse AI – AI Powered Course Recommendation Agent 🚀

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0+-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

**CoursePulse AI** is a full-stack, privacy-first **AI Powered Course Recommendation Agent** that analyzes a student's educational background, current skills, career goals, learning preferences, and available study time to generate personalized 4-phase learning roadmaps. 

The agent recommends courses in optimal prerequisite order, explains why each course is suggested, identifies missing prerequisite skills, estimates total learning completion timelines, and provides conversational career guidance.

---

## 📸 Sample Screenshots

| Feature | Description |
| :--- | :--- |
| **🤖 AI Advisor Chat** | Interactive onboarding chat collecting student profile & generating dynamic course picks |
| **🎯 Skill Gap Matrix** | Live sliders recalculating career readiness score rings (0-100%) against target benchmarks |
| **🗺️ 4-Phase AI Roadmap** | Progressive curriculum breakdown (Foundations ➔ Core ➔ Applied Projects ➔ Capstone) |
| **📱 Course Explorer** | 4-column responsive grid with platform filters (*Coursera, Udemy, YouTube, Google*) |
| **▶️ YouTube Video Modal** | Real-time in-app video player for free YouTube courses |
| **📜 Student History** | Verified credential ledger tracking finished courses, dates, & verification IDs |

---

## 🌟 Core Features

### 1. 🤖 Conversational Student Onboarding & AI Chatbot
- **Interactive Onboarding**: Collects student name, qualification (*e.g., B.Tech, BCA, High School*), passout year, and target domain.
- **Hybrid AI Engine**: Driven by OpenAI API (`gpt-4o-mini`) with an automatic offline NLP fallback engine so the app never fails.
- **Embedded Course Cards**: Renders clickable recommendation cards directly below the chat window.

### 2. 🎯 Interactive Skill Gap Diagnostics
- **Career Readiness Score Ring**: Dynamically calculates overall readiness percentage (0–100%) against target industry positions.
- **Live Proficiency Sliders**: Interactive skill sliders (0–10) updating benchmark gap bars in real-time without page reloads.

### 3. 🗺️ 4-Phase Learning Roadmap Generator
- Organizes recommendations into sequential learning stages:
  1. **Phase 1: Foundations & Prerequisites**
  2. **Phase 2: Core Competencies & Deep Dives**
  3. **Phase 3: Applied Hands-on Projects**
  4. **Phase 4: Industry Capstones & Interview Prep**
- Displays estimated weekly duration and prerequisite skill requirements.

### 4. ▶️ YouTube Video Course Integration
- Supports free video courses from **freeCodeCamp, Harvard CS50, Traversy Media, Fireship, and Andrej Karpathy**.
- Plays video lectures directly inside an in-app HTML5 modal player.

### 5. 📜 Student History & Credential Verification Ledger
- Logs completed courses, platform tags, completion dates, pricing status, credential verification IDs (*e.g., `COURSERA-UX-8921A`*), and mastered skill pills.

### 6. 🔐 Zero-Knowledge End-to-End Encryption (E2EE)
- Uses Web Crypto API (`window.crypto.subtle`) with **AES-256-GCM** and **PBKDF2-SHA256** key derivation to encrypt state data in the browser.

---

## 📁 Repository Structure

```
CoursePulse AI/
├── app.py                      # Flask web server & REST API
├── requirements.txt            # Python dependencies
├── .env.example                # Environment variables template
├── TRADEOFF_NOTES.md           # Engineering decision rationale & trade-offs
├── ARCHITECTURE.md             # System architecture & data flow diagrams
├── PROJECT_STRUCTURE.md        # File & directory index
├── CONTRIBUTING.md             # Contribution guidelines
├── CHANGELOG.md                # Release version history
├── LICENSE                     # MIT License
├── data/                       # In-memory datasets & role benchmarks
│   ├── career_roles.py
│   ├── courses_db.py
│   └── sample_prompts.py
├── services/                   # Business logic & AI engines
│   ├── ai_advisor.py
│   ├── recommendation_engine.py
│   └── crypto_vault.py
├── static/                     # Glassmorphic CSS & JS logic
│   ├── css/styles.css
│   └── js/app.js & crypto.js
├── templates/                  # Single Page Application HTML layout
│   └── index.html
├── sample_inputs/              # 5 Student profile test JSON inputs
├── sample_outputs/             # 5 Generated recommendation JSON outputs
└── docs/                       # Comprehensive documentation & API specs
```

---

## 🛠️ Tech Stack

- **Backend**: Python 3.10+, Flask 3.0+, `python-dotenv`, `cryptography`
- **Frontend**: HTML5, Vanilla CSS3 (Obsidian Glassmorphism Theme), ES6+ JavaScript
- **AI/LLM Integration**: OpenAI API (`gpt-4o-mini`) + Native Heuristic NLP Engine
- **Icons**: Lucide Icons
- **Security**: Web Crypto API (`window.crypto.subtle`), AES-256-GCM encryption

---

## ⚡ Quick Start & Installation

### Prerequisites
- Python 3.10 or higher
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/CoursePulse-AI.git
cd CoursePulse-AI
```

### 2. Create & Activate a Virtual Environment
```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Open `.env` and add your OpenAI API Key (optional):
```env
OPENAI_API_KEY=sk-proj-your_openai_api_key_here
```
*(Note: If omitted, CoursePulse AI automatically uses its built-in offline engine).*

### 5. Run the Server
```bash
python app.py
```
Open **`http://127.0.0.1:5000`** in your browser.

---

## 📊 Example Input & Output

### Example Input (`sample_inputs/ai_engineer.json`)
```json
{
  "studentProfile": {
    "name": "Alex Rivera",
    "qualification": "B.Tech Computer Science",
    "passoutYear": "2024",
    "interestedField": "AI & Machine Learning"
  },
  "diagnosticInput": {
    "targetRole": { "id": "ai-engineer", "title": "AI & Machine Learning Engineer" },
    "userSkills": { "Python": 3, "SQL": 2 },
    "weeklyHours": 12
  }
}
```

### Example Output (`sample_outputs/ai_engineer_output.json`)
```json
{
  "student": "Alex Rivera",
  "targetRole": "AI & Machine Learning Engineer",
  "readinessScore": 32,
  "recommendedCourseOrder": [
    { "step": 1, "courseId": "yt-01", "title": "Python for Everybody", "provider": "YouTube" },
    { "step": 2, "courseId": "ai-01", "title": "Machine Learning Specialization", "provider": "Coursera" },
    { "step": 3, "courseId": "ai-02", "title": "Deep Learning Specialization", "provider": "DeepLearning.AI" }
  ],
  "estimatedCompletionTimeline": "5.5 to 6 Months (at 12 hours/week)"
}
```

---

## 🏛️ Design Decisions & Trade-Offs

- **JSON Data Models vs Relational SQL Database**: Chosen to allow zero-configuration setup for code reviewers while achieving sub-millisecond in-memory scoring latency.
- **Hybrid AI Architecture**: Primary LLM execution (`gpt-4o-mini`) paired with deterministic local NLP rules ensures 100% availability even when rate-limited or offline.
- **Client-Side E2EE Cryptography**: Protects user diagnostic data at rest and in transit without requiring heavy database encryption pipelines.

*(For detailed architectural notes, read [TRADEOFF_NOTES.md](TRADEOFF_NOTES.md)).*

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

Built by a Senior AI Engineer & Full-Stack Developer. Contributions and feedback are welcome!
