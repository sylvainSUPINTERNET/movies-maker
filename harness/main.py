import os
import asyncio
import logging
import msgpack
import zmq.asyncio

from contextlib import asynccontextmanager, suppress
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from langsmith import uuid7

from models.Manager import ModelManager, is_valid_model_selected

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

load_dotenv()

SOCKET_PRODUCER = "zmq_socket_producer"
# SOCKET_CONSUMER = "zmq_socket_consumer"

is_valid_model_selected(
    os.getenv("LLM_PROVIDER"),
    os.getenv("MODEL_NAME")
)


async def zmq_listener(socket_producer, socket_consumer):
    # while True:
    #     thread_id, payload = await socket_consumer.recv_multipart()

    #     event = msgpack.unpackb(payload, raw=False)

    #     match event["type"]:
    #         case "chunk":
    #             logger.debug("Received chunk: %s", event["content"])

    #         case _:
    #             logger.warning("Unknown event type: %s", event["type"])
    pass

@asynccontextmanager
async def lifespan(app: FastAPI):
    context = zmq.asyncio.Context()

    host = os.getenv("TCP_ZMQ_HOST", "127.0.0.1")
    producer_port = os.getenv("TCP_ZMQ_PORT_PRODUCER", "5555")
    #consumer_port = os.getenv("TCP_ZMQ_PORT_CONSUMER", "5556")

    # Outgoing messages (to TUI)
    socket_producer = context.socket(zmq.PUSH)
    socket_producer.bind(f"tcp://{host}:{producer_port}")

    # Incoming messages (from agents)
    socket_consumer = context.socket(zmq.PULL)
    # don't consume message here, "round-robin" with PULL/PUSH will distribute messages among consumers .. so 1/2 message goes to TUI bug
    # socket_consumer.connect(f"tcp://{host}:{consumer_port}")

    setattr(app.state, SOCKET_PRODUCER, socket_producer)
    # setattr(app.state, SOCKET_CONSUMER, socket_consumer)

    task = asyncio.create_task(
        zmq_listener(socket_producer, socket_consumer)
    )

    logger.info("ZeroMQ listener started")
    logger.info("Producer listening on %s:%s", host, producer_port)
    # logger.info("Consumer listening on %s:%s", host, consumer_port)
    logger.debug("Event loop ID: %s", id(asyncio.get_running_loop()))

    try:
        yield
    finally:
        logger.info("Shutting down ZeroMQ listener")

        task.cancel()

        try:
            with suppress(asyncio.CancelledError):
                await task
        finally:
            socket_producer.close(linger=0)
            # socket_consumer.close(linger=0)
            context.term()

        logger.info("ZeroMQ listener stopped")


app = FastAPI(lifespan=lifespan)


@app.get("/test/{agent_id}")
async def test(agent_id: str, request: Request):

    socket = getattr(request.app.state, SOCKET_PRODUCER)

    await socket.send_multipart([
        agent_id.encode(),
        msgpack.packb({
            "type": "chunk",
            "content": "Hello from FastAPI!"
        }, use_bin_type=True)
    ])

    return {
        "result": "hello",
        "agent_id": agent_id
    }

# """
# https://docs.langchain.com/oss/python/langchain/agents
# """

# class MyState(AgentState):
#     call_count: Annotated[int, add]

# agent = create_agent(
#     model=ModelManager(model=os.getenv("MODEL_NAME"),provider=os.getenv("LLM_PROVIDER")).get_model(),
#     tools=[call_api],
#     state_schema=MyState,
#     context_schema=User,
#     checkpointer=InMemorySaver(),
# )

# def invoke_agent(post_id: int = 42, *, thread_id: str | None = None):
#     config = {"configurable": {"thread_id": thread_id or str(uuid7())}}
#     return agent.stream_events(
#         {
#             "messages": [
#                 HumanMessage(
#                     content=(
#                         "Appelle l’outil call_api pour récupérer le post du contexte, "
#                         "puis résume son contenu en français."
#                     )
#                 )
#             ],
#         },
#         config=config,
#         context=User(post_id=post_id),
#         version="v3",
#     )


# if __name__ == "__main__":
#     session_id = str(uuid7())
#     with invoke_agent(thread_id=session_id) as stream:
#         for message in stream.messages: # on raw msg can see 
#             for chunk in message.text:
#                 print(chunk, end="", flush=True)
#             usage = message.output.usage_metadata
#             if usage is not None:
#                 print("\nTokens :", usage)
#     print()
