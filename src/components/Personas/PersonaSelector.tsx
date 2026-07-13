import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { PERSONAS } from '../../data/personas';
import { X, Bot, Check } from 'lucide-react';

export default function PersonaSelector() {
  const { selectedPersonaId, setPersona, setPersonaSelectorOpen } = useChat();
  const [search, setSearch] = useState('');

  const filtered = PERSONAS.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setPersonaSelectorOpen(false)}>
      <div className="modal modal-wide" role="dialog" aria-labelledby="persona-title">
        <div className="modal-header">
          <div className="modal-title">
            <Bot size={17} style={{ color: 'var(--text-accent)' }} />
            <span id="persona-title">AI Personas</span>
            <span style={{ fontSize: '11px', fontWeight: 400, color: 'var(--text-muted)' }}>Choose an AI personality</span>
          </div>
          <button className="modal-close-btn" onClick={() => setPersonaSelectorOpen(false)}><X size={15} /></button>
        </div>

        <div style={{ padding: '12px 22px', borderBottom: '1px solid var(--border)' }}>
          <input
            id="persona-search"
            className="form-input"
            placeholder="Search personas..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
          />
        </div>

        <div className="modal-body">
          <div className="persona-grid">
            {filtered.map(persona => (
              <button
                key={persona.id}
                id={`persona-${persona.id}`}
                className={`persona-card ${selectedPersonaId === persona.id ? 'selected' : ''}`}
                onClick={() => { setPersona(persona.id); setPersonaSelectorOpen(false); }}
                style={{ textAlign: 'left' }}
              >
                <span className="persona-emoji">{persona.emoji}</span>
                <div className="persona-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div className="persona-name">{persona.name}</div>
                    {selectedPersonaId === persona.id && <Check size={11} style={{ color: 'var(--success)' }} />}
                  </div>
                  <div className="persona-desc">{persona.description}</div>
                  <div className="persona-tags">
                    {persona.tags.map(t => (
                      <span key={t} className="persona-tag">{t}</span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => { setPersona('default'); setPersonaSelectorOpen(false); }}>
            Reset to Default
          </button>
          <button className="btn btn-primary" onClick={() => setPersonaSelectorOpen(false)}>
            <Check size={13} /> Done
          </button>
        </div>
      </div>
    </div>
  );
}
