from typing import Protocol

from app.domain.models import AgentRequest, ModelResult


class AgentBackend(Protocol):
    async def invoke(self, request: AgentRequest) -> ModelResult: ...

