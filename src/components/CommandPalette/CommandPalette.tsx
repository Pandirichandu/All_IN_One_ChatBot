import { useState, useEffect, useCallback } from 'react';
import { useChat } from '../../context/ChatContext';
import { CHAT_MODES } from '../../types';
import { Search, Command } from 'lucide-react';

interface CommandItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  shortcut?: string;
  action: () => void;
  category: string;
}

export default function CommandPalette() {
  const {
    setCommandPaletteOpen, createNewConversation, setApiKeysOpen,
    setSettingsOpen, setPromptLibraryOpen, setPersonaSelectorOpen,
    setCompareMode, compareMode, exportConversation,
    clearConversation, setMode, settings, setSettings,
  } = useChat();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const commands: CommandItem[] = [
    { id: 'new', icon: '✨', title: 'New Conversation', desc: 'Start a fresh chat', shortcut: 'Ctrl+N', category: 'Chat',
      action: () => { createNewConversation(); setCommandPaletteOpen(false); } },
    { id: 'api', icon: '🔑', title: 'Manage API Keys', desc: 'Add or update provider keys', category: 'Settings',
      action: () => { setApiKeysOpen(true); setCommandPaletteOpen(false); } },
    { id: 'settings', icon: '⚙️', title: 'Open Settings', desc: 'Temperature, tokens, theme', category: 'Settings',
      action: () => { setSettingsOpen(true); setCommandPaletteOpen(false); } },
    { id: 'prompts', icon: '📚', title: 'Prompt Library', desc: '50+ expert prompts', shortcut: 'Ctrl+P', category: 'Chat',
      action: () => { setPromptLibraryOpen(true); setCommandPaletteOpen(false); } },
    { id: 'persona', icon: '🎭', title: 'Switch Persona', desc: 'Choose AI personality', category: 'Chat',
      action: () => { setPersonaSelectorOpen(true); setCommandPaletteOpen(false); } },
    { id: 'compare', icon: '⚡', title: compareMode ? 'Exit Compare Mode' : 'Enter Compare Mode', desc: 'Chat two models side-by-side', category: 'Chat',
      action: () => { setCompareMode(!compareMode); setCommandPaletteOpen(false); } },
    { id: 'export', icon: '📥', title: 'Export Conversation', desc: 'Save as Markdown file', category: 'Chat',
      action: () => { exportConversation(); setCommandPaletteOpen(false); } },
    { id: 'clear', icon: '🗑️', title: 'Clear Conversation', desc: 'Remove all messages', category: 'Chat',
      action: () => { clearConversation(); setCommandPaletteOpen(false); } },
    { id: 'theme-dark', icon: '🌙', title: 'Dark Theme', desc: 'Switch to dark mode', category: 'Appearance',
      action: () => { setSettings({ ...settings, theme: 'dark' }); document.documentElement.setAttribute('data-theme', 'dark'); setCommandPaletteOpen(false); } },
    { id: 'theme-light', icon: '☀️', title: 'Light Theme', desc: 'Switch to light mode', category: 'Appearance',
      action: () => { setSettings({ ...settings, theme: 'light' }); document.documentElement.setAttribute('data-theme', 'light'); setCommandPaletteOpen(false); } },
    { id: 'theme-nord', icon: '❄️', title: 'Nord Theme', desc: 'Cool blue theme', category: 'Appearance',
      action: () => { setSettings({ ...settings, theme: 'nord' }); document.documentElement.setAttribute('data-theme', 'nord'); setCommandPaletteOpen(false); } },
    { id: 'theme-dracula', icon: '🧛', title: 'Dracula Theme', desc: 'Purple vampire theme', category: 'Appearance',
      action: () => { setSettings({ ...settings, theme: 'dracula' }); document.documentElement.setAttribute('data-theme', 'dracula'); setCommandPaletteOpen(false); } },
    ...CHAT_MODES.map(m => ({
      id: `mode-${m.id}`, icon: m.icon, title: `Switch to ${m.name}`, desc: m.description, category: 'Modes',
      action: () => { setMode(m.id); setCommandPaletteOpen(false); }
    })),
  ];

  const filtered = commands.filter(c =>
    !query || c.title.toLowerCase().includes(query.toLowerCase()) || c.desc.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase())
  );

  const grouped: Record<string, CommandItem[]> = {};
  for (const cmd of filtered) {
    if (!grouped[cmd.category]) grouped[cmd.category] = [];
    grouped[cmd.category].push(cmd);
  }

  const flatFiltered = filtered;

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') setCommandPaletteOpen(false);
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, flatFiltered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); flatFiltered[selectedIdx]?.action(); }
  }, [flatFiltered, selectedIdx, setCommandPaletteOpen]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => { setSelectedIdx(0); }, [query]);

  let flatIndex = 0;

  return (
    <div className="command-palette-overlay" onClick={(e) => e.target === e.currentTarget && setCommandPaletteOpen(false)}>
      <div className="command-palette" role="dialog" aria-label="Command Palette">
        <div className="cmd-search-wrap">
          <Command size={18} />
          <input
            id="command-palette-input"
            className="cmd-input"
            autoFocus
            placeholder="Type a command or search..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <span className="cmd-badge">ESC to close</span>
        </div>

        <div className="cmd-results">
          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '24px' }}>
              <Search size={24} style={{ margin: '0 auto 8px', display: 'block', opacity: .4 }} />
              <p>No commands found for "{query}"</p>
            </div>
          )}
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div className="cmd-section-label">{category}</div>
              {items.map(item => {
                const currentIndex = flatIndex++;
                return (
                  <div
                    key={item.id}
                    className={`cmd-item ${selectedIdx === currentIndex ? 'selected' : ''}`}
                    onClick={item.action}
                    onMouseEnter={() => setSelectedIdx(currentIndex)}
                  >
                    <div className="cmd-item-icon">{item.icon}</div>
                    <div className="cmd-item-content">
                      <div className="cmd-item-title">{item.title}</div>
                      <div className="cmd-item-desc">{item.desc}</div>
                    </div>
                    {item.shortcut && <span className="cmd-item-shortcut">{item.shortcut}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="cmd-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>ESC Close</span>
        </div>
      </div>
    </div>
  );
}
