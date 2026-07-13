from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import get_settings
from app.core.logging import get_logger
from typing import Optional

logger = get_logger(__name__)

_client: Optional[AsyncIOMotorClient] = None


async def connect_db() -> None:
    global _client
    settings = get_settings()
    _client = AsyncIOMotorClient(settings.mongodb_uri)
    # Ping to verify connection
    await _client.admin.command("ping")
    logger.info("MongoDB connected successfully")


async def close_db() -> None:
    global _client
    if _client:
        _client.close()
        logger.info("MongoDB connection closed")


def get_database() -> AsyncIOMotorDatabase:
    if _client is None:
        raise RuntimeError("Database not initialized. Call connect_db() first.")
    settings = get_settings()
    return _client[settings.mongodb_db_name]
