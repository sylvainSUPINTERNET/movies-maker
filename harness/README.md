# Movie Maker Harness

```` bash
uv sync 

uv run fastapi dev
````

Run the agent TUI from the `tui` directory with `uv run python main.py`.
Agents are currently stored in memory only; the most recently created agent is
displayed first. `AgentRepository` can be implemented with persistent storage
later.
