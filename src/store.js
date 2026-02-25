// store.js — Lightweight reactive state management (no external libs)
import flowDataRaw from '../flow_data.json';

// Deep clone so we never mutate the original import
const initialNodes = JSON.parse(JSON.stringify(flowDataRaw.nodes));

let state = {
    nodes: initialNodes,
    meta: flowDataRaw.meta,
};

let nextAutoId = 100; // Auto-generated IDs start high to avoid collisions

const listeners = new Set();

export function getState() {
    return state;
}

export function getNodes() {
    return state.nodes;
}

export function getNodeById(id) {
    return state.nodes.find((n) => n.id === id);
}

export function getMeta() {
    return state.meta;
}

export function getStartNode() {
    return state.nodes.find((n) => n.type === 'start');
}

export function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

function notify() {
    listeners.forEach((fn) => fn(state));
}

// ===== Actions =====

export function updateNodeText(id, newText) {
    state = {
        ...state,
        nodes: state.nodes.map((n) =>
            n.id === id ? { ...n, text: newText } : n
        ),
    };
    notify();
}

export function updateOptionLabel(nodeId, optionIndex, newLabel) {
    state = {
        ...state,
        nodes: state.nodes.map((n) => {
            if (n.id !== nodeId) return n;
            const newOptions = n.options.map((opt, i) =>
                i === optionIndex ? { ...opt, label: newLabel } : opt
            );
            return { ...n, options: newOptions };
        }),
    };
    notify();
}

export function moveNode(id, x, y) {
    state = {
        ...state,
        nodes: state.nodes.map((n) =>
            n.id === id ? { ...n, position: { x, y } } : n
        ),
    };
    notify();
}

/**
 * Add a new option to a node AND create a new destination end-node.
 * The new node is placed below and slightly right of the parent.
 */
export function addOptionWithNode(nodeId, label) {
    const parentNode = state.nodes.find(n => n.id === nodeId);
    if (!parentNode) return;

    const newId = String(nextAutoId++);

    // Position the new node below the parent, offset by index
    const existingOptions = parentNode.options.length;
    const newNode = {
        id: newId,
        type: 'end',
        text: 'New response...',
        position: {
            x: parentNode.position.x + (existingOptions * 200) - 100,
            y: parentNode.position.y + 280,
        },
        options: [],
    };

    state = {
        ...state,
        nodes: [
            ...state.nodes.map((n) => {
                if (n.id !== nodeId) return n;
                return {
                    ...n,
                    options: [...n.options, { label, nextId: newId }],
                };
            }),
            newNode,
        ],
    };
    notify();

    return newId;
}

// Keep the old addOption for backward compatibility (manual route to existing node)
export function addOption(nodeId, label, nextId) {
    state = {
        ...state,
        nodes: state.nodes.map((n) => {
            if (n.id !== nodeId) return n;
            return {
                ...n,
                options: [...n.options, { label, nextId }],
            };
        }),
    };
    notify();
}

export function removeOption(nodeId, optionIndex) {
    state = {
        ...state,
        nodes: state.nodes.map((n) => {
            if (n.id !== nodeId) return n;
            return {
                ...n,
                options: n.options.filter((_, i) => i !== optionIndex),
            };
        }),
    };
    notify();
}

export function addNode(node) {
    state = {
        ...state,
        nodes: [...state.nodes, node],
    };
    notify();
}

export function deleteNode(id) {
    state = {
        ...state,
        nodes: state.nodes
            .filter((n) => n.id !== id)
            .map((n) => ({
                ...n,
                options: n.options.filter((opt) => opt.nextId !== id),
            })),
    };
    notify();
}

export function exportJSON() {
    return JSON.stringify({ meta: state.meta, nodes: state.nodes }, null, 2);
}
