from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    activity: str = Field(..., examples=["Study"])
    focus_level: int = Field(..., ge=0, le=10)
    distraction_level: int = Field(..., ge=0, le=10)
    time_of_day: str = Field(..., examples=["Night"])


class AnalyzeResponse(BaseModel):
    recommendation: str
    score: int
    reason: str
