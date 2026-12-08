from datetime import datetime
from typing import List, TYPE_CHECKING
from sqlalchemy import String, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base

if TYPE_CHECKING:
    from app.models.mission import MissionProgress
    from app.models.algorithm_run import AlgorithmRun
    from app.models.benchmark import BenchmarkExperiment


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    level: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    total_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    mission_progress: Mapped[List["MissionProgress"]] = relationship(
        "MissionProgress",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    algorithm_runs: Mapped[List["AlgorithmRun"]] = relationship(
        "AlgorithmRun",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    benchmark_experiments: Mapped[List["BenchmarkExperiment"]] = relationship(
        "BenchmarkExperiment",
        back_populates="user",
        cascade="all, delete-orphan",
    )
