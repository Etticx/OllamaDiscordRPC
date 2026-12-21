const assert = require('assert');
const { shortName, parse, family, where, activity } = require('./rpc');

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

const logos = { qwen: 'Q', ollama: 'O', idle: 'I' };
const qwen = { name: 'qwen3:8b', size: 5, size_vram: 5, expires_at: '2026-01-01T00:05:00Z',
  details: { parameter_size: '8.2B', quantization_level: 'Q4_K_M' } };
const phi = { name: 'phi4', size: 5, size_vram: 0, expires_at: '2026-01-01T00:01:00Z', details: {} };
const mem = {};

assert.deepStrictEqual(activity([], mem, logos, 100),
  { details: 'Idle', startTimestamp: 100, largeImageKey: 'I', largeImageText: 'Idle' }); // idle before any model

assert.deepStrictEqual(activity([phi, qwen], mem, logos, 200), { // most recently used wins
  details: 'Running qwen3', state: '8.2B · Q4_K_M · GPU', startTimestamp: 200, largeImageKey: 'Q', largeImageText: 'qwen3:8b' });
assert.strictEqual(activity([qwen], mem, logos, 300).startTimestamp, 200); // same model keeps its timer

const idle = activity([], mem, logos, 400);
assert.deepStrictEqual([idle.details, idle.state, idle.startTimestamp], ['Idle', 'Last used: qwen3', 200]);
assert.strictEqual(activity([qwen], mem, logos, 500).startTimestamp, 500); // reloaded after idle -> new timer

const p = activity([phi], mem, logos, 600);
assert.deepStrictEqual([p.state, p.largeImageKey, p.startTimestamp], ['CPU', 'O', 600]); // unlisted family, new model
assert.strictEqual(activity([phi], {}, {}, 0).largeImageKey, undefined); // no logos set -> no image
assert.strictEqual(activity([{ ...phi, details: { quantization_level: 'unknown' } }], {}, {}).state, 'CPU'); // HF models can report 'unknown'
assert.deepStrictEqual(parse('hf.co/llmfan46/gemma-4-E4B-it-ultra-uncensored-heretic-GGUF:Q4_K_M'),
  { base: 'gemma-4-E4B-ultra', tags: ['uncensored', 'heretic'], quant: 'Q4_K_M' });
assert.deepStrictEqual(parse('qwen3.5:2b-q4_K_M'), { base: 'qwen3.5', tags: [], quant: 'q4_K_M' });
assert.deepStrictEqual(parse('qwen2.5-coder:7b'), { base: 'qwen2.5', tags: ['coder'], quant: undefined });
const hf = { name: 'hf.co/x/gemma-4-E4B-it-uncensored-GGUF:Q4_K_M', size: 2, size_vram: 1, expires_at: '2026-01-01T00:00:00Z',
  details: { family: 'gemma4', parameter_size: '7.52B', quantization_level: 'unknown' } };
assert.deepStrictEqual((({ details, state }) => [details, state])(activity([hf], {}, {})),
  ['Running gemma-4-E4B', 'uncensored · 7.52B · Q4_K_M · GPU+CPU']); // tags moved down, quant read from the name
console.log('ok');
