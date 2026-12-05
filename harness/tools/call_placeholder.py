from dataclasses import dataclass

import httpx
from langchain.messages import ToolMessage
from langchain.tools import ToolRuntime, tool
from langgraph.types import Command


@dataclass
class User:
    post_id: int


@tool
def call_api(runtime: ToolRuntime[User]) -> Command:
    """Fetch the JSONPlaceholder post selected in the current run's context. Takes no arguments."""

    post_id = runtime.context.post_id
    response = httpx.get(
        f"https://jsonplaceholder.typicode.com/posts/{post_id}",
        timeout=10,
    )

    return Command(
        update={
            "call_count": 1,
            "messages": [
                ToolMessage(
                    content=f"HTTP {response.status_code}\n{response.text}",
                    artifact={"status_code": response.status_code, "post_id": post_id},
                    tool_call_id=runtime.tool_call_id,
                )
            ],
        }
    )
