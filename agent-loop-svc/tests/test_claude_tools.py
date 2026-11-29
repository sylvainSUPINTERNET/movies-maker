import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.mark.parametrize("max_steps", [1, 2])
def test_claude_tool_loop(monkeypatch: pytest.MonkeyPatch, max_steps: int) -> None:
    anthropic = pytest.importorskip("langchain_anthropic")
    from langchain.messages import AIMessage, SystemMessage, ToolMessage
    from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel

    class ScriptedModel(FakeMessagesListChatModel):
        def bind_tools(self, tools, **kwargs):
            assert "add" in {tool.name for tool in tools if not isinstance(tool, dict)}
            assert {"type": "web_search_20250305", "name": "web_search", "max_uses": 3} in tools
            return self

        def _generate(self, messages, *args, **kwargs):
            assert isinstance(messages[0], SystemMessage)
            assert messages[0].content == "Answer concisely"
            if self.i == 1:
                assert isinstance(messages[-1], ToolMessage)
                assert messages[-1].content == "5"
            return super()._generate(messages, *args, **kwargs)

    model = ScriptedModel(
        responses=[
            AIMessage(
                content="",
                tool_calls=[
                    {
                        "name": "add",
                        "args": {"a": 2, "b": 3},
                        "id": "call-1",
                    },
                ],
            ),
            AIMessage(content="5", response_metadata={"stop_reason": "end_turn"}),
        ],
    )
    monkeypatch.setattr(anthropic, "ChatAnthropic", lambda **kwargs: model)
    app = create_app(
        Settings(
            env="test",
            llm_provider="anthropic",
            anthropic_api_key="test-key",
            agent_max_steps=max_steps,
        ),
    )

    with TestClient(app) as client:
        response = client.post(
            "/v1/runs",
            json={
                "prompt": "Use the add tool to calculate 2 + 3.",
                "system_prompt": "Answer concisely",
            },
        )

    assert response.status_code == 200
    payload = response.json()
    if max_steps == 1:
        assert payload["status"] == "failed"
        assert "limit" in payload["error"].lower()
        assert model.i == 1
    else:
        assert payload["status"] == "completed"
        assert payload["output"] == "5"
        assert payload["steps"] == 2
        assert payload["metadata"]["stop_reason"] == "end_turn"
