<div align="center">

<img src="docs/images/logo.svg" width="96" alt="OllamaDiscordRPC logo">

# OllamaDiscordRPC

**Let Discord know which AI model is running on your PC.**

A small Windows tray app that puts your Ollama model on your Discord profile.

[Install](#install) · [Settings](#settings) · [Privacy](#privacy)

<img src="docs/images/discord.png" width="333" alt="Discord profile card: Playing Ollama, Running gemma-4-E4B-ultra, with a logo and timer">

</div>

## Your model, live

- **The details:** name, size, quantization, and GPU or CPU while it's loaded
- **The right logo:** Llama, Qwen, DeepSeek, Gemma, Mistral, Phi and gpt-oss
- **A timer** that restarts when you switch models
- **Any Ollama app:** the desktop app, the CLI, Open WebUI or your coding tools

## Sits in your tray

Open it once and close the window. Your status keeps running.

<img src="docs/images/window.png" width="380" alt="Ollama Status window showing the current model and a Quit button">

## Install

You need Windows 10 or 11, [Node.js](https://nodejs.org) 22.5 or newer, [Ollama](https://ollama.com/download), [Git](https://git-scm.com/downloads) and the Discord desktop app.

**1. Build it.** In Command Prompt:

```bat
git clone https://github.com/Etticx/OllamaDiscordRPC.git
cd OllamaDiscordRPC
npm install
npm run build
```

**2. Open it.** Double-click `Ollama Status.exe`, and keep it in this folder. To stop it, right-click the tray icon and choose Quit.

**3. Start it with Windows (optional).** Press `Win+R`, type `shell:startup`, and put a shortcut to `Ollama Status.exe` in that folder.

> If you use the Ollama desktop app, your status shows the model picked in its menu. Otherwise it shows the loaded model you used last. It stays on your profile after Ollama unloads it, until you switch models or quit.

## Settings

Both are optional, in `config.json`:

- `clientId`: use your own [Discord application](https://discord.com/developers/applications) to change the title from "Ollama"
- `logos`: swap the image link for any model family

## Privacy

Your prompts and chats are never read. The app asks Ollama on your PC which models you have, and reads the selected model from the Ollama app's settings.

Discord gets the model name, tags such as `uncensored`, size, quantization, GPU or CPU, and start time. Anyone who can see your profile can see them.

## About

Based on [ClaudeDiscordRPC](https://github.com/Etticx/ClaudeDiscordRPC). Run the tests with `npm test`.

An unofficial hobby project, not affiliated with Ollama, Discord or any model maker.
