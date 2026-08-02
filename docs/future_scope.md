# Future Scope & Development Roadmap

## Planned Features for Future Releases

1. **Vector Embedding Search (RAG)**:
   - Integrate vector database (`pgvector` or `ChromaDB`) with sentence-transformer embeddings to enable semantic search across 10,000+ course syllabi.

2. **Automated Scraping & Live API Sync**:
   - Build background scraper workers (`Celery` / `Redis`) to sync real-time ratings, prices, and discount status directly from Coursera, Udemy, and YouTube Data API v3.

3. **Multi-Tenant User Authentication**:
   - Add OAuth2 login providers (Google, GitHub) with cloud persistence for multi-device cross-synchronization of progress roadmaps.

4. **Interactive Coding Sandbox**:
   - Add embedded Pyodide / WebAssembly Python sandbox directly in the browser so students can practice coding exercises mentioned in recommended courses.

5. **Peer & Mentor Verification**:
   - Enable peer reviews and instructor verification signatures for logged Student History ledger entries.
