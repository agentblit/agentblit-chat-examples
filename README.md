# Agentblit chat UI examples

Public reference apps for [Agentblit](https://agentblit.com) **chat v2**: a
standard [AI SDK](https://ai-sdk.dev) `useChat` client against the UI message
stream.

| Folder | What it shows | Port |
| --- | --- | --- |
| [`simplest/`](./simplest) | Text + stop + tool approvals | 3001 |
| [`full/`](./full) | Threads, files, markdown, tool activity, elicitation | 3002 |

## Prerequisites

1. An Agentblit server running locally (or remote), with chat v2 enabled.
2. An agent id.
3. Node 20+ and `pnpm`.

```bash
# Terminal A — Agentblit
cd /path/to/agentblit && pnpm dev   # usually :3000

# Terminal B — pick one example
cd simplest   # or full
cp .env.example .env.local
# set NEXT_PUBLIC_AGENTBLIT_AGENT_ID and AGENTBLIT_CHAT_SECRET
pnpm install
pnpm dev
```

## Contract (both examples)

```http
POST {API_BASE}/api/v2/agents/{agentId}/chat
Content-Type: application/json
Authorization: Bearer <token>

{ "id": "<thread id>", "messages": [ /* AI SDK UI messages */ ] }
```

- Response: AI SDK UI message stream.
- Server owns LLM history. Client sends `id` + latest messages for decisions.
- Approvals / elicitation resume the same assistant message.
- Optional: threads CRUD and file upload (used by `full/`).

### Auth

Every request needs a bearer token: a JWT that your own backend signs for the
current user. Both examples do this in two small files:

- `src/app/api/chat-token/route.ts` signs the token on the server.
- `src/lib/chat-fetch.ts` adds it to each request and renews it on a `401`.

Set it up once:

1. Create a secret with `openssl rand -base64 32` and set it as
   `AGENTBLIT_CHAT_SECRET` in `.env.local`.
2. In the Agentblit console, open your agent, go to **Channels → Chat template →
   Manage → Custom UI** and add the same value as a **Shared secret**.

The token needs `sub` (a stable user id) and `exp`. Chats and memory belong to
`sub`. The examples have no sign-in, so they give each browser a random id. In
your app, change `currentUserId()` to return your signed-in user.

If your app already issues JWTs, send those and add your public key instead. See
the [Custom Chat UI guide](https://docs.agentblit.com/docs/chat/custom-ui#access).
