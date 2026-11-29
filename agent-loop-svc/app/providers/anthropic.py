from collections.abc import Callable, Sequence
from typing import TYPE_CHECKING, Any

from app.domain.models import AgentRequest, ModelResult

if TYPE_CHECKING:
    from langchain.tools import BaseTool


class AnthropicProvider:
    """Run Claude and its registered tools through LangChain."""

    def __init__(
        self,
        *,
        api_key: str,
        model: str,
        max_steps: int,
        tools: Sequence["BaseTool | Callable[..., Any] | dict[str, Any]"] = (),
    ) -> None:
        try:
            from langchain.agents import create_agent
            from langchain.agents.middleware import ModelCallLimitMiddleware
            from langchain_anthropic import ChatAnthropic
        except ImportError as exc:
            raise RuntimeError(
                "Anthropic support is not installed; run `pip install -e '.[claude]'`."
            ) from exc

        self._agent = create_agent(
            model=ChatAnthropic(model_name=model, api_key=api_key, max_tokens=4096),
            tools=tools,
            middleware=[ModelCallLimitMiddleware(run_limit=max_steps, exit_behavior="error")],
        )
        # The graph also counts middleware and tool nodes as steps.
        self._recursion_limit = 4 * max_steps + 5

    async def invoke(self, request: AgentRequest) -> ModelResult:
        from langchain.messages import AIMessage, HumanMessage, SystemMessage

        messages: list[HumanMessage | SystemMessage] = []
        if request.system_prompt:
            messages.append(SystemMessage(content=request.system_prompt))
        messages.append(HumanMessage(content=request.prompt))

        state = await self._agent.ainvoke(
            {"messages": messages},
            config={"recursion_limit": self._recursion_limit},
        )
        conversation = state["messages"]
        response = conversation[-1]
        return ModelResult(
            content=response.text,
            steps=sum(isinstance(message, AIMessage) for message in conversation),
            stop_reason=response.response_metadata.get("stop_reason"),
        )
