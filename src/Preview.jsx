// Preview.jsx
import { useState, useRef, useEffect, useCallback } from 'react';
import { getStartNode } from './store';

export default function Preview({ nodes, onExit }) {
    const [history, setHistory] = useState([]);
    const [currentNodeId, setCurrentNodeId] = useState(null);
    const chatEndRef = useRef(null);

    useEffect(() => {
        const startNode = getStartNode();
        if (startNode) {
            setCurrentNodeId(startNode.id);
            setHistory([{ type: 'bot', text: startNode.text, nodeId: startNode.id }]);
        }
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    const currentNode = currentNodeId ? nodes.find((n) => n.id === currentNodeId) : null;
    const isEndNode = currentNode?.type === 'end' || currentNode?.options?.length === 0;

    const handleOptionClick = useCallback(
        (option) => {
            const nextNode = nodes.find((n) => n.id === option.nextId);
            if (!nextNode) return;
            setHistory((prev) => [
                ...prev,
                { type: 'user', text: option.label },
                { type: 'bot', text: nextNode.text, nodeId: nextNode.id },
            ]);
            setCurrentNodeId(nextNode.id);
        },
        [nodes]
    );

    const handleRestart = useCallback(() => {
        const startNode = getStartNode();
        if (startNode) {
            setCurrentNodeId(startNode.id);
            setHistory([{ type: 'bot', text: startNode.text, nodeId: startNode.id }]);
        }
    }, []);

    // Styles
    const wrapper = {
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#09090b',
        padding: 32,
    };

    const container = {
        width: '100%', maxWidth: 640, height: '100%',
        display: 'flex', flexDirection: 'column',
        background: 'rgba(24, 24, 27, 0.7)',
        backdropFilter: 'blur(30px)',
        borderRadius: 28,
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        overflow: 'hidden',
    };

    const header = {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '24px 32px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(255,255,255,0.02)',
        flexShrink: 0,
    };

    const chatArea = {
        flex: 1, overflowY: 'auto',
        padding: '32px 32px',
        display: 'flex', flexDirection: 'column', gap: 24,
    };

    const footer = {
        padding: '24px 32px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(0,0,0,0.3)',
        flexShrink: 0,
    };

    return (
        <div style={wrapper}>
            <div style={container}>
                {/* Header */}
                <div style={header}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{
                            position: 'relative', width: 48, height: 48, borderRadius: 16,
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(139,92,246,0.3)',
                        }}>
                            <span style={{ color: 'white', fontSize: 16, fontWeight: 800 }}>SF</span>
                            <div style={{
                                position: 'absolute', bottom: -3, right: -3,
                                width: 16, height: 16, borderRadius: '50%', background: '#09090b',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#34d399' }} />
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: 17, fontWeight: 700, color: '#fafafa', letterSpacing: '-0.02em' }}>
                                SupportFlow Bot
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>
                                Online
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onExit}
                        style={{
                            padding: '10px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.05)', color: '#a1a1aa', fontSize: 13, fontWeight: 600,
                            cursor: 'pointer', transition: 'all 0.2s',
                            fontFamily: "'Inter', system-ui, sans-serif",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#a1a1aa'; }}
                    >
                        ✕ Exit
                    </button>
                </div>

                {/* Chat Messages */}
                <div style={chatArea}>
                    {history.map((msg, i) => (
                        <div
                            key={i}
                            style={{
                                display: 'flex', gap: 12, width: '100%',
                                justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start',
                                animation: 'chat-bubble-in 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
                                animationDelay: `${(i % 3) * 60}ms`,
                                opacity: 0,
                            }}
                        >
                            {msg.type === 'bot' && (
                                <div style={{
                                    width: 36, height: 36, borderRadius: 12, flexShrink: 0, marginTop: 2,
                                    background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                                }}>🤖</div>
                            )}
                            <div style={{
                                maxWidth: '80%', padding: '14px 20px', borderRadius: 20,
                                fontSize: 14, lineHeight: 1.6, fontWeight: 500,
                                ...(msg.type === 'user' ? {
                                    background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                                    color: '#fff', borderBottomRightRadius: 6,
                                } : {
                                    background: 'rgba(255,255,255,0.06)', color: '#e4e4e7',
                                    border: '1px solid rgba(255,255,255,0.08)', borderBottomLeftRadius: 6,
                                }),
                            }}>
                                <p style={{ margin: 0 }}>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                {/* Footer with options */}
                <div style={footer}>
                    {!isEndNode && currentNode?.options && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
                            {currentNode.options.map((opt, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleOptionClick(opt)}
                                    style={{
                                        padding: '14px 28px', borderRadius: 16,
                                        fontSize: 14, fontWeight: 600,
                                        background: 'rgba(6,182,212,0.08)', color: '#67e8f9',
                                        border: '1px solid rgba(6,182,212,0.25)', cursor: 'pointer',
                                        transition: 'all 0.25s ease',
                                        fontFamily: "'Inter', system-ui, sans-serif",
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.background = 'rgba(6,182,212,0.18)';
                                        e.currentTarget.style.borderColor = 'rgba(6,182,212,0.5)';
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(6,182,212,0.2)';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.background = 'rgba(6,182,212,0.08)';
                                        e.currentTarget.style.borderColor = 'rgba(6,182,212,0.25)';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {isEndNode && (
                        <div style={{ textAlign: 'center', padding: '12px 0' }}>
                            <div style={{ width: 48, height: 3, background: 'rgba(255,255,255,0.1)', borderRadius: 4, margin: '0 auto 24px' }} />
                            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#52525b', marginBottom: 20 }}>
                                Conversation Ended
                            </p>
                            <button
                                onClick={handleRestart}
                                style={{
                                    padding: '16px 36px', borderRadius: 16,
                                    fontSize: 15, fontWeight: 700,
                                    background: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
                                    color: '#fff', border: 'none', cursor: 'pointer',
                                    boxShadow: '0 8px 32px rgba(139,92,246,0.3)',
                                    transition: 'all 0.3s ease',
                                    fontFamily: "'Inter', system-ui, sans-serif",
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(139,92,246,0.5)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(139,92,246,0.3)';
                                }}
                            >
                                ↻ Start Over
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
