import { useMemo, useState } from "react";
import LinkedListViz from "./pages/demoLinkedList";

type NodeItem = { id: string; value: number };

function randId() {
  return Math.random().toString(36).slice(2, 8);
}

export default function App() {
  const [nodes, setNodes] = useState<NodeItem[]>([
    { id: randId(), value: 10 },
    { id: randId(), value: 20 },
    { id: randId(), value: 30 },
  ]);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const pushBack = () =>
    setNodes((prev) => [...prev, { id: randId(), value: Math.floor(Math.random() * 90) + 10 }]);

  const popFront = () => setNodes((prev) => prev.slice(1));

  const insertAt = (idx: number, value?: number) =>
    setNodes((prev) => {
      const v = value ?? Math.floor(Math.random() * 90) + 10;
      const item = { id: randId(), value: v };
      const i = Math.min(Math.max(0, idx), prev.length);
      return [...prev.slice(0, i), item, ...prev.slice(i)];
    });

  const deleteAt = (idx: number) =>
    setNodes((prev) => (idx >= 0 && idx < prev.length ? [...prev.slice(0, idx), ...prev.slice(idx + 1)] : prev));

  const search = (value: number) => {
    const i = nodes.findIndex((n) => n.value === value);
    setHighlightId(i >= 0 ? nodes[i].id : null);
  };

  const clearHighlight = () => setHighlightId(null);

  const total = useMemo(() => nodes.length, [nodes]);

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 16 }}>
      <h1 style={{ marginBottom: 8 }}>LinkedList con D3 + SVG</h1>
      <p style={{ marginTop: 0 }}>
        Cada nodo tiene <strong>data</strong> (izquierda) y <strong>next</strong> (derecha). La flecha apunta al siguiente nodo; el último muestra ∅.
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={pushBack}>pushBack</button>
        <button onClick={popFront} disabled={nodes.length === 0}>popFront</button>
        <button onClick={() => insertAt(0)}>insertAt(0)</button>
        <button onClick={() => insertAt(Math.floor(nodes.length / 2))}>insertAt(mid)</button>
        <button onClick={() => deleteAt(nodes.length - 1)} disabled={nodes.length === 0}>
          deleteAt(last)
        </button>
        <button onClick={() => search(nodes.length ? nodes[0].value : 9999)} disabled={nodes.length === 0}>
          search(head.value)
        </button>
        <button onClick={clearHighlight}>clear highlight</button>
      </div>

      <LinkedListViz nodes={nodes} highlightId={highlightId} />

      <div style={{ marginTop: 12, color: "#666" }}>
        <small>Total nodos: {total}</small>
      </div>
    </div>
  );
}