# Agent Loop Service

Minimal async FastAPI service that separates the HTTP API, the agent harness,
and the LLM backend. It runs locally with a mock provider. The optional Claude
backend uses LangChain for model calls and the tool loop.

## Structure

```text
app/
  api/          # HTTP routes and dependency wiring
  core/         # settings and logging
  domain/       # provider-independent models and ports
  providers/    # mock and Anthropic adapters
  services/     # translate agent results into HTTP-independent run results
  tools/        # functions the agent can call
  main.py       # app factory and async lifespan
tests/
```

## Run locally

Python 3.11+ is required.

```bash
cd agent-loop-svc
python -m venv .venv
# PowerShell: .venv\Scripts\Activate.ps1
pip install -e ".[dev]"
uvicorn app.main:app --reload
```

The API is then available at `http://localhost:8000` and its OpenAPI UI at
`http://localhost:8000/docs`.

```bash
curl -X POST http://localhost:8000/v1/runs \
  -H "content-type: application/json" \
  -d '{"prompt":"Hello agent"}'
```

## Enable Claude

Install the optional adapter, copy `.env.example` to `.env`, and set the key:

```bash
pip install -e ".[dev,claude]"
```

```dotenv
APP_LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-key
```

## Register tools

Put tool functions in `app/tools/` and add them to the `tools=[...]` list in
`app/main.py`. Each function should have typed parameters and a docstring
that describes what it does. LangChain registers them with Claude, executes
requested calls, and passes the results back to the model.

Claude has access to `add` from `app/tools/math.py`.
With Claude enabled, send this JSON to `POST /v1/runs` to try it out:

```json
{"prompt": "Use the add tool to calculate 2 + 3."}
```

Claude can also use Anthropic's native `web_search` tool. Anthropic executes
the searches and limits them to three per turn. To try it, ask Claude to
search the web for recent information.

`APP_AGENT_MAX_STEPS` limits model calls per Claude run. A run that needs
another call after reaching the limit returns `status: "failed"`.

## Verify

```bash
pytest
ruff check .
```

