from typing import Any, Literal
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class AgentRequest(BaseModel):
    prompt: str = Field(min_length=1)
    system_prompt: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class AgentRun(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    status: Literal["completed", "failed"]
    output: str | None = None
    steps: int = 0
    error: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class ModelResult(BaseModel):
    """Normalized result of an agent invocation."""

    content: str
    steps: int = 1
    stop_reason: str | None = None

