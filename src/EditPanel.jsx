// EditPanel.jsx
import { useState, useEffect } from 'react';
import { updateNodeText, updateOptionLabel, addOptionWithNode, removeOption, deleteNode } from './store';

const TYPE_CONFIG = {
    start: { label: 'Start Node', color: '#c4b5fd', bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.25)' },
    question: { label: 'Question Node', color: '#67e8f9', bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.25)' },
    end: { label: 'End Node', color: '#f9a8d4', bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.25)' },
};

export default function EditPanel({ node, onClose }) {
    const [text, setText] = useState(node.text);
    const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.question;

    useEffect(() => {
        setText(node.text);
    }, [node.id, node.text]);

    const sectionLabel = {
        fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
        color: '#71717a', marginBottom: 12, display: 'block',
    };

    return (
        <div style={{
            position: 'fixed', right: 0, top: 64, bottom: 0,
            width: 400,
            zIndex: 50,
            background: 'rgba(9, 9, 11, 0.97)',
            backdropFilter: 'blur(40px)',
            borderLeft: '1px solid rgba(255,255,255,0.06)',
            boxShadow: '-20px 0 60px rgba(0,0,0,0.6)',
            display: 'flex', flexDirection: 'column',
            color: '#d4d4d8',
            fontFamily: "'Inter', system-ui, sans-serif",
            animation: 'slideInRight 0.35s cubic-bezier(0.16,1,0.3,1)',
        }}>

            {/* ========== HEADER ========== */}
            <div style={{
                padding: '28px 32px 24px 32px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.015)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <span style={{
                        padding: '6px 14px', borderRadius: 8,
                        fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase',
                        color: config.color, background: config.bg, border: `1px solid ${config.border}`,
                    }}>
                        {config.label}
                    </span>
                    <button
                        onClick={onClose}
                        style={{
                            width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            borderRadius: 10, border: 'none', cursor: 'pointer',
                            background: 'transparent', color: '#71717a', fontSize: 16,
                            transition: 'background 0.2s, color 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#71717a'; }}
                    >✕</button>
                </div>

                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fafafa', lineHeight: 1.4, letterSpacing: '-0.02em', marginBottom: 8 }}>
                    {text || 'Empty node...'}
                </h3>

                <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#52525b' }}>
                    Node ID: {node.id}
                </span>
            </div>

            {/* ========== SCROLLABLE CONTENT ========== */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '32px 32px' }}>

                {/* --- Message Text --- */}
                <div style={{ marginBottom: 40 }}>
                    <label style={sectionLabel}>Message Text</label>
                    <textarea
                        style={{
                            width: '100%', padding: '16px 20px', borderRadius: 16,
                            fontSize: 15, lineHeight: 1.6,
                            background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.08)',
                            color: '#fafafa', resize: 'none', outline: 'none',
                            fontFamily: "'Inter', system-ui, sans-serif",
                            transition: 'border-color 0.2s',
                        }}
                        value={text}
                        onChange={(e) => { setText(e.target.value); updateNodeText(node.id, e.target.value); }}
                        rows={5}
                        placeholder="Type your message here..."
                        onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                    />
                </div>

                {/* --- Options --- */}
                {node.type !== 'end' && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                            <label style={{ ...sectionLabel, marginBottom: 0 }}>User Options</label>
                            <span style={{
                                padding: '4px 10px', borderRadius: 8,
                                fontSize: 11, fontFamily: 'monospace',
                                background: 'rgba(255,255,255,0.05)', color: '#71717a',
                            }}>
                                {node.options.length} route{node.options.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {node.options.map((opt, i) => (
                                <div key={i} style={{
                                    display: 'flex', alignItems: 'center', gap: 10,
                                    padding: '10px 12px', borderRadius: 16,
                                    background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.05)',
                                }}>
                                    <span style={{ color: '#52525b', fontSize: 14, cursor: 'grab', padding: '0 4px' }}>⋮</span>
                                    <input
                                        style={{
                                            flex: 1, padding: '10px 14px', borderRadius: 12,
                                            fontSize: 14, fontWeight: 500,
                                            background: 'transparent', border: 'none',
                                            color: '#fafafa', outline: 'none',
                                            fontFamily: "'Inter', system-ui, sans-serif",
                                            transition: 'background 0.2s',
                                        }}
                                        value={opt.label}
                                        onChange={(e) => updateOptionLabel(node.id, i, e.target.value)}
                                        onFocus={e => e.target.style.background = 'rgba(255,255,255,0.05)'}
                                        onBlur={e => e.target.style.background = 'transparent'}
                                    />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                                        <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#52525b' }}>→{opt.nextId}</span>
                                        <button
                                            onClick={() => removeOption(node.id, i)}
                                            style={{
                                                width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                borderRadius: 10, border: 'none', cursor: 'pointer',
                                                background: 'transparent', color: '#52525b', fontSize: 16,
                                                transition: 'background 0.2s, color 0.2s',
                                            }}
                                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.1)'; e.currentTarget.style.color = '#fb7185'; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#52525b'; }}
                                        >✕</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => {
                                addOptionWithNode(node.id, 'New option');
                            }}
                            style={{
                                width: '100%', padding: '14px 0', borderRadius: 16, marginTop: 16,
                                fontSize: 14, fontWeight: 600, letterSpacing: '0.02em',
                                background: 'transparent', color: '#71717a',
                                border: '2px dashed rgba(255,255,255,0.08)', cursor: 'pointer',
                                transition: 'color 0.2s, border-color 0.2s, background 0.2s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.color = config.color; e.currentTarget.style.borderColor = config.border; e.currentTarget.style.background = config.bg; }}
                            onMouseLeave={e => { e.currentTarget.style.color = '#71717a'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.background = 'transparent'; }}
                        >
                            + Add Option Route
                        </button>
                    </div>
                )}
            </div>

            {/* ========== FOOTER ========== */}
            <div style={{
                padding: '24px 32px',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(0,0,0,0.2)',
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontFamily: 'monospace', color: '#52525b', marginBottom: node.type !== 'start' ? 16 : 0 }}>
                    <span>Pos X: {Math.round(node.position.x)}</span>
                    <span>Pos Y: {Math.round(node.position.y)}</span>
                </div>

                {node.type !== 'start' && (
                    <button
                        onClick={() => { onClose(); deleteNode(node.id); }}
                        style={{
                            width: '100%', padding: '14px 0', borderRadius: 16,
                            fontSize: 14, fontWeight: 700,
                            background: 'rgba(244,63,94,0.1)', color: '#fb7185',
                            border: '1px solid rgba(244,63,94,0.2)', cursor: 'pointer',
                            transition: 'background 0.2s, border-color 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.2)'; e.currentTarget.style.borderColor = 'rgba(244,63,94,0.3)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.1)'; e.currentTarget.style.borderColor = 'rgba(244,63,94,0.2)'; }}
                    >
                        🗑 Delete Node
                    </button>
                )}
            </div>
        </div>
    );
}
