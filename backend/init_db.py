"""
Convenience CLI script to initialize the database tables.
Usage:
    python init_db.py
"""
import sys
from pathlib import Path

# Ensure the backend directory is in sys.path
sys.path.insert(0, str(Path(__file__).parent))

from app.database.init_db import init_db

if __name__ == "__main__":
    success = init_db()
    if not success:
        sys.exit(1)
