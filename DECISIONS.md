Design Decisions

1. Why this ingestion strategy over the obvious alternative?

The original Investment Research Agent uses a search-based approach to collect company information from multiple sources. I chose this over directly scraping individual websites because investment information changes frequently and comes from different sources.

Direct scraping also depends heavily on a website's page structure, so even a small change to a website can break the scraper. Search-based retrieval is more flexible because it can gather relevant information from different sources.

For this submission, I focused on the frontend experience. The original project contains the required research and backend functionality, while this version is a frontend-focused extension with an improved responsive UI and additional interactions.

2. One trade-off I made under the time limit

Because of the limited time, I prioritized the frontend instead of reconnecting and deploying the complete backend pipeline.

I focused on making the landing page and research flow polished, responsive, interactive, and reliable. I also added a clear backend-unavailable state so the application still has a complete user flow without depending on a live backend.

With a full week, I would reconnect the existing backend, integrate live research results into the frontend, improve loading and error handling, and test the complete flow with real company searches.

3. Where did I use AI tools, and what did I personally verify or change?

I used AI tools mainly to speed up frontend development, generate and refine React components, improve UI styling, and help with debugging and code organization.

I personally reviewed the generated code, tested the application locally, checked the navigation and user flow, and verified the responsive behavior. I also removed functionality that was not required for this submission, including the results dashboard and live backend pipeline, and replaced it with a backend-unavailable state.

I ran the production build with `npm run build` and verified that the project builds successfully without compilation errors. The final design, functionality, and submitted code were reviewed and adjusted by me rather than being submitted directly from AI output.
