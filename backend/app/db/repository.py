from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.models.analysis import AnalysisResult
from app.core.logging import get_logger
from typing import Optional

logger = get_logger(__name__)

COLLECTION = "analyses"


async def save_analysis(db: AsyncIOMotorDatabase, analysis: AnalysisResult) -> str:
    doc = analysis.model_dump(by_alias=True, exclude={"id"})
    result = await db[COLLECTION].insert_one(doc)
    logger.info(f"Saved analysis with id={result.inserted_id}")
    return str(result.inserted_id)


async def get_analysis_by_id(db: AsyncIOMotorDatabase, analysis_id: str) -> Optional[dict]:
    if not ObjectId.is_valid(analysis_id):
        return None
    doc = await db[COLLECTION].find_one({"_id": ObjectId(analysis_id)})
    if doc:
        doc["_id"] = str(doc["_id"])
    return doc


async def get_analysis_history(
    db: AsyncIOMotorDatabase, limit: int = 20, skip: int = 0
) -> list[dict]:
    cursor = db[COLLECTION].find(
        {},
        {
            "match_score": 1,
            "job_title": 1,
            "company": 1,
            "overall_verdict": 1,
            "resume_filename": 1,
            "created_at": 1,
        },
    ).sort("created_at", -1).skip(skip).limit(limit)

    results = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)
    return results


async def delete_analysis(db: AsyncIOMotorDatabase, analysis_id: str) -> bool:
    if not ObjectId.is_valid(analysis_id):
        return False
    result = await db[COLLECTION].delete_one({"_id": ObjectId(analysis_id)})
    return result.deleted_count == 1
