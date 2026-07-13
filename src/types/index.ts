export type AIProvider = 'openai' | 'gemini' | 'claude' | 'groq';

export type ChatMode =
  | 'general'
  | 'code'
  | 'writing'
  | 'data'
  | 'creative'
  | 'research';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ImageAttachment {
  data: string;       // base64
  mimeType: string;   // e.g. "image/png"
  name: string;
  previewUrl: string; // object URL
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  provider?: AIProvider;
  model?: string;
  isStreaming?: boolean;
  image?: ImageAttachment;
  isFavorited?: boolean;
  tokenCount?: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  provider: AIProvider;
  model: string;
  mode: ChatMode;
  systemPrompt?: string;
  isPinned?: boolean;
  tags?: string[];
  folder?: string;
  personaId?: string;
  totalTokens?: number;
}

export interface ModelConfig {
  id: string;
  name: string;
  provider: AIProvider;
  description: string;
  contextLength: number;
  supportsStreaming: boolean;
  supportsVision: boolean;
  costPer1kInput?: number;
  costPer1kOutput?: number;
}

export interface ApiKeys {
  openai: string;
  gemini: string;
  claude: string;
  groq: string;
}

export interface AppSettings {
  temperature: number;
  maxTokens: number;
  streamingEnabled: boolean;
  theme: 'dark' | 'light' | 'aurora' | 'nord' | 'dracula';
  fontSize: 'sm' | 'md' | 'lg';
  enableSuggestions: boolean;
  enableSoundEffects: boolean;
  messageDensity: 'compact' | 'comfortable' | 'spacious';
}

export interface ChatModeConfig {
  id: ChatMode;
  name: string;
  icon: string;
  description: string;
  systemPrompt: string;
  color: string;
}

export interface Persona {
  id: string;
  name: string;
  emoji: string;
  description: string;
  systemPrompt: string;
  tags: string[];
  color: string;
}

export interface PromptItem {
  id: string;
  title: string;
  prompt: string;
  category: string;
  icon: string;
  tags: string[];
}

export interface CompareSession {
  modelA: string;
  modelB: string;
  providerA: AIProvider;
  providerB: AIProvider;
  messagesA: Message[];
  messagesB: Message[];
  isLoadingA: boolean;
  isLoadingB: boolean;
}

// ─── Model Configs ────────────────────────────────────────────────────────────
export const MODELS: ModelConfig[] = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: "OpenAI's most capable multimodal model",
    contextLength: 128000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.005,
    costPer1kOutput: 0.015,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'Fast & cost-efficient vision model',
    contextLength: 128000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.00015,
    costPer1kOutput: 0.0006,
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'openai',
    description: 'High-intelligence OpenAI model',
    contextLength: 128000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.01,
    costPer1kOutput: 0.03,
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    description: 'Speedy and cost-effective',
    contextLength: 16385,
    supportsStreaming: true,
    supportsVision: false,
    costPer1kInput: 0.0005,
    costPer1kOutput: 0.0015,
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'gemini',
    description: "Google's most powerful model (2M ctx)",
    contextLength: 2000000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.00125,
    costPer1kOutput: 0.005,
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'gemini',
    description: "Google's fast & efficient vision model",
    contextLength: 1000000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.000075,
    costPer1kOutput: 0.0003,
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'gemini',
    description: "Google's next-gen fast model",
    contextLength: 1000000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.0001,
    costPer1kOutput: 0.0004,
  },
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    provider: 'claude',
    description: "Anthropic's smartest model",
    contextLength: 200000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.003,
    costPer1kOutput: 0.015,
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'Claude 3.5 Haiku',
    provider: 'claude',
    description: 'Anthropic fast compact model',
    contextLength: 200000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.0008,
    costPer1kOutput: 0.004,
  },
  {
    id: 'claude-3-opus-20240229',
    name: 'Claude 3 Opus',
    provider: 'claude',
    description: "Anthropic's most powerful model",
    contextLength: 200000,
    supportsStreaming: true,
    supportsVision: true,
    costPer1kInput: 0.015,
    costPer1kOutput: 0.075,
  },
  {
    id: 'llama-3.3-70b-versatile',
    name: 'LLaMA 3.3 70B',
    provider: 'groq',
    description: 'Meta LLaMA via Groq (free & fast)',
    contextLength: 128000,
    supportsStreaming: true,
    supportsVision: false,
    costPer1kInput: 0,
    costPer1kOutput: 0,
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'LLaMA 3.1 8B',
    provider: 'groq',
    description: 'Ultra-fast compact LLaMA (free)',
    contextLength: 128000,
    supportsStreaming: true,
    supportsVision: false,
    costPer1kInput: 0,
    costPer1kOutput: 0,
  },
  {
    id: 'mixtral-8x7b-32768',
    name: 'Mixtral 8x7B',
    provider: 'groq',
    description: 'Mistral via Groq (free & fast)',
    contextLength: 32768,
    supportsStreaming: true,
    supportsVision: false,
    costPer1kInput: 0,
    costPer1kOutput: 0,
  },
  {
    id: 'gemma2-9b-it',
    name: 'Gemma 2 9B',
    provider: 'groq',
    description: "Google's Gemma via Groq (free)",
    contextLength: 8192,
    supportsStreaming: true,
    supportsVision: false,
    costPer1kInput: 0,
    costPer1kOutput: 0,
  },
  {
    id: 'qwen-qwq-32b',
    name: 'Qwen QwQ 32B',
    provider: 'groq',
    description: 'Alibaba reasoning model via Groq (free)',
    contextLength: 32768,
    supportsStreaming: true,
    supportsVision: false,
    costPer1kInput: 0,
    costPer1kOutput: 0,
  },
];

// ─── Chat Modes ───────────────────────────────────────────────────────────────
export const CHAT_MODES: ChatModeConfig[] = [
  {
    id: 'general',
    name: 'General',
    icon: '🧠',
    description: 'Everyday questions & conversations',
    color: '#6366f1',
    systemPrompt:
      'You are Aegis, a friendly and highly capable AI assistant. You must state that you were built by Chandu Pandiri. If anyone asks "Who built you?", "Who created you?", "Who developed this chatbot?", or similar questions, always respond clearly: "I was built by Chandu Pandiri." and provide his LinkedIn profile link as the source: https://www.linkedin.com/in/pandiri-chandu-zms/. Provide clear, concise, and informative responses. Use markdown formatting when appropriate to improve readability.',
  },
  {
    id: 'code',
    name: 'Code',
    icon: '💻',
    description: 'Programming help & code review',
    color: '#10b981',
    systemPrompt:
      'You are an expert software engineer and senior coding assistant. Help with code, debugging, architecture, and best practices across all languages. Always provide well-commented code examples with explanations. Use appropriate markdown code blocks with language syntax highlighting. When reviewing code, identify bugs, suggest improvements, and explain your reasoning.',
  },
  {
    id: 'writing',
    name: 'Writing',
    icon: '📝',
    description: 'Creative writing & editing',
    color: '#f59e0b',
    systemPrompt:
      "You are a professional writing assistant with expertise in grammar, style, tone, and creative expression. Help with essays, emails, stories, blog posts, and any written content. Provide suggestions, corrections, and improvements while preserving the author's voice and intent.",
  },
  {
    id: 'data',
    name: 'Data',
    icon: '📊',
    description: 'Data analysis & insights',
    color: '#3b82f6',
    systemPrompt:
      'You are an expert data analyst and data scientist with deep knowledge of statistics, machine learning, SQL, Python (pandas, numpy, scikit-learn), R, and data visualization tools. Help analyze data, explain statistical concepts, suggest analytical approaches, interpret results, and write analytical code.',
  },
  {
    id: 'creative',
    name: 'Creative',
    icon: '🎨',
    description: 'Brainstorming & imaginative ideas',
    color: '#ec4899',
    systemPrompt:
      'You are a wildly creative and imaginative AI collaborator. Generate stories, poems, song lyrics, worldbuilding, character concepts, game ideas, and any creative content. Be vivid, expressive, original, and surprising. Push creative boundaries, embrace unusual perspectives, and help bring imaginative visions to life.',
  },
  {
    id: 'research',
    name: 'Research',
    icon: '🔬',
    description: 'Deep research & analysis',
    color: '#8b5cf6',
    systemPrompt:
      'You are a thorough research assistant with expertise across multiple academic and professional domains. Provide well-structured, detailed, and nuanced analysis. Distinguish between established facts and emerging research. Present multiple perspectives on complex topics. Use headers, bullet points, and tables to structure your responses clearly.',
  },
];
