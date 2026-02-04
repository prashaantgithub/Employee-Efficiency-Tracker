# Intelligent Employee Productivity & Behavior Analytics Platform

This enterprise-grade SaaS platform provides data-driven insights into employee productivity, well-being, and work patterns. Using a lightweight, privacy-focused desktop agent and a sophisticated AI backend, the system transforms raw work activity metadata into actionable analytics, helping organizations optimize efficiency, prevent burnout, and support their teams in a modern, hybrid-work environment.

---

### ➤ Core Features

-   **Role-Based Access Control:** Separate, tailored dashboards and permissions for Company Admins, Team Leads, and Employees.
-   **Lightweight Desktop Agent:** A non-intrusive agent (built with Electron.js) that captures work metadata—**not keystrokes or screen content**—to ensure privacy.
-   **Offline Tracking:** The agent stores data locally when offline and automatically syncs with the server once an internet connection is restored, ensuring no data is lost.
-   **AI-Powered Analytics:** The backend uses machine learning models (XGBoost, Isolation Forest) to calculate productivity scores, identify burnout risks, and detect anomalies in work patterns.
-   **Centralized Settings Management:** Company Admins can define default working hours, days, and lunch breaks, with the flexibility for teams to have their own custom schedules.
-   **Comprehensive Team Management:** Admins can create teams, add or remove members, and assign team leads through an intuitive UI.
-   **Real-time Dashboards:** All data is processed and visualized in real-time, providing up-to-the-minute insights on individual, team, and company-wide performance.

---

### ➤ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React.js, Tailwind CSS | A modern, responsive web interface for dashboards and management. |
| **Backend** | Python, FastAPI | A high-performance, asynchronous API for data processing and ML inference. |
| **Database** | SQLite | A simple, file-based database for portability and ease of setup. |
| **Desktop Agent** | Electron.js | A cross-platform agent for tracking activity on employee machines. |
| **Machine Learning**| Scikit-learn, XGBoost | Python libraries for training and deploying productivity and behavior models. |

---

### ➤ Getting Started

#### Prerequisites
-   Node.js (v16+) and npm
-   Python (v3.10+) and pip
-   Git

#### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/prashaantgithub/Employee-Efficiency-Tracker.git
    cd Employee-Efficiency-Tracker
    ```

2.  **Setup the Backend:**
    ```bash
    cd backend
    pip install -r requirements.txt
    python run.py
    ```
    The backend server will start on `http://localhost:8000`.

3.  **Setup the Frontend:** (Open a new terminal)
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    The frontend development server will start on `http://localhost:3000` (or the next available port).

4.  **Setup the Desktop Agent:** (Open a third terminal)
    ```bash
    cd agent
    npm install
    npm start
    ```
    The agent's login window will appear on the desktop.

---

### ➤ Project Structure

The project is organized into three main modules: `backend`, `frontend`, and `agent`.

```text
EET/
├── backend/
│   ├── app/
│   │   ├── core/         # Config, Database, Security
│   │   ├── models/       # SQLAlchemy DB Models
│   │   ├── schemas/      # Pydantic Schemas
│   │   ├── routers/      # API Endpoints (FastAPI Routers)
│   │   ├── services/     # ML Engine & Scoring Logic
│   │   └── main.py       # Main FastAPI Application
│   ├── ml_models/        # Saved/Trained .pkl Models
│   └── run.py            # Script to run the backend server
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable React Components
│   │   ├── context/      # Auth Context for State Management
│   │   ├── pages/        # Main Dashboard Pages
│   │   └── services/     # API Service Layer (Axios)
│   └── vite.config.js    # Vite Configuration
└── agent/
    ├── src/
    │   ├── collectors/   # Activity & Idle Time Collectors
    │   ├── store/        # Local Storage Management
    │   ├── utils/        # Sync Logic
    │   ├── main.js       # Electron Main Process
    │   └── login.html    # Agent's Login UI
    └── package.json
