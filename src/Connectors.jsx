// Connectors.jsx — Theme-aware
import { useMemo, useEffect, useState } from 'react';
import { NODE_WIDTH } from './NodeCard';
import { useTheme } from './theme';

function bezierPoint(t, p0x, p0y, p1x, p1y, p2x, p2y, p3x, p3y) {
    const u = 1 - t;
    return {
        x: u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x,
        y: u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y,
    };
}

function buildConnection(sx, sy, tx, ty, exitSide) {
    const absDy = Math.abs(ty - sy);
    const absDx = Math.abs(tx - sx);
    const cpOffset = Math.max(50, Math.min(Math.max(absDy, absDx) * 0.4, 150));
    let cp1x, cp1y, cp2x, cp2y;
    if (exitSide === 'right') { cp1x = sx + cpOffset; cp1y = sy; cp2x = tx; cp2y = ty - cpOffset; }
    else { cp1x = sx - cpOffset; cp1y = sy; cp2x = tx; cp2y = ty - cpOffset; }
    const path = `M ${sx} ${sy} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${tx} ${ty}`;
    const mid = bezierPoint(0.5, sx, sy, cp1x, cp1y, cp2x, cp2y, tx, ty);
    return { path, midX: mid.x, midY: mid.y };
}

export default function Connectors({ nodes, hoveredConnection, onHoverConnection }) {
    const [, setTick] = useState(0);
    const theme = useTheme();

    useEffect(() => {
        let frame;
        const tick = () => { setTick(t => t + 1); frame = requestAnimationFrame(tick); };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, []);

    const connections = useMemo(() => {
        const conns = [];
        const nodeMap = {};
        nodes.forEach(n => nodeMap[n.id] = n);
        nodes.forEach((parent) => {
            parent.options.forEach((opt, optIdx) => {
                const child = nodeMap[opt.nextId];
                if (!child) return;
                const tx = child.position.x + NODE_WIDTH / 2;
                const ty = child.position.y;
                const parentCenterX = parent.position.x + NODE_WIDTH / 2;
                const childCenterX = child.position.x + NODE_WIDTH / 2;
                const exitRight = childCenterX >= parentCenterX;
                let sx, sy;
                const el = document.getElementById(`node-${parent.id}-opt-${optIdx}`);
                if (el) {
                    sy = parent.position.y + el.offsetTop + el.offsetHeight / 2;
                    sx = exitRight ? parent.position.x + NODE_WIDTH - 2 : parent.position.x + 5;
                } else {
                    sy = parent.position.y + 100 + optIdx * 44;
                    sx = exitRight ? parent.position.x + NODE_WIDTH : parent.position.x;
                }
                const { path, midX, midY } = buildConnection(sx, sy, tx, ty, exitRight ? 'right' : 'left');
                conns.push({
                    key: `${parent.id}-${opt.nextId}-${optIdx}`,
                    sourceId: parent.id,
                    targetId: opt.nextId,
                    path,
                    label: opt.label,
                    midX,
                    midY
                });
            });
        });
        return conns;
    }, [nodes]);

    return (
        <svg style={{ position: 'absolute', top: 0, left: 0, width: 5000, height: 5000, pointerEvents: 'none', zIndex: 0 }}>
            <defs>
                <marker id="arrow-default" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill={theme.connectorArrow} />
                </marker>
                <marker id="arrow-hover" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill={theme.accentStart} />
                </marker>
            </defs>
            {connections.map((conn) => {
                const isHovered = hoveredConnection?.sourceId === conn.sourceId && hoveredConnection?.targetId === conn.targetId;

                return (
                    <g
                        key={conn.key}
                        style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                        onMouseEnter={() => onHoverConnection?.({ sourceId: conn.sourceId, targetId: conn.targetId })}
                        onMouseLeave={() => onHoverConnection?.(null)}
                    >
                        {/* Invisible thicker path for easier hovering */}
                        <path d={conn.path} stroke="transparent" strokeWidth="24" fill="none" />

                        {/* Glowing stroke if hovered */}
                        {isHovered && (
                            <path
                                d={conn.path}
                                stroke={theme.accentStart}
                                strokeWidth="6"
                                strokeOpacity="0.2"
                                fill="none"
                            />
                        )}

                        {/* Main line */}
                        <path
                            d={conn.path}
                            stroke={isHovered ? theme.accentStart : theme.connectorLine}
                            strokeWidth={isHovered ? "2.5" : "1.5"}
                            fill="none"
                            markerEnd={`url(#${isHovered ? 'arrow-hover' : 'arrow-default'})`}
                            style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
                        />

                        <foreignObject x={conn.midX - 55} y={conn.midY - 12} width="110" height="24" style={{ overflow: 'visible' }}>
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <span style={{
                                    padding: '3px 10px', borderRadius: 6,
                                    fontSize: 10, fontWeight: 600,
                                    background: isHovered ? theme.accentStart : theme.connectorLabelBg,
                                    border: `1px solid ${isHovered ? theme.accentStart : theme.border}`,
                                    color: isHovered ? '#fff' : theme.textMuted,
                                    whiteSpace: 'nowrap',
                                    boxShadow: theme.name === 'dark' ? '0 2px 8px rgba(0,0,0,0.3)' : '0 1px 4px rgba(0,0,0,0.08)',
                                    transition: 'all 0.2s',
                                }}>
                                    {conn.label}
                                </span>
                            </div>
                        </foreignObject>
                    </g>
                );
            })}
        </svg>
    );
}
