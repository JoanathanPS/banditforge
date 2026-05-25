# BanditForge 🎰🧠

**BanditForge** is a premium, interactive Multi-Armed Bandit (MAB) simulator and educational SaaS platform. It visualizes how reinforcement learning algorithms solve the classic **Exploration-Exploitation dilemma** in real-time online advertising. 

Whether you are a marketer, data scientist, or student, BanditForge provides a stunning arena to compare state-of-the-art probabilistic algorithms against traditional A/B testing approaches.

---

## 🚀 Key Features

* **Side-by-Side Algorithm Arena**: Run up to 5 classic algorithms (Random Baseline, Epsilon-Greedy, UCB1, Thompson Sampling, Softmax) concurrently in the exact same environment to guarantee fair comparison.
* **Real-time Visualization**: High-performance animated Recharts tracking Cumulative Reward and Cumulative Regret dynamically.
* **Algorithm Insights**: A live "Algorithm Thinking" panel that logs the mathematical reasoning behind every single ad selection in real-time.
* **Post-Simulation Analysis**: Deep-dive analytics, including Ad Selection Frequency, CTR convergence, and AI-generated dynamic text summaries based on the winner/loser.
* **Scenario Library**: Instantly load predefined, realistic testing paradigms (e.g., E-Commerce, News, Startups) with hidden CTR variances.
* **Data Export & Persistence**: Save/Load your simulations automatically via `localStorage`. Export your results instantly to a raw CSV or a professional PDF report.

---

## 📸 Screenshots

*(Add screenshots here)*
* `[Screenshot 1]`: The Dashboard displaying high-level KPI metrics (Impressions, Regret).
* `[Screenshot 2]`: The Live Simulation Arena showing the Recharts graphs and Algorithm Insight panel.
* `[Screenshot 3]`: The Campaign Wizard showing True CTR sliders.

---

## 🛠️ Architecture Overview

The application is built using a modern React 19 stack:
* **Framework**: React 19 + Vite
* **Styling**: Tailwind CSS + Shadcn/ui (Radix UI primitives)
* **Animations**: Framer Motion
* **State Management**: Zustand (with Persist Middleware)
* **Data Visualization**: Recharts
* **Math/Logic Engine**: Deterministic seeded PRNG (`mulberry32`) ensures reproducible simulations, generating a strict boolean reward matrix upfront so every algorithm faces identical stochastic conditions.

---

## 💻 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/banditforge.git
   cd banditforge
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

---

## 🌍 Deployment Instructions

BanditForge is completely client-side and can be deployed easily to any static hosting provider.

### Vercel (Recommended)
1. Push your code to a GitHub repository.
2. Log into Vercel and click "Add New Project".
3. Select your repository.
4. Vercel will automatically detect Vite. Click **Deploy**.

### Netlify
1. Push your code to a GitHub repository.
2. Log into Netlify and click "Add new site" -> "Import an existing project".
3. Select your repository.
4. Set the Build Command to `npm run build` and the Publish directory to `dist`.
5. Click **Deploy Site**.

---

## 🔮 Future Enhancements
* **Contextual Bandits**: Implement LinUCB to factor in user-specific features (device, location, time of day).
* **Non-Stationary Environments**: Allow the True CTR of an ad to drift or change suddenly during the simulation to test algorithmic adaptability.
* **Backend Integration**: Add a Node.js/PostgreSQL backend to allow users to authenticate and share links to their custom scenarios.

---
*Built with ❤️ for the love of Reinforcement Learning.*
