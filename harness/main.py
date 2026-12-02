from dotenv import load_dotenv
from langchain.agents import AgentState, create_agent

from tools.call_placeholder import call_api
load_dotenv()

import os
from dataclasses import dataclass

from models.Manager import ModelManager, is_valid_model_selected
from fastapi import FastAPI

is_valid_model_selected(os.getenv("LLM_PROVIDER"), os.getenv("MODEL_NAME"))

app = FastAPI()


"""
https://docs.langchain.com/oss/python/langchain/agents
"""

@dataclass
class User:
    post_id: int

class MyState(AgentState):
    call_count: int

agent = create_agent(
    model=ModelManager(model=os.getenv("MODEL_NAME"),provider=os.getenv("LLM_PROVIDER")).get_model(),
    tools=[call_api],
    state_schema=MyState,
    context_schema=User
)

result = agent.invoke(
    {
        "messages": [
            {"role": "user", "content": "Hello, how are you?"}
        ],
        "call_count": 0
    },
    context=User(post_id=42)
)

print(result)

# if "LLM_PROVIDER" not in os.environ:
#     raise ValueError("PROVIDER environment variable is not set")

# if os.environ["LLM_PROVIDER"] not in ModelManager.ALLOWED_LLM_PROVIDERS:
#     raise ValueError(f"LLM_PROVIDER must be one of {ModelManager.ALLOWED_LLM_PROVIDERS}")
# if "MODEL_NAME" not in os.environ:
#     raise ValueError("MODEL_NAME environment variable is not set")


# model_manager = ModelManager(os.getenv("MODEL_NAME") ??  ) 

# response = model.invoke("Hello, how are you?")


# movie_maker_agent = create_agent(
#     model=model,
#     tools=[call_api],
#     system_prompt="You are an expert software engineer."
# )


# @app.get("/")
# def read_root():
#     return {"Hello": "World"}


# @app.get("/items/{item_id}")
# def read_item(item_id: int, q: str | None = None):
#     return {"item_id": item_id, "q": q}


# agent = create_agent(
#     model="anthropic:claude-opus-5-5",
#     tools=[],
#     system_prompt="You are an expert software engineer."
# )




print("START")