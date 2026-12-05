from collections import deque
from dataclasses import dataclass
from typing import Protocol
from uuid import UUID, uuid4

from textual.app import App
from textual.message import Message
from textual.screen import ModalScreen
from textual.containers import Vertical, Horizontal, VerticalScroll
from textual.widgets import Static, Input, Button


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
            yield Button("×", classes="delete-agent")

        with VerticalScroll(classes="card-history"):

            if self.agent.prompt:
                yield Static(self.agent.prompt, classes="agent-prompt")

            for j in range(20):
                yield Static(f"Execution step {j}")

    def on_button_pressed(self, event: Button.Pressed):

        if event.button.has_class("delete-agent"):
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
            repository if repository is not None else InMemoryAgentRepository()
        )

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
                yield AgentCard(agent)

    async def on_agent_card_delete_requested(self, event: AgentCard.DeleteRequested):
        self.repository.delete(event.card.agent.id)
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

        agent = Agent(id=uuid4(), name=name.value.strip(), prompt=prompt.value)
        self.repository.add(agent)
        card = AgentCard(agent)
        if grid.children:
            await grid.mount(card, before=0)
        else:
            await grid.mount(card)

        self.notify(f"Agent {name.value} created")

        name.value = ""
        prompt.value = ""

        grid.scroll_home()
        name.focus()


if __name__ == "__main__":
    GridApp().run()