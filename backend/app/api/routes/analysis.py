from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.mongodb import get_database
from app.db.repository import save_analysis, get_analysis_by_id, get_analysis_history, delete_analysis
from app.models.analysis import AnalysisResult
from app.schemas.analysis import AnalysisResponse, HistoryItem
from app.services.file_parser import extract_text
from app.services.ai_service import analyze_resume
from app.core.logging import get_logger
from datetime import datetime

logger = get_logger(__name__)
router = APIRouter(prefix="/analysis", tags=["analysis"])


def get_db() -> AsyncIOMotorDatabase:
    return get_database()


@router.post("/", response_model=AnalysisResponse, status_code=201)
async def create_analysis(
    resume: UploadFile = File(..., description="Resume file (PDF, DOCX, or TXT)"),
    job_description: str = Form(..., min_length=50),
    job_title: str = Form(..., min_length=2),
    company: str = Form(default=""),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Upload a resume and job description to get an AI-powered match analysis."""
    logger.info(f"Analysis request — job: {job_title} @ {company or 'unknown'}")

    # 1. Extract text from uploaded resume
    resume_text = await extract_text(resume)
    if len(resume_text.strip()) < 100:
        raise HTTPException(status_code=422, detail="Resume text is too short to analyze.")

    # 2. Run AI analysis
    try:
        ai_result = await analyze_resume(resume_text, job_description)
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e))

    # 3. Build model and persist
    analysis = AnalysisResult(
        job_title=job_title,
        company=company or None,
        resume_filename=resume.filename or "resume",
        match_score=float(ai_result["match_score"]),
        overall_verdict=ai_result["overall_verdict"],
        strengths=ai_result["strengths"],
        gaps=ai_result["gaps"],
        suggestions=ai_result["suggestions"],
        keywords_matched=ai_result["keywords_matched"],
        keywords_missing=ai_result["keywords_missing"],
        created_at=datetime.utcnow(),
    )

    inserted_id = await save_analysis(db, analysis)

    return AnalysisResponse(
        id=inserted_id,
        **analysis.model_dump(exclude={"id"}),
    )


@router.get("/history", response_model=list[HistoryItem])
async def list_history(
    limit: int = 20,
    skip: int = 0,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Retrieve paginated analysis history."""
    docs = await get_analysis_history(db, limit=limit, skip=skip)
    return [
        HistoryItem(
            id=d["_id"],
            job_title=d["job_title"],
            company=d.get("company"),
            match_score=d["match_score"],
            overall_verdict=d["overall_verdict"],
            resume_filename=d["resume_filename"],
            created_at=d["created_at"],
        )
        for d in docs
    ]


@router.get("/{analysis_id}", response_model=AnalysisResponse)
async def get_analysis(
    analysis_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Retrieve a specific analysis by ID."""
    doc = await get_analysis_by_id(db, analysis_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return AnalysisResponse(
        id=doc["_id"],
        job_title=doc["job_title"],
        company=doc.get("company"),
        match_score=doc["match_score"],
        overall_verdict=doc["overall_verdict"],
        strengths=doc["strengths"],
        gaps=doc["gaps"],
        suggestions=doc["suggestions"],
        keywords_matched=doc["keywords_matched"],
        keywords_missing=doc["keywords_missing"],
        resume_filename=doc["resume_filename"],
        created_at=doc["created_at"],
    )


@router.delete("/{analysis_id}", status_code=204)
async def remove_analysis(
    analysis_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Delete an analysis record."""
    deleted = await delete_analysis(db, analysis_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Analysis not found.")
