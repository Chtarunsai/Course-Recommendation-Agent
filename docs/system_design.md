# System Design Document

## 1. Overview
CoursePulse AI is designed as a modular, privacy-preserving Single Page Web Application (SPA) backed by a lightweight Python REST API server. The system decouples presentation, recommendation heuristics, and conversational LLM logic.

---

## 2. Core Modules Architecture

### A. Presentation & Client State Layer (`templates/index.html`, `static/js/app.js`)
- **State Management**: Reactive in-memory state object (`appState`) tracking `userProfile`, `onboardingStep`, `chatMessages`, `courses`, and `comparedCourseIds`.
- **View Router**: Client-side view switcher toggling visible `<section>` containers without page reloads.

### B. Security & Cryptography Module (`static/js/crypto.js`, `services/crypto_vault.py`)
- **Key Derivation**: Uses `PBKDF2-SHA256` with 100,000 iterations to derive a key from user passphrases.
- **Payload Cipher**: Encrypts and decrypts state snapshots using `AES-256-GCM` with a random 12-byte initialization vector (`IV`).

### C. Recommendation & Scoring Engine (`services/recommendation_engine.py`)
- **Attribute Weighting**:
  - Skill Gap Match: 45% weight
  - Weekly Availability Constraint: 20% weight
  - Budget Preference Match: 20% weight
  - Learning Format Alignment: 15% weight
- **Phase Allocation Logic**: Maps recommended courses into 4 progressive tiers based on difficulty ratings and prerequisite dependencies.

### D. Conversational AI Advisor Engine (`services/ai_advisor.py`)
- **OpenAI Integration**: Dispatches formatted system context and user queries to `https://api.openai.com/v1/chat/completions` using model `gpt-4o-mini`.
- **Resilient Fallback**: Uses regex intent matching and token frequency scoring when API key is unavailable or rate-limited.
