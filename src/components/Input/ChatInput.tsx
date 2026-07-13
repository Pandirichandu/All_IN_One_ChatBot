import { useState, useRef, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useChat } from '../../context/ChatContext';
import { useVoiceInput } from '../../hooks/useVoice';
import { estimateTokens, formatTokens } from '../../utils/tokens';
import { Send, Mic, MicOff, ImagePlus, X, BookOpen, Zap } from 'lucide-react';
import type { ImageAttachment } from '../../types';

interface ChatInputProps {
  onOpenPromptLibrary: () => void;
  pendingPrompt?: string;
  onClearPendingPrompt?: () => void;
}

export default function ChatInput({ onOpenPromptLibrary, pendingPrompt, onClearPendingPrompt }: ChatInputProps) {
  const { sendUserMessage, isLoading, activeConversation } = useChat();
  const [value, setValue] = useState('');
  const [image, setImage] = useState<ImageAttachment | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Apply pending prompt from library
  useEffect(() => {
    if (pendingPrompt) {
      setValue(pendingPrompt);
      onClearPendingPrompt?.();
      textareaRef.current?.focus();
    }
  }, [pendingPrompt, onClearPendingPrompt]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  }, [value]);

  // Voice input
  const { isListening, isSupported: micSupported, startListening, stopListening } = useVoiceInput(
    (transcript) => setValue(prev => prev ? `${prev} ${transcript}` : transcript)
  );

  // Image dropzone
  const processFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        const base64 = result.split(',')[1];
        const previewUrl = URL.createObjectURL(file);
        setImage({ data: base64, mimeType: file.type, name: file.name, previewUrl });
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: (files) => { if (files[0]) processFile(files[0]); },
    noClick: true,
  });

  const handlePasteImage = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) { processFile(file); e.preventDefault(); break; }
      }
    }
  }, [processFile]);

  useEffect(() => {
    const el = textareaRef.current;
    el?.addEventListener('paste', handlePasteImage as EventListener);
    return () => el?.removeEventListener('paste', handlePasteImage as EventListener);
  }, [handlePasteImage]);

  const removeImage = () => {
    if (image?.previewUrl) URL.revokeObjectURL(image.previewUrl);
    setImage(null);
  };

  const handleSend = async () => {
    const trimmed = value.trim();
    if ((!trimmed && !image) || isLoading) return;
    const imgToSend = image;
    setValue('');
    setImage(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    await sendUserMessage(trimmed || '(Analyze this image)', imgToSend ?? undefined);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const tokens = estimateTokens(value);
  const hasContent = value.trim().length > 0 || !!image;

  return (
    <div className="chat-input-area">
      <div className="chat-input-container">
        {/* Image preview */}
        {image && (
          <div className="image-preview-strip">
            <div className="image-preview-item">
              <img src={image.previewUrl} alt="preview" className="image-preview-thumb" />
              <button className="image-preview-remove" onClick={removeImage}><X size={10} /></button>
            </div>
          </div>
        )}

        {/* Main input */}
        <div
          {...getRootProps()}
          className={`input-wrapper ${isDragActive ? 'drag-over' : ''}`}
        >
          <input {...getInputProps()} />
          <textarea
            id="chat-input-textarea"
            ref={textareaRef}
            className="chat-textarea"
            placeholder={isDragActive ? 'Drop image here…' : 'Message the AI… (Enter to send, Shift+Enter for new line)'}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isLoading}
            autoFocus
          />
          <div className="input-side-actions">
            {/* Prompt library */}
            <button
              id="prompt-library-btn"
              className="input-icon-btn prompt-btn"
              onClick={onOpenPromptLibrary}
              title="Open Prompt Library"
            >
              <BookOpen size={15} />
            </button>

            {/* Image upload */}
            <label className="input-icon-btn upload-btn" style={{ cursor: 'pointer' }} title="Upload image (vision models)">
              <ImagePlus size={15} />
              <input
                id="image-upload-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }}
              />
            </label>

            {/* Mic */}
            {micSupported && (
              <button
                id="voice-input-btn"
                className={`input-icon-btn ${isListening ? 'listening' : ''}`}
                onClick={isListening ? stopListening : startListening}
                title={isListening ? 'Stop recording' : 'Voice input'}
              >
                {isListening ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}

            {/* Send */}
            <button
              id="send-message-btn"
              className="send-btn"
              onClick={handleSend}
              disabled={(!hasContent) || isLoading}
              title={isLoading ? 'Generating…' : 'Send'}
            >
              {isLoading ? <Zap size={16} style={{ animation: 'pulse-btn 1s infinite' }} /> : <Send size={15} />}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="input-footer">
          <div className="input-hint">
            <span>↵ Send</span>
            <span style={{ opacity: .4 }}>·</span>
            <span>⇧↵ New line</span>
            {micSupported && <><span style={{ opacity: .4 }}>·</span><span>🎤 Voice</span></>}
            <span style={{ opacity: .4 }}>·</span>
            <span>📎 Drag & drop images</span>
          </div>
          <div className="input-stats">
            {activeConversation && (
              <span>{activeConversation.messages.length} msgs</span>
            )}
            {tokens > 0 && (
              <span className={`token-counter ${tokens > 3000 ? 'danger' : tokens > 1500 ? 'warning' : ''}`}>
                ~{formatTokens(tokens)} tokens
              </span>
            )}
            {isListening && (
              <span style={{ color: 'var(--error)', fontWeight: 600, fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--error)', display: 'inline-block', animation: 'pulse-btn 1s infinite' }} />
                Listening…
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
