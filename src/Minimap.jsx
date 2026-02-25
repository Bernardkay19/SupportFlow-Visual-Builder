// Minimap.jsx — Theme-aware
import { useRef, useEffect, useCallback } from 'react';
import { useTheme } from './theme';

const MINIMAP_W = 200;
const MINIMAP_H = 140;
const NODE_WIDTH = 300;

const TYPE_COLORS = { start: '#8b5cf6', question: '#06b6d4', end: '#ec4899' };

export default function Minimap({ nodes, canvasRef, zoom, pan }) {
    const canvasElRef = useRef(null);
    const t = useTheme();

    const draw = useCallback(() => {
        const ctx = canvasElRef.current?.getContext('2d');
        if (!ctx || !nodes.length) return;
        const xs = nodes.map(n => n.position.x);
        const ys = nodes.map(n => n.position.y);
        const minX = Math.min(...xs) - 100, minY = Math.min(...ys) - 100;
        const maxX = Math.max(...xs) + NODE_WIDTH + 100, maxY = Math.max(...ys) + 250;
        const scale = Math.min(MINIMAP_W / (maxX - minX), MINIMAP_H / (maxY - minY));

        ctx.clearRect(0, 0, MINIMAP_W, MINIMAP_H);
        ctx.fillStyle = t.name === 'dark' ? 'rgba(9,9,11,0.5)' : 'rgba(245,245,245,0.5)';
        ctx.fillRect(0, 0, MINIMAP_W, MINIMAP_H);

        // Connections
        ctx.strokeStyle = t.name === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 1.5;
        const nodeMap = {};
        nodes.forEach(n => nodeMap[n.id] = n);
        nodes.forEach(n => {
            n.options.forEach(opt => {
                const child = nodeMap[opt.nextId];
                if (!child) return;
                ctx.beginPath();
                ctx.moveTo((n.position.x - minX + NODE_WIDTH / 2) * scale, (n.position.y - minY + 80) * scale);
                ctx.lineTo((child.position.x - minX + NODE_WIDTH / 2) * scale, (child.position.y - minY) * scale);
                ctx.stroke();
            });
        });

        // Nodes
        nodes.forEach(n => {
            const x = (n.position.x - minX) * scale, y = (n.position.y - minY) * scale;
            const w = NODE_WIDTH * scale, h = 100 * scale;
            const color = TYPE_COLORS[n.type] || TYPE_COLORS.question;
            ctx.shadowColor = color; ctx.shadowBlur = 8;
            ctx.fillStyle = color; ctx.globalAlpha = 0.85;
            ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill();
            ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        });

        // Viewport
        const el = canvasRef.current;
        if (el) {
            const rect = el.getBoundingClientRect();
            const viewMinX = -pan.x / zoom, viewMinY = -pan.y / zoom;
            const viewW = rect.width / zoom, viewH = rect.height / zoom;
            const vx = (viewMinX - minX) * scale, vy = (viewMinY - minY) * scale;
            const vw = viewW * scale, vh = viewH * scale;

            ctx.fillStyle = t.name === 'dark' ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.1)';
            ctx.fillRect(0, 0, MINIMAP_W, Math.max(0, vy));
            ctx.fillRect(0, vy + vh, MINIMAP_W, MINIMAP_H - vy - vh);
            ctx.fillRect(0, vy, Math.max(0, vx), vh);
            ctx.fillRect(vx + vw, vy, MINIMAP_W - vx - vw, vh);

            ctx.strokeStyle = t.name === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.4)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(vx, vy, vw, vh);
        }
    }, [nodes, canvasRef, zoom, pan, t]);

    useEffect(() => {
        draw();
        const interval = setInterval(draw, 100);
        return () => clearInterval(interval);
    }, [draw]);

    return (
        <div style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 40,
            borderRadius: 18, overflow: 'hidden',
            border: `1px solid ${t.border}`,
            boxShadow: t.name === 'dark' ? '0 10px 40px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.08)',
            background: t.minimapBg, backdropFilter: 'blur(20px)',
            transition: 'background 0.3s, box-shadow 0.3s',
        }}>
            <div style={{
                padding: '8px 14px', fontSize: 10, fontWeight: 700,
                letterSpacing: '0.15em', textTransform: 'uppercase', color: t.textFaint,
                borderBottom: `1px solid ${t.borderSubtle}`,
                display: 'flex', alignItems: 'center', gap: 6,
            }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#8b5cf6' }} />
                Minimap
            </div>
            <canvas ref={canvasElRef} width={MINIMAP_W} height={MINIMAP_H} style={{ display: 'block' }} />
        </div>
    );
}
