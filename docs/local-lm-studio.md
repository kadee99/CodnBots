# Test CodnBots with LM Studio

CodnBots uses an OpenAI-compatible chat-completions adapter. LM Studio can serve a downloaded local model through that API, so the team can test real model responses without an external provider account or cloud API key.

## 1. Start a model server

1. Open LM Studio and download or select a suitable instruction/chat model.
2. Load the model in LM Studio.
3. Open the **Developer** tab and start the local server.
4. Use the default local port `1234`, unless you intentionally choose another port.
5. Authentication is disabled by default in LM Studio. If you enable it, create a local API token in its server settings; do not commit it.

See the official [LM Studio server guide](https://lmstudio.ai/docs/developer/core/server), [OpenAI compatibility guide](https://lmstudio.ai/docs/developer/openai-compat), and [authentication guide](https://lmstudio.ai/docs/developer/core/authentication).

## 2. Find the loaded model identifier

In PowerShell:

```powershell
Invoke-RestMethod http://127.0.0.1:1234/v1/models
```

Use the exact model `id` returned by that endpoint as `AI_MODEL`. The API endpoint must be reachable from the same machine running CodnBots.

## 3. Configure the local server

Copy `.env.example` to `.env` if needed and set:

```dotenv
AI_API_KEY=
AI_BASE_URL=http://127.0.0.1:1234/v1
AI_MODEL=replace-with-the-model-id-from-v1-models
PORT=8787
```

With LM Studio's default authentication-disabled setting, leave `AI_API_KEY` blank. The app only allows a blank key to activate inference when `AI_BASE_URL` points to the local loopback host (`localhost`, `127.0.0.1`, or `::1`). A remote URL with no key remains in demo mode.

If LM Studio authentication is enabled, set `AI_API_KEY` to the locally created token. Keep it only in the ignored `.env` file or an approved secret store.

Restart `npm run dev` after changing `.env`. The AI panel should report **Live AI**. Submit a section prompt and confirm the draft arrives from the loaded local model. Draft quality and response time depend on the selected model and available hardware; every draft remains editable and is never inserted without teacher action.

## 4. Troubleshooting

- **Connection refused or timed out:** start the LM Studio server and check the port and URL.
- **Model not found:** load the model and use the exact identifier returned by `/v1/models`.
- **Unauthorized:** add a valid LM Studio token if API authentication is enabled.
- **Still in demo mode:** check that `AI_BASE_URL` uses a loopback address exactly, restart the app server, and check its console startup mode.
- **Slow or out-of-memory model:** use a model/quantization that fits available hardware; the app's upstream timeout is 45 seconds by default.

Never expose the LM Studio server to the network for this local test. This setup is for developer testing only and is not the production AI/provider decision.

## Optional provider readiness check (no inference)

CodnBots can start with the model server offline. The existing `GET /api/health` reports the configured mode, not connectivity. Use `GET /api/ai/status` on the CodnBots server (or through the Vite proxy) to probe the configured provider:

```powershell
Invoke-RestMethod http://127.0.0.1:8787/api/ai/status
```

The response contains only `mode` and `status`. Status values: `not-configured` (demo), `model-listed`, `model-not-listed`, `unauthorized`, `unavailable`, or `unverified` (including providers without a compatible model-list endpoint). The probe sends no teacher prompt and does not generate a draft. A model being listed does not establish that inference works; test a real draft later. A provider can recover on the next request without restarting CodnBots; changing environment configuration requires restarting CodnBots. The existing generation endpoint works independently of this optional probe.
