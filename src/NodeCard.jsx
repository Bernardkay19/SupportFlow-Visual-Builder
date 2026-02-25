// NodeCard.jsx — Clean, professional card design (no colored top strip)
import { useRef, useCallback } from 'react';
import { moveNode } from './store';

export const NODE_WIDTH = 300;

const TYPE_CONFIG = {
    start: {
        label: 'START', icon: '▶',
        accentColor: '#8b5cf6',
        badgeBg: 'rgba(139, 92, 246, 0.15)', badgeText: '#a78bfa',
        selectedShadow: '0 0 0 2px rgba(139,92,246,0.4)',
    },
    question: {
        label: 'QUESTION', icon: '?',
        accentColor: '#06b6d4',
        badgeBg: 'rgba(6, 182, 212, 0.15)', badgeText: '#22d3ee',
        selectedShadow: '0 0 0 2px rgba(6,182,212,0.4)',
    },
    end: {
        label: 'END', icon: '■',
        accentColor: '#ec4899',
        badgeBg: 'rgba(236, 72, 153, 0.15)', badgeText: '#f472b6',
        selectedShadow: '0 0 0 2px rgba(236,72,153,0.4)',
    },
};

export default function NodeCard({ node, isSelected, onSelect, zoom, pan, canvasRef }) {
    const dragState = useRef({ dragging: false, hasMoved: false, startX: 0, startY: 0, nodeStartX: 0, nodeStartY: 0 });
    const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.question;

    const handleMouseDown = useCallback((e) => {
        if (e.target.closest('button') || e.target.closest('[data-no-drag]')) return;
        e.preventDefault();
        e.stopPropagation();

        dragState.current = {
            dragging: true, hasMoved: false,
            startX: e.clientX, startY: e.clientY,
            nodeStartX: node.position.x, nodeStartY: node.position.y,
        };

        const handleMouseMove = (moveEvent) => {
            if (!dragState.current.dragging) return;
            dragState.current.hasMoved = true;
            const dx = (moveEvent.clientX - dragState.current.startX) / zoom;
            const dy = (moveEvent.clientY - dragState.current.startY) / zoom;
            moveNode(node.id, Math.max(0, dragState.current.nodeStartX + dx), Math.max(0, dragState.current.nodeStartY + dy));
        };

        const handleMouseUp = () => {
            dragState.current.dragging = false;
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [node.id, node.position.x, node.position.y, zoom]);

    const handleClick = useCallback(() => {
        if (!dragState.current.hasMoved) onSelect(node.id);
    }, [node.id, onSelect]);

    return (
        <div
            style={{
                position: 'absolute',
                left: node.position.x,
                top: node.position.y,
                width: NODE_WIDTH,
                background: 'rgba(24, 24, 27, 0.85)',
                backdropFilter: 'blur(12px)',
                borderRadius: 14,
                borderLeft: `3px solid ${config.accentColor}`,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                borderRight: '1px solid rgba(255,255,255,0.06)',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                boxShadow: isSelected
                    ? `${config.selectedShadow}, 0 12px 40px rgba(0,0,0,0.5)`
                    : '0 4px 20px rgba(0,0,0,0.35)',
                cursor: 'grab',
                zIndex: isSelected ? 20 : 10,
                transition: 'box-shadow 0.2s ease',
            }}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
            id={`node-${node.id}`}
        >
            {/* Header row */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 20px 8px 20px',
            }}>
                <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '3px 10px', borderRadius: 6,
                    fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                    background: config.badgeBg, color: config.badgeText,
                }}>
                    <span style={{ fontSize: 8 }}>{config.icon}</span>
                    {config.label}
                </span>
                <span style={{ fontSize: 10, color: '#52525b', fontFamily: 'monospace' }}>
                    #{node.id}
                </span>
            </div>

            {/* Body text */}
            <div style={{ padding: '6px 20px 16px 20px' }}>
                <p style={{
                    fontSize: 14, lineHeight: 1.5, color: '#e4e4e7', fontWeight: 500,
                    margin: 0,
                }}>
                    {node.text}
                </p>
            </div>

            {/* Options list */}
            {node.options && node.options.length > 0 && (
                <div style={{
                    display: 'flex', flexDirection: 'column', gap: 6,
                    padding: '0 16px 16px 16px',
                    borderTop: '1px solid rgba(255,255,255,0.04)',
                    paddingTop: 12,
                }}>
                    {node.options.map((opt, i) => (
                        <div
                            key={i}
                            id={`node-${node.id}-opt-${i}`}
                            data-no-drag="true"
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '10px 14px', borderRadius: 10,
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.05)',
                                cursor: 'pointer',
                                transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: config.accentColor, opacity: 0.6, flexShrink: 0 }} />
                                <span style={{ fontSize: 13, color: '#a1a1aa', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {opt.label}
                                </span>
                            </div>
                            <span style={{ fontSize: 10, color: '#3f3f46', fontFamily: 'monospace', marginLeft: 8, flexShrink: 0 }}>
                                →{opt.nextId}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
