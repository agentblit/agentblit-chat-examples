let token: Promise<string> | null = null;

async function requestToken(): Promise<string> {
  const res = await fetch("/api/chat-token", { method: "POST" });
  const data = (await res.json()) as { token?: string; error?: string };
  if (!res.ok || !data.token) {
    throw new Error(data.error ?? "Could not get a chat token");
  }
  return data.token;
}

function currentToken(): Promise<string> {
  token ??= requestToken().catch((error) => {
    token = null; // try again on the next request
    throw error;
  });
  return token;
}

/** `fetch` for Agentblit: adds the bearer token and renews it once on a 401. */
export async function chatFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const send = async () => {
    const headers = new Headers(init?.headers);
    headers.set("Authorization", `Bearer ${await currentToken()}`);
    return fetch(input, { ...init, headers });
  };

  const res = await send();
  if (res.status !== 401) return res;
  token = null;
  return send();
}
