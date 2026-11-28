from fastapi import Request

from app.services.harness import AgentHarness


def get_harness(request: Request) -> AgentHarness:
    return request.app.state.harness

