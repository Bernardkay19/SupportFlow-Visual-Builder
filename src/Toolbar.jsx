// Toolbar.jsx
import { exportJSON } from './store';

export default function Toolbar({ mode, onToggleMode, zoom, onZoomIn, onZoomOut, onZoomReset }) {
    const handleExport = () => {
        const json = exportJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'flow_data.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const btnBase = {
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 20px', borderRadius: 12, border: 'none',
        fontSize: 13, fontWeight: 600, cursor: 'pointer',
        transition: 'all 0.25s ease',
        fontFamily: "'Inter', system-ui, sans-serif",
    };

    return (
        <header style={{
            height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 28px',
            background: 'rgba(9, 9, 11, 0.85)',
            backdropFilter: 'blur(24px)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            boxShadow: '0 4px 30px rgba(0,0,0,0.5)',
            zIndex: 50, flexShrink: 0,
        }}>
            {/* Brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                    width: 40, height: 40, borderRadius: 14,
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 20px rgba(139,92,246,0.25)',
                }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="3" width="7" height="7" rx="2" fill="white" fillOpacity="0.9" />
                        <rect x="14" y="3" width="7" height="7" rx="2" fill="white" fillOpacity="0.6" />
                        <rect x="3" y="14" width="7" height="7" rx="2" fill="white" fillOpacity="0.6" />
                        <rect x="14" y="14" width="7" height="7" rx="2" fill="white" fillOpacity="0.3" />
                    </svg>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: '#fafafa', letterSpacing: '-0.02em' }}>SupportFlow</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: '#52525b', textTransform: 'uppercase', letterSpacing: '0.15em' }}>Visual Builder</span>
                </div>
            </div>

            {/* Mode Toggle */}
            <div style={{
                display: 'flex', alignItems: 'center',
                background: 'rgba(39, 39, 42, 0.5)',
                borderRadius: 14, padding: 4,
                border: '1px solid rgba(255,255,255,0.05)',
            }}>
                <button
                    onClick={() => onToggleMode('editor')}
                    style={{
                        ...btnBase,
                        background: mode === 'editor' ? '#8b5cf6' : 'transparent',
                        color: mode === 'editor' ? '#fff' : '#71717a',
                        boxShadow: mode === 'editor' ? '0 4px 16px rgba(139,92,246,0.3)' : 'none',
                    }}
                >
                    ✎ Editor
                </button>
                <button
                    onClick={() => onToggleMode('preview')}
                    style={{
                        ...btnBase,
                        background: mode === 'preview' ? '#06b6d4' : 'transparent',
                        color: mode === 'preview' ? '#fff' : '#71717a',
                        boxShadow: mode === 'preview' ? '0 4px 16px rgba(6,182,212,0.3)' : 'none',
                    }}
                >
                    ▶ Preview
                </button>
            </div>

            {/* Right Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {mode === 'editor' && (
                    <>
                        {/* Zoom */}
                        <div style={{
                            display: 'flex', alignItems: 'center',
                            background: 'rgba(39,39,42,0.5)',
                            borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)',
                        }}>
                            <button onClick={onZoomOut} style={{
                                width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                background: 'transparent', border: 'none', color: '#71717a', fontSize: 18, cursor: 'pointer',
                                borderRadius: '10px 0 0 10px', transition: 'color 0.2s',
                            }}>−</button>
                            <button onClick={onZoomReset} style={{
                                padding: '0 8px', height: 36, minWidth: 52, textAlign: 'center',
                                background: 'transparent', border: 'none', color: '#a1a1aa', fontSize: 11,
                                fontFamily: 'monospace', cursor: 'pointer',
                            }}>{Math.round(zoom * 100)}%</button>
                            <button onClick={onZoomIn} style={{
                                width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                background: 'transparent', border: 'none', color: '#71717a', fontSize: 18, cursor: 'pointer',
                                borderRadius: '0 10px 10px 0', transition: 'color 0.2s',
                            }}>+</button>
                        </div>

                        <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />

                        <button
                            onClick={handleExport}
                            style={{
                                ...btnBase, padding: '8px 18px',
                                background: 'rgba(255,255,255,0.05)', color: '#d4d4d8',
                                border: '1px solid rgba(255,255,255,0.08)',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#d4d4d8'; }}
                        >
                            ↓ Export JSON
                        </button>
                    </>
                )}
            </div>
        </header>
    );
}
