import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { X, Settings, Zap, Type, Thermometer, Sparkles, LayoutGrid } from 'lucide-react';

export default function SettingsModal() {
  const { settings, setSettings, setSettingsOpen } = useChat();
  const [local, setLocal] = useState({ ...settings });

  const handleSave = () => {
    setSettings(local);
    document.documentElement.setAttribute('data-theme', local.theme);
    setSettingsOpen(false);
  };

  const themes = [
    { id: 'dark', label: '🌙 Dark', desc: 'Deep space dark' },
    { id: 'light', label: '☀️ Light', desc: 'Clean & bright' },
    { id: 'nord', label: '❄️ Nord', desc: 'Cool blue tones' },
    { id: 'dracula', label: '🧛 Dracula', desc: 'Purple vampire' },
  ] as const;

  const densities = [
    { id: 'compact', label: 'Compact' },
    { id: 'comfortable', label: 'Comfortable' },
    { id: 'spacious', label: 'Spacious' },
  ] as const;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSettingsOpen(false)}>
      <div className="modal" role="dialog" aria-labelledby="settings-title">
        <div className="modal-header">
          <div className="modal-title">
            <Settings size={16} style={{ color: 'var(--text-accent)' }} />
            <span id="settings-title">Settings</span>
          </div>
          <button className="modal-close-btn" onClick={() => setSettingsOpen(false)}><X size={14} /></button>
        </div>

        <div className="modal-body">
          {/* Temperature */}
          <div className="form-group">
            <label className="form-label"><Thermometer size={13} /> Temperature <span>0 = focused · 1 = creative</span></label>
            <div className="range-wrap">
              <input id="temp-slider" type="range" className="form-range" min={0} max={1} step={0.05}
                value={local.temperature} onChange={e => setLocal({ ...local, temperature: parseFloat(e.target.value) })} />
              <span className="range-value">{local.temperature.toFixed(2)}</span>
            </div>
          </div>

          {/* Max Tokens */}
          <div className="form-group">
            <label className="form-label"><Zap size={13} /> Max Response Tokens <span>limits response length</span></label>
            <div className="range-wrap">
              <input id="tokens-slider" type="range" className="form-range" min={256} max={8192} step={256}
                value={local.maxTokens} onChange={e => setLocal({ ...local, maxTokens: parseInt(e.target.value) })} />
              <span className="range-value">{local.maxTokens}</span>
            </div>
          </div>

          <div className="divider" />

          {/* Streaming */}
          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label"><Zap size={13} /> Streaming Responses <span>word-by-word display</span></label>
              <label className="toggle-wrap">
                <input id="streaming-toggle" type="checkbox" className="toggle-input" checked={local.streamingEnabled}
                  onChange={e => setLocal({ ...local, streamingEnabled: e.target.checked })} />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          {/* Smart Suggestions */}
          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label"><Sparkles size={13} /> Smart Follow-up Suggestions <span>chips after AI responses</span></label>
              <label className="toggle-wrap">
                <input id="suggestions-toggle" type="checkbox" className="toggle-input" checked={local.enableSuggestions}
                  onChange={e => setLocal({ ...local, enableSuggestions: e.target.checked })} />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          <div className="divider" />

          {/* Theme */}
          <div className="form-group">
            <label className="form-label">🎨 Theme</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {themes.map(t => (
                <button key={t.id} id={`theme-${t.id}`} onClick={() => setLocal({ ...local, theme: t.id })}
                  style={{ padding: '10px 12px', borderRadius: 'var(--r-md)', textAlign: 'left', background: local.theme === t.id ? 'var(--grad-primary)' : 'var(--glass)', border: local.theme === t.id ? 'none' : '1px solid var(--border)', color: local.theme === t.id ? 'white' : 'var(--text-secondary)', cursor: 'pointer', transition: 'all .15s ease' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700 }}>{t.label}</div>
                  <div style={{ fontSize: '10px', opacity: .7, marginTop: '2px' }}>{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="form-group">
            <label className="form-label"><Type size={13} /> Font Size</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['sm', 'md', 'lg'] as const).map(fs => (
                <button key={fs} id={`font-${fs}`} onClick={() => setLocal({ ...local, fontSize: fs })}
                  style={{ flex: 1, padding: '8px', borderRadius: 'var(--r-md)', background: local.fontSize === fs ? 'var(--grad-primary)' : 'var(--glass)', border: local.fontSize === fs ? 'none' : '1px solid var(--border)', color: local.fontSize === fs ? 'white' : 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', transition: 'all .15s ease' }}>
                  {fs === 'sm' ? 'Small' : fs === 'md' ? 'Medium' : 'Large'}
                </button>
              ))}
            </div>
          </div>

          {/* Message Density */}
          <div className="form-group">
            <label className="form-label"><LayoutGrid size={13} /> Message Density</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {densities.map(d => (
                <button key={d.id} id={`density-${d.id}`} onClick={() => setLocal({ ...local, messageDensity: d.id })}
                  style={{ flex: 1, padding: '8px', borderRadius: 'var(--r-md)', background: local.messageDensity === d.id ? 'var(--grad-primary)' : 'var(--glass)', border: local.messageDensity === d.id ? 'none' : '1px solid var(--border)', color: local.messageDensity === d.id ? 'white' : 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', transition: 'all .15s ease' }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="info-banner">
            ⌨️ <strong>Keyboard Shortcuts:</strong> <code style={{ background: 'var(--glass)', padding: '1px 5px', borderRadius: '4px' }}>Ctrl+K</code> Command Palette · <code style={{ background: 'var(--glass)', padding: '1px 5px', borderRadius: '4px' }}>Ctrl+P</code> Prompt Library · <code style={{ background: 'var(--glass)', padding: '1px 5px', borderRadius: '4px' }}>Enter</code> Send · <code style={{ background: 'var(--glass)', padding: '1px 5px', borderRadius: '4px' }}>Shift+Enter</code> New line
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setSettingsOpen(false)}>Cancel</button>
          <button id="save-settings-btn" className="btn btn-primary" onClick={handleSave}><Settings size={13} /> Save Settings</button>
        </div>
      </div>
    </div>
  );
}
