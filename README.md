# ⚡ AI PIM System - KILOWOTT Hack-AI-thon Submission

## 🎯 Project Overview & Scope
This project is a modern, responsive Product Information Management (PIM) system designed to integrate seamlessly with WooCommerce. The scope of this prototype focuses on real-time data synchronization, catalog visualization, and leveraging Agentic AI to enrich product data without leaving the dashboard. 

The architecture is built with pure Vanilla JavaScript, HTML5, and CSS3 to ensure zero external dependencies and maximum execution speed, combined with Chart.js for enterprise-grade data visualization.

## ✨ Key Features
* **WooCommerce REST API Integration:** Fetches and synchronizes live product catalogs, categories, and pricing.
* **Graceful Degradation (Fallback Engine):** If the WooCommerce API is unreachable or keys are missing, the system automatically injects a highly realistic mock dataset to ensure the UI and analytics remain functional for demonstration purposes.
* **Dual-Layer Analytics:** Features both item-count distribution (Bar Chart) and inventory dollar-value distribution (Doughnut Chart) using Chart.js.
* **Integrated Test Suite:** A custom-built, in-browser automated testing console that runs both Unit Tests (data integrity) and E2E Tests (DOM manipulation, search filtering, theme toggling).
* **Premium UI/UX:** Implements CSS variables for a flawless Dark/Light mode toggle, glassmorphism UI elements, and responsive CSS Grid layouts.

## 🤖 Strategic AI Use & Agentic AI
AI was leveraged strategically throughout this project as an **accelerator**, not a crutch:
1. **Agentic Feature (The SEO Optimizer):** I implemented an "AI Enhance" agent directly into the product data table. This allows users to generate high-converting, context-aware SEO descriptions for specific products and categories with a single click, demonstrating AI's power to actively manage and enrich PIM data.
2. **Codebase Generation:** AI was utilized to rapidly scaffold the Chart.js visual configurations and generate the boilerplate for the custom in-browser E2E testing suite, allowing me to focus on business logic and API integration within the tight time constraints.
3. **Problem Solving:** AI was used to debug asynchronous API fetch states and optimize DOM manipulation performance (batching HTML string injections rather than iterative rendering).

## 📌 Assumptions Made
* **Read-Only Scope:** For this 4-hour hackathon, the scope is restricted to pulling and visualizing data (GET requests). Pushing updates (PUT/POST) back to WooCommerce is designated for V2.
* **API Structure:** The system assumes the standard WooCommerce v3 REST API JSON schema.
* **AI Agent Simulation:** Because live LLM API keys (like OpenAI) were not provided/feasible to secure within the time limit, the frontend simulates the asynchronous latency and contextual response generation of an AI agent to demonstrate the UX/UI flow.

## 🚀 Operational Details (How to Run)
This is a zero-build-step application.
1. Extract the project folder.
2. Open `index.html` in any modern web browser (Chrome/Edge/Firefox recommended).
3. **To connect live data:** Open `script.js` and replace `WOO_URL`, `CONSUMER_KEY`, and `CONSUMER_SECRET` with valid WooCommerce credentials.
4. **To view tests:** Click the "🧪 Run Tests" button in the top navigation bar to execute the automated suite.