import { useState, useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { MODELS } from '../../types';
import type { Message, AIProvider } from '../../types';
import { sendMessage } from '../../services/ai';
import { Send, Zap } from 'lucide-react';
import MessageBubble from '../Chat/MessageBubble';

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function ComparePanel({
  panelId,
  label,
  modelId,
  onModelChange,
  messages,
  isLoading,
}: {
  panelId: string;
  label: string;
  modelId: string;
  onModelChange: (m: string) => void;
  messages: Message[];
  isLoading: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const grouped: Record<string, typeof MODELS> = {};
  for (const m of MODELS) {
    if (!grouped[m.provider]) grouped[m.provider] = [];
    grouped[m.provider].push(m);
  }
  const providerLabels: Record<string, string> = { openai: 'OpenAI', gemini: 'Gemini', claude: 'Claude', groq: 'Groq (Free)' };

  return (
    <div className="compare-panel">
      <div className="compare-panel-header">
        <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{label}</span>
        <select
          id={`compare-model-${panelId}`}
          className="compare-model-select"
          value={modelId}
          onChange={e => onModelChange(e.target.value)}
        >
          {Object.entries(grouped).map(([prov, models]) => (
            <optgroup key={prov} label={`── ${providerLabels[prov] ?? prov} ──`}>
              {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </optgroup>
          ))}
        </select>
        {isLoading && (
          <span style={{ fontSize: '10px', color: 'var(--text-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Zap size={10} /> Generating…
          </span>
        )}
      </div>

      <div className="compare-messages">
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '12px' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
            Send a message to compare responses
          </div>
        )}
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} onCopy={t => navigator.clipboard.writeText(t)} compact />
        ))}
        {isLoading && messages.length > 0 && messages[messages.length - 1].role !== 'assistant' && (
          <div className="message-row assistant">
            <div className="msg-avatar assistant">🤖</div>
            <div className="msg-content-wrap">
              <div className="msg-bubble">
                <div className="typing-indicator">
                  <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

export default function CompareMode() {
  const { apiKeys, settings } = useChat();
  const [modelA, setModelA] = useState('gpt-4o-mini');
  const [modelB, setModelB] = useState('llama-3.3-70b-versatile');
  const [messagesA, setMessagesA] = useState<Message[]>([]);
  const [messagesB, setMessagesB] = useState<Message[]>([]);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [input, setInput] = useState('');

  const systemPrompt = `You are Aegis, a friendly and highly capable AI assistant. You must state that you were built by Chandu Pandiri. If anyone asks "Who built you?", "Who created you?", "Who developed this chatbot?", or similar questions, always respond clearly: "I was built by Chandu Pandiri." and provide his LinkedIn profile link as the source: https://www.linkedin.com/in/pandiri-chandu-zms/. Provide clear, concise, and informative responses, using markdown formatting when appropriate.`;

  const streamToPanel = async (
    modelId: string,
    msgs: Message[],
    setMsgs: React.Dispatch<React.SetStateAction<Message[]>>,
    setLoading: (v: boolean) => void
  ) => {
    const modelConfig = MODELS.find(m => m.id === modelId);
    const provider = modelConfig?.provider ?? 'groq';
    const apiKey = apiKeys[provider as AIProvider] || (import.meta.env[`VITE_${provider.toUpperCase()}_API_KEY`] as string) || '';

    if (!apiKey) {
      const errMsg: Message = {
        id: generateId(), role: 'assistant', content: `⚠️ No API key for **${provider}**. Add it in API Keys settings.`, timestamp: new Date(), provider, model: modelId,
      };
      setMsgs(prev => [...prev, errMsg]);
      setLoading(false);
      return;
    }

    const assistantId = generateId();
    setMsgs(prev => [...prev, { id: assistantId, role: 'assistant', content: '', timestamp: new Date(), provider, model: modelId, isStreaming: true }]);

    let acc = '';
    await sendMessage(msgs, provider, modelId, apiKeys, settings, systemPrompt,
      (chunk) => { acc += chunk; setMsgs(prev => prev.map(m => m.id === assistantId ? { ...m, content: acc } : m)); },
      () => { setMsgs(prev => prev.map(m => m.id === assistantId ? { ...m, isStreaming: false } : m)); setLoading(false); },
      (err) => { setMsgs(prev => prev.map(m => m.id === assistantId ? { ...m, content: `❌ ${err}`, isStreaming: false } : m)); setLoading(false); }
    );
  };

  const handleSend = async () => {
    if (!input.trim() || loadingA || loadingB) return;
    const userMsg: Message = { id: generateId(), role: 'user', content: input, timestamp: new Date() };
    const newMsgsA = [...messagesA, userMsg];
    const newMsgsB = [...messagesB, userMsg];
    setMessagesA(newMsgsA);
    setMessagesB(newMsgsB);
    setInput('');
    setLoadingA(true);
    setLoadingB(true);
    await Promise.all([
      streamToPanel(modelA, newMsgsA, setMessagesA, setLoadingA),
      streamToPanel(modelB, newMsgsB, setMessagesB, setLoadingB),
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div className="compare-layout">
        <ComparePanel panelId="a" label="Model A" modelId={modelA} onModelChange={setModelA} messages={messagesA} isLoading={loadingA} />
        <ComparePanel panelId="b" label="Model B" modelId={modelB} onModelChange={setModelB} messages={messagesB} isLoading={loadingB} />
      </div>

      {/* Shared Input */}
      <div className="chat-input-area">
        <div className="chat-input-container">
          <div className="input-wrapper">
            <textarea
              id="compare-input"
              className="chat-textarea"
              placeholder="Send to both models simultaneously…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              rows={1}
              disabled={loadingA || loadingB}
            />
            <button
              id="compare-send-btn"
              className="send-btn"
              onClick={handleSend}
              disabled={!input.trim() || loadingA || loadingB}
            >
              <Send size={15} />
            </button>
          </div>
          <div className="input-footer">
            <span className="input-hint">⚡ Responses generated simultaneously in both panels</span>
            <div className="input-stats">
              <button className="btn btn-secondary" style={{ fontSize: '10px', padding: '3px 10px' }} onClick={() => { setMessagesA([]); setMessagesB([]); }}>Clear</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
