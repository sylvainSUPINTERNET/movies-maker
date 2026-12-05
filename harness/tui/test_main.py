import unittest
from uuid import uuid4

from textual.widgets import Input

from main import Agent, AgentCard, GridApp, InMemoryAgentRepository


class AgentRepositoryTests(unittest.TestCase):
    def test_newest_first_and_delete_by_id(self):
        repository = InMemoryAgentRepository()
        older = Agent(uuid4(), "same name", "older")
        newer = Agent(uuid4(), "same name", "newer")
        repository.add(older)
        repository.add(newer)

        snapshot = repository.list_newest_first()
        self.assertEqual(snapshot, [newer, older])
        snapshot.clear()
        repository.delete(older.id)
        self.assertEqual(repository.list_newest_first(), [newer])

        with self.assertRaises(KeyError):
            repository.delete(older.id)


class GridAppTests(unittest.IsolatedAsyncioTestCase):
    async def test_creation_deletion_and_reload(self):
        repository = InMemoryAgentRepository()
        existing = Agent(uuid4(), "same name", "existing")
        repository.add(existing)
        app = GridApp(repository)

        async with app.run_test(size=(140, 45)) as pilot:
            app.query_one("#agent-name", Input).value = "same name"
            app.query_one("#agent-prompt", Input).value = "new"
            await pilot.click("#add-agent")
            await pilot.pause()

            cards = list(app.query(AgentCard))
            self.assertEqual([card.agent.prompt for card in cards], ["new", "existing"])
            self.assertEqual(repository.list_newest_first(), [card.agent for card in cards])

            await pilot.click(cards[1].query_one(".delete-agent"))
            await pilot.click("#cancel")
            await pilot.pause()
            self.assertEqual(len(repository.list_newest_first()), 2)

            await pilot.click(cards[1].query_one(".delete-agent"))
            await pilot.click("#confirm")
            await pilot.pause()
            self.assertEqual(
                [agent.prompt for agent in repository.list_newest_first()], ["new"]
            )
            self.assertEqual([card.agent.prompt for card in app.query(AgentCard)], ["new"])

        async with GridApp(repository).run_test(size=(140, 45)) as pilot:
            self.assertEqual(
                [card.agent.prompt for card in pilot.app.query(AgentCard)], ["new"]
            )

    async def test_first_agent_is_added_to_empty_grid(self):
        app = GridApp()
        async with app.run_test(size=(140, 45)) as pilot:
            app.query_one("#agent-name", Input).value = "first"
            await pilot.click("#add-agent")
            await pilot.pause()
            self.assertEqual([card.agent.name for card in app.query(AgentCard)], ["first"])


if __name__ == "__main__":
    unittest.main()
