// App.jsx — Theme-aware canvas
import { useState, useRef, useCallback, useEffect } from 'react';
import { useNodes } from './useStore';
import { useTheme } from './theme';
import NodeCard from './NodeCard';
import Connectors from './Connectors';
import EditPanel from './EditPanel';
import Preview from './Preview';
import Toolbar from './Toolbar';
import Minimap from './Minimap';
import './App.css';

export default function App() {
  const nodes = useNodes();
  const t = useTheme();
  const [mode, setMode] = useState('editor');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [hoveredConnection, setHoveredConnection] = useState(null); // { sourceId, targetId }
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const canvasRef = useRef(null);
  const isPanning = useRef(false);
  const panStart = useRef({ mx: 0, my: 0, cx: 0, cy: 0 });

  const selectedNode = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : null;

  const fitToView = useCallback(() => {
    if (!nodes.length || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const NODE_W = 300, NODE_H = 200;
    const xs = nodes.map(n => n.position.x);
    const ys = nodes.map(n => n.position.y);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    const maxX = Math.max(...xs) + NODE_W, maxY = Math.max(...ys) + NODE_H;
    const pad = 80;
    const scaleX = (rect.width - pad * 2) / (maxX - minX);
    const scaleY = (rect.height - pad * 2) / (maxY - minY);
    const z = Math.min(scaleX, scaleY, 1.2);
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    setCamera({ x: rect.width / 2 - cx * z, y: rect.height / 2 - cy * z, zoom: z });
  }, [nodes]);

  useEffect(() => { setTimeout(fitToView, 100); }, []);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mouseX = e.clientX - rect.left, mouseY = e.clientY - rect.top;
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      setCamera(cam => {
        const newZ = Math.min(3, Math.max(0.15, cam.zoom * factor));
        const s = newZ / cam.zoom;
        return { x: mouseX - (mouseX - cam.x) * s, y: mouseY - (mouseY - cam.y) * s, zoom: newZ };
      });
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const handleCanvasMouseDown = useCallback((e) => {
    const isCanvas = e.target === canvasRef.current || e.target.classList.contains('canvas__grid');
    if (e.button === 1 || (e.button === 0 && isCanvas)) {
      if (e.button === 0) setSelectedNodeId(null);
      e.preventDefault();
      isPanning.current = true;
      panStart.current = { mx: e.clientX, my: e.clientY, cx: camera.x, cy: camera.y };
      const handleMouseMove = (me) => {
        if (!isPanning.current) return;
        setCamera(cam => ({ ...cam, x: panStart.current.cx + (me.clientX - panStart.current.mx), y: panStart.current.cy + (me.clientY - panStart.current.my) }));
      };
      const handleMouseUp = () => { isPanning.current = false; document.removeEventListener('mousemove', handleMouseMove); document.removeEventListener('mouseup', handleMouseUp); };
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
  }, [camera.x, camera.y]);

  const handleToggleMode = useCallback((m) => { setMode(m); setSelectedNodeId(null); }, []);
  const handleSelectNode = useCallback((id) => setSelectedNodeId(p => p === id ? null : id), []);
  const handleClosePanel = useCallback(() => setSelectedNodeId(null), []);
  const zoomToCenter = useCallback((factor) => {
    setCamera(cam => {
      const el = canvasRef.current;
      if (!el) return cam;
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2, cy = rect.height / 2;
      const newZ = Math.min(3, Math.max(0.15, cam.zoom * factor));
      const s = newZ / cam.zoom;
      return { x: cx - (cx - cam.x) * s, y: cy - (cy - cam.y) * s, zoom: newZ };
    });
  }, []);

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', background: t.canvasBg, overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif", transition: 'background 0.3s ease' }}>
      <Toolbar mode={mode} onToggleMode={handleToggleMode} zoom={camera.zoom} onZoomIn={() => zoomToCenter(1.25)} onZoomOut={() => zoomToCenter(0.8)} onZoomReset={fitToView} />
      <main style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {mode === 'editor' ? (
          <>
            <div ref={canvasRef} onMouseDown={handleCanvasMouseDown} style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative', background: t.canvasBg, cursor: 'default', transition: 'background 0.3s ease' }}>
              <div style={{ position: 'absolute', transformOrigin: '0 0', transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`, willChange: 'transform' }}>
                <div className="canvas__grid" style={{ '--grid-dot': t.gridDot }} />
                <Connectors
                  nodes={nodes}
                  hoveredConnection={hoveredConnection}
                  onHoverConnection={setHoveredConnection}
                />
                {nodes.map((node) => (
                  <NodeCard
                    key={node.id}
                    node={node}
                    isSelected={selectedNodeId === node.id}
                    onSelect={handleSelectNode}
                    zoom={camera.zoom}
                    canvasRef={canvasRef}
                    hoveredConnection={hoveredConnection}
                  />
                ))}
              </div>
            </div>
            {selectedNode && <EditPanel node={selectedNode} onClose={handleClosePanel} />}
            <Minimap nodes={nodes} canvasRef={canvasRef} zoom={camera.zoom} pan={camera} />
            <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', padding: '8px 20px', borderRadius: 12, background: t.hintBg, backdropFilter: 'blur(8px)', border: `1px solid ${t.borderSubtle}`, fontSize: 11, color: t.textFaint, fontWeight: 500, pointerEvents: 'none', zIndex: 30, transition: 'background 0.3s, color 0.3s' }}>
              Scroll to zoom • Drag canvas to pan • Drag nodes to reposition
            </div>
          </>
        ) : (
          <Preview nodes={nodes} onExit={() => handleToggleMode('editor')} />
        )}
      </main>
    </div>
  );
}
