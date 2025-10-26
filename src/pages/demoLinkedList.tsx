import { useEffect, useRef } from "react";
import * as d3 from "d3";

type NodeItem = { id: string; value: number };
type Props = {
  nodes: NodeItem[];               // orden = “next” implícito
  width?: number;
  height?: number;
  highlightId?: string | null;     // para search
};

export default function LinkedListViz({
  nodes,
  width = 900,
  height = 160,
  highlightId = null,
}: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const paddingX = 24;
    const paddingY = 20;
    const nodeW = 100;        // ancho total del nodo
    const dataW = 62;         // ancho para “data”
    const ptrW = nodeW - dataW; // ancho para “next”
    const nodeH = 48;
    const gap = 40;           // espacio entre nodos
    const arrowY = paddingY + nodeH / 2;

    const totalW = paddingX * 2 + nodes.length * nodeW + (nodes.length - 1) * gap;
    const viewW = Math.max(width, totalW);

    const svg = d3
      .select(svgRef.current)
      .attr("viewBox", `0 0 ${viewW} ${height}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    // Definición de marcadores de flecha
    const defs = svg.selectAll("defs").data([null]).join("defs");
    defs
      .selectAll("marker.arrow")
      .data(["arrow"])
      .join("marker")
      .attr("class", "arrow")
      .attr("id", "arrow")
      .attr("viewBox", "0 0 10 10")
      .attr("refX", 10)
      .attr("refY", 5)
      .attr("markerWidth", 8)
      .attr("markerHeight", 8)
      .attr("orient", "auto-start-reverse")
      .selectAll("path")
      .data([null])
      .join("path")
      .attr("d", "M 0 0 L 10 5 L 0 10 z");

    // Layout X de cada nodo
    const xOf = (i: number) => paddingX + i * (nodeW + gap);

    // LINKS (flechas entre nodos)
    const links = nodes.slice(0, -1).map((_, i) => ({
      id: `L-${nodes[i].id}->${nodes[i + 1].id}`,
      x1: xOf(i) + dataW + ptrW, // borde derecho del rect nodo i
      y1: arrowY,
      x2: xOf(i + 1),            // borde izquierdo del rect nodo i+1
      y2: arrowY,
    }));

    svg
      .selectAll<SVGLineElement, any>("line.link")
      .data(links, (d: any) => d.id)
      .join(
        (enter) =>
          enter
            .append("line")
            .attr("class", "link")
            .attr("x1", (d) => d.x1)
            .attr("y1", (d) => d.y1)
            .attr("x2", (d) => d.x1)
            .attr("y2", (d) => d.y1)
            .attr("stroke", "#888")
            .attr("stroke-width", 2)
            .attr("marker-end", "url(#arrow)")
            .transition()
            .duration(500)
            .attr("x2", (d) => d.x2)
            .attr("y2", (d) => d.y2),
        (update) =>
          update
            .transition()
            .duration(500)
            .attr("x1", (d) => d.x1)
            .attr("y1", (d) => d.y1)
            .attr("x2", (d) => d.x2)
            .attr("y2", (d) => d.y2),
        (exit) => exit.transition().duration(300).attr("x2", (d: any) => d.x1).remove()
      );

    // NODOS (group con rectángulos y texto)
    const gNodes = svg
      .selectAll<SVGGElement, NodeItem>("g.node")
      .data(nodes, (d: any) => d.id)
      .join(
        (enter) => {
          const g = enter
            .append("g")
            .attr("class", "node")
            .attr("transform", (_, i) => `translate(${xOf(i)}, ${paddingY})`)
            .attr("opacity", 0);

          // caja data
          g.append("rect")
            .attr("class", "box data")
            .attr("width", dataW)
            .attr("height", nodeH)
            .attr("rx", 8)
            .attr("ry", 8)
            .attr("fill", "#e8f1ff")
            .attr("stroke", "#6aa0ff");

          // caja next
          g.append("rect")
            .attr("class", "box next")
            .attr("x", dataW)
            .attr("width", ptrW)
            .attr("height", nodeH)
            .attr("rx", 8)
            .attr("ry", 8)
            .attr("fill", "#f7f7f7")
            .attr("stroke", "#bbb");

          // separador
          g.append("line")
            .attr("x1", dataW)
            .attr("y1", 0)
            .attr("x2", dataW)
            .attr("y2", nodeH)
            .attr("stroke", "#bbb");

          // texto valor
          g.append("text")
            .attr("class", "value")
            .attr("x", dataW / 2)
            .attr("y", nodeH / 2 + 5)
            .attr("text-anchor", "middle")
            .style("font", "14px sans-serif")
            .text((d) => d.value);

          // símbolo del puntero (⊳ o Ø para null en el último)
          g.append("text")
            .attr("class", "ptr")
            .attr("x", dataW + ptrW / 2)
            .attr("y", nodeH / 2 + 5)
            .attr("text-anchor", "middle")
            .style("font", "14px sans-serif")
            .text((_, i) => (i === nodes.length - 1 ? "∅" : "➜"));

          // etiqueta opcional “head” para el primero
          g.append("text")
            .attr("class", "label")
            .attr("x", dataW / 2)
            .attr("y", -8)
            .attr("text-anchor", "middle")
            .style("font", "12px sans-serif")
            .style("fill", "#666")
            .text((_, i) => (i === 0 ? "head" : ""));

          return g.transition().duration(400).attr("opacity", 1);
        },
        (update) =>
          update
            .transition()
            .duration(500)
            .attr("transform", (_, i) => `translate(${xOf(i)}, ${paddingY})`)
      )
      .on("end", function (_, i) {
        // actualizar textos en update (por si cambian values)
        const g = d3.select(this);
        g.select<SVGTextElement>("text.value").text((d: any) => d.value);
        g.select<SVGTextElement>("text.ptr").text((_, idx) => (idx === nodes.length - 1 ? "∅" : "➜"));
        g.select<SVGTextElement>("text.label").text((_, idx) => (idx === 0 ? "head" : ""));
      });

    // resaltar el nodo buscado (highlight)
    svg
      .selectAll<SVGGElement, NodeItem>("g.node")
      .classed("highlight", (d) => d.id === highlightId)
      .selectAll("rect.box.data")
      .attr("stroke", function () {
        const g = d3.select(this.parentNode as SVGGElement);
        return g.classed("highlight") ? "#ff7a59" : "#6aa0ff";
      })
      .attr("fill", function () {
        const g = d3.select(this.parentNode as SVGGElement);
        return g.classed("highlight") ? "#ffece6" : "#e8f1ff";
      });

    // remover nodos que salen
    gNodes.exit?.().transition().duration(300).attr("opacity", 0).remove();
  }, [nodes, width, height, highlightId]);

  return (
    <svg
      ref={svgRef}
      style={{ width: "100%", height: "auto", display: "block", border: "1px solid #eee", borderRadius: 12 }}
      aria-label="Visualización de LinkedList con D3 + SVG"
    />
  );
}
