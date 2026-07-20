# FactoryVision AI

FactoryVision AI is a production-ready, enterprise-scale platform for automated factory safety monitoring. 
It uses YOLO11 computer vision and a modern Next.js dashboard to detect and log PPE compliance violations in real-time.

## Features
- **Real-Time PPE Detection:** Detects helmets, gloves, and safety vests.
- **Automated Incident Logging:** Captures frames and logs violations with timestamp, risk level, and worker IDs to a SQLite database.
- **Live Dashboard:** Real-time metrics streaming and live incident visualization.
- **Analytics & Reporting:** Generates dynamic safety charts and exports incident logs in CSV/PDF.

## Tech Stack
- **Frontend:** Next.js 16, React 19, TypeScript, TailwindCSS, Recharts.
- **Backend:** FastAPI, Python 3.10, SQLite, YOLO (Ultralytics), OpenCV.

---

## 🚀 Quick Start (Docker Deployment)

The fastest and most reliable way to run the platform is using Docker Compose.

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd FactoryVision-AI

# 2. Build and start the containers
docker-compose up --build -d

# 3. Access the Application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Swagger Docs: http://localhost:8000/docs
```

## 💻 Manual Installation

### Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Start the FastAPI server
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install

# Run the development server
npm run dev

# Or build for production
npm run build
npm start
```

## Project Architecture
```
FactoryVision-AI/
├── backend/
│   ├── app/
│   │   ├── api/        # FastAPI routes
│   │   ├── database/   # SQLite models and init
│   │   ├── schemas/    # Pydantic validation schemas
│   │   └── services/   # Business logic (YOLO Inference, Analytics)
│   ├── models/         # YOLO model weights (best.pt)
│   └── storage/        # Captured incident images
├── frontend/
│   ├── app/            # Next.js App Router Pages
│   ├── components/     # React UI Components
│   └── lib/            # API wrappers and utilities
├── docker-compose.yml
└── .env.example
```
