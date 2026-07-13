import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { CHAT_MODES, MODELS } from '../../types';
import { Plus, Search, Trash2, MessageSquare, ChevronRight, Pin, Cpu } from 'lucide-react';

function formatDate(date: Date): string {
  const now = new Date();
  const d = new Date(date);
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Sidebar() {
  const { conversations, activeConversationId, sidebarOpen, createNewConversation, selectConversation, deleteConversation, pinConversation } = useChat();
  const [search, setSearch] = useState('');

  const filtered = conversations.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  // Sort: pinned first, then by date
  const sorted = [...filtered].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const pinned = sorted.filter(c => c.isPinned);
  const unpinned = sorted.filter(c => !c.isPinned);

  const groups: Record<string, typeof sorted> = {};
  for (const conv of unpinned) {
    const label = formatDate(conv.updatedAt);
    if (!groups[label]) groups[label] = [];
    groups[label].push(conv);
  }

  const renderConv = (conv: (typeof sorted)[0]) => {
    const modeConfig = CHAT_MODES.find(m => m.id === conv.mode);
    const modelConfig = MODELS.find(m => m.id === conv.model);
    const isActive = conv.id === activeConversationId;

    return (
      <div key={conv.id} id={`conv-${conv.id}`} className={`conv-item ${isActive ? 'active' : ''} ${conv.isPinned ? 'pinned' : ''}`} onClick={() => selectConversation(conv.id)}>
        <div className="conv-item-icon">{modeConfig?.icon ?? '💬'}</div>
        <div className="conv-item-content">
          <div className="conv-item-title">{conv.title}</div>
          <div className="conv-item-meta">
            {modelConfig?.name ?? conv.model}
            <span style={{ opacity: .4 }}>·</span>
            {conv.messages.length} msgs
          </div>
          {conv.tags && conv.tags.length > 0 && (
            <div className="conv-item-tags">
              {conv.tags.map(t => <span key={t} className="conv-tag">#{t}</span>)}
            </div>
          )}
        </div>
        <div className="conv-item-actions">
          <button className="conv-action-btn pin-btn" onClick={e => { e.stopPropagation(); pinConversation(conv.id); }} title={conv.isPinned ? 'Unpin' : 'Pin'}>
            <Pin size={11} />
          </button>
          <button className="conv-action-btn" onClick={e => { e.stopPropagation(); deleteConversation(conv.id); }} title="Delete">
            <Trash2 size={11} />
          </button>
        </div>
        {isActive && <ChevronRight size={13} style={{ color: 'var(--text-accent)', flexShrink: 0 }} />}
      </div>
    );
  };

  return (
    <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`} id="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Cpu size={16} style={{ color: 'white' }} />
          </div>
          <div>
            <div className="sidebar-logo-text">AEGIS</div>
            <div className="sidebar-logo-sub">COGNITIVE ENGINE</div>
          </div>
        </div>
        <button id="new-chat-btn" className="new-chat-btn" onClick={createNewConversation}>
          <Plus size={15} /> New Chat
        </button>
      </div>

      <div className="sidebar-search">
        <div className="search-input-wrap">
          <Search size={13} />
          <input id="conv-search" className="search-input" type="text" placeholder="Search conversations…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="sidebar-conversations">
        {conversations.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={28} />
            <p>No conversations yet</p>
            <p style={{ marginTop: '4px', fontSize: '11px' }}>Click "New Chat" to start!</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><p>No results for "{search}"</p></div>
        ) : (
          <>
            {pinned.length > 0 && (
              <div>
                <div className="conv-section-label">📌 Pinned</div>
                {pinned.map(renderConv)}
              </div>
            )}
            {Object.entries(groups).map(([section, convs]) => (
              <div key={section}>
                <div className="conv-section-label">{section}</div>
                {convs.map(renderConv)}
              </div>
            ))}
          </>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-info">
          {conversations.length} conversation{conversations.length !== 1 ? 's' : ''} · stored locally
        </div>
      </div>
    </aside>
  );
}
