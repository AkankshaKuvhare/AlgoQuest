import logging
import sys
from sqlalchemy import text
from app.database.base import Base
from app.database.session import engine
from app.core.config import settings
import app.models  # noqa: F401

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger(__name__)


def init_db() -> bool:
    """
    Initializes database schema by creating all tables registered on SQLAlchemy Base metadata.
    Returns True if successful, False otherwise.
    """
    logger.info("Initializing database schema for Pattern Quest...")
    logger.info("Target URI: %s", settings.SQLALCHEMY_DATABASE_URI.split("@")[-1])

    try:
        # Test connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("Successfully connected to the database server.")

        # Create all tables
        Base.metadata.create_all(bind=engine)
        created_tables = list(Base.metadata.tables.keys())
        logger.info("Database tables initialized successfully: %s", created_tables)
        return True

    except Exception as exc:
        logger.error("Database initialization failed: %s", exc)
        logger.info("\n=== PostgreSQL Connection Troubleshooting ===")
        logger.info("1. Ensure PostgreSQL service is active on %s:%s", settings.POSTGRES_SERVER, settings.POSTGRES_PORT)
        logger.info("2. Check credentials in backend/.env (POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB)")
        logger.info("3. Ensure database '%s' exists, or create it using: CREATE DATABASE %s;", settings.POSTGRES_DB, settings.POSTGRES_DB)
        logger.info("4. Or supply a complete DATABASE_URL in backend/.env")
        logger.info("==============================================\n")
        return False


if __name__ == "__main__":
    success = init_db()
    if not success:
        sys.exit(1)
