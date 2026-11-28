import asyncio

from app.domain.models import AgentRequest, ModelResult


class MockProvider:
    """Local provider for smoke tests and harness development."""

    async def invoke(self, request: AgentRequest) -> ModelResult:
        await asyncio.sleep(0)
        return ModelResult(content=f"Mock agent: {request.prompt}", stop_reason="end_turn")

