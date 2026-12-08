from datetime import datetime
from typing import List, Optional, TYPE_CHECKING
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class BenchmarkExperiment(Base):
    __tablename__ = "benchmark_experiments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    dataset_type: Mapped[str] = mapped_column(String(50), nullable=False)
    text_size: Mapped[int] = mapped_column(Integer, nullable=False)
    pattern_size: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    user: Mapped[Optional["User"]] = relationship(
        "User",
        back_populates="benchmark_experiments",
    )
    results: Mapped[List["BenchmarkResult"]] = relationship(
        "BenchmarkResult",
        back_populates="experiment",
        cascade="all, delete-orphan",
    )


class BenchmarkResult(Base):
    __tablename__ = "benchmark_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    experiment_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("benchmark_experiments.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    algorithm: Mapped[str] = mapped_column(String(100), nullable=False)
    execution_time: Mapped[float] = mapped_column(Float, nullable=False)
    comparisons: Mapped[int] = mapped_column(Integer, nullable=False)
    shifts: Mapped[int] = mapped_column(Integer, nullable=False)
    matches: Mapped[int] = mapped_column(Integer, nullable=False)

    # Relationship
    experiment: Mapped["BenchmarkExperiment"] = relationship(
        "BenchmarkExperiment",
        back_populates="results",
    )
