// Vercel serverless proxy for Google Gemini.
// Keeps GEMINI_API_KEY server-side; supports text, vision, and structured JSON.
// Includes simple per-IP token-bucket rate limiting (best-effort, in-memory).

import { GoogleGenerativeAI } from '@google/generative-ai';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 12; // ~12 req/min/IP — well under Gemini Tier 1 (15 RPM total)
const buckets = new Map();

function rateLimit(ip) {
  const now = Date.now();
  const b = buckets.get(ip) || { count: 0, reset: now + RATE_LIMIT_WINDOW_MS };
  if (now > b.reset) { b.count = 0; b.reset = now + RATE_LIMIT_WINDOW_MS; }
  b.count += 1;
  buckets.set(ip, b);
  return b.count <= RATE_LIMIT_MAX;
}

function clientIp(req) {
  return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server missing GEMINI_API_KEY' });

  if (!rateLimit(clientIp(req))) {
    return res.status(429).json({ error: 'Rate limit exceeded. Try again in a minute.' });
  }

  try {
    const { mode, prompt, system, history, image, mimeType, model, json } = req.body || {};
    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = model || 'gemini-2.5-flash';

    const generationConfig = {};
    if (json) {
      generationConfig.responseMimeType = 'application/json';
    }

    const m = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: system,
      generationConfig,
    });

    let result;
    if (mode === 'vision' && image) {
      const parts = [
        { inlineData: { data: image, mimeType: mimeType || 'image/jpeg' } },
        { text: prompt },
      ];
      result = await m.generateContent(parts);
    } else if (history && Array.isArray(history) && history.length > 0) {
      const chat = m.startChat({ history });
      result = await chat.sendMessage(prompt);
    } else {
      result = await m.generateContent(prompt);
    }

    const text = result.response.text();
    return res.status(200).json({ text });
  } catch (err) {
    console.error('Gemini error:', err);
    const msg = err?.message || 'Unknown error';
    const status = msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
    return res.status(status).json({ error: msg });
  }
}
