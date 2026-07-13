import { useEffect, useState } from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import ChatArea from './components/Chat/ChatArea';
import ChatInput from './components/Input/ChatInput';
import ApiKeysModal from './components/Settings/ApiKeysModal';
import SettingsModal from './components/Settings/SettingsModal';
import CommandPalette from './components/CommandPalette/CommandPalette';
import PersonaSelector from './components/Personas/PersonaSelector';
import PromptLibrary from './components/PromptLibrary/PromptLibrary';
import CompareMode from './components/Compare/CompareMode';
import './index.css';

function AppInner() {
  const {
    settings, settingsOpen, apiKeysOpen, sidebarOpen, setSidebarOpen,
    commandPaletteOpen, setCommandPaletteOpen, promptLibraryOpen, setPromptLibraryOpen,
    personaSelectorOpen, compareMode,
  } = useChat();

  const [pendingPrompt, setPendingPrompt] = useState<string>('');

  // Apply theme
  useEffect(() => { document.documentElement.setAttribute('data-theme', settings.theme); }, [settings.theme]);

  // Apply font size
  useEffect(() => {
    const sizes = { sm: '13px', md: '14px', lg: '16px' };
    document.documentElement.style.setProperty('--fs-md', sizes[settings.fontSize] ?? '14px');
  }, [settings.fontSize]);

  // Ctrl+K to open command palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        setPromptLibraryOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setCommandPaletteOpen, setPromptLibraryOpen]);

  const handleInsertPrompt = (prompt: string) => {
    setPendingPrompt(prompt);
    setPromptLibraryOpen(false);
  };

  return (
    <>
      {/* Aurora animated background */}
      <div className="aurora-bg">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
      </div>

      <div className="app-layout">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            style={{ display: window.innerWidth <= 768 ? 'block' : 'none' }}
          />
        )}

        <Sidebar />

        <div className="main-area">
          <Header />

          {compareMode ? (
            <CompareMode />
          ) : (
            <>
              <ChatArea />
              <ChatInput
                onOpenPromptLibrary={() => setPromptLibraryOpen(true)}
                pendingPrompt={pendingPrompt}
                onClearPendingPrompt={() => setPendingPrompt('')}
              />
            </>
          )}
        </div>
      </div>

      {/* Modals & Overlays */}
      {commandPaletteOpen && <CommandPalette />}
      {personaSelectorOpen && <PersonaSelector />}
      {promptLibraryOpen && <PromptLibrary onInsert={handleInsertPrompt} />}
      {apiKeysOpen && <ApiKeysModal />}
      {settingsOpen && <SettingsModal />}
    </>
  );
}

export default function App() {
  return (
    <ChatProvider>
      <AppInner />
    </ChatProvider>
  );
}
