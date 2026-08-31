# 🥊 Battle Arena — 2D Multiplayer Fighting Game & Online Platform

[![Python](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-5.0-green.svg)](https://www.djangoproject.com/)
[![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas%202D-orange.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![Web Audio API](https://img.shields.io/badge/Web%20Audio-Procedural%20DSP-purple.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)](#license)

Battle Arena is an original, deterministic 2D fighting game and competitive online platform. It features a custom 60 FPS HTML5 Canvas combat engine with frame-exact AABB hitboxes, Web Audio DSP sound synthesis, multi-tier AI agents, and a Django MVT backend supporting ELO ratings, dynamic achievements, daily missions, and match telemetry analytics.

---

## 🏛️ Project Architecture

```
BattleArena/
├── manage.py                          # Django entry point
├── Dockerfile & docker-compose.yml     # Containerized deployment stack
├── requirements.txt & package.json    # Dependency manifests
├── battle_arena_project/              # Core Django settings & Celery configuration
├── apps/
│   ├── accounts/                      # Player Profiles, ELO Ranks, Leveling & Auth
│   ├── game/                          # Characters, Movesets, Stages & Arena Views
│   │   ├── framedata/                 # Frame data matrices for all 16 fighters
│   │   └── lore/                      # Character storylines, dialogues & chronicles
│   ├── combat/                        # Real-time Telemetry, Match Verification & Replays
│   │   ├── netcode/                   # Rollback netcode, snapshots & delta compression
│   │   ├── ai_behavior/               # Behavior trees, utility AI & whiff punishers
│   │   ├── analytics/                 # Telemetry validators, anti-cheat & APM trackers
│   │   └── simulation/                # Deterministic match runner & balance optimizers
│   ├── progression/                   # Achievements, Daily Quests & Forge System
│   │   ├── forge/                     # Weapon enchantments, runes & armor matrix
│   │   └── seasons/                   # Battle pass tiers, contracts & milestone rewards
│   └── leaderboard/                   # Global Rankings, ELO Engine & Tournaments
│       └── tournaments/               # Swiss brackets, double elimination & Glicko-2
├── static/
│   ├── css/                           # Cyberpunk Neo-Arcade UI & 3D tilt cards
│   └── js/
│       ├── engine/                    # Vector2D, Hitbox, Physics & Game Loop
│       ├── audio/                     # Web Audio procedural synthesis & DSP filters
│       ├── vfx/                       # Canvas 2D vector particles, lasers & shaders
│       ├── fighters/                  # Fighter state machine & character subclasses
│       ├── ai/                        # BehaviorTree & FighterAI decision engine
│       └── ui/                        # HUD, Input Display & Training Lab Overlays
├── templates/                         # Modular Django MVT templates
└── tests/                             # Comprehensive Pytest test suite
```

---

## 📦 Dependencies & Prerequisites

### System Requirements
- **Python**: 3.11 or higher
- **Node.js**: 18.x or higher (optional, for asset tooling)
- **Database**: SQLite3 (development default) or PostgreSQL 15+ (production)
- **Cache & Worker**: Redis 7+ and Celery 5.3+

### Python Dependencies
See [requirements.txt](file:///c:/Users/admin/Documents/TrainPlex/BattleArena/requirements.txt):
- `Django>=5.0.0`
- `dj-database-url>=2.1.0`
- `psycopg2-binary>=2.9.9`
- `redis>=5.0.0`
- `celery>=5.3.6`
- `whitenoise>=6.6.0`
- `django-cors-headers>=4.3.1`
- `pytest>=8.0.0`
- `pytest-django>=4.8.0`

---

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Bhola-11/Battle-Arena.git
cd Battle-Arena
```

### 2. Set Up Virtual Environment
```bash
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate
# Copy configuration
cp example.env .env
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
npm install
```

---

## 🔨 Build & Database Setup

### 1. Run Database Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 2. Seed Initial Game Data
Populate fighters (*Ignis, Zephyr, Goliath, Nyx*), stages (*Neo-Tokyo, Zen Dojo, Magma Core, Astral Rift*), achievements, and daily missions:
```bash
python manage.py seed_arena_data
```

### 3. Collect Static Files (Production)
```bash
python manage.py collectstatic --noinput
```

---

## 🚀 Run & Execution

### Development Server
```bash
python manage.py runserver 8000
```
Open **`http://127.0.0.1:8000/`** in your browser.

### Celery Background Workers (Optional for Daily Tasks)
```bash
# Terminal 1: Worker
celery -A battle_arena_project worker --loglevel=info

# Terminal 2: Beat Scheduler
celery -A battle_arena_project beat --loglevel=info
```

### Docker Deployment
```bash
docker-compose up --build
```

---

## 🧪 Testing

Execute the test suite with Pytest:
```bash
pytest
```

---

## 🎮 Gameplay & Controls

| Action | Player 1 | Player 2 (Local 2P) |
| :--- | :--- | :--- |
| **Move Left / Right** | `A` / `D` | `Left Arrow` / `Right Arrow` |
| **Jump** | `W` | `Up Arrow` |
| **Crouch** | `S` | `Down Arrow` |
| **Light Attack** | `F` | `Numpad 4` / `J` |
| **Heavy Attack** | `G` | `Numpad 5` / `K` |
| **Special Move** | `R` (or `S + R`) | `Numpad 6` / `L` |
| **Super Move (100% EX)** | `Space` | `Numpad 0` / `I` |
| **Block** | `C` | `Numpad 1` / `U` |
| **Pause Match** | `P` | `P` |
| **Toggle Hitboxes** | `H` | `H` |

---

## 🔒 License

Proprietary Software. All rights reserved. (C) 2026 TrainPlex Battle Arena Project.
