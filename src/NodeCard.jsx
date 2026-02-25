// NodeCard.jsx — Theme-aware
import { useRef, useCallback } from 'react';
import { moveNode } from './store';
import { useTheme } from './theme';

export const NODE_WIDTH = 300;

const TYPE_CONFIG = {
    start: { label: 'START', icon: '▶', accentColor: '#8b5cf6', badgeBg: 'rgba(139,92,246,0.15)', badgeText: '#a78bfa', selectedShadow: '0 0 0 2px rgba(139,92,246,0.4)' },
    question: { label: 'QUESTION', icon: '?', accentColor: '#06b6d4', badgeBg: 'rgba(6,182,212,0.15)', badgeText: '#22d3ee', selectedShadow: '0 0 0 2px rgba(6,182,212,0.4)' },
    end: { label: 'END', icon: '■', accentColor: '#ec4899', badgeBg: 'rgba(236,72,153,0.15)', badgeText: '#f472b6', selectedShadow: '0 0 0 2px rgba(236,72,153,0.4)' },
};

export default function NodeCard({ node, isSelected, onSelect, zoom, canvasRef, hoveredConnection }) {
    const dragState = useRef({ dragging: false, hasMoved: false, startX: 0, startY: 0, nodeStartX: 0, nodeStartY: 0 });
    const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.question;
    const t = useTheme();

    // Check if this card is involved in the currently hovered connection
    const isHoveredSource = hoveredConnection?.sourceId === node.id;
    const isHoveredTarget = hoveredConnection?.targetId === node.id;
    const isConnHovered = isHoveredSource || isHoveredTarget;

    const handleMouseDown = useCallback((e) => {
        if (e.target.closest('button') || e.target.closest('[data-no-drag]')) return;
        e.preventDefault(); e.stopPropagation();
        dragState.current = { dragging: true, hasMoved: false, startX: e.clientX, startY: e.clientY, nodeStartX: node.position.x, nodeStartY: node.position.y };
        const handleMouseMove = (me) => {
            if (!dragState.current.dragging) return;
            dragState.current.hasMoved = true;
            const dx = (me.clientX - dragState.current.startX) / zoom;
            const dy = (me.clientY - dragState.current.startY) / zoom;
            moveNode(node.id, Math.max(0, dragState.current.nodeStartX + dx), Math.max(0, dragState.current.nodeStartY + dy));
        };
        const handleMouseUp = () => { dragState.current.dragging = false; document.removeEventListener('mousemove', handleMouseMove); document.removeEventListener('mouseup', handleMouseUp); };
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [node.id, node.position.x, node.position.y, zoom]);

    const handleClick = useCallback(() => { if (!dragState.current.hasMoved) onSelect(node.id); }, [node.id, onSelect]);

    // Construct the box shadow
    let currentShadow = isSelected ? `${config.selectedShadow}${t.cardSelectedExtra}` : t.cardShadow;
    if (isConnHovered && !isSelected) {
        currentShadow = `0 0 0 2px ${t.accentStart}, ${t.cardShadow}`;
    }

    return (
        <div
            style={{
                position: 'absolute', left: node.position.x, top: node.position.y, width: NODE_WIDTH,
                background: t.surface, backdropFilter: t.backdrop,
                borderRadius: 14,
                borderLeft: `3px solid ${config.accentColor}`,
                borderTop: `1px solid ${isConnHovered ? t.accentStart : t.border}`,
                borderRight: `1px solid ${isConnHovered ? t.accentStart : t.borderSubtle}`,
                borderBottom: `1px solid ${isConnHovered ? t.accentStart : t.borderSubtle}`,
                boxShadow: currentShadow,
                cursor: 'grab', zIndex: isSelected || isConnHovered ? 20 : 10,
                transition: 'box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease, background 0.3s ease',
                transform: isConnHovered && !isSelected ? 'translateY(-2px)' : 'translateY(0)',
            }}
            onMouseDown={handleMouseDown} onClick={handleClick} id={`node-${node.id}`}
        >
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px 8px 20px' }}>
                <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '3px 10px', borderRadius: 6,
                    fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                    background: config.badgeBg, color: config.badgeText,
                }}>
                    <span style={{ fontSize: 8 }}>{config.icon}</span>
                    {config.label}
                </span>
                <span style={{ fontSize: 10, color: t.textFaint, fontFamily: 'monospace' }}>#{node.id}</span>
            </div>

            {/* Body text */}
            <div style={{ padding: '6px 20px 16px 20px' }}>
                <p style={{ fontSize: 14, lineHeight: 1.5, color: t.text, fontWeight: 500, margin: 0 }}>{node.text}</p>
            </div>

            {/* Options list */}
            {node.options && node.options.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '0 16px 16px 16px', borderTop: `1px solid ${t.borderSubtle}`, paddingTop: 12 }}>
                    {node.options.map((opt, i) => {
                        // Highlight the specific option chip if its connection is hovered
                        const isOptHovered = isHoveredSource && hoveredConnection?.targetId === opt.nextId;

                        return (
                            <div key={i} id={`node-${node.id}-opt-${i}`} data-no-drag="true"
                                style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '10px 14px', borderRadius: 10,
                                    background: isOptHovered ? 'rgba(139,92,246,0.1)' : t.surfaceSubtle,
                                    border: `1px solid ${isOptHovered ? 'rgba(139,92,246,0.4)' : t.borderSubtle}`,
                                    cursor: 'pointer', transition: 'all 0.15s',
                                }}
                                onMouseEnter={e => { if (!isOptHovered) e.currentTarget.style.background = t.surfaceHover; }}
                                onMouseLeave={e => { if (!isOptHovered) e.currentTarget.style.background = t.surfaceSubtle; }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: isOptHovered ? '#8b5cf6' : config.accentColor, opacity: isOptHovered ? 1 : 0.6, flexShrink: 0 }} />
                                    <span style={{ fontSize: 13, color: isOptHovered ? t.text : t.textSecondary, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{opt.label}</span>
                                </div>
                                <span style={{ fontSize: 10, color: isOptHovered ? '#8b5cf6' : t.textFaint, fontFamily: 'monospace', marginLeft: 8, flexShrink: 0 }}>→{opt.nextId}</span>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
