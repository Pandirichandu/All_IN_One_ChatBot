import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Log incoming requests for dev visibility
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
  next();
});

// Stylized status page for the root endpoint
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Aegis Intelligence Console API</title>
        <style>
          body { background: #030308; color: #f0eeff; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
          .container { border: 1px solid rgba(124,58,237,0.15); padding: 40px; border-radius: 16px; background: rgba(13,13,31,0.5); backdrop-filter: blur(20px); box-shadow: 0 12px 40px rgba(0,0,0,0.6); max-width: 400px; }
          h1 { font-size: 24px; font-weight: 800; background: linear-gradient(120deg,#7c3aed,#3b82f6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 0 0 10px; }
          p { color: #a8a6c8; font-size: 13px; margin: 0 0 20px; line-height: 1.5; }
          .status { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 9999px; background: rgba(16,185,129,0.1); color: #10b981; font-size: 11px; font-weight: bold; letter-spacing: 0.5px; }
          .dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 8px #10b981; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>AEGIS API PROXY</h1>
          <p>Secure cognitive orchestration layer running successfully.</p>
          <span class="status"><span class="dot"></span>ACTIVE & ONLINE</span>
        </div>
      </body>
    </html>
  `);
});

// Secure API proxy endpoint
app.post('/api/chat', async (req, res) => {
  const { provider, model, payload, userApiKey } = req.body;

  if (!provider) {
    return res.status(400).json({ error: 'Missing provider parameter' });
  }

  let url = '';
  const headers = { 'Content-Type': 'application/json' };

  if (provider === 'openai') {
    url = 'https://api.openai.com/v1/chat/completions';
    const key = userApiKey || process.env.VITE_OPENAI_API_KEY;
    if (!key) return res.status(500).json({ error: 'OpenAI API key not configured on server and no user key provided' });
    headers['Authorization'] = `Bearer ${key}`;
  } else if (provider === 'groq') {
    url = 'https://api.groq.com/openai/v1/chat/completions';
    const key = userApiKey || process.env.VITE_GROQ_API_KEY;
    if (!key) return res.status(500).json({ error: 'Groq API key not configured on server and no user key provided' });
    headers['Authorization'] = `Bearer ${key}`;
  } else if (provider === 'claude') {
    url = 'https://api.anthropic.com/v1/messages';
    const key = userApiKey || process.env.VITE_CLAUDE_API_KEY;
    if (!key) return res.status(500).json({ error: 'Claude API key not configured on server and no user key provided' });
    headers['x-api-key'] = key;
    headers['anthropic-version'] = '2023-06-01';
    headers['anthropic-dangerous-direct-browser-access'] = 'true';
  } else if (provider === 'gemini') {
    const key = userApiKey || process.env.VITE_GEMINI_API_KEY;
    if (!key) return res.status(500).json({ error: 'Gemini API key not configured on server and no user key provided' });
    const endpoint = payload.stream ? 'streamGenerateContent' : 'generateContent';
    url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${endpoint}?key=${key}${payload.stream ? '&alt=sse' : ''}`;
  } else {
    return res.status(400).json({ error: `Unknown provider: ${provider}` });
  }

  try {
    const upstreamResponse = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!upstreamResponse.ok) {
      const errText = await upstreamResponse.text();
      try {
        const errJson = JSON.parse(errText);
        return res.status(upstreamResponse.status).json(errJson);
      } catch {
        return res.status(upstreamResponse.status).send(errText);
      }
    }

    if (payload.stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
    } else {
      res.setHeader('Content-Type', 'application/json');
    }

    // Pipe the stream from upstream response body to client response
    const reader = upstreamResponse.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();
  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    configuredKeys: {
      openai: !!process.env.VITE_OPENAI_API_KEY,
      gemini: !!process.env.VITE_GEMINI_API_KEY,
      claude: !!process.env.VITE_CLAUDE_API_KEY,
      groq: !!process.env.VITE_GROQ_API_KEY,
    }
  });
});

if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`🚀 Secure API Proxy Server running at http://localhost:${PORT}`);
  });
}

export default app;
