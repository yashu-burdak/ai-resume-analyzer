from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    job_description: str = Field(..., min_length=50, description="Full job description text")
    job_title: str = Field(..., min_length=2)
    company: Optional[str] = None


class AnalysisResponse(BaseModel):
    id: str
    job_title: str
    company: Optional[str]
    match_score: float
    overall_verdict: str
    strengths: list[str]
    gaps: list[str]
    suggestions: list[str]
    keywords_matched: list[str]
    keywords_missing: list[str]
    resume_filename: str
    created_at: datetime


class HistoryItem(BaseModel):
    id: str
    job_title: str
    company: Optional[str]
    match_score: float
    overall_verdict: str
    resume_filename: str
    created_at: datetime


class ErrorResponse(BaseModel):
    detail: str
    code: str
