# Pattern Quest: The Algorithm Arena

**Pattern Quest: The Algorithm Arena** is an interactive, game-based learning platform for Data Structures and Algorithms (DAA) designed to help students, developers, and competitive programmers master string matching algorithms through visual execution, comparative benchmark metrics, synchronized 4-way battle races, scoring, and leaderboards.

The arena implements four classical string searching algorithms from scratch:
1. **Naive String Matching** (Brute Force sliding window)
2. **Knuth-Morris-Pratt (KMP)** (Prefix-function / LPS table optimization)
3. **Rabin-Karp Algorithm** (Polynomial rolling hash filtering & collision detection)
4. **Boyer-Moore Algorithm** (Right-to-left scan & Bad Character jump rule)

---

## 🛠 Technology Stack

### Frontend
- **Framework:** React 18
- **Language:** TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **Visualization Engine:** Interactive Step-by-Step Playback Controller with variable speeds (0.25x to 8x)
- **Battle Arena Engine:** Synchronized 4-Way Head-to-Head Race with live step progress, comparative metric tables, and automated winner calculation
- **State Management:** Reactive Stores (`AuthProvider`, `VisualizationProvider`, `BattleProvider`)
- **Icons:** Lucide React

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **ASGI Server:** Uvicorn
- **Algorithm Engine:** Pure Python implementations with step-by-step telemetry
- **Authentication:** JWT (HMAC-SHA256) & Bcrypt password hashing
- **Configuration & Validation:** Pydantic v2 & Pydantic-Settings
- **Database ORM:** SQLAlchemy 2.0 (Type-annotated DeclarativeBase)
- **Database Driver:** Psycopg2-binary

### Database
- **Engine:** PostgreSQL

---

## ⚔️ Battle Arena Feature

Located at [`/battle`](file:///c:/Users/Lenovo/Desktop/DAA_CP/src/pages/BattleArena.tsx) and component folder [`src/components/battle/`](file:///c:/Users/Lenovo/Desktop/DAA_CP/src/components/battle/):

```text
src/components/battle/
├── BattleArena.tsx        # Orchestrates the 4 race cards, winner banner, timeline, and metrics
├── BattleControls.tsx     # Match setup form with text/pattern inputs, presets, and "START BATTLE" button
├── AlgorithmRaceCard.tsx  # Reusable card for each algorithm displaying live progress, metrics, and status
├── BattleMetrics.tsx      # Head-to-head scorecard table comparing execution time, comparisons, and shifts
├── BattleTimeline.tsx     # Global synchronized scrubber, play/pause, step forward/backward, and speed controls
├── WinnerBanner.tsx       # Celebratory victory banner announcing winner and benchmark justification
└── index.ts               # Component barrel
```

### Winner Calculation Criteria:
1. **Primary Criteria:** Lowest backend execution time ($ms$).
2. **Secondary Criteria:** Minimum character comparisons required to complete the search.

---

## 🎬 Frontend Visualization Engine Architecture

Located in [`src/components/visualizer/`](file:///c:/Users/Lenovo/Desktop/DAA_CP/src/components/visualizer/):

```text
src/components/visualizer/
├── AlgorithmArena.tsx       # Master container orchestrating all visualizer panels
├── TextViewer.tsx           # Full target text character grid with dynamic color highlights
├── PatternViewer.tsx        # Pattern character grid with active pointer and LPS/bad-char badges
├── ComparisonPanel.tsx      # Real-time character equality tile comparison (T[i] vs P[j])
├── StepInfoPanel.tsx        # Step counter, active indices (i, j), explanation, and metadata
├── MetricsPanel.tsx         # Live telemetry: comparisons, shifts, matches found, execution time
├── TimelineControls.tsx     # Play/pause, step next/prev, reset, draggable scrubber, speed controls
├── PlaybackController.tsx   # Playback loop controller with keyboard shortcuts (Space, Arrows, R)
├── SpeedSelector.tsx        # Speed multiplier selector (0.25x, 0.5x, 1x, 2x, 4x, 8x)
└── index.ts                 # Export barrel for clean imports
```

---

## 🧮 String Matching Algorithm Engine

Located in [`backend/app/services/algorithms/`](file:///c:/Users/Lenovo/Desktop/DAA_CP/backend/app/services/algorithms/):

| Algorithm | File | Time Complexity (Best / Avg / Worst) | Space Complexity | Specialized Features |
| :--- | :--- | :--- | :--- | :--- |
| **Naive String Matching** | [`naive.py`](file:///c:/Users/Lenovo/Desktop/DAA_CP/backend/app/services/algorithms/naive.py) | $\Omega(n)$ / $\Theta(n)$ / $O(n \cdot m)$ | $O(1)$ | Sequential left-to-right window shift |
| **Knuth-Morris-Pratt (KMP)** | [`kmp.py`](file:///c:/Users/Lenovo/Desktop/DAA_CP/backend/app/services/algorithms/kmp.py) | $\Theta(n + m)$ / $\Theta(n + m)$ / $O(n + m)$ | $O(m)$ | LPS array & prefix construction steps |
| **Rabin-Karp** | [`rabin_karp.py`](file:///c:/Users/Lenovo/Desktop/DAA_CP/backend/app/services/algorithms/rabin_karp.py) | $\Omega(n + m)$ / $\Theta(n + m)$ / $O(n \cdot m)$ | $O(1)$ | Rolling hash updates & spurious hit collision tracking |
| **Boyer-Moore** | [`boyer_moore.py`](file:///c:/Users/Lenovo/Desktop/DAA_CP/backend/app/services/algorithms/boyer_moore.py) | $\Omega(n / m)$ / $\Theta(n / m)$ / $O(n \cdot m)$ | $O(|\Sigma|)$ | Bad character table & right-to-left scanning |

---

## 🔒 API Endpoints

| Method | Endpoint | Description | Request Body | Auth Required |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check | None | No |
| `POST` | `/api/auth/register` | Register challenger profile | `{"username", "email", "password"}` | No |
| `POST` | `/api/auth/login` | Authenticate & retrieve JWT | `{"username", "password"}` | No |
| `GET` | `/api/auth/me` | Current user profile | None | Yes (`Bearer <token>`) |
| `POST` | `/api/algorithm/run` | Execute string matching algorithm | `{"text", "pattern", "algorithm"}` | Optional (saves run to DB if logged in) |

---

## 🚀 Running the Project Locally

### 1. Backend (FastAPI)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- API Docs: `http://127.0.0.1:8000/docs`

### 2. Frontend (React + Vite)
```powershell
npm run dev
```
- Web Application: `http://localhost:3000`
- **Dashboard:** Interactive single-algorithm visualizer playground (`/dashboard`).
- **Battle Arena:** Synchronized 4-way algorithm race (`/battle`).
