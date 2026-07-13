import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import type { Conversation, Message, AIProvider, ChatMode, ApiKeys, AppSettings, ImageAttachment } from '../types';
import { MODELS, CHAT_MODES } from '../types';
import { PERSONAS } from '../data/personas';
import { sendMessage } from '../services/ai';
import useLocalStorage from '../hooks/useLocalStorage';
import { useIndexedDB } from '../hooks/useIndexedDB';

function generateId() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function generateTitle(content: string) { return content.slice(0, 52).trim() + (content.length > 52 ? '…' : ''); }

interface ChatContextValue {
  conversations: Conversation[];
  activeConversationId: string | null;
  activeConversation: Conversation | null;
  provider: AIProvider;
  model: string;
  mode: ChatMode;
  apiKeys: ApiKeys;
  settings: AppSettings;
  isLoading: boolean;
  sidebarOpen: boolean;
  settingsOpen: boolean;
  apiKeysOpen: boolean;
  compareMode: boolean;
  commandPaletteOpen: boolean;
  promptLibraryOpen: boolean;
  personaSelectorOpen: boolean;
  selectedPersonaId: string;
  setProvider: (p: AIProvider) => void;
  setModel: (m: string) => void;
  setMode: (m: ChatMode) => void;
  setApiKeys: (keys: ApiKeys) => void;
  setSettings: (s: AppSettings) => void;
  setSidebarOpen: (v: boolean) => void;
  setSettingsOpen: (v: boolean) => void;
  setApiKeysOpen: (v: boolean) => void;
  setCompareMode: (v: boolean) => void;
  setCommandPaletteOpen: (v: boolean) => void;
  setPromptLibraryOpen: (v: boolean) => void;
  setPersonaSelectorOpen: (v: boolean) => void;
  setPersona: (id: string) => void;
  sendUserMessage: (content: string, image?: ImageAttachment) => Promise<void>;
  createNewConversation: () => string;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  clearConversation: () => void;
  regenerateLastResponse: () => Promise<void>;
  exportConversation: () => void;
  pinConversation: (id: string) => void;
  favoriteMessage: (msgId: string) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useIndexedDB<Conversation[]>('aio_convs_v2', []);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [provider, setProvider] = useLocalStorage<AIProvider>('aio_provider', 'groq');
  const [model, setModel] = useLocalStorage<string>('aio_model', 'llama-3.3-70b-versatile');
  const [mode, setMode] = useLocalStorage<ChatMode>('aio_mode', 'general');
  const [selectedPersonaId, setSelectedPersonaId] = useLocalStorage<string>('aio_persona', 'default');
  const [apiKeys, setApiKeys] = useLocalStorage<ApiKeys>('aio_api_keys', {
    openai: import.meta.env.VITE_OPENAI_API_KEY || '',
    gemini: import.meta.env.VITE_GEMINI_API_KEY || '',
    claude: import.meta.env.VITE_CLAUDE_API_KEY || '',
    groq: import.meta.env.VITE_GROQ_API_KEY || '',
  });
  const [settings, setSettings] = useLocalStorage<AppSettings>('aio_settings_v2', {
    temperature: 0.7, maxTokens: 2048, streamingEnabled: true,
    theme: 'dark', fontSize: 'md', enableSuggestions: true, enableSoundEffects: false, messageDensity: 'comfortable',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKeysOpen, setApiKeysOpen] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);
  const [personaSelectorOpen, setPersonaSelectorOpen] = useState(false);

  const abortRef = useRef(false);

  const activeConversation = conversations.find(c => c.id === activeConversationId) ?? null;

  const getSystemPrompt = useCallback(() => {
    const persona = PERSONAS.find(p => p.id === selectedPersonaId);
    if (persona && persona.id !== 'default') return persona.systemPrompt;
    const modeConfig = CHAT_MODES.find(m2 => m2.id === mode);
    return modeConfig?.systemPrompt ?? '';
  }, [selectedPersonaId, mode]);

  const createNewConversation = useCallback(() => {
    const modeConfig = CHAT_MODES.find(m2 => m2.id === mode)!;
    const conv: Conversation = {
      id: generateId(), title: 'New Conversation',
      messages: [], createdAt: new Date(), updatedAt: new Date(),
      provider, model, mode, systemPrompt: modeConfig.systemPrompt,
      isPinned: false, tags: [], personaId: selectedPersonaId,
    };
    setConversations(prev => [conv, ...prev]);
    setActiveConversationId(conv.id);
    return conv.id;
  }, [mode, model, provider, selectedPersonaId, setConversations]);

  const selectConversation = useCallback((id: string) => setActiveConversationId(id), []);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    setActiveConversationId(prev => prev === id ? null : prev);
  }, [setConversations]);

  const clearConversation = useCallback(() => {
    if (!activeConversationId) return;
    setConversations(prev => prev.map(c => c.id === activeConversationId ? { ...c, messages: [], updatedAt: new Date() } : c));
  }, [activeConversationId, setConversations]);

  const pinConversation = useCallback((id: string) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, isPinned: !c.isPinned } : c));
  }, [setConversations]);

  const favoriteMessage = useCallback((msgId: string) => {
    if (!activeConversationId) return;
    setConversations(prev => prev.map(c => c.id === activeConversationId
      ? { ...c, messages: c.messages.map(m => m.id === msgId ? { ...m, isFavorited: !m.isFavorited } : m) }
      : c
    ));
  }, [activeConversationId, setConversations]);

  const doStream = useCallback(async (convId: string, messages: Message[], systemPrompt: string) => {
    const modelConfig = MODELS.find(m2 => m2.id === model);
    const activeProvider = modelConfig?.provider ?? provider;
    const apiKey = apiKeys[activeProvider] || (import.meta.env[`VITE_${activeProvider.toUpperCase()}_API_KEY`] as string) || '';

    if (!apiKey) {
      const errMsg: Message = {
        id: generateId(), role: 'assistant', timestamp: new Date(), provider: activeProvider, model,
        content: `⚠️ **No API key for ${activeProvider.toUpperCase()}.**\n\nClick **🔑 API Keys** in the header.\n\n> **Tip:** [Groq](https://console.groq.com) is **free** — get a key in 30 seconds!`,
      };
      setConversations(prev => prev.map(c => c.id === convId ? { ...c, messages: [...c.messages, errMsg], updatedAt: new Date() } : c));
      setIsLoading(false);
      return;
    }

    const assistantMsgId = generateId();
    const placeholder: Message = { id: assistantMsgId, role: 'assistant', content: '', timestamp: new Date(), provider: activeProvider, model, isStreaming: true };
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, messages: [...c.messages, placeholder], updatedAt: new Date() } : c));

    abortRef.current = false;
    let acc = '';

    await sendMessage(messages, activeProvider, model, apiKeys, settings, systemPrompt,
      (chunk) => {
        if (abortRef.current) return;
        acc += chunk;
        setConversations(prev => prev.map(c => c.id === convId
          ? { ...c, messages: c.messages.map(m => m.id === assistantMsgId ? { ...m, content: acc } : m), updatedAt: new Date() }
          : c
        ));
      },
      () => {
        setConversations(prev => prev.map(c => c.id === convId
          ? { ...c, messages: c.messages.map(m => m.id === assistantMsgId ? { ...m, isStreaming: false } : m), updatedAt: new Date() }
          : c
        ));
        setIsLoading(false);
      },
      (err) => {
        setConversations(prev => prev.map(c => c.id === convId
          ? { ...c, messages: c.messages.map(m => m.id === assistantMsgId ? { ...m, content: `❌ **Error:** ${err}`, isStreaming: false } : m), updatedAt: new Date() }
          : c
        ));
        setIsLoading(false);
      }
    );
  }, [apiKeys, model, provider, setConversations, settings]);

  const sendUserMessage = useCallback(async (content: string, image?: ImageAttachment) => {
    if ((!content.trim() && !image) || isLoading) return;

    let convId = activeConversationId;
    if (!convId) convId = createNewConversation();

    const userMsg: Message = { id: generateId(), role: 'user', content, timestamp: new Date(), image };
    let updatedMessages: Message[] = [];

    setConversations(prev => prev.map(c => {
      if (c.id === convId) {
        updatedMessages = [...c.messages, userMsg];
        const newTitle = c.title === 'New Conversation' ? generateTitle(content) : c.title;
        return { ...c, messages: updatedMessages, title: newTitle, updatedAt: new Date() };
      }
      return c;
    }));

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 50));
    await doStream(convId!, [...updatedMessages], getSystemPrompt());
  }, [activeConversationId, createNewConversation, doStream, getSystemPrompt, isLoading, setConversations]);

  const regenerateLastResponse = useCallback(async () => {
    if (!activeConversation || isLoading) return;
    const msgs = activeConversation.messages;
    const lastAiIdx = [...msgs].reverse().findIndex(m => m.role === 'assistant');
    if (lastAiIdx === -1) return;
    const trimmed = msgs.slice(0, msgs.length - 1 - lastAiIdx);
    setConversations(prev => prev.map(c => c.id === activeConversationId ? { ...c, messages: trimmed } : c));
    setIsLoading(true);
    await doStream(activeConversationId!, trimmed, activeConversation.systemPrompt ?? getSystemPrompt());
  }, [activeConversation, activeConversationId, doStream, getSystemPrompt, isLoading, setConversations]);

  const exportConversation = useCallback(() => {
    if (!activeConversation) return;
    const lines = activeConversation.messages.map(m =>
      `**${m.role === 'user' ? 'You' : `AI (${m.model ?? 'AI'})`}** — ${new Date(m.timestamp).toLocaleString()}\n\n${m.content}`
    );
    const md = `# ${activeConversation.title}\n\nModel: ${activeConversation.model} | Mode: ${activeConversation.mode}\n\n---\n\n${lines.join('\n\n---\n\n')}`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${activeConversation.title.replace(/[^a-z0-9]/gi, '_')}.md`; a.click();
    URL.revokeObjectURL(url);
  }, [activeConversation]);

  const setPersona = useCallback((id: string) => setSelectedPersonaId(id), [setSelectedPersonaId]);

  return (
    <ChatContext.Provider value={{
      conversations, activeConversationId, activeConversation,
      provider, model, mode, apiKeys, settings, isLoading,
      sidebarOpen, settingsOpen, apiKeysOpen, compareMode,
      commandPaletteOpen, promptLibraryOpen, personaSelectorOpen, selectedPersonaId,
      setProvider, setModel, setMode, setApiKeys, setSettings,
      setSidebarOpen, setSettingsOpen, setApiKeysOpen, setCompareMode,
      setCommandPaletteOpen, setPromptLibraryOpen, setPersonaSelectorOpen, setPersona,
      sendUserMessage, createNewConversation, selectConversation,
      deleteConversation, clearConversation, regenerateLastResponse,
      exportConversation, pinConversation, favoriteMessage,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
