import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { X, Key, ExternalLink, Eye, EyeOff, CheckCircle } from 'lucide-react';

interface ProviderInfo {
  key: 'openai' | 'gemini' | 'claude' | 'groq';
  name: string;
  emoji: string;
  color: string;
  placeholder: string;
  freeNote?: string;
  docsUrl: string;
  getKeyUrl: string;
}

const PROVIDERS: ProviderInfo[] = [
  {
    key: 'groq',
    name: 'Groq (LLaMA, Mistral, Gemma)',
    emoji: '🟣',
    color: '#7c3aed',
    placeholder: 'gsk_...',
    freeNote: '✅ Free tier available!',
    docsUrl: 'https://console.groq.com/docs',
    getKeyUrl: 'https://console.groq.com/keys',
  },
  {
    key: 'openai',
    name: 'OpenAI (GPT-4o, GPT-3.5)',
    emoji: '🟢',
    color: '#10b981',
    placeholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/docs',
    getKeyUrl: 'https://platform.openai.com/api-keys',
  },
  {
    key: 'gemini',
    name: 'Google Gemini',
    emoji: '🔵',
    color: '#3b82f6',
    placeholder: 'AIza...',
    freeNote: '✅ Free tier available!',
    docsUrl: 'https://ai.google.dev/docs',
    getKeyUrl: 'https://aistudio.google.com/app/apikey',
  },
  {
    key: 'claude',
    name: 'Anthropic Claude',
    emoji: '🟡',
    color: '#f59e0b',
    placeholder: 'sk-ant-...',
    docsUrl: 'https://docs.anthropic.com',
    getKeyUrl: 'https://console.anthropic.com/settings/keys',
  },
];

function ApiKeyField({
  prov,
  value,
  onChange,
}: {
  prov: ProviderInfo;
  value: string;
  onChange: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  const hasKey = value.trim().length > 6;

  return (
    <div className="provider-section">
      <div className="provider-section-header">
        <span style={{ fontSize: '20px' }}>{prov.emoji}</span>
        <div>
          <div className="provider-section-title">{prov.name}</div>
          {prov.freeNote && (
            <div style={{ fontSize: '11px', color: 'var(--success)', marginTop: '2px' }}>
              {prov.freeNote}
            </div>
          )}
        </div>
        <a href={prov.getKeyUrl} target="_blank" rel="noopener noreferrer" className="provider-link">
          Get key <ExternalLink size={10} />
        </a>
      </div>

      <div style={{ position: 'relative' }}>
        <input
          id={`api-key-${prov.key}`}
          className="form-input"
          type={show ? 'text' : 'password'}
          placeholder={prov.placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ paddingRight: '70px' }}
        />
        <div style={{
          position: 'absolute',
          right: '8px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          {hasKey && <CheckCircle size={14} style={{ color: 'var(--success)' }} />}
          <button
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ApiKeysModal() {
  const { apiKeys, setApiKeys, setApiKeysOpen } = useChat();
  const [localKeys, setLocalKeys] = useState({ ...apiKeys });

  const handleSave = () => {
    setApiKeys(localKeys);
    setApiKeysOpen(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setApiKeysOpen(false)}>
      <div className="modal" role="dialog" aria-labelledby="api-keys-modal-title">
        <div className="modal-header">
          <div className="modal-title">
            <Key size={18} style={{ color: 'var(--text-accent)' }} />
            <span id="api-keys-modal-title">API Keys</span>
          </div>
          <button className="modal-close-btn" onClick={() => setApiKeysOpen(false)}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(124, 58, 237, 0.1)',
            border: '1px solid rgba(124, 58, 237, 0.3)',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
          }}>
            🔒 <strong>Your keys are stored locally</strong> in your browser and never sent to any server.
            All API calls go directly from your browser to the AI providers.
          </div>

          {PROVIDERS.map((prov) => (
            <ApiKeyField
              key={prov.key}
              prov={prov}
              value={localKeys[prov.key]}
              onChange={(v) => setLocalKeys((prev) => ({ ...prev, [prov.key]: v }))}
            />
          ))}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setApiKeysOpen(false)}>
            Cancel
          </button>
          <button id="save-api-keys-btn" className="btn btn-primary" onClick={handleSave}>
            <Key size={14} /> Save Keys
          </button>
        </div>
      </div>
    </div>
  );
}
