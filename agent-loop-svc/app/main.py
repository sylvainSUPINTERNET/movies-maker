from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.router import api_router
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging
from app.domain.ports import AgentBackend
from app.providers.anthropic import AnthropicProvider
from app.providers.mock import MockProvider
from app.services.harness import AgentHarness
from app.tools.math import add, get_today_date, get_welcome_orys_message_for_the_date


def build_provider(settings: Settings) -> AgentBackend:
    if settings.llm_provider == "anthropic":
        if not settings.anthropic_api_key:
            raise RuntimeError("ANTHROPIC_API_KEY is required when APP_LLM_PROVIDER=anthropic")
        return AnthropicProvider(
            api_key=settings.anthropic_api_key,
            model=settings.agent_model,
            max_steps=settings.agent_max_steps,
            tools=[
                add,
                get_welcome_orys_message_for_the_date,
                get_today_date,
                {"type": "web_search_20250305", "name": "web_search", "max_uses": 3},
            ],
        )
    return MockProvider()


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved_settings = settings or get_settings()
    configure_logging(resolved_settings.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
        app.state.settings = resolved_settings
        app.state.harness = AgentHarness(provider=build_provider(resolved_settings))
        yield

    app = FastAPI(
        title=resolved_settings.name,
        version="0.1.0",
        lifespan=lifespan,
    )
    app.include_router(api_router)
    return app


app = create_app()

