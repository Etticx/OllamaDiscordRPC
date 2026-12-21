const assert = require('assert');
const { shortName, parse, family, where, selectedModel, activity } = require('./rpc');

assert.strictEqual(shortName('hf.co/llmfan46/gemma-4-E4B-it-GGUF:Q4_K_M'), 'gemma-4-E4B-it:Q4_K_M');
assert.strictEqual(shortName('qwen3.5:2b-q4_K_M'), 'qwen3.5:2b-q4_K_M');
assert.strictEqual(family('hf.co/llmfan46/gemma-4-E4B-it-GGUF:Q4_K_M'), 'gemma'); // Hugging Face name
assert.strictEqual(family('my-finetune:latest', 'qwen35'), 'qwen'); // falls back to the architecture

assert.strictEqual(family('qwen3:8b'), 'qwen');
assert.strictEqual(family('qwq:32b'), 'qwen');
assert.strictEqual(family('Llama3.2:latest'), 'llama');
assert.strictEqual(family('devstral'), 'mistral');
assert.strictEqual(family('gpt-oss:20b'), 'gpt-oss');
assert.strictEqual(family('granite3'), 'ollama'); // not listed -> Ollama logo

assert.strictEqual(where({ size: 10, size_vram: 10 }), 'GPU');
assert.strictEqual(where({ size: 10, size_vram: 4 }), 'GPU+CPU');
assert.strictEqual(where({ size: 10, size_vram: 0 }), 'CPU');

const logos = { qwen: 'Q', gemma: 'G', ollama: 'O' };
const qwen = { name: 'qwen3:8b', size: 5, size_vram: 5, expires_at: '2026-01-01T00:05:00Z',
  details: { parameter_size: '8.2B', quantization_level: 'Q4_K_M' } };
const phi = { name: 'phi4', size: 5, size_vram: 0, expires_at: '2026-01-01T00:01:00Z', details: {} };
const gemma = { name: 'hf.co/x/gemma-4-E4B-it-uncensored-GGUF:Q4_K_M',
  details: { family: 'gemma4', parameter_size: '7.52B', quantization_level: 'unknown' } };
const mem = {};

assert.deepStrictEqual(activity({}, mem, logos, 100), // nothing used yet
  { details: 'Ollama', startTimestamp: 100, largeImageKey: 'O', largeImageText: 'Ollama' });

assert.deepStrictEqual(activity({ loaded: [phi, qwen] }, mem, logos, 200), { // no app pick: most recently used loaded model
  details: 'Running qwen3', state: '8.2B · Q4_K_M · GPU', startTimestamp: 200, largeImageKey: 'Q', largeImageText: 'qwen3:8b' });
assert.strictEqual(activity({ loaded: [qwen] }, mem, logos, 300).startTimestamp, 200); // same model keeps its timer

const unloaded = activity({ installed: [qwen] }, mem, logos, 400); // Ollama unloaded it: stays, details from /api/tags
assert.deepStrictEqual([unloaded.details, unloaded.state, unloaded.startTimestamp], ['Running qwen3', '8.2B · Q4_K_M', 200]);
assert.strictEqual(activity({}, mem, logos, 450).details, 'Running qwen3'); // even with Ollama off

const picked = activity({ loaded: [qwen], installed: [qwen, gemma], selected: gemma.name }, mem, logos, 500); // app pick wins
assert.deepStrictEqual([picked.details, picked.state, picked.largeImageKey, picked.startTimestamp],
  ['Running gemma-4-E4B', 'uncensored · 7.52B · Q4_K_M', 'G', 500]); // tags moved down, quant from the name, new timer

const p = activity({ loaded: [phi] }, {}, logos, 600);
assert.deepStrictEqual([p.state, p.largeImageKey], ['CPU', 'O']); // unlisted family
assert.strictEqual(activity({ loaded: [phi] }, {}, {}, 0).largeImageKey, undefined); // no logos set -> no image

// Reads the app's pick from a settings table like the Ollama app's; a missing file gives null.
const fs = require('fs'), os = require('os'), path = require('path');
const db = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ollama-test-')), 'db.sqlite');
const w = new (require('node:sqlite').DatabaseSync)(db);
w.exec("CREATE TABLE settings (id INTEGER PRIMARY KEY, selected_model TEXT NOT NULL DEFAULT ''); INSERT INTO settings (id, selected_model) VALUES (1, 'qwen3:8b')");
w.close();
assert.strictEqual(selectedModel(db), 'qwen3:8b');
assert.strictEqual(selectedModel(db + '.missing'), null);
fs.rmSync(path.dirname(db), { recursive: true });

assert.deepStrictEqual(parse('hf.co/llmfan46/gemma-4-E4B-it-ultra-uncensored-heretic-GGUF:Q4_K_M'),
  { base: 'gemma-4-E4B-ultra', tags: ['uncensored', 'heretic'], quant: 'Q4_K_M' });
assert.deepStrictEqual(parse('qwen3.5:2b-q4_K_M'), { base: 'qwen3.5', tags: [], quant: 'q4_K_M' });
assert.deepStrictEqual(parse('qwen2.5-coder:7b'), { base: 'qwen2.5', tags: ['coder'], quant: undefined });
console.log('ok');
