from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.api.dependencies import get_harness
from app.domain.models import AgentRequest, AgentRun
from app.services.harness import AgentHarness

router = APIRouter(prefix="/runs", tags=["runs"])


@router.post("", response_model=AgentRun, status_code=status.HTTP_200_OK)
async def create_run(
    payload: AgentRequest,
    harness: Annotated[AgentHarness, Depends(get_harness)],
) -> AgentRun:
    return await harness.run(payload)

