/**
 * Design Tokens untuk Masga Printing Store
 * Berdasarkan panduan visual mockup & palet warna gradasi biru (Image reference)
 */

export const colors = {
  // Primary Blues
  primary: '#1677FF',
  primaryHover: '#0F6AF0',
  primaryDark: '#0B57CC',

  // Mid Blues (Gradasi dari palet)
  blueMid1: '#1E96FF',
  blueMid2: '#22A6FF',
  blueMid3: '#4DB3FF',

  // Light Blues
  blueLight1: '#9ED9FF',
  blueLight2: '#C5E8FF',

  // Ultra Light / Background
  blueBg: '#EAF4FF',
  blueBgLight: '#F0F7FF',
  blueBgIce: '#E8FFFF',

  // Neutral Colors
  textMain: '#0F172A',
  textSecondary: '#64748B',
  borderSubtle: '#E2E8F0',
  cardBg: '#FFFFFF',
  inputBg: '#F8FAFC',
  inputBgHover: '#F1F5F9',

  // Status & Feedback
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
} as const;

export const typography = {
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
} as const;

export const shadows = {
  card: '0 12px 36px -6px rgba(22, 119, 255, 0.08)',
  floating: '0 20px 48px -8px rgba(22, 119, 255, 0.12)',
  button: '0 6px 16px rgba(22, 119, 255, 0.25)',
} as const;

