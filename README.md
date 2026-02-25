# SupportFlow Visual Builder

A premium Visual Decision Tree Editor built for SupportFlow AI automation.

## The Challenge

Support managers needed a way to visualize, edit, and test conversation logic without relying on messy Excel spreadsheets. This tool provides a **stunning, glassmorphic visual builder** where they can see the whole flow, edit nodes inline, and test drive the bot instantly.

## Architecture & Constraints

This project was built strictly according to the assignment constraints:
- **No external graph/chart libraries** (`react-flow`, `jsPlumb`, `mermaid` are not used). 
- **DOM-based Node Rendering**: All nodes are standard DOM elements positioned absolutely.
- **Hand-Rolled SVG Connectors**: The bezier curves connecting the nodes are calculated via a custom React `useEffect` loop that tracks node positions at 60fps and draws `<svg><path>` elements precisely from option anchors to target headers.
- **No Component Libraries**: Tailwind CSS v4 was used to build custom, premium UI components from scratch.
- **State Management**: A lightweight, custom reactive store (`store.js`) manages the graph data without Redux or Zustand.

## Core Features (Stories 1-3)

1. **Visual Graph:** 
   Reads `flow_data.json` and renders an interactive, infinite-canvas style grid. Nodes are colored by type (Start, Question, End). The bezier curves adapt their curvature dynamically based on distance.
2. **The Editor:**
   Clicking any node card slides in a glassmorphic right-sidebar. Edits to the node text or option labels update the graph in real-time.
3. **Preview Mode (Bot Runner):**
   A seamless toggle switches the app into a Chat Interface. Managers can traverse the decision tree exactly as a customer would, complete with message entrance animations.

## Story 4: The Wildcard Features
*Why choose just one?*

1. **Drag-to-Reposition:** 
   Users can click and drag any node card to reorganize their flow. The custom SVG connector engine runs a `requestAnimationFrame` loop to redraw the bezier curves flawlessly at 60fps while dragging. **Business Value:** Without this, managers couldn't maintain complex, overlapping trees.
2. **Live Minimap:**
   A fixed HUD in the bottom right corner uses HTML `<canvas>` to render a scaled-down, glowing representation of the entire map, along with a viewport bounding box. **Business Value:** Provides crucial spatial orientation. 

## Technical Setup

```bash
# Install dependencies
bun install

# Run the development server
bun run dev

# Build for production
bun run build
```

## Production Deployment
The app is fully responsive and deployed. Testing in an Incognito window is recommended to ensure no cached extensions interfere with the canvas dragging.
