import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Copy, Check, User, Bot, Volume2, VolumeX, Star, GitBranch } from 'lucide-react';
import type { Message } from '../../types';
import type { ComponentPropsWithoutRef } from 'react';
import { useVoiceOutput } from '../../hooks/useVoice';
import 'katex/dist/katex.min.css';

interface MessageBubbleProps {
  message: Message;
  onCopy: (text: string) => void;
  onFavorite?: (id: string) => void;
  compact?: boolean;
}

// ── Mermaid Block ─────────────────────────────────────────────────────────────
function MermaidBlock({ code }: { code: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose' });
      try {
        const id = `mermaid-${Math.random().toString(36).slice(2)}`;
        mermaid.render(id, code).then(({ svg }) => {
          if (active && containerRef.current) {
            containerRef.current.innerHTML = svg;
          }
        }).catch(e => { if (active) setError(String(e)); });
      } catch (e) { if (active) setError(String(e)); }
    });
    return () => { active = false; };
  }, [code]);

  if (error) return (
    <div style={{ padding: '12px', borderRadius: 'var(--r-md)', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', fontSize: '12px', color: 'var(--error)' }}>
      ⚠️ Diagram error: {error}
    </div>
  );
  return <div className="mermaid-block" ref={containerRef} />;
}

// ── Code Block ────────────────────────────────────────────────────────────────
function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false);

  if (language === 'mermaid') return <MermaidBlock code={value} />;

  return (
    <div style={{ position: 'relative', marginBottom: '4px' }}>
      <div className="code-block-header">
        <span className="code-lang">{language || 'text'}</span>
        <button
          className={`copy-code-btn ${copied ? 'copied' : ''}`}
          onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        >
          {copied ? <Check size={10} /> : <Copy size={10} />} {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        customStyle={{ margin: 0, padding: '14px', fontSize: '12px', borderRadius: '0 0 10px 10px', background: '#0d0d1f', lineHeight: '1.6' }}
        PreTag="div"
        wrapLongLines
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function MessageBubble({ message, onCopy, onFavorite, compact = false }: MessageBubbleProps) {
  const [bubbleCopied, setBubbleCopied] = useState(false);
  const { isSpeaking, isSupported: ttsSupported, speak, stop } = useVoiceOutput();
  const isUser = message.role === 'user';

  const handleCopy = () => { onCopy(message.content); setBubbleCopied(true); setTimeout(() => setBubbleCopied(false), 2000); };
  const handleSpeak = () => { if (isSpeaking) { stop(); } else { speak(message.content); } };

  const providerColors: Record<string, string> = {
    openai: '#10b981', gemini: '#60a5fa', claude: '#f59e0b', groq: '#a78bfa',
  };

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className={`msg-avatar ${isUser ? 'user' : 'assistant'}`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      <div className="msg-content-wrap">
        {!compact && (
          <div className="msg-meta">
            <span className="msg-meta-name">{isUser ? 'You' : 'AI Assistant'}</span>
            {!isUser && message.model && (
              <span className="model-tag" style={{ borderColor: message.provider ? `${providerColors[message.provider]}40` : undefined }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: message.provider ? providerColors[message.provider] : 'var(--text-accent)', flexShrink: 0, display: 'inline-block' }} />
                {message.model}
              </span>
            )}
            <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            {message.isFavorited && <Star size={10} style={{ color: '#f59e0b', fill: '#f59e0b' }} />}
          </div>
        )}

        <div className="msg-bubble">
          {/* Image preview */}
          {message.image && (
            <img src={message.image.previewUrl} alt="attached" className="msg-image-preview" />
          )}

          {isUser ? (
            <div style={{ whiteSpace: 'pre-wrap', fontSize: 'var(--fs-md)', lineHeight: 1.65 }}>
              {message.content}
            </div>
          ) : (
            <div className="markdown-content">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  code(props: ComponentPropsWithoutRef<'code'> & { inline?: boolean }) {
                    const { inline, className, children } = props;
                    const match = /language-(\w+)/.exec(className || '');
                    const language = match ? match[1] : '';
                    const value = String(children).replace(/\n$/, '');
                    if (!inline && (match || value.includes('\n'))) {
                      return <CodeBlock language={language} value={value} />;
                    }
                    return <code className={className}>{children}</code>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
              {message.isStreaming && <span className="streaming-cursor" />}
            </div>
          )}
        </div>

        {/* Actions */}
        {!compact && !isUser && message.content && !message.isStreaming && (
          <div className="msg-actions">
            <button className={`msg-action-btn ${bubbleCopied ? 'copied' : ''}`} onClick={handleCopy} title="Copy">
              {bubbleCopied ? <Check size={11} /> : <Copy size={11} />}
            </button>
            {ttsSupported && (
              <button className={`msg-action-btn ${isSpeaking ? 'favorited' : ''}`} onClick={handleSpeak} title={isSpeaking ? 'Stop' : 'Read aloud'}>
                {isSpeaking ? <VolumeX size={11} /> : <Volume2 size={11} />}
              </button>
            )}
            {onFavorite && (
              <button className={`msg-action-btn ${message.isFavorited ? 'favorited' : ''}`} onClick={() => onFavorite(message.id)} title="Favorite">
                <Star size={11} style={message.isFavorited ? { fill: 'currentColor' } : {}} />
              </button>
            )}
            <button className="msg-action-btn" title="Branch from here (coming soon)" style={{ opacity: .5 }}>
              <GitBranch size={11} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
