// Unified Gemini client.
// In production: calls our /api/gemini serverless proxy (key stays server-side).
// In local dev: optionally uses VITE_GEMINI_API_KEY directly (set in .env.local).

import { GoogleGenerativeAI } from '@google/generative-ai';

const PROXY_URL = '/api/gemini';
const DEV_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const USE_DIRECT = import.meta.env.DEV && !!DEV_KEY;

let directClient = null;
function getDirect() {
  if (!directClient && DEV_KEY) directClient = new GoogleGenerativeAI(DEV_KEY);
  return directClient;
}

async function callDirect({ prompt, system, history, image, mimeType, model, json }) {
  const ai = getDirect();
  if (!ai) throw new Error('No direct Gemini client (set VITE_GEMINI_API_KEY for dev)');
  const generationConfig = json ? { responseMimeType: 'application/json' } : {};
  const m = ai.getGenerativeModel({
    model: model || 'gemini-2.5-flash',
    systemInstruction: system,
    generationConfig,
  });
  let result;
  if (image) {
    result = await m.generateContent([
      { inlineData: { data: image, mimeType: mimeType || 'image/jpeg' } },
      { text: prompt },
    ]);
  } else if (history?.length) {
    const chat = m.startChat({ history });
    result = await chat.sendMessage(prompt);
  } else {
    result = await m.generateContent(prompt);
  }
  return result.response.text();
}

async function callProxy(payload) {
  const res = await fetch(PROXY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.error || `Gemini error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  const { text } = await res.json();
  return text;
}

export async function askGemini(opts) {
  if (USE_DIRECT) return callDirect(opts);
  try {
    return await callProxy(opts);
  } catch (e) {
    if (DEV_KEY) {
      console.warn('Proxy failed, falling back to direct Gemini:', e.message);
      return callDirect(opts);
    }
    throw e;
  }
}

export async function askGeminiJson(opts) {
  const text = await askGemini({ ...opts, json: true });
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Gemini returned non-JSON output');
  }
}
