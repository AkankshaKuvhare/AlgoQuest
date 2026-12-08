from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class MissionBase(BaseModel):
    title: str
    description: str
    category: str
    difficulty: str
    text_data: str
    pattern: str
    algorithm_hint: Optional[str] = None


class MissionCreate(MissionBase):
    pass


class MissionResponse(MissionBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MissionProgressBase(BaseModel):
    mission_id: int
    completed: bool = False
    score: int = 0
    attempts: int = 0


class MissionProgressResponse(MissionProgressBase):
    id: int
    user_id: int
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
