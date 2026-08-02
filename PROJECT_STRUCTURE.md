# Project Directory Structure

```
Course Recommendation Agent/
│
├── app.py                      # Main Flask application & REST API routes
├── requirements.txt            # Python dependencies (Flask, Cryptography, python-dotenv)
├── .env.example                # Environment variable configuration template
├── .gitignore                  # Git exclude patterns
├── README.md                   # Core project documentation & setup guide
├── ARCHITECTURE.md             # System architecture & data flow diagrams
├── TRADEOFF_NOTES.md           # Engineering decision rationale & trade-offs
├── PROJECT_STRUCTURE.md        # File & directory index (this file)
├── CONTRIBUTING.md             # Developer contribution guidelines
├── CHANGELOG.md                # Release version history
├── LICENSE                     # MIT Open Source License
│
├── data/                       # In-memory datasets & data models
│   ├── career_roles.py         # Target career roles & benchmark skill requirements
│   ├── courses_db.py           # Curated database of 20+ top-tier courses & YouTube videos
│   └── sample_prompts.py       # Pre-configured prompt templates for quick evaluation
│
├── services/                   # Core business logic & AI engines
│   ├── ai_advisor.py           # Conversational AI assistant & OpenAI GPT engine
│   ├── recommendation_engine.py# Matching engine & 4-phase learning roadmap generator
│   └── crypto_vault.py         # Server-side verification for client E2EE payloads
│
├── static/                     # Frontend static assets
│   ├── css/
│   │   └── styles.css          # Obsidian Glassmorphism custom design system
│   └── js/
│       ├── app.js              # State management, SPA navigation, live sliders & DOM logic
│       └── crypto.js           # Client-side Web Crypto API (AES-256-GCM + PBKDF2)
│
├── templates/
│   └── index.html              # Main Single-Page Application (SPA) HTML layout
│
├── docs/                       # Comprehensive technical documentation
│   ├── system_design.md        # System design breakdown
│   ├── workflow.md             # End-to-end user & diagnostic workflows
│   ├── api_flow.md             # REST API endpoint request/response specs
│   ├── future_scope.md         # Planned feature roadmap
│   └── GITHUB_METADATA.md      # Repository tags, topics & summary descriptions
│
├── sample_inputs/              # 5 Realistic student profile JSON inputs
│   ├── ai_engineer.json
│   ├── data_scientist.json
│   ├── full_stack_developer.json
│   ├── cybersecurity_engineer.json
│   └── product_manager.json
│
└── sample_outputs/             # 5 Corresponding AI recommendation JSON outputs
    ├── ai_engineer_output.json
    ├── data_scientist_output.json
    ├── full_stack_developer_output.json
    ├── cybersecurity_engineer_output.json
    └── product_manager_output.json
```

---

## File Responsibilities Breakdown

### Core Server
- **`app.py`**: Initializes the Flask HTTP server, registers API routes (`/api/recommend`, `/api/advisor`, `/api/courses`, `/api/vault/verify`), and handles request/response serialization.

### Services Layer
- **`services/recommendation_engine.py`**: Executes multi-attribute heuristic scoring (skill gap calculation, hours constraints, budget filtering) and orders courses into a 4-phase learning path.
- **`services/ai_advisor.py`**: Handles conversational intent detection, OpenAI API communication (`gpt-4o-mini`), and local fallback responses.
- **`services/crypto_vault.py`**: Verifies cryptographic checksums and encryption headers sent by the client.

### Data Layer
- **`data/courses_db.py`**: Contains curated metadata for Coursera, Udemy, Google, Harvard/edX, and YouTube video courses (including YouTube embed URLs).
- **`data/career_roles.py`**: Defines standard skill benchmark profiles for AI Engineers, Data Scientists, Web Developers, etc.

### Client Interface
- **`templates/index.html`**: Single Page Application structure containing the AI Advisor Chat, Course Explorer grid, Skill Gap Matrix, AI Roadmap view, Learner Dashboard, and Student History Ledger modal.
- **`static/js/app.js`**: Controls client-side reactive rendering, live slider calculations, platform pills filter, YouTube modal video playback, and chat state management.
- **`static/js/crypto.js`**: Generates client-side encryption keys using `PBKDF2` and encrypts sensitive state data with `AES-256-GCM`.
