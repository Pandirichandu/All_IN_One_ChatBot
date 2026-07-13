import { useEffect, useRef, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { CHAT_MODES, MODELS } from '../../types';
import MessageBubble from './MessageBubble';
import { Sparkles, Zap, Code2, PenLine, BarChart3, Palette, FlaskConical } from 'lucide-react';

const modeIcons: Record<string, React.ReactNode> = {
  general:  <Sparkles size={13} />, code: <Code2 size={13} />, writing: <PenLine size={13} />,
  data: <BarChart3 size={13} />, creative: <Palette size={13} />, research: <FlaskConical size={13} />,
};

const SUGGESTIONS = [
  { icon: '💡', title: 'Explain a concept', desc: 'Break down complex topics', prompt: 'Explain how neural networks learn through backpropagation, with an intuitive analogy.' },
  { icon: '💻', title: 'Write code', desc: 'Generate or debug code', prompt: 'Write a Python function that implements a binary search tree with insert, delete, and search operations.' },
  { icon: '✍️', title: 'Draft content', desc: 'Emails, essays & more', prompt: 'Write a compelling LinkedIn post about the importance of continuous learning in tech.' },
  { icon: '🔍', title: 'Research a topic', desc: 'Deep dives & summaries', prompt: 'Summarize the key differences between RAG (Retrieval Augmented Generation) and fine-tuning for LLMs.' },
];

// Smart follow-up suggestions based on mode
const MODE_SUGGESTIONS: Record<string, string[]> = {
  general: ['Tell me more', 'Give me an example', 'Simplify this', 'What are the pros and cons?'],
  code: ['Add error handling', 'Write unit tests', 'Explain the code', 'Optimize performance'],
  writing: ['Make it more formal', 'Add more detail', 'Shorten this', 'Check the grammar'],
  data: ['Show the SQL query', 'Visualize this data', 'Statistical significance?', 'Suggest alternatives'],
  creative: ['Continue the story', 'Add more characters', 'Change the tone', 'Make it darker'],
  research: ['Go deeper on X', 'Counter-arguments?', 'Summarize key points', 'What are sources?'],
};

export default function ChatArea() {
  const { activeConversation, isLoading, sendUserMessage, mode, setMode, settings, favoriteMessage } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const messages = activeConversation?.messages ?? [];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const handleCopy = (text: string) => { navigator.clipboard.writeText(text); showToast('✅ Copied!'); };

  const isEmpty = messages.length === 0;
  const lastMsg = messages[messages.length - 1];
  const showSuggestions = settings.enableSuggestions && lastMsg?.role === 'assistant' && !isLoading && !lastMsg?.isStreaming;
  const suggestions = MODE_SUGGESTIONS[mode] ?? MODE_SUGGESTIONS.general;

  const selectedModel = MODELS.find(m => m.id === activeConversation?.model);

  return (
    <>
      {/* Mode Tabs */}
      <div className="mode-tabs-bar" role="tablist">
        {CHAT_MODES.map(m => (
          <button
            key={m.id}
            id={`mode-tab-${m.id}`}
            role="tab"
            aria-selected={mode === m.id}
            className={`mode-tab ${mode === m.id ? 'active' : ''}`}
            style={mode === m.id ? { background: m.color, borderColor: m.color } : {}}
            onClick={() => setMode(m.id)}
            title={m.description}
          >
            {modeIcons[m.id]}
            <span className="mode-name">{m.name}</span>
          </button>
        ))}

        {selectedModel?.supportsVision && (
          <span className="vision-badge" style={{ marginLeft: 'auto', flexShrink: 0 }}>👁️ Vision</span>
        )}
      </div>

      {/* Messages */}
      <div className="chat-area" id="chat-messages-area">
        {isEmpty ? (
          <div className="welcome-screen">
            <div className="welcome-icon">
              <Sparkles size={32} style={{ color: 'var(--text-accent)' }} />
            </div>
            <div className="welcome-brand">AEGIS // INTELLIGENCE CONSOLE</div>
            <h1 className="welcome-title">Cognitive Orchestration Suite</h1>
            <p className="welcome-subtitle">
              An enterprise-grade interface bridging OpenAI, Anthropic, Gemini, and Groq into a singular, highly optimized workspace.
            </p>

            <div className="welcome-stats">
              <div className="welcome-stat"><div className="welcome-stat-value">15+</div><div className="welcome-stat-label">AI Cores</div></div>
              <div className="welcome-stat"><div className="welcome-stat-value">6</div><div className="welcome-stat-label">Routing Modes</div></div>
              <div className="welcome-stat"><div className="welcome-stat-value">15</div><div className="welcome-stat-label">Agent Personas</div></div>
              <div className="welcome-stat"><div className="welcome-stat-value">50+</div><div className="welcome-stat-label">Prompt Packs</div></div>
            </div>

            <div className="welcome-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} id={`suggestion-${i}`} className="suggestion-card" onClick={() => sendUserMessage(s.prompt)}>
                  <div className="suggestion-icon">{s.icon}</div>
                  <div className="suggestion-title">{s.title}</div>
                  <div className="suggestion-desc">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onCopy={handleCopy}
                onFavorite={favoriteMessage}
              />
            ))}

            {isLoading && lastMsg?.role !== 'assistant' && (
              <div className="message-row assistant">
                <div className="msg-avatar assistant">🤖</div>
                <div className="msg-content-wrap">
                  <div className="msg-meta"><span className="msg-meta-name">AI Assistant</span></div>
                  <div className="msg-bubble" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="typing-indicator">
                      <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Zap size={11} style={{ color: 'var(--text-accent)' }} /> Generating…
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Smart follow-up suggestions */}
            {showSuggestions && (
              <div className="suggestion-chips">
                {suggestions.map(s => (
                  <button key={s} className="suggestion-chip" onClick={() => sendUserMessage(s)}>{s}</button>
                ))}
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {toast && <div className="toast" role="alert">{toast}</div>}
    </>
  );
}
