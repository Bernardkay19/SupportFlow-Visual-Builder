// EditPanel.jsx — Theme-aware
import { useState, useEffect } from 'react';
import { updateNodeText, updateOptionLabel, addOptionWithNode, removeOption, deleteNode } from './store';
import { useTheme } from './theme';

const TYPE_CONFIG = {
    start: { label: 'Start Node', color: '#a78bfa', bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.25)' },
    question: { label: 'Question Node', color: '#22d3ee', bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.25)' },
    end: { label: 'End Node', color: '#f472b6', bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.25)' },
};

export default function EditPanel({ node, onClose }) {
    const [text, setText] = useState(node.text);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.question;
    const t = useTheme();

    useEffect(() => {
        setText(node.text);
        setConfirmDelete(false);
    }, [node.id, node.text]);

    const sectionLabel = {
        fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
        color: t.textMuted, marginBottom: 12, display: 'block',
    };

    return (
        <div style={{
            position: 'fixed', right: 0, top: 64, bottom: 0,
            width: 400, zIndex: 50,
            background: t.panelBg, backdropFilter: 'blur(40px)',
            borderLeft: `1px solid ${t.border}`,
            boxShadow: t.panelShadow,
            display: 'flex', flexDirection: 'column',
            color: t.textSecondary,
            fontFamily: "'Inter', system-ui, sans-serif",
            transition: 'background 0.3s, box-shadow 0.3s',
        }}>

            {/* HEADER */}
            <div style={{
                padding: '28px 32px 24px 32px',
                borderBottom: `1px solid ${t.borderSubtle}`,
                background: t.surfaceSubtle,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <span style={{
                        padding: '6px 14px', borderRadius: 8,
                        fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase',
                        color: config.color, background: config.bg, border: `1px solid ${config.border}`,
                    }}>
                        {config.label}
                    </span>
                    <button onClick={onClose} style={{
                        width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 10, border: 'none', cursor: 'pointer',
                        background: 'transparent', color: t.textMuted, fontSize: 16, transition: 'background 0.2s, color 0.2s',
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = t.surfaceHover; e.currentTarget.style.color = t.text; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.textMuted; }}
                    >✕</button>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: t.text, lineHeight: 1.4, letterSpacing: '-0.02em', marginBottom: 8 }}>
                    {text || 'Empty node...'}
                </h3>
                <span style={{ fontSize: 12, fontFamily: 'monospace', color: t.textFaint }}>Node ID: {node.id}</span>
            </div>

            {/* CONTENT */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '32px 32px' }}>
                <div style={{ marginBottom: 40 }}>
                    <label style={sectionLabel}>Message Text</label>
                    <textarea style={{
                        width: '100%', padding: '16px 20px', borderRadius: 16,
                        fontSize: 15, lineHeight: 1.6,
                        background: t.inputBg, border: `1px solid ${t.border}`,
                        color: t.text, resize: 'none', outline: 'none',
                        fontFamily: "'Inter', system-ui, sans-serif",
                        transition: 'border-color 0.2s, background 0.3s',
                    }}
                        value={text}
                        onChange={(e) => { setText(e.target.value); updateNodeText(node.id, e.target.value); }}
                        rows={5}
                        placeholder="Type your message here..."
                        onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.5)'}
                        onBlur={e => e.target.style.borderColor = t.border}
                    />
                </div>

                {node.type !== 'end' && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                            <label style={{ ...sectionLabel, marginBottom: 0 }}>User Options</label>
                            <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, fontFamily: 'monospace', background: t.surfaceSubtle, color: t.textMuted }}>
                                {node.options.length} route{node.options.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {node.options.map((opt, i) => (
                                <div key={i} style={{
                                    display: 'flex', alignItems: 'center', gap: 10,
                                    padding: '10px 12px', borderRadius: 16,
                                    background: t.inputBg, border: `1px solid ${t.borderSubtle}`,
                                }}>
                                    <span style={{ color: t.textFaint, fontSize: 14, cursor: 'grab', padding: '0 4px' }}>⋮</span>
                                    <input style={{
                                        flex: 1, padding: '10px 14px', borderRadius: 12,
                                        fontSize: 14, fontWeight: 500,
                                        background: 'transparent', border: 'none',
                                        color: t.text, outline: 'none',
                                        fontFamily: "'Inter', system-ui, sans-serif",
                                        transition: 'background 0.2s',
                                    }}
                                        value={opt.label}
                                        onChange={(e) => updateOptionLabel(node.id, i, e.target.value)}
                                        onFocus={e => e.target.style.background = t.surfaceSubtle}
                                        onBlur={e => e.target.style.background = 'transparent'}
                                    />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                                        <span style={{ fontSize: 11, fontFamily: 'monospace', color: t.textFaint }}>→{opt.nextId}</span>
                                        <button onClick={() => removeOption(node.id, i)} style={{
                                            width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            borderRadius: 10, border: 'none', cursor: 'pointer',
                                            background: 'transparent', color: t.textFaint, fontSize: 16, transition: 'background 0.2s, color 0.2s',
                                        }}
                                            onMouseEnter={e => { e.currentTarget.style.background = t.accentDangerBg; e.currentTarget.style.color = t.accentDanger; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.textFaint; }}
                                        >✕</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => addOptionWithNode(node.id, 'New option')}
                            style={{
                                width: '100%', padding: '14px 0', borderRadius: 16, marginTop: 16,
                                fontSize: 14, fontWeight: 600, letterSpacing: '0.02em',
                                background: 'transparent', color: t.textMuted,
                                border: `2px dashed ${t.border}`, cursor: 'pointer',
                                transition: 'color 0.2s, border-color 0.2s, background 0.2s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.color = config.color; e.currentTarget.style.borderColor = config.border; e.currentTarget.style.background = config.bg; }}
                            onMouseLeave={e => { e.currentTarget.style.color = t.textMuted; e.currentTarget.style.borderColor = t.border; e.currentTarget.style.background = 'transparent'; }}
                        >
                            + Add Option Route
                        </button>
                    </div>
                )}
            </div>

            {/* FOOTER */}
            <div style={{
                padding: '24px 32px',
                borderTop: `1px solid ${t.borderSubtle}`,
                background: t.surfaceSubtle,
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontFamily: 'monospace', color: t.textFaint, marginBottom: node.type !== 'start' ? 16 : 0 }}>
                    <span>Pos X: {Math.round(node.position.x)}</span>
                    <span>Pos Y: {Math.round(node.position.y)}</span>
                </div>

                {node.type !== 'start' && (
                    <div style={{ display: 'flex', gap: 10 }}>
                        {confirmDelete && (
                            <button onClick={() => setConfirmDelete(false)} style={{
                                flex: 1, padding: '14px 0', borderRadius: 16,
                                fontSize: 14, fontWeight: 600,
                                background: 'transparent', color: t.textSecondary,
                                border: `1px solid ${t.border}`, cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.background = t.surfaceHover; e.currentTarget.style.color = t.text; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.textSecondary; }}
                            >Cancel</button>
                        )}
                        <button onClick={() => {
                            if (confirmDelete) {
                                onClose();
                                deleteNode(node.id);
                            } else {
                                setConfirmDelete(true);
                            }
                        }} style={{
                            flex: confirmDelete ? 1 : '1 1 100%', padding: '14px 0', borderRadius: 16,
                            fontSize: 14, fontWeight: 700,
                            background: confirmDelete ? t.accentDanger : t.accentDangerBg,
                            color: confirmDelete ? '#fff' : t.accentDanger,
                            border: `1px solid ${confirmDelete ? 'transparent' : t.accentDangerBorder}`, cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: confirmDelete ? '0 4px 12px rgba(225,29,72,0.3)' : 'none',
                        }}
                            onMouseEnter={e => {
                                if (!confirmDelete) {
                                    e.currentTarget.style.background = t.name === 'dark' ? 'rgba(244,63,94,0.2)' : 'rgba(225,29,72,0.12)';
                                } else {
                                    e.currentTarget.style.filter = 'brightness(1.1)';
                                }
                            }}
                            onMouseLeave={e => {
                                if (!confirmDelete) {
                                    e.currentTarget.style.background = t.accentDangerBg;
                                } else {
                                    e.currentTarget.style.filter = 'none';
                                }
                            }}
                        >{confirmDelete ? 'Yes, Delete' : '🗑 Delete Node'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}
