import os
import logging
from collections import deque
from dataclasses import dataclass
from typing import Protocol
from uuid import UUID, uuid4

import msgpack
import zmq
import zmq.asyncio

from textual import work
from textual.app import App
from textual.message import Message
from textual.screen import ModalScreen
from textual.containers import Vertical, Horizontal, VerticalScroll
from textual.widgets import Static, Input, Button


logger = logging.getLogger(__name__)

ZMQ_CONSUMER_ENDPOINT = os.getenv(
    "ZMQ_CONSUMER_ENDPOINT",
    "tcp://127.0.0.1:5555"
)


@dataclass(frozen=True)
class Agent:
    id: UUID
    name: str
    prompt: str


class AgentRepository(Protocol):
    def add(self, agent: Agent) -> None: ...

    def list_newest_first(self) -> list[Agent]: ...

    def delete(self, agent_id: UUID) -> None: ...


class InMemoryAgentRepository:

    def __init__(self) -> None:
        self._agents: deque[Agent] = deque()

    def add(self, agent: Agent) -> None:
        self._agents.appendleft(agent)

    def list_newest_first(self) -> list[Agent]:
        return list(self._agents)

    def delete(self, agent_id: UUID) -> None:
        for agent in self._agents:
            if agent.id == agent_id:
                self._agents.remove(agent)
                return

        raise KeyError(agent_id)


class ConfirmDelete(ModalScreen[bool]):

    BINDINGS = [("escape", "cancel", "Cancel")]

    def __init__(self, agent_name: str):
        super().__init__()
        self.agent_name = agent_name

    def compose(self):
        with Vertical(id="confirm-dialog"):
            yield Static("Delete agent?", id="confirm-title")

            yield Static(
                f"Are you sure you want to delete {self.agent_name}?"
            )

            with Horizontal(id="confirm-actions"):
                yield Button("Cancel", id="cancel")
                yield Button("Delete", id="confirm", variant="error")

    def on_mount(self):
        self.query_one("#cancel", Button).focus()

    def on_button_pressed(self, event: Button.Pressed):
        event.stop()
        self.dismiss(event.button.id == "confirm")

    def action_cancel(self):
        self.dismiss(False)


class AgentCard(Vertical):

    class DeleteRequested(Message):

        def __init__(self, card: "AgentCard") -> None:
            super().__init__()
            self.card = card

    def __init__(self, agent: Agent):
        super().__init__(classes="card")

        self.agent = agent
        self.border_title = agent.name

    def compose(self):

        with Horizontal(classes="card-toolbar"):

            yield Button(
                "Copy ID",
                classes="copy-agent"
            )

            yield Button(
                "×",
                classes="delete-agent"
            )

        with VerticalScroll(classes="card-history"):

            if self.agent.prompt:
                yield Static(
                    self.agent.prompt,
                    classes="agent-prompt",
                    markup=False
                )

    async def append_chunk(self, content: str | bytes):

        history = self.query_one(
            ".card-history",
            VerticalScroll
        )

        if isinstance(content, bytes):
            content = f"[Binary content: {len(content)} bytes]"

        await history.mount(
            Static(content, markup=False)
        )

        history.scroll_end(animate=False)

    def on_button_pressed(self, event: Button.Pressed):

        if event.button.has_class("copy-agent"):

            event.stop()

            self.app.copy_to_clipboard(str(self.agent.id))

            self.app.notify(
                f"Agent ID copied: {self.agent.id}",
                timeout=3
            )

        elif event.button.has_class("delete-agent"):

            event.stop()

            self.app.push_screen(
                ConfirmDelete(self.agent.name),
                self.confirm_delete
            )

    async def confirm_delete(self, confirmed: bool):

        if confirmed:
            self.post_message(self.DeleteRequested(self))


class GridApp(App):

    CSS_PATH = "style.tcss"

    BINDINGS = [
        ("ctrl+q", "quit", "Quit"),
    ]

    def __init__(self, repository: AgentRepository | None = None):
        super().__init__()

        self.repository = (
            repository if repository is not None
            else InMemoryAgentRepository()
        )

        self.agent_cards: dict[UUID, AgentCard] = {}

    def compose(self):

        yield Static("AGENT ORCHESTRATOR", classes="grid-title")

        with Horizontal(id="agent-form"):

            yield Input(
                placeholder="Agent name",
                id="agent-name"
            )

            yield Input(
                placeholder="Enter your prompt...",
                id="agent-prompt"
            )

            yield Button(
                "+ Add agent",
                id="add-agent",
                variant="success"
            )

        with VerticalScroll(id="agent-grid"):

            for agent in self.repository.list_newest_first():

                card = AgentCard(agent)
                self.agent_cards[agent.id] = card

                yield card

    def on_mount(self):
        self.zmq_consumer()

    @work(exclusive=True, group="zmq")
    async def zmq_consumer(self):

        context = zmq.asyncio.Context()
        socket = context.socket(zmq.PULL)

        socket.setsockopt(zmq.LINGER, 0)

        try:
            socket.connect(ZMQ_CONSUMER_ENDPOINT)

            logger.info(
                "Consumer connected to %s",
                ZMQ_CONSUMER_ENDPOINT
            )

            while True:

                frames = await socket.recv_multipart()

                try:
                    thread_id, payload = frames

                    event = msgpack.unpackb(
                        payload,
                        raw=False
                    )

                    event["agent_id"] = thread_id.decode()

                    await self.handle_agent_event(event)

                except Exception:
                    logger.exception("Invalid agent event")

        finally:
            socket.close(linger=0)
            context.term()

    async def handle_agent_event(self, event: dict):

        agent_id = UUID(str(event["agent_id"]))

        card = self.agent_cards.get(agent_id)

        if card is None:
            logger.warning("Unknown agent: %s", agent_id)
            return

        match event["type"]:

            case "chunk":
                await card.append_chunk(event["content"])

            case "started":
                await card.append_chunk("Execution started")

            case "completed":
                await card.append_chunk("Execution completed")

            case "error":
                await card.append_chunk(
                    f"Error: {event['content']}"
                )

            case _:
                logger.warning(
                    "Unknown event type: %s",
                    event["type"]
                )

    async def on_agent_card_delete_requested(
        self,
        event: AgentCard.DeleteRequested
    ):

        agent_id = event.card.agent.id

        self.repository.delete(agent_id)
        self.agent_cards.pop(agent_id, None)

        await event.card.remove()

    async def on_button_pressed(self, event: Button.Pressed):

        if event.button.id == "add-agent":
            await self.add_agent()

    async def add_agent(self):

        name = self.query_one("#agent-name", Input)
        prompt = self.query_one("#agent-prompt", Input)
        grid = self.query_one("#agent-grid")

        if not name.value.strip():
            self.notify(
                "Agent name is required",
                severity="warning"
            )
            return

        if not prompt.value.strip():
            self.notify(
                "Agent prompt is required",
                severity="warning"
            )
            return

        agent = Agent(
            id=uuid4(),
            name=name.value.strip(),
            prompt=prompt.value
        )

        self.repository.add(agent)

        card = AgentCard(agent)

        if grid.children:
            await grid.mount(card, before=0)
        else:
            await grid.mount(card)

        self.agent_cards[agent.id] = card

        self.notify(f"Agent {name.value} created")

        name.value = ""
        prompt.value = ""

        grid.scroll_home()
        name.focus()


if __name__ == "__main__":
    GridApp().run()