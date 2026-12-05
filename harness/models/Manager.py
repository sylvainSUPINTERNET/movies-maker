import os

from langchain_anthropic import ChatAnthropic

_ALLOWED_LLM_PROVIDERS = {
    "anthropic": ["claude-opus-5", "claude-opus-5-5"]
}

def is_valid_model_selected(provider, model_name):
    r = provider in list(_ALLOWED_LLM_PROVIDERS.keys()) and model_name in _ALLOWED_LLM_PROVIDERS.get(provider)
    if not r:
        raise ValueError(f"Invalid model selection: provider={provider}, model_name={model_name}, allowed_models={_ALLOWED_LLM_PROVIDERS.get(provider)} for provider={provider}")
    return True

class ModelManager:

    LLM_allowed_providers = ["anthropic"]

    def __init__(self, model, provider):
        self.model = model
        self.provider = provider

    def get_model(self):
        match self.provider:
            case "anthropic":
                return  ChatAnthropic(
                    model_name=self.model,
                    # max_tokens=16384,
                    timeout=300,
                    max_retries=3
                )
            case _:
                raise ValueError(f"Unsupported provider: {self.provider}")
