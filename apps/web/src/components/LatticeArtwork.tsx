"use client";

import React from "react";

type NodePoint = [number, number];
type EdgeColor = "blue" | "red" | "yellow" | "emerald" | "mono";

interface Edge {
  from: number;
  to: number;
  color: EdgeColor;
}

const STROKE_MAP: Record<EdgeColor, string> = {
  blue: "#0387E7",
  red: "#EF402C",
  yellow: "#FFCE52",
  emerald: "#0E9972",
  mono: "currentColor",
};

function LatticeGraph({
  nodes,
  edges,
  viewBox,
  className = "",
  nodeRadius = 6,
  strokeWidth = 2.25,
}: {
  nodes: NodePoint[];
  edges: Edge[];
  viewBox: string;
  className?: string;
  nodeRadius?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g>
        {edges.map((edge, i) => {
          const a = nodes[edge.from];
          const b = nodes[edge.to];
          if (!a || !b) return null;
          return (
            <line
              key={i}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={STROKE_MAP[edge.color]}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          );
        })}
      </g>
      <g>
        {nodes.map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={nodeRadius}
            className="fill-[#D4D4D1] stroke-white dark:fill-[#3A3C44] dark:stroke-[#0B0C0E]"
            strokeWidth={Math.max(1.5, nodeRadius * 0.32)}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * Four 140x140 geometric glyphs for "How Syncploy works"
 */
export function WorkflowGlyph({
  variant,
  className = "",
}: {
  variant: "code" | "build" | "diff" | "policy";
  className?: string;
}) {
  if (variant === "code") {
    const nodes: NodePoint[] = [
      [35, 35],
      [105, 35],
      [70, 70],
      [35, 105],
      [105, 105],
    ];
    const edges: Edge[] = [
      { from: 0, to: 1, color: "blue" },
      { from: 0, to: 3, color: "blue" },
      { from: 1, to: 4, color: "blue" },
      { from: 3, to: 4, color: "blue" },
      { from: 0, to: 2, color: "blue" },
      { from: 1, to: 2, color: "blue" },
      { from: 3, to: 2, color: "blue" },
      { from: 4, to: 2, color: "blue" },
    ];
    return (
      <LatticeGraph
        nodes={nodes}
        edges={edges}
        viewBox="0 0 140 140"
        className={`w-28 h-28 ${className}`}
        nodeRadius={5.5}
        strokeWidth={2}
      />
    );
  }

  if (variant === "build") {
    const nodes: NodePoint[] = [
      [70, 26],
      [30, 56],
      [110, 56],
      [70, 74],
      [30, 104],
      [110, 104],
      [70, 118],
    ];
    const edges: Edge[] = [
      { from: 0, to: 1, color: "red" },
      { from: 0, to: 2, color: "red" },
      { from: 0, to: 3, color: "red" },
      { from: 1, to: 3, color: "red" },
      { from: 2, to: 3, color: "red" },
      { from: 1, to: 4, color: "red" },
      { from: 2, to: 5, color: "red" },
      { from: 3, to: 4, color: "red" },
      { from: 3, to: 5, color: "red" },
      { from: 4, to: 6, color: "red" },
      { from: 5, to: 6, color: "red" },
      { from: 3, to: 6, color: "red" },
    ];
    return (
      <LatticeGraph
        nodes={nodes}
        edges={edges}
        viewBox="0 0 140 140"
        className={`w-28 h-28 ${className}`}
        nodeRadius={5.5}
        strokeWidth={2}
      />
    );
  }

  if (variant === "diff") {
    const nodes: NodePoint[] = [
      [32, 34],
      [70, 34],
      [108, 34],
      [51, 70],
      [89, 70],
      [32, 106],
      [70, 106],
      [108, 106],
    ];
    const edges: Edge[] = [
      { from: 0, to: 1, color: "yellow" },
      { from: 1, to: 2, color: "yellow" },
      { from: 0, to: 3, color: "yellow" },
      { from: 1, to: 3, color: "yellow" },
      { from: 1, to: 4, color: "yellow" },
      { from: 2, to: 4, color: "yellow" },
      { from: 3, to: 4, color: "yellow" },
      { from: 3, to: 5, color: "yellow" },
      { from: 3, to: 6, color: "yellow" },
      { from: 4, to: 6, color: "yellow" },
      { from: 4, to: 7, color: "yellow" },
      { from: 5, to: 6, color: "yellow" },
      { from: 6, to: 7, color: "yellow" },
    ];
    return (
      <LatticeGraph
        nodes={nodes}
        edges={edges}
        viewBox="0 0 140 140"
        className={`w-28 h-28 ${className}`}
        nodeRadius={5.5}
        strokeWidth={2}
      />
    );
  }

  // policy
  const nodes: NodePoint[] = [
    [70, 28],
    [32, 70],
    [70, 70],
    [108, 70],
    [70, 112],
  ];
  const edges: Edge[] = [
    { from: 0, to: 1, color: "emerald" },
    { from: 0, to: 2, color: "emerald" },
    { from: 0, to: 3, color: "emerald" },
    { from: 1, to: 2, color: "emerald" },
    { from: 2, to: 3, color: "emerald" },
    { from: 1, to: 4, color: "emerald" },
    { from: 2, to: 4, color: "emerald" },
    { from: 3, to: 4, color: "emerald" },
  ];
  return (
    <LatticeGraph
      nodes={nodes}
      edges={edges}
      viewBox="0 0 140 140"
      className={`w-28 h-28 ${className}`}
      nodeRadius={5.5}
      strokeWidth={2}
    />
  );
}

/**
 * Centered triangle motif above Security / Economics sections
 */
export function TriangleMotif({ className = "" }: { className?: string }) {
  const nodes: NodePoint[] = [
    [40, 14],
    [14, 58],
    [40, 58],
    [66, 58],
  ];
  const edges: Edge[] = [
    { from: 0, to: 1, color: "blue" },
    { from: 0, to: 3, color: "blue" },
    { from: 0, to: 2, color: "red" },
    { from: 1, to: 2, color: "blue" },
    { from: 2, to: 3, color: "blue" },
  ];
  return (
    <LatticeGraph
      nodes={nodes}
      edges={edges}
      viewBox="0 0 80 72"
      className={`w-16 h-14 mx-auto ${className}`}
      nodeRadius={4.5}
      strokeWidth={1.8}
    />
  );
}

/**
 * Centered 3-dot horizontal motif above bottom CTA
 */
export function ThreeDotMotif({ className = "" }: { className?: string }) {
  const nodes: NodePoint[] = [
    [16, 16],
    [50, 16],
    [84, 16],
  ];
  const edges: Edge[] = [
    { from: 0, to: 1, color: "blue" },
    { from: 1, to: 2, color: "blue" },
  ];
  return (
    <LatticeGraph
      nodes={nodes}
      edges={edges}
      viewBox="0 0 100 32"
      className={`w-24 h-8 mx-auto ${className}`}
      nodeRadius={4.5}
      strokeWidth={1.8}
    />
  );
}

/**
 * Full-width monochrome light-gray lattice divider right above the footer
 */
export function FooterLattice({ className = "" }: { className?: string }) {
  const nodes: NodePoint[] = [];
  const edges: Edge[] = [];
  const cols = 15;
  const dx = 96;
  const rows = [24, 72, 120, 168];

  const getIdx = (c: number, r: number) => c * rows.length + r;

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows.length; r++) {
      nodes.push([c * dx + 28, rows[r]!]);
    }
  }

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows.length; r++) {
      const idx = getIdx(c, r);
      if (r < rows.length - 1 && (c + r) % 2 === 0) {
        edges.push({ from: idx, to: getIdx(c, r + 1), color: "mono" });
      }
      if (c < cols - 1) {
        if ((c + r) % 3 !== 1) {
          edges.push({ from: idx, to: getIdx(c + 1, r), color: "mono" });
        }
        if (r < rows.length - 1 && (c + r) % 2 === 0) {
          edges.push({ from: idx, to: getIdx(c + 1, r + 1), color: "mono" });
        }
        if (r > 0 && (c + r) % 2 === 1) {
          edges.push({ from: idx, to: getIdx(c + 1, r - 1), color: "mono" });
        }
      }
    }
  }

  return (
    <div className={`w-full overflow-hidden text-[#D6D6D3] dark:text-[#2D2F36] ${className}`}>
      <LatticeGraph
        nodes={nodes}
        edges={edges}
        viewBox="0 0 1400 192"
        className="w-full min-w-[960px] h-auto"
        nodeRadius={4.5}
        strokeWidth={1.75}
      />
    </div>
  );
}
