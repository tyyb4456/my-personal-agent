/**
 * Connection settings for the local Managed Deep Agent server started by
 * `uv run mda dev`.
 *
 * `mda dev` serves the LangGraph Agent Server on http://127.0.0.1:2024 by
 * default. Override these with an `EXPO_PUBLIC_*` variable in `frontend/.env`
 * (or on the command line) when running against another host — for example an
 * Android emulator needs `http://10.0.2.2:2024` and a physical device needs the
 * machine's LAN IP.
 */

export const AGENT_API_URL =
  process.env.EXPO_PUBLIC_LANGGRAPH_API_URL?.trim() || 'http://localhost:2024';

export const ASSISTANT_ID =
  process.env.EXPO_PUBLIC_LANGGRAPH_ASSISTANT_ID?.trim() || 'personal-agent';

export const AGENT_DISPLAY_NAME =
  process.env.EXPO_PUBLIC_AGENT_NAME?.trim() || 'Personal Assistant';

/** Model name shown in the composer, e.g. "Sonnet 5.5". */
export const AGENT_MODEL_LABEL =
  process.env.EXPO_PUBLIC_AGENT_MODEL?.trim() || 'Sonnet 5.5';

/** Reasoning effort shown beside the model name. */
export const AGENT_EFFORT_LABEL =
  process.env.EXPO_PUBLIC_AGENT_EFFORT?.trim() || 'Extra';

/**
 * Optional LangSmith API key. Only needed when the deployment requires auth
 * and the request is made from a trusted (server-side) context. `mda dev`
 * injects a local test user, so it is left empty for local development and the
 * key is never bundled into the browser.
 */
export const AGENT_API_KEY = process.env.EXPO_PUBLIC_LANGGRAPH_API_KEY?.trim() || undefined;
