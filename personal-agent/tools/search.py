"""Web search through xKiro's structured search endpoint."""

import os

import httpx
from langchain.tools import tool

from model import DEFAULT_XKIRO_BASE_URL


@tool
async def internet_search(query: str, max_results: int = 5) -> list[dict]:
    """Search the live web for current information.

    Returns ranked results with title, url, snippet, source and published date.
    """
    api_key = os.environ.get("XKIRO_API_KEY")
    if not api_key:
        raise RuntimeError(
            "XKIRO_API_KEY is not set. Add it to personal-agent/.env before searching."
        )

    base_url = os.environ.get("XKIRO_BASE_URL", DEFAULT_XKIRO_BASE_URL).rstrip("/")
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{base_url}/search",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": "xkiro/web-search",
                "query": query,
                "max_results": max_results,
            },
        )
        response.raise_for_status()
        payload = response.json()
    return payload.get("results", [])
