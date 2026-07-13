import type { PromptItem } from '../types';

export const PROMPT_LIBRARY: PromptItem[] = [
  // ── Coding ──────────────────────────────────────────────────────────────
  { id: 'p1', category: 'Coding', icon: '🐛', title: 'Debug My Code', tags: ['debug','fix'],
    prompt: 'Please debug the following code. Identify all bugs, explain what causes each one, and provide a fixed version:\n\n```\n[paste your code here]\n```' },
  { id: 'p2', category: 'Coding', icon: '🔍', title: 'Code Review', tags: ['review','quality'],
    prompt: 'Please review this code for quality, performance, security vulnerabilities, and best practices. Suggest specific improvements:\n\n```\n[paste your code here]\n```' },
  { id: 'p3', category: 'Coding', icon: '⚡', title: 'Optimize Performance', tags: ['performance','speed'],
    prompt: 'Analyze this code for performance bottlenecks and optimize it. Explain each optimization and its expected impact:\n\n```\n[paste your code here]\n```' },
  { id: 'p4', category: 'Coding', icon: '🧪', title: 'Write Unit Tests', tags: ['testing','jest'],
    prompt: 'Write comprehensive unit tests for the following code. Cover edge cases, happy paths, and error scenarios:\n\n```\n[paste your code here]\n```' },
  { id: 'p5', category: 'Coding', icon: '📖', title: 'Explain Code', tags: ['explain','learn'],
    prompt: 'Explain this code in plain English. Walk through what each section does, the patterns used, and why it\'s written this way:\n\n```\n[paste your code here]\n```' },
  { id: 'p6', category: 'Coding', icon: '🔄', title: 'Refactor Code', tags: ['refactor','clean'],
    prompt: 'Refactor this code to improve readability, maintainability, and adherence to SOLID principles. Explain your changes:\n\n```\n[paste your code here]\n```' },
  { id: 'p7', category: 'Coding', icon: '🏗️', title: 'System Design', tags: ['architecture','design'],
    prompt: 'Design a scalable system architecture for: [describe your system]. Include database schema, API design, component breakdown, and scalability considerations.' },
  { id: 'p8', category: 'Coding', icon: '🔐', title: 'Security Audit', tags: ['security','vulnerabilities'],
    prompt: 'Perform a security audit on this code. Identify OWASP top 10 vulnerabilities, injection risks, authentication flaws, and suggest fixes:\n\n```\n[paste your code here]\n```' },

  // ── Writing ──────────────────────────────────────────────────────────────
  { id: 'w1', category: 'Writing', icon: '✉️', title: 'Professional Email', tags: ['email','business'],
    prompt: 'Write a professional email for the following situation. Make it clear, concise, and appropriately formal:\n\nSituation: [describe the situation]\nRecipient: [who is it to?]\nGoal: [what do you want to achieve?]' },
  { id: 'w2', category: 'Writing', icon: '📄', title: 'Blog Post', tags: ['blog','content'],
    prompt: 'Write an engaging, SEO-optimized blog post about: [topic]. Include a compelling headline, introduction hook, 3-5 main sections with subheadings, and a strong conclusion with CTA.' },
  { id: 'w3', category: 'Writing', icon: '📊', title: 'Executive Summary', tags: ['summary','business'],
    prompt: 'Write a concise executive summary for: [document/project]. Include: key findings, main recommendations, financial impact, and next steps. Keep it under 500 words.' },
  { id: 'w4', category: 'Writing', icon: '🎙️', title: 'Speech / Presentation', tags: ['speech','presentation'],
    prompt: 'Write a compelling [5/10/15]-minute speech about: [topic]. Include an attention-grabbing opening, 3 main points with stories/data, and a memorable close.' },
  { id: 'w5', category: 'Writing', icon: '🔧', title: 'Improve My Writing', tags: ['edit','grammar'],
    prompt: 'Please improve this text. Fix grammar, enhance clarity, improve flow, and make it more engaging while preserving my voice and meaning:\n\n[paste your text here]' },
  { id: 'w6', category: 'Writing', icon: '📱', title: 'Social Media Posts', tags: ['social','marketing'],
    prompt: 'Create 5 engaging social media posts for [platform] about: [topic]. Optimize for engagement, include relevant hashtags, and vary the tone/format.' },
  { id: 'w7', category: 'Writing', icon: '📝', title: 'Cover Letter', tags: ['career','job'],
    prompt: 'Write a compelling cover letter for a [job title] position at [company]. My background: [your background]. Key skills: [your skills]. Make it stand out.' },

  // ── Analysis ─────────────────────────────────────────────────────────────
  { id: 'a1', category: 'Analysis', icon: '📈', title: 'SWOT Analysis', tags: ['strategy','business'],
    prompt: 'Conduct a thorough SWOT (Strengths, Weaknesses, Opportunities, Threats) analysis for: [company/product/idea]. Present findings in a structured table format.' },
  { id: 'a2', category: 'Analysis', icon: '🎯', title: 'Market Research', tags: ['market','research'],
    prompt: 'Analyze the market for [product/service]. Cover: market size, key players, target demographics, pricing landscape, trends, and entry barriers.' },
  { id: 'a3', category: 'Analysis', icon: '🔎', title: 'Pros & Cons', tags: ['decision','analysis'],
    prompt: 'Provide a detailed pros and cons analysis for: [decision/option]. Include short-term and long-term considerations, risks, and a final recommendation.' },
  { id: 'a4', category: 'Analysis', icon: '📉', title: 'Root Cause Analysis', tags: ['problem','rca'],
    prompt: 'Perform a root cause analysis for this problem: [describe problem]. Use the 5-Why method and fishbone diagram approach. Suggest corrective actions.' },
  { id: 'a5', category: 'Analysis', icon: '💡', title: 'Competitive Analysis', tags: ['competition','strategy'],
    prompt: 'Compare and contrast [company A] vs [company B/C]. Cover: product features, pricing, market position, strengths/weaknesses, and strategic recommendations.' },

  // ── Learning ─────────────────────────────────────────────────────────────
  { id: 'l1', category: 'Learning', icon: '🎓', title: 'Explain Like I\'m 5', tags: ['explain','simple'],
    prompt: 'Explain [complex concept] in the simplest possible terms. Use analogies, real-world examples, and avoid jargon. Imagine explaining to a curious 10-year-old.' },
  { id: 'l2', category: 'Learning', icon: '📚', title: 'Study Plan', tags: ['study','plan'],
    prompt: 'Create a comprehensive 30-day study plan to learn [topic/skill]. Include daily goals, resources, practice exercises, and milestones to track progress.' },
  { id: 'l3', category: 'Learning', icon: '❓', title: 'Quiz Me', tags: ['quiz','test'],
    prompt: 'Create a 10-question quiz on [topic] with varying difficulty levels (easy, medium, hard). Include multiple choice and short answer questions. Provide an answer key.' },
  { id: 'l4', category: 'Learning', icon: '🗺️', title: 'Concept Map', tags: ['concepts','map'],
    prompt: 'Create a detailed concept map for [topic]. List all related concepts, how they connect, key relationships, and arrange them from fundamental to advanced.' },
  { id: 'l5', category: 'Learning', icon: '🔬', title: 'Deep Dive', tags: ['research','depth'],
    prompt: 'Give me an expert-level deep dive into [topic]. Cover history, core principles, current state of the art, controversies, open problems, and future directions.' },

  // ── Creative ─────────────────────────────────────────────────────────────
  { id: 'c1', category: 'Creative', icon: '📖', title: 'Short Story', tags: ['story','fiction'],
    prompt: 'Write a compelling short story (~500 words) with the following elements:\n- Genre: [genre]\n- Setting: [setting]\n- Main character: [character description]\n- Theme: [theme or moral]' },
  { id: 'c2', category: 'Creative', icon: '🎭', title: 'Character Design', tags: ['character','worldbuilding'],
    prompt: 'Create a detailed character profile for: [character concept]. Include backstory, personality traits, strengths/flaws, relationships, motivations, and unique quirks.' },
  { id: 'c3', category: 'Creative', icon: '🌍', title: 'World Building', tags: ['world','fantasy'],
    prompt: 'Help me build a fictional world for my story. Topic/genre: [describe]. Create the geography, history, cultures, magic/technology systems, political structures, and conflicts.' },
  { id: 'c4', category: 'Creative', icon: '🎵', title: 'Song Lyrics', tags: ['lyrics','music'],
    prompt: 'Write original song lyrics in the style of [artist/genre] about [theme]. Include verses, chorus, a bridge, and ensure the rhyme scheme and meter feel natural.' },
  { id: 'c5', category: 'Creative', icon: '🎮', title: 'Game Concept', tags: ['game','design'],
    prompt: 'Design a game concept for: [platform]. Include: core mechanic, unique selling point, progression system, target audience, art style, and monetization strategy.' },

  // ── Productivity ─────────────────────────────────────────────────────────
  { id: 'pr1', category: 'Productivity', icon: '📋', title: 'Action Plan', tags: ['plan','tasks'],
    prompt: 'Create a detailed action plan to achieve: [goal]. Break it into phases, list specific tasks, assign priorities (High/Med/Low), estimate time, and identify potential blockers.' },
  { id: 'pr2', category: 'Productivity', icon: '⏱️', title: 'Time Block Schedule', tags: ['schedule','time'],
    prompt: 'Create an optimized daily schedule for someone who needs to: [list your tasks/goals]. Use time-blocking, account for energy levels, and include breaks.' },
  { id: 'pr3', category: 'Productivity', icon: '🔀', title: 'Brainstorm Ideas', tags: ['brainstorm','ideas'],
    prompt: 'Generate 20 creative ideas for: [topic/problem]. Use lateral thinking, challenge assumptions, combine unexpected concepts, and include both practical and wild ideas.' },
  { id: 'pr4', category: 'Productivity', icon: '📌', title: 'Meeting Agenda', tags: ['meeting','agenda'],
    prompt: 'Create a structured meeting agenda for a [duration] meeting about: [topic]. Include objectives, timed segments, discussion questions, and a decision framework.' },
];

export const PROMPT_CATEGORIES = [...new Set(PROMPT_LIBRARY.map(p => p.category))];
