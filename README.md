# OllamaDiscordRPC

Shows the Ollama model you're running on Discord: the model, its size, quantization, GPU or CPU, and a timer. Windows only.
Works with anything that uses Ollama (the CLI, the desktop app, Open WebUI, coding tools), because it asks Ollama itself what's loaded.

An unofficial hobby project, not affiliated with Ollama, Discord or any model maker.

## What it shows

```
Ollama                    <- your Discord application's name
[model logo]
Running gemma-4-E4B
uncensored · heretic · 7.52B · Q4_K_M · GPU+CPU
00:12:34 elapsed
```

Hugging Face names like `hf.co/user/gemma-4-E4B-it-uncensored-heretic-GGUF:Q4_K_M` are shortened. Words like `uncensored`, `abliterated`, `heretic`, `coder` and `thinking` move to the bottom line (the list is `TAGS` in `rpc.js`).

When Ollama unloads the model (about 5 minutes after last use) it shows the idle logo, `Idle` and `Last used: gemma-4-E4B`.

## Setup

You need Node.js 18 or newer, Ollama, and the Discord desktop app.

1. Clone this repo and run `npm install`.
2. Create an application named **Ollama** at https://discord.com/developers/applications and put its Application ID in `config.json` as `clientId`.
3. Optional: put public image links (square, 512x512 or larger) in `config.json` under `logos`. Models are matched by name: `llama`, `qwen`/`qwq`, `deepseek`, `gemma`, `mistral`/`devstral`, `phi`, `gpt-oss`. Anything else uses `ollama`, and `idle` is shown when no model is loaded. An empty link means no image.
4. Add your own artwork to the folder: `ollama.png` (window and tray icon) and `ollama.ico` (exe icon).
5. Build the launcher with the command at the top of `launcher.cs`.
6. Run `Ollama Status.exe`. Closing the window keeps it in the tray. Right-click the tray icon and choose Quit to stop it.

## Privacy

It only reads `http://localhost:11434/api/ps` on your PC. Prompts are never read.
Discord gets the model name, size, quantization, GPU/CPU and start time.

## Tests

`npm test`

## Credits

Based on [ClaudeDiscordRPC](https://github.com/Etticx/ClaudeDiscordRPC).
