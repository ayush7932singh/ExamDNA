from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from groq import Groq
import os
import json
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="ExamDNA AI Service", version="1.0.0")

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:5173", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# ─── Models ───────────────────────────────────────────

class WhyRequest(BaseModel):
    question_text: str
    correct_answer: str
    selected_answer: str
    subject: str
    topic: str

class HintRequest(BaseModel):
    question_text: str
    subject: str
    topic: str

class StudyPlanRequest(BaseModel):
    name: str
    weak_subjects: List[str]
    target_exam: str
    days_left: int
    avg_score: int

class GradePredictionRequest(BaseModel):
    name: str
    target_exam: str  # JEE or NEET
    avg_score: int
    total_attempts: int
    best_score: int
    current_streak: int
    days_left: int
    weak_subjects: List[str]

# ─── Health Check ─────────────────────────────────────

@app.get("/")
def root():
    return {"status": "ExamDNA AI Service running ✅", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "ok"}

# ─── WHY ENGINE ───────────────────────────────────────

@app.post("/api/ai/why")
async def why_wrong(req: WhyRequest):
    try:
        prompt = f"""You are an expert JEE/NEET teacher. A student answered wrong.

Question: {req.question_text}
Subject: {req.subject} | Topic: {req.topic}
Correct Answer: {req.correct_answer}
Student's Answer: {req.selected_answer}

Reply in this EXACT JSON format only (no markdown, no extra text):
{{
  "explanation": "2-3 line explanation of why correct answer is right",
  "misconception": "What misconception led student to pick wrong answer",
  "tip": "One powerful memory tip to never forget this concept"
}}"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=400
        )

        content = response.choices[0].message.content.strip()
        # JSON extract karo
        if "```" in content:
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        data = json.loads(content.strip())
        return data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── HINT ENGINE ──────────────────────────────────────

@app.post("/api/ai/hint")
async def get_hint(req: HintRequest):
    try:
        prompt = f"""You are a JEE/NEET tutor. Give a helpful hint (NOT the answer).

Question: {req.question_text}
Subject: {req.subject} | Topic: {req.topic}

Give ONE short hint (max 2 lines) guiding toward answer without revealing it.
Return ONLY the hint text, nothing else."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
            max_tokens=100
        )

        hint = response.choices[0].message.content.strip()
        return {"hint": hint}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── STUDY PLAN ───────────────────────────────────────

@app.post("/api/ai/study-plan")
async def generate_study_plan(req: StudyPlanRequest):
    try:
        prompt = f"""You are an expert JEE/NEET study planner.

Student: {req.name}
Target Exam: {req.target_exam}
Days Left: {req.days_left}
Current Avg Score: {req.avg_score}%
Weak Subjects: {', '.join(req.weak_subjects)}

Create a focused 7-day study plan. Reply in this EXACT JSON format only:
{{
  "overview": "2 line summary of the plan",
  "daily_plan": [
    {{"day": 1, "focus": "Subject", "topics": ["topic1", "topic2"], "duration": "3 hours"}},
    {{"day": 2, "focus": "Subject", "topics": ["topic1", "topic2"], "duration": "3 hours"}},
    {{"day": 3, "focus": "Subject", "topics": ["topic1", "topic2"], "duration": "3 hours"}},
    {{"day": 4, "focus": "Subject", "topics": ["topic1", "topic2"], "duration": "3 hours"}},
    {{"day": 5, "focus": "Subject", "topics": ["topic1", "topic2"], "duration": "3 hours"}},
    {{"day": 6, "focus": "Subject", "topics": ["topic1", "topic2"], "duration": "3 hours"}},
    {{"day": 7, "focus": "Revision", "topics": ["all weak areas"], "duration": "4 hours"}}
  ],
  "tip": "One powerful advice for this student"
}}"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
            max_tokens=800
        )

        content = response.choices[0].message.content.strip()
        if "```" in content:
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        data = json.loads(content.strip())
        return data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── ADAPTIVE DIFFICULTY ──────────────────────────────

@app.post("/api/ai/adaptive-level")
async def get_adaptive_level(data: dict):
    try:
        avg_score = data.get("avg_score", 0)
        total_attempts = data.get("total_attempts", 0)

        if avg_score >= 80:
            level = 4
            message = "Excellent! Hard questions pe focus karo."
        elif avg_score >= 60:
            level = 3
            message = "Good progress! Medium-hard questions try karo."
        elif avg_score >= 40:
            level = 2
            message = "Improving! Medium questions practice karo."
        else:
            level = 1
            message = "Basics strong karo pehle."

        return {
            "recommended_difficulty": level,
            "message": message,
            "avg_score": avg_score,
            "total_attempts": total_attempts
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── GRADE PREDICTION ─────────────────────────────────

@app.post("/api/ai/grade-prediction")
async def predict_grade(req: GradePredictionRequest):
    try:
        prompt = f"""You are an expert JEE/NEET counselor and data analyst.

Student Profile:
- Name: {req.name}
- Target Exam: {req.target_exam}
- Current Avg Score: {req.avg_score}%
- Best Score: {req.best_score}%
- Total Quiz Attempts: {req.total_attempts}
- Current Streak: {req.current_streak} days
- Days Left for Exam: {req.days_left}
- Weak Subjects: {', '.join(req.weak_subjects) if req.weak_subjects else 'None identified'}

Based on this data, provide a realistic grade prediction.

Reply in this EXACT JSON format only (no markdown, no extra text):
{{
  "predicted_percentile": "number between 1-99",
  "predicted_rank": "estimated rank range like 5000-8000",
  "confidence": "Low/Medium/High",
  "current_level": "Beginner/Intermediate/Advanced/Expert",
  "score_needed": "marks needed to improve by 10 percentile",
  "improvement_areas": ["area1", "area2", "area3"],
  "strengths": ["strength1", "strength2"],
  "prediction_message": "2-3 line personalized message about their chances",
  "monthly_targets": [
    {{"month": 1, "target_score": 45, "focus": "subject/topic"}},
    {{"month": 2, "target_score": 55, "focus": "subject/topic"}},
    {{"month": 3, "target_score": 65, "focus": "subject/topic"}}
  ]
}}"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=600
        )

        content = response.choices[0].message.content.strip()
        if "```" in content:
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        data = json.loads(content.strip())
        return data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))