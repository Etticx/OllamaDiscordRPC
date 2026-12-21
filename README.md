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

It shows the model picked in the Ollama app's model menu, so switching models there switches the status. Without the app (CLI, Open WebUI, coding tools) it shows the most recently used loaded model. It never goes idle: when Ollama unloads the model it keeps showing it, just without GPU/CPU, and the timer keeps running until you switch models.

## Install

You need Windows 10 or 11, [Node.js](https://nodejs.org) 22 or newer, [Ollama](https://ollama.com) and the Discord desktop app.

```powershell
git clone https://github.com/Etticx/OllamaDiscordRPC.git
cd OllamaDiscordRPC
npm install
npm run build
```

Then double-click `Ollama Status.exe`. Closing its window keeps it in the tray. Right-click the tray icon and choose Quit to stop it.

`npm run build` downloads Ollama's logo from GitHub once, makes `ollama.png` and `ollama.ico` from it, and builds the exe. Put your own `ollama.png` and `ollama.ico` in the folder first to use other artwork.

To start it with Windows, press Win+R, type `shell:startup`, and put a shortcut to `Ollama Status.exe` in that folder.

## Settings

All optional, in `config.json`:

- `clientId`: the Discord application whose name is shown as the title. The default one is named Ollama. To use your own, create one at https://discord.com/developers/applications and paste its Application ID.
- `logos`: image links (square, 512x512 or larger) by model family: `llama`, `qwen` (also `qwq`), `deepseek`, `gemma`, `mistral` (also `devstral`), `phi`, `gpt-oss`. Other models use `ollama`. An empty link means no image. The defaults are each company's GitHub profile picture.

## Privacy

It asks Ollama on your own PC (`http://127.0.0.1:11434/api/`) which models are loaded and installed, and reads one setting, the selected model, from the Ollama app's settings file (`%LOCALAPPDATA%\Ollama\db.sqlite`, opened read-only). Prompts and chats are never read.
Discord gets the model name, its tags (such as `uncensored`), size, quantization, GPU/CPU and start time, and shows them to anyone who can see your profile.

## Tests

`npm test`

## Credits

Based on [ClaudeDiscordRPC](https://github.com/Etticx/ClaudeDiscordRPC).
