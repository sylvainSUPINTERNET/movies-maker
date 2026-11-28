import logging

from app.domain.models import AgentRequest, AgentRun
from app.domain.ports import AgentBackend

logger = logging.getLogger(__name__)


class AgentHarness:
    """Translate backend results into the service's run format."""

    def __init__(self, *, provider: AgentBackend) -> None:
        self._provider = provider

    async def run(self, request: AgentRequest) -> AgentRun:
        try:
            result = await self._provider.invoke(request)
            return AgentRun(
                status="completed",
                output=result.content,
                steps=result.steps,
                metadata={**request.metadata, "stop_reason": result.stop_reason},
            )
        except Exception as exc:
            logger.exception("Agent run failed")
            return AgentRun(
                status="failed",
                steps=0,
                error=str(exc),
                metadata=request.metadata,
            )
