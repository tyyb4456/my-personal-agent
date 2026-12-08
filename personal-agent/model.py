"""Chat-model factory for the personal agent.

The model is served through xKiro, an OpenAI-compatible gateway, so the
regular ``langchain-openai`` chat model is pointed at xKiro with two settings:
base URL + API key (per xKiro's own OpenAI-SDK guide). The key is read from
``XKIRO_API_KEY`` in ``personal-agent/.env``. Constructing the client performs
no network I/O, so this module is safe to import and unit-test offline.
"""

import os

from langchain_openai import ChatOpenAI


DEFAULT_XKIRO_BASE_URL = "https://api.xkiro.com/v1"
DEFAULT_XKIRO_MODEL = "qwen/qwen3.8-omni-flash:free"


class MissingXKiroKeyError(ValueError):
    """``XKIRO_API_KEY`` is not set - the xKiro model cannot be built."""


def build_xkiro_llm() -> ChatOpenAI:
    """Build the xKiro-backed chat model from the environment.

    Raises :class:`MissingXKiroKeyError` when no key is configured, with
    instructions instead of a cryptic auth failure at invoke time.
    """
    api_key = os.environ.get("XKIRO_API_KEY")
    if not api_key:
        raise MissingXKiroKeyError(
            "XKIRO_API_KEY is not set. Put your xKiro key in personal-agent/.env "
            "(gitignored, never commit it): XKIRO_API_KEY=<your-key>."
        )
    return ChatOpenAI(
        model=os.environ.get("XKIRO_MODEL", DEFAULT_XKIRO_MODEL),
        api_key=api_key,
        base_url=os.environ.get("XKIRO_BASE_URL", DEFAULT_XKIRO_BASE_URL),
    )


__all__ = ["MissingXKiroKeyError", "build_xkiro_llm"]
