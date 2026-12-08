from managed_deepagents import define_deep_agent

from model import build_xkiro_llm
from tools.search import internet_search

agent = define_deep_agent(
    name="personal-agent",
    model=build_xkiro_llm(),
    tools=[internet_search],
)
