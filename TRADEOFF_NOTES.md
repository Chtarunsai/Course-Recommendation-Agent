# Architectural & Engineering Tradeoff Notes

This document provides a technical explanation of the architectural trade-offs, design decisions, and system trade-offs made during the engineering of **CoursePulse AI**.

---

## 1. Storage Choice: In-Memory JSON Database vs SQL (PostgreSQL/SQLite)

### Decision:
In-Memory Python Data Structures + JSON Serialization (`data/courses_db.py`, `data/career_roles.py`).

### Rationale:
* **Zero Infrastructure Overhead**: Allows reviewers and users to clone the repository and run `python app.py` immediately without setting up external database instances, running migration scripts, or managing ORM models.
* **Ultra-Low Latency**: Matching algorithms operate directly on in-memory dictionary objects, achieving sub-millisecond recommendation calculations.
* **Deterministic Testability**: Data fixtures are immutable during runtime execution, making diagnostic evaluation deterministic.

### Tradeoff:
* **Scalability Boundary**: Memory footprints grow linearly with database size. For a catalog > 50,000 courses, a relational database (e.g., PostgreSQL with `pgvector` for embedding searches) would be required.

---

## 2. Interface Selection: Web UI + REST API vs CLI-Only

### Decision:
Flask REST API combined with a responsive Obsidian Glassmorphism single-page web client (`templates/index.html` + `static/js/app.js`).

### Rationale:
* **Visual Diagnostics**: Interactive skill matrix sliders, career readiness score progress rings, and side-by-side course comparison matrices cannot be rendered effectively in a text terminal.
* **Real-Time Video Embedding**: Allows students to play YouTube video lectures directly within the app UI using responsive HTML5 `<iframe>` embeds.
* **API Accessibility**: Exposes REST endpoints (`/api/recommend`, `/api/advisor`, `/api/courses`) that can easily be consumed by mobile apps or third-party extensions.

### Tradeoff:
* **Asset Payload**: Serving static assets requires front-end bundling considerations and browser engine rendering support.

---

## 3. LLM Strategy: Hybrid OpenAI API + Rule-Engine Fallback

### Decision:
Primary OpenAI GPT API (`gpt-4o-mini`) with automatic fallback to a local heuristic NLP engine (`services/ai_advisor.py`).

### Rationale:
* **High Availability & Fault Tolerance**: If the OpenAI API key is missing, network access is offline, or rate limits (`HTTP 429`) occur, the application seamlessly falls back to local regex-based topic detection and keyword scoring without crashing.
* **Cost Efficiency**: Simple deterministic queries (e.g., greetings, platform filters) can be answered locally without incurring third-party API token costs.

### Tradeoff:
* **Response Variation**: The local fallback engine uses deterministic templates, whereas GPT produces natural conversational variation.

---

## 4. Security & Cryptography: Client-Side Web Crypto E2EE vs Server-Side Encryption

### Decision:
Client-Side End-to-End Encryption using Web Crypto API (`window.crypto.subtle`) with `AES-256-GCM` and `PBKDF2-SHA256`.

### Rationale:
* **Zero-Knowledge Privacy**: User search queries, qualification status, and learning preferences are encrypted before leaving the client browser.
* **Server Non-Repudiation**: The backend Flask server processes queries in memory without persisting plaintext user logs.

---

## 5. Known Limitations & Future Scope

1. **Course Catalog Size**: Currently features 20+ hand-curated top-tier courses across 7 domains.
2. **Authentication**: Uses local browser-based cryptographic keys instead of multi-tenant OAuth2 (Google/GitHub Auth).
3. **Automated Scraping**: Course metadata is updated via static Python models rather than live background web scrapers.
