import httpx
from langchain.tools import tool


@tool
def call_api(post_id: int) -> dict:
    """Retrieve a post from the API."""

    response = httpx.get(
        f"https://jsonplaceholder.typicode.com/posts/{post_id}",
        timeout=10
    )

    return {
        "status_code": response.status_code,
        "data": response.json()
    }
