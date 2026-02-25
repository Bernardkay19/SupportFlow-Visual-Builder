// theme.js — Dark/Light theme definitions + reactive store
import { useSyncExternalStore } from 'react';

// ═══════════════════════════════════════
// THEME PALETTES
// ═══════════════════════════════════════

const dark = {
    name: 'dark',

    // Canvas
    canvasBg: '#09090b',
    gridDot: 'rgba(255,255,255,0.04)',

    // Surfaces
    surface: 'rgba(24, 24, 27, 0.85)',
    surfaceSolid: '#18181b',
    surfaceHover: 'rgba(255,255,255,0.07)',
    surfaceOverlay: 'rgba(9, 9, 11, 0.97)',
    surfaceSubtle: 'rgba(255,255,255,0.03)',

    // Borders
    border: 'rgba(255,255,255,0.08)',
    borderSubtle: 'rgba(255,255,255,0.05)',
    borderHover: 'rgba(255,255,255,0.12)',

    // Text
    text: '#f4f4f5',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    textFaint: '#52525b',
    textInverse: '#09090b',

    // Toolbar
    toolbarBg: 'rgba(9, 9, 11, 0.95)',
    toolbarBorder: 'rgba(255,255,255,0.06)',

    // Cards
    cardShadow: '0 4px 20px rgba(0,0,0,0.35)',
    cardSelectedExtra: ', 0 12px 40px rgba(0,0,0,0.5)',

    // Panel
    panelBg: 'rgba(9, 9, 11, 0.97)',
    panelShadow: '-20px 0 60px rgba(0,0,0,0.6)',
    inputBg: 'rgba(0,0,0,0.4)',

    // Connectors
    connectorLine: '#3f3f46',
    connectorArrow: '#52525b',
    connectorLabelBg: 'rgba(24,24,27,0.95)',

    // Preview
    previewBg: '#09090b',
    previewChatBg: 'rgba(24,24,27,0.5)',
    botBubbleBg: 'rgba(255,255,255,0.06)',
    userBubbleBg: 'rgba(139,92,246,0.15)',
    userBubbleBorder: 'rgba(139,92,246,0.25)',

    // Minimap
    minimapBg: 'rgba(9,9,11,0.8)',

    // Hint bar
    hintBg: 'rgba(24,24,27,0.9)',

    // Misc
    backdrop: 'blur(12px)',
    scrollThumb: '#27272a',
    scrollThumbHover: '#3f3f46',

    // Accent colors (same in both themes)
    accentStart: '#8b5cf6',
    accentQuestion: '#06b6d4',
    accentEnd: '#ec4899',
    accentDanger: '#f43f5e',
    accentDangerBg: 'rgba(244,63,94,0.1)',
    accentDangerBorder: 'rgba(244,63,94,0.2)',
};

const light = {
    name: 'light',

    // Canvas
    canvasBg: '#f8f9fb',
    gridDot: 'rgba(0,0,0,0.06)',

    // Surfaces
    surface: 'rgba(255, 255, 255, 0.9)',
    surfaceSolid: '#ffffff',
    surfaceHover: 'rgba(0,0,0,0.04)',
    surfaceOverlay: 'rgba(255, 255, 255, 0.98)',
    surfaceSubtle: 'rgba(0,0,0,0.02)',

    // Borders
    border: 'rgba(0,0,0,0.1)',
    borderSubtle: 'rgba(0,0,0,0.06)',
    borderHover: 'rgba(0,0,0,0.15)',

    // Text
    text: '#18181b',
    textSecondary: '#52525b',
    textMuted: '#71717a',
    textFaint: '#a1a1aa',
    textInverse: '#fafafa',

    // Toolbar
    toolbarBg: 'rgba(255, 255, 255, 0.95)',
    toolbarBorder: 'rgba(0,0,0,0.08)',

    // Cards
    cardShadow: '0 2px 12px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)',
    cardSelectedExtra: ', 0 8px 30px rgba(0,0,0,0.12)',

    // Panel
    panelBg: 'rgba(255, 255, 255, 0.98)',
    panelShadow: '-10px 0 40px rgba(0,0,0,0.08)',
    inputBg: 'rgba(0,0,0,0.03)',

    // Connectors
    connectorLine: '#c4c4cc',
    connectorArrow: '#a1a1aa',
    connectorLabelBg: 'rgba(255,255,255,0.95)',

    // Preview
    previewBg: '#f4f4f5',
    previewChatBg: 'rgba(255,255,255,0.6)',
    botBubbleBg: '#ffffff',
    userBubbleBg: 'rgba(139,92,246,0.1)',
    userBubbleBorder: 'rgba(139,92,246,0.2)',

    // Minimap
    minimapBg: 'rgba(255,255,255,0.85)',

    // Hint bar
    hintBg: 'rgba(255,255,255,0.92)',

    // Misc
    backdrop: 'blur(12px)',
    scrollThumb: '#d4d4d8',
    scrollThumbHover: '#a1a1aa',

    // Accent colors (same in both themes)
    accentStart: '#8b5cf6',
    accentQuestion: '#06b6d4',
    accentEnd: '#ec4899',
    accentDanger: '#e11d48',
    accentDangerBg: 'rgba(225,29,72,0.08)',
    accentDangerBorder: 'rgba(225,29,72,0.15)',
};

// ═══════════════════════════════════════
// REACTIVE THEME STORE
// ═══════════════════════════════════════

const themes = { dark, light };
let currentTheme = dark;
const listeners = new Set();

function notify() { listeners.forEach(fn => fn()); }

export function getTheme() { return currentTheme; }

export function toggleTheme() {
    currentTheme = currentTheme.name === 'dark' ? light : dark;
    notify();
}

export function setTheme(name) {
    if (themes[name]) { currentTheme = themes[name]; notify(); }
}

export function subscribeTheme(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

// React hook
export function useTheme() {
    return useSyncExternalStore(subscribeTheme, getTheme);
}
