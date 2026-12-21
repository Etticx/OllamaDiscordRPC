// Background process started by the tray app: polls Ollama for loaded models and mirrors
// them into Discord Rich Presence. Writes what it shows to display.txt for the app window.
const fs = require('fs');
const path = require('path');

const OLLAMA = 'http://127.0.0.1:11434/api/ps'; // not localhost: Node tries IPv6 first and Ollama listens on IPv4 only
const DISPLAY = path.join(__dirname, 'display.txt');

// Model name prefix -> logo key in config.json. First match wins.
const FAMILIES = [
  ['llama', 'llama'], ['qwen', 'qwen'], ['qwq', 'qwen'], ['deepseek', 'deepseek'], ['gemma', 'gemma'],
  ['mistral', 'mistral'], ['devstral', 'mistral'], ['phi', 'phi'], ['gpt-oss', 'gpt-oss'],
];
// "hf.co/user/gemma-4-E4B-it-GGUF:Q4_K_M" -> "gemma-4-E4B-it:Q4_K_M"
const shortName = name => (name || '').split('/').pop().replace(/-gguf(?=:|$)/i, '');
// Name words that describe how a model was tuned: shown on the bottom line instead of in the name.
const TAGS = ['uncensored', 'abliterated', 'heretic', 'coder', 'thinking', 'distill', 'vision', 'instruct'];
const NOISE = ['it']; // "instruct-tuned": nearly every chat model is

// "hf.co/user/gemma-4-E4B-it-heretic-GGUF:Q4_K_M" -> { base: "gemma-4-E4B", tags: ["heretic"], quant: "Q4_K_M" }
function parse(name) {
  const [full, tag = ''] = shortName(name).split(':');
  const kept = [], tags = [];
  for (const w of full.split('-')) {
    const l = w.toLowerCase();
    if (TAGS.includes(l)) tags.push(l);
    else if (!NOISE.includes(l)) kept.push(w);
  }
  const quant = (/(?:^|-)(i?q\d\w*|bf16|f16|f32)$/i.exec(tag) || [])[1]; // from tags like "2b-q4_K_M"
  return { base: kept.join('-') || full, tags, quant };
}

// By model name first, then by Ollama's architecture name (e.g. "qwen35") for renamed fine-tunes.
const family = (name, arch) => {
  const hit = s => FAMILIES.find(([p]) => (s || '').toLowerCase().startsWith(p));
  return (hit(shortName(name)) || hit(arch) || [, 'ollama'])[1];
};

// Where the model runs, from how much of it sits in VRAM.
function where(m) {
  if (!m.size_vram) return 'CPU';
  return m.size_vram >= m.size ? 'GPU' : 'GPU+CPU';
}

// The model used last: Ollama pushes expires_at forward on every request.
const latest = models => [...models].sort((a, b) => Date.parse(b.expires_at) - Date.parse(a.expires_at))[0];

// Turns the /api/ps model list into the Discord activity. `mem` carries the last model and timer between polls.
function activity(models, mem, logos = {}, now = Date.now()) {
  const m = latest(models || []);
  if (!m) {
    mem.running = false;
    return {
      details: 'Idle',
      ...(mem.last && { state: `Last used: ${parse(mem.last).base}`.slice(0, 128) }),
      startTimestamp: mem.startedAt || now,
      ...(logos.idle && { largeImageKey: logos.idle, largeImageText: 'Idle' }),
    };
  }
  if (!mem.running || mem.last !== m.name) mem.startedAt = now; // a fresh load starts the timer
  mem.running = true;
  mem.last = m.name;
  const d = m.details || {};
  const logo = logos[family(m.name, d.family)] || logos.ollama;
  const p = parse(m.name);
  const quant = d.quantization_level && d.quantization_level !== 'unknown' ? d.quantization_level : p.quant;
  return {
    details: `Running ${p.base}`.slice(0, 128),
    state: [...p.tags, d.parameter_size, quant, where(m)].filter(Boolean).join(' · ').slice(0, 128),
    startTimestamp: mem.startedAt,
    ...(logo && { largeImageKey: logo, largeImageText: shortName(m.name) }),
  };
}

module.exports = { shortName, parse, family, where, activity };

if (require.main === module) {
  const { Client } = require('@xhayper/discord-rpc');
  const cfg = require('./config.json');
  fs.writeFileSync(path.join(__dirname, 'daemon.pid'), String(process.pid));
  const show = text => fs.writeFileSync(DISPLAY, text);
  const client = new Client({ clientId: cfg.clientId });
  const mem = {};
  let ready = false;

  async function push() {
    let models = [];
    try { models = (await (await fetch(OLLAMA)).json()).models; } catch {} // Ollama not running counts as idle
    const a = activity(models, mem, cfg.logos);
    if (!ready) return show('Waiting for Discord to open...');
    const { largeImageKey, largeImageText, ...plain } = a;
    // A bad image URL makes Discord reject the whole status, so fall back to no image.
    await client.user.setActivity(a).catch(() => client.user.setActivity(plain)).catch(() => {});
    show([a.details, a.state].filter(Boolean).join('\n'));
  }

  function connect() {
    client.login().catch(() => setTimeout(connect, 15000)); // Discord not open yet: retry quietly
  }

  client.on('ready', () => { ready = true; push(); });
  client.on('disconnected', () => { ready = false; push(); setTimeout(connect, 15000); });
  setInterval(push, 5000);
  push();
  connect();
}
