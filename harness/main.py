import os
import sys
from operator import add
from typing import Annotated

from dotenv import load_dotenv
from fastapi import FastAPI
from langchain.agents import AgentState, create_agent
from langchain.messages import HumanMessage

from models.Manager import ModelManager, is_valid_model_selected
from tools.call_placeholder import User, call_api

load_dotenv()

is_valid_model_selected(os.getenv("LLM_PROVIDER"), os.getenv("MODEL_NAME"))

app = FastAPI()


"""
https://docs.langchain.com/oss/python/langchain/agents
"""

class MyState(AgentState):
    call_count: Annotated[int, add]

agent = create_agent(
    model=ModelManager(model=os.getenv("MODEL_NAME"),provider=os.getenv("LLM_PROVIDER")).get_model(),
    tools=[call_api],
    state_schema=MyState,
    context_schema=User
)

def invoke_agent(post_id: int = 42):
    return agent.invoke(
        {
            "messages": [
                HumanMessage(
                    content=(
                        "Appelle l’outil call_api pour récupérer le post du contexte, "
                        "puis résume son contenu en français."
                    )
                )
            ],
        },
        context=User(post_id=post_id)
    )


if __name__ == "__main__":
    print(invoke_agent())
