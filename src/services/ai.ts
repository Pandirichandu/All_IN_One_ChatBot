import type { ApiKeys, AppSettings, Message, ImageAttachment } from '../types';

// ─── Helper: Build OpenAI message content (with optional image) ───────────────
function buildOpenAIContent(content: string, image?: ImageAttachment) {
  if (!image) return content;
  return [
    {
      type: 'image_url',
      image_url: {
        url: `data:${image.mimeType};base64,${image.data}`,
        detail: 'high',
      },
    },
    { type: 'text', text: content },
  ];
}

// ─── OpenAI ───────────────────────────────────────────────────────────────────
export async function streamOpenAI(
  messages: Message[],
  model: string,
  apiKey: string,
  settings: AppSettings,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: string) => void
) {
  const payload = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role,
        content: m.image ? buildOpenAIContent(m.content, m.image) : m.content,
      })),
    ],
    temperature: settings.temperature,
    max_tokens: settings.maxTokens,
    stream: settings.streamingEnabled,
  };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'openai', model, payload, userApiKey: apiKey }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      onError(err?.error?.message ?? err?.error ?? `OpenAI error ${res.status}`);
      return;
    }

    if (!settings.streamingEnabled) {
      const data = await res.json();
      onChunk(data.choices[0].message.content);
      onDone();
      return;
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.replace(/^data: /, '').trim();
        if (!trimmed || trimmed === '[DONE]') continue;
        try {
          const json = JSON.parse(trimmed);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) onChunk(delta);
        } catch { /* skip */ }
      }
    }
    onDone();
  } catch (e) { onError((e as Error).message); }
}

// ─── Groq ─────────────────────────────────────────────────────────────────────
export async function streamGroq(
  messages: Message[],
  model: string,
  apiKey: string,
  settings: AppSettings,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: string) => void
) {
  const payload = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    temperature: Math.min(settings.temperature, 1),
    max_tokens: settings.maxTokens,
    stream: settings.streamingEnabled,
  };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'groq', model, payload, userApiKey: apiKey }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      onError(err?.error?.message ?? err?.error ?? `Groq error ${res.status}`);
      return;
    }

    if (!settings.streamingEnabled) {
      const data = await res.json();
      onChunk(data.choices[0].message.content);
      onDone();
      return;
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.replace(/^data: /, '').trim();
        if (!trimmed || trimmed === '[DONE]') continue;
        try {
          const json = JSON.parse(trimmed);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) onChunk(delta);
        } catch { /* skip */ }
      }
    }
    onDone();
  } catch (e) { onError((e as Error).message); }
}

// ─── Claude ───────────────────────────────────────────────────────────────────
export async function streamClaude(
  messages: Message[],
  model: string,
  apiKey: string,
  settings: AppSettings,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: string) => void
) {
  const claudeMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => {
      if (m.image) {
        return {
          role: m.role,
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: m.image.mimeType,
                data: m.image.data,
              },
            },
            { type: 'text', text: m.content },
          ],
        };
      }
      return { role: m.role, content: m.content };
    });

  const payload = {
    model,
    system: systemPrompt,
    messages: claudeMessages,
    max_tokens: settings.maxTokens,
    temperature: settings.temperature,
    stream: settings.streamingEnabled,
  };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'claude', model, payload, userApiKey: apiKey }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      onError(err?.error?.message ?? err?.error ?? `Claude error ${res.status}`);
      return;
    }

    if (!settings.streamingEnabled) {
      const data = await res.json();
      onChunk(data.content[0].text);
      onDone();
      return;
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const trimmed = line.slice(6).trim();
          if (!trimmed) continue;
          try {
            const json = JSON.parse(trimmed);
            if (json.type === 'content_block_delta') {
              const delta = json.delta?.text;
              if (delta) onChunk(delta);
            }
          } catch { /* skip */ }
        }
      }
    }
    onDone();
  } catch (e) { onError((e as Error).message); }
}

// ─── Gemini ───────────────────────────────────────────────────────────────────
export async function streamGemini(
  messages: Message[],
  model: string,
  apiKey: string,
  settings: AppSettings,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: string) => void
) {
  const geminiMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => {
      const parts: object[] = [];
      if (m.image) {
        parts.push({
          inline_data: { mime_type: m.image.mimeType, data: m.image.data },
        });
      }
      parts.push({ text: m.content });
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts,
      };
    });

  const payload = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: geminiMessages,
    generationConfig: {
      temperature: settings.temperature,
      maxOutputTokens: settings.maxTokens,
    },
  };

  const payloadWithStream = {
    ...payload,
    stream: settings.streamingEnabled,
  };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'gemini', model, payload: payloadWithStream, userApiKey: apiKey }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      onError(err?.error?.message ?? err?.error ?? `Gemini error ${res.status}`);
      return;
    }

    if (!settings.streamingEnabled) {
      const data = await res.json();
      onChunk(data.candidates?.[0]?.content?.parts?.[0]?.text ?? '');
      onDone();
      return;
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.replace(/^data: /, '').trim();
        if (!trimmed) continue;
        try {
          const json = JSON.parse(trimmed);
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) onChunk(text);
        } catch { /* skip */ }
      }
    }
    onDone();
  } catch (e) { onError((e as Error).message); }
}

// ─── Unified dispatcher ────────────────────────────────────────────────────────
export async function sendMessage(
  messages: Message[],
  provider: string,
  model: string,
  apiKeys: ApiKeys,
  settings: AppSettings,
  systemPrompt: string,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: string) => void
) {
  switch (provider) {
    case 'openai': return streamOpenAI(messages, model, apiKeys.openai, settings, systemPrompt, onChunk, onDone, onError);
    case 'groq':   return streamGroq(messages, model, apiKeys.groq, settings, systemPrompt, onChunk, onDone, onError);
    case 'claude': return streamClaude(messages, model, apiKeys.claude, settings, systemPrompt, onChunk, onDone, onError);
    case 'gemini': return streamGemini(messages, model, apiKeys.gemini, settings, systemPrompt, onChunk, onDone, onError);
    default: onError(`Unknown provider: ${provider}`);
  }
}
