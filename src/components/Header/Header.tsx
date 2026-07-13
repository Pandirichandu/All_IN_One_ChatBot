import { useChat } from '../../context/ChatContext';
import { MODELS, CHAT_MODES } from '../../types';
import { PERSONAS } from '../../data/personas';
import {
  PanelLeftClose, PanelLeft, Key, Settings, Moon, Sun, RotateCcw,
  Download, Trash2, Command, GitCompare, Bot, Zap
} from 'lucide-react';

export default function Header() {
  const {
    model, setModel, setProvider, settings, setSettings,
    sidebarOpen, setSidebarOpen, setSettingsOpen, setApiKeysOpen,
    activeConversation, isLoading, clearConversation, regenerateLastResponse,
    exportConversation, compareMode, setCompareMode, setCommandPaletteOpen,
    setPersonaSelectorOpen, selectedPersonaId, mode,
  } = useChat();

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    const modelConfig = MODELS.find(m => m.id === selected);
    if (modelConfig) { setModel(selected); setProvider(modelConfig.provider); }
  };

  const toggleTheme = () => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    setSettings({ ...settings, theme: next });
    document.documentElement.setAttribute('data-theme', next);
  };

  const selectedModel = MODELS.find(m => m.id === model);
  const selectedPersona = PERSONAS.find(p => p.id === selectedPersonaId);
  const currentMode = CHAT_MODES.find(m => m.id === mode);

  const providerLabels: Record<string, string> = { openai: 'OpenAI', gemini: 'Gemini', claude: 'Claude', groq: 'Groq' };

  const grouped: Record<string, typeof MODELS> = {};
  for (const m of MODELS) { if (!grouped[m.provider]) grouped[m.provider] = []; grouped[m.provider].push(m); }

  return (
    <header className="header">
      <button id="sidebar-toggle-btn" className="header-toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle sidebar">
        {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeft size={16} />}
      </button>

      {/* Model selector */}
      <div className="header-center">
        {selectedModel && (
          <span className={`provider-badge ${selectedModel.provider}`}>
            {providerLabels[selectedModel.provider]}
          </span>
        )}
        <select id="model-selector" className="model-select" value={model} onChange={handleModelChange}>
          {Object.entries(grouped).map(([prov, models]) => (
            <optgroup key={prov} label={`── ${providerLabels[prov] ?? prov} ──`}>
              {models.map(m => <option key={m.id} value={m.id}>{m.name}{m.supportsVision ? ' 👁️' : ''}{m.costPer1kInput === 0 ? ' ✨' : ''}</option>)}
            </optgroup>
          ))}
        </select>

        {currentMode && (
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            {currentMode.icon}
            <span className="mode-name">{currentMode.name}</span>
          </span>
        )}

        {/* Persona indicator */}
        {selectedPersona && selectedPersona.id !== 'default' && (
          <button
            onClick={() => setPersonaSelectorOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: 'var(--r-full)', background: 'rgba(124,58,237,.1)', border: '1px solid rgba(124,58,237,.3)', color: 'var(--text-accent)', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
            title="Change persona"
          >
            {selectedPersona.emoji} {selectedPersona.name}
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="header-actions">
        {/* Command palette */}
        <button id="command-palette-btn" className="header-btn" onClick={() => setCommandPaletteOpen(true)} title="Command Palette (Ctrl+K)">
          <Command size={13} />
          <span>Commands</span>
          <span className="kbd-shortcut">⌘K</span>
        </button>

        {/* Compare mode */}
        <button id="compare-mode-btn" className={`header-btn compare-btn ${compareMode ? 'active' : ''}`} onClick={() => setCompareMode(!compareMode)} title="Compare two models side-by-side">
          <GitCompare size={13} />
          <span>{compareMode ? 'Exit Compare' : 'Compare'}</span>
        </button>

        {/* Persona */}
        <button id="persona-btn" className="header-btn" onClick={() => setPersonaSelectorOpen(true)} title="Choose AI Persona">
          <Bot size={13} />
          <span>Persona</span>
        </button>

        {/* Conversation actions */}
        {activeConversation && activeConversation.messages.length > 0 && (
          <>
            <button id="regenerate-btn" className="header-btn" onClick={regenerateLastResponse} disabled={isLoading} title="Regenerate">
              <RotateCcw size={13} />
            </button>
            <button id="export-btn" className="header-btn" onClick={exportConversation} title="Export">
              <Download size={13} />
            </button>
            <button id="clear-btn" className="header-btn" onClick={clearConversation} title="Clear chat">
              <Trash2 size={13} />
            </button>
          </>
        )}

        <button id="api-keys-btn" className="header-btn api-keys-btn" onClick={() => setApiKeysOpen(true)}>
          <Key size={13} />
          <span>API Keys</span>
        </button>

        <button id="settings-btn" className="header-btn" onClick={() => setSettingsOpen(true)}>
          <Settings size={13} />
        </button>

        <button id="theme-toggle-btn" className="header-btn" onClick={toggleTheme} title="Toggle theme" style={{ width: '34px', padding: '6px' }}>
          {settings.theme === 'dark' || settings.theme === 'nord' || settings.theme === 'dracula'
            ? <Sun size={14} />
            : <Moon size={14} />}
        </button>

        {isLoading && (
          <span style={{ fontSize: '11px', color: 'var(--text-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Zap size={11} style={{ animation: 'pulse-btn 1s infinite' }} /> Generating
          </span>
        )}
      </div>
    </header>
  );
}
