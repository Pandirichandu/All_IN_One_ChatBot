import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { PROMPT_LIBRARY, PROMPT_CATEGORIES } from '../../data/prompts';
import { X, BookOpen, Search } from 'lucide-react';

interface PromptLibraryProps {
  onInsert: (prompt: string) => void;
}

export default function PromptLibrary({ onInsert }: PromptLibraryProps) {
  const { setPromptLibraryOpen } = useChat();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filtered = PROMPT_LIBRARY.filter(p => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory;
    const matchSearch = !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const handleUse = (prompt: string) => {
    onInsert(prompt);
    setPromptLibraryOpen(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setPromptLibraryOpen(false)}>
      <div className="modal modal-wide" style={{ maxHeight: '85dvh' }} role="dialog" aria-labelledby="prompt-lib-title">
        <div className="modal-header">
          <div className="modal-title">
            <BookOpen size={17} style={{ color: 'var(--text-accent)' }} />
            <span id="prompt-lib-title">Prompt Library</span>
            <span style={{ fontSize: '11px', fontWeight: 400, color: 'var(--text-muted)' }}>{PROMPT_LIBRARY.length} expert prompts</span>
          </div>
          <button className="modal-close-btn" onClick={() => setPromptLibraryOpen(false)}><X size={15} /></button>
        </div>

        <div className="prompt-lib-search">
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              id="prompt-lib-search"
              className="form-input"
              style={{ paddingLeft: '32px' }}
              placeholder="Search prompts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        <div className="prompt-lib-categories">
          {['All', ...PROMPT_CATEGORIES].map(cat => (
            <button
              key={cat}
              id={`prompt-cat-${cat}`}
              className={`prompt-cat-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="prompt-grid">
          {filtered.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <Search size={28} />
              <p>No prompts found for "{search}"</p>
            </div>
          )}
          {filtered.map(prompt => (
            <button
              key={prompt.id}
              id={`prompt-${prompt.id}`}
              className="prompt-card"
              style={{ textAlign: 'left' }}
              onClick={() => handleUse(prompt.prompt)}
            >
              <div className="prompt-card-header">
                <span className="prompt-card-icon">{prompt.icon}</span>
                <span className="prompt-card-title">{prompt.title}</span>
              </div>
              <div className="prompt-card-preview">{prompt.prompt}</div>
              <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                {prompt.tags.slice(0,3).map(t => (
                  <span key={t} style={{ fontSize: '9px', fontWeight: 600, padding: '1px 5px', borderRadius: 'var(--r-full)', background: 'var(--glass)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>{t}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
