from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ai_logic import analyze_focus_state
from models import AnalyzeRequest, AnalyzeResponse


app = FastAPI(
    title="AI Focus State Controller API",
    description="Utility-based AI agent for selecting the best audio environment.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def healthcheck() -> dict[str, str]:
    return {"status": "ok", "message": "AI Focus State Controller backend is running."}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(payload: AnalyzeRequest) -> AnalyzeResponse:
    result = analyze_focus_state(
        activity=payload.activity,
        focus_level=payload.focus_level,
        distraction_level=payload.distraction_level,
        time_of_day=payload.time_of_day,
    )
    return AnalyzeResponse(
        recommendation=result.recommendation,
        score=result.score,
        reason=result.reason,
    )
