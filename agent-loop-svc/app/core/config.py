from functools import lru_cache
from typing import Literal

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_prefix="APP_",
        extra="ignore",
        populate_by_name=True,
    )

    name: str = "agent-loop-svc"
    env: Literal["development", "test", "production"] = "development"
    log_level: str = "INFO"

    llm_provider: Literal["mock", "anthropic"] = "mock"
    agent_model: str = "claude-sonnet-4-5"
    agent_max_steps: int = Field(default=8, ge=1, le=50)
    anthropic_api_key: str | None = Field(
        default=None,
        validation_alias=AliasChoices("ANTHROPIC_API_KEY", "APP_ANTHROPIC_API_KEY"),
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()

