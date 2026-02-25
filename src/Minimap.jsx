// Minimap.jsx
import { useRef, useEffect, useCallback } from 'react';

const MINIMAP_W = 200;
const MINIMAP_H = 140;
const NODE_WIDTH = 300;

const TYPE_COLORS = {
    start: '#8b5cf6',
    question: '#06b6d4',
    end: '#ec4899',
};

export default function Minimap({ nodes, canvasRef, zoom, pan }) {
    const canvasElRef = useRef(null);

    const draw = useCallback(() => {
        const ctx = canvasElRef.current?.getContext('2d');
        if (!ctx || !nodes.length) return;

        const xs = nodes.map((n) => n.position.x);
        const ys = nodes.map((n) => n.position.y);
        const minX = Math.min(...xs) - 100;
        const minY = Math.min(...ys) - 100;
        const maxX = Math.max(...xs) + NODE_WIDTH + 100;
        const maxY = Math.max(...ys) + 250;

        const worldW = maxX - minX;
        const worldH = maxY - minY;
        const scale = Math.min(MINIMAP_W / worldW, MINIMAP_H / worldH);

        ctx.clearRect(0, 0, MINIMAP_W, MINIMAP_H);

        // Background
        ctx.fillStyle = 'rgba(9, 9, 11, 0.5)';
        ctx.fillRect(0, 0, MINIMAP_W, MINIMAP_H);

        // Connections
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1.5;
        const nodeMap = {};
        nodes.forEach((n) => (nodeMap[n.id] = n));

        nodes.forEach((n) => {
            n.options.forEach((opt) => {
                const child = nodeMap[opt.nextId];
                if (!child) return;
                ctx.beginPath();
                ctx.moveTo((n.position.x - minX + NODE_WIDTH / 2) * scale, (n.position.y - minY + 80) * scale);
                ctx.lineTo((child.position.x - minX + NODE_WIDTH / 2) * scale, (child.position.y - minY) * scale);
                ctx.stroke();
            });
        });

        // Nodes
        nodes.forEach((n) => {
            const x = (n.position.x - minX) * scale;
            const y = (n.position.y - minY) * scale;
            const w = NODE_WIDTH * scale;
            const h = 100 * scale;

            const color = TYPE_COLORS[n.type] || TYPE_COLORS.question;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 4);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;
        });

        // Viewport rectangle (from pan + zoom)
        const el = canvasRef.current;
        if (el) {
            const rect = el.getBoundingClientRect();
            // Convert viewport bounds to world coordinates
            const viewMinX = -pan.x / zoom;
            const viewMinY = -pan.y / zoom;
            const viewW = rect.width / zoom;
            const viewH = rect.height / zoom;

            const vx = (viewMinX - minX) * scale;
            const vy = (viewMinY - minY) * scale;
            const vw = viewW * scale;
            const vh = viewH * scale;

            // Dim outside viewport
            ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
            ctx.fillRect(0, 0, MINIMAP_W, Math.max(0, vy));
            ctx.fillRect(0, vy + vh, MINIMAP_W, MINIMAP_H - vy - vh);
            ctx.fillRect(0, vy, Math.max(0, vx), vh);
            ctx.fillRect(vx + vw, vy, MINIMAP_W - vx - vw, vh);

            // Viewport border
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(vx, vy, vw, vh);
        }
    }, [nodes, canvasRef, zoom, pan]);

    useEffect(() => {
        draw();
        const interval = setInterval(draw, 100);
        return () => clearInterval(interval);
    }, [draw]);

    return (
        <div style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 40,
            borderRadius: 18, overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
            background: 'rgba(9,9,11,0.8)',
            backdropFilter: 'blur(20px)',
            transition: 'transform 0.2s, box-shadow 0.2s',
        }}>
            <div style={{
                padding: '8px 14px', fontSize: 10, fontWeight: 700,
                letterSpacing: '0.15em', textTransform: 'uppercase', color: '#52525b',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                display: 'flex', alignItems: 'center', gap: 6,
            }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#8b5cf6' }} />
                Minimap
            </div>
            <canvas ref={canvasElRef} width={MINIMAP_W} height={MINIMAP_H} style={{ display: 'block' }} />
        </div>
    );
}
