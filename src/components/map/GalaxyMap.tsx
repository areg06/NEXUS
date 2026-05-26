import { useRef, useState } from "react";
import { useRoadmapStore } from "../../store/useRoadmapStore";
import { NodeState } from "../../types";
import { CONCENTRIC_RINGS, CENTER_X, CENTER_Y } from "../../data/frontendRoadmap";
import type { RoadmapNode, Roadmap } from "../../types";

// ─── Constants ────────────────────────────────────────────────────────────────

const LEVEL_COLORS: Record<number, string> = {
  1: "#f59e0b",
  2: "#3b82f6",
  3: "#a855f7",
  4: "#ef4444",
};

// Deterministic star positions — stable across renders
const STARS = Array.from({ length: 80 }, (_, i) => {
  const seed = (i * 2654435761) >>> 0;
  const x = (seed % 140000) / 100;
  const y = ((seed >> 8) % 90000) / 100;
  const r = 1 + (seed % 2);
  const opacity = 0.12 + ((seed % 55) / 200);
  return { x, y, r, opacity };
});

// ─── SVG Filter Defs ──────────────────────────────────────────────────────────

function GlowFilters() {
  return (
    <defs>
      <filter id="glow-available" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="glow-active" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="glow-completed" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

// ─── Lock Icon ────────────────────────────────────────────────────────────────

function LockIcon({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g transform={`translate(${cx - 8}, ${cy - 10})`} opacity={0.45}>
      {/* Shackle */}
      <path
        d="M3 7 V4.5 a5 5 0 0 1 10 0 V7"
        fill="none"
        stroke="#94a3b8"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      {/* Body */}
      <rect x={0} y={7} width={16} height={11} rx={2.5} fill="#94a3b8" />
      {/* Keyhole */}
      <circle cx={8} cy={13} r={2} fill="#1a1a2e" />
      <rect x={7} y={13} width={2} height={3} fill="#1a1a2e" />
    </g>
  );
}

// ─── Checkmark Icon ───────────────────────────────────────────────────────────

function CheckIcon({ cx, cy }: { cx: number; cy: number }) {
  return (
    <path
      d={`M${cx - 9} ${cy + 1} L${cx - 3} ${cy + 7} L${cx + 10} ${cy - 8}`}
      fill="none"
      stroke="#22c55e"
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

// ─── MapNode ──────────────────────────────────────────────────────────────────

interface MapNodeProps {
  node: RoadmapNode;
  state: NodeState;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function MapNode({ node, state, isSelected, onSelect }: MapNodeProps) {
  const { x, y } = node.position;
  const isClickable = state === NodeState.AVAILABLE || state === NodeState.COMPLETED;

  // ── Visual config per state ────────────────────────────────────────────────
  type NodeStyle = {
    fill: string;
    stroke: string;
    strokeWidth: number;
    opacity: number;
    filter?: string;
    pulseRing?: boolean;
  };

  const style: NodeStyle = (() => {
    if (isSelected) {
      return {
        fill: "#2d2b69",
        stroke: "#818cf8",
        strokeWidth: 3,
        opacity: 1,
        filter: "url(#glow-active)",
        pulseRing: true,
      };
    }
    switch (state) {
      case NodeState.COMPLETED:
        return { fill: "#14532d", stroke: "#22c55e", strokeWidth: 2, opacity: 1, filter: "url(#glow-completed)" };
      case NodeState.AVAILABLE:
        return { fill: "#1e1e3f", stroke: "#4f46e5", strokeWidth: 2, opacity: 1, filter: "url(#glow-available)" };
      default: // LOCKED
        return { fill: "#111120", stroke: "#2a2a3a", strokeWidth: 1.5, opacity: 0.5 };
    }
  })();

  const levelColor = LEVEL_COLORS[node.level] ?? "#64748b";

  // ── Label word-wrap (max 2 lines, ~13 chars each) ──────────────────────────
  const lines = node.title.split(" ").reduce<string[]>((acc, word) => {
    if (acc.length === 0) return [word];
    const last = acc[acc.length - 1];
    if (acc.length < 2 && (last + " " + word).length <= 14) {
      return [...acc.slice(0, -1), last + " " + word];
    }
    if (acc.length < 2) return [...acc, word];
    return [...acc.slice(0, -1), acc[acc.length - 1] + "…"];
  }, []);

  const R = 28;

  // ── STANDARD CIRCLE SUB-TOPIC RENDER ──────────────────────────────────────
  return (
    <g
      onClick={() => isClickable && onSelect(node.id)}
      data-clickable={isClickable ? "true" : undefined}
      style={{
        cursor: isClickable ? "pointer" : "default",
        transition: "opacity 300ms, transform 300ms",
        transformOrigin: `${x}px ${y}px`,
        transform: isSelected ? "scale(1.1)" : "scale(1)",
      }}
    >
      {/* Pulsing outer ring for ACTIVE state */}
      {style.pulseRing && (
        <circle
          cx={x}
          cy={y}
          r={R + 6}
          fill="none"
          stroke="#818cf8"
          strokeWidth={1.5}
          opacity={0}
          className="nexus-pulse-ring"
        />
      )}

      {/* Level badge dot */}
      <circle
        cx={x}
        cy={y - R - 9}
        r={4.5}
        fill={levelColor}
        opacity={state === NodeState.LOCKED ? 0.25 : 0.95}
      />
      <text
        x={x}
        y={y - R - 6}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={6}
        fontWeight={800}
        fill="#0a0a0f"
        fontFamily="Inter, sans-serif"
        opacity={state === NodeState.LOCKED ? 0.25 : 1}
      >
        {node.level}
      </text>

      {/* XP Level Ring */}
      {state === NodeState.COMPLETED && (
        <circle
          cx={x}
          cy={y}
          r={R + 4}
          fill="none"
          stroke={levelColor}
          strokeWidth={1.5}
          strokeDasharray={2 * Math.PI * (R + 4)}
          strokeDashoffset={2 * Math.PI * (R + 4) * (1 - Math.min(node.level / 4, 1))}
          transform={`rotate(-90 ${x} ${y})`}
          opacity={0.6}
        />
      )}

      {/* Main circle */}
      <circle
        cx={x}
        cy={y}
        r={R}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        opacity={style.opacity}
        filter={style.filter}
      />

      {/* Icon */}
      {state === NodeState.LOCKED && <LockIcon cx={x} cy={y} />}
      {state === NodeState.COMPLETED && <CheckIcon cx={x} cy={y} />}
      {(state === NodeState.AVAILABLE || isSelected) && (
        <text
          x={x}
          y={y + 5}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          fill={isSelected ? "#818cf8" : "#6366f1"}
          fontFamily="Inter, sans-serif"
        >
          ✦
        </text>
      )}

      {/* Title label */}
      {lines.map((line, i) => (
        <text
          key={i}
          x={x}
          y={y + R + 14 + i * 14}
          textAnchor="middle"
          fontSize={11}
          fontWeight={500}
          fill={state === NodeState.LOCKED ? "#334155" : "#cbd5e1"}
          fontFamily="Inter, sans-serif"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

// ─── GalaxyMap ────────────────────────────────────────────────────────────────

interface GalaxyMapProps {
  previewMode?: boolean;
  previewRoadmap?: Roadmap;
}

export default function GalaxyMap({ previewMode, previewRoadmap }: GalaxyMapProps = {}) {
  const storeActiveRoadmap = useRoadmapStore((s) => s.activeRoadmap);
  const activeRoadmap = previewMode ? previewRoadmap : storeActiveRoadmap;
  const storeNodeStates = useRoadmapStore((s) => s.userProgress.nodeStates);
  const nodeStates = previewMode ? {} : storeNodeStates;
  const selectedNodeId = useRoadmapStore((s) => s.selectedNodeId);
  const selectNode = previewMode ? () => {} : useRoadmapStore((s) => s.selectNode);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  if (!activeRoadmap) return null;

  const nodeMap = new Map(activeRoadmap.nodes.map((n) => [n.id, n]));

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    // Don't start pan if clicking a node
    if ((e.target as SVGElement).closest("g[data-clickable]")) return;
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.style.cursor = "grabbing";
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  };

  const stopDrag = (e: React.MouseEvent<SVGSVGElement>) => {
    dragging.current = false;
    e.currentTarget.style.cursor = "grab";
  };

  return (
    <>
      <style>{`
        @keyframes nexus-pulse {
          0%, 100% { opacity: 0; r: 34; }
          50%       { opacity: 0.6; r: 42; }
        }
        .nexus-pulse-ring {
          animation: nexus-pulse 2s ease-in-out infinite;
        }
      `}</style>

      <svg
        viewBox="0 0 1400 900"
        preserveAspectRatio="xMidYMid meet"
        style={{ width: "100%", height: "100%", display: "block", cursor: "grab" }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
      >
        <GlowFilters />

        {/* Deep space background */}
        <rect width={1400} height={900} fill="#0a0a0f" />

        {/* Stars */}
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={s.opacity} />
        ))}

        {/* Ambient nebula glow */}
        <ellipse cx={700} cy={450} rx={500} ry={300} fill="#1e1b4b" opacity={0.08} />
        <ellipse cx={400} cy={200} rx={200} ry={120} fill="#312e81" opacity={0.06} />

        {/* Pan group */}
        <g transform={`translate(${pan.x}, ${pan.y})`}>

          {/* ── Concentric Background Rings (The Holy Graph) ──────────────── */}
          {Object.values(CONCENTRIC_RINGS).map((radius) => {
            if (radius === 0) return null; // No ring for center point
            return (
              <circle
                key={radius}
                cx={CENTER_X}
                cy={CENTER_Y}
                r={radius}
                fill="none"
                stroke="#1e293b"
                strokeWidth={1.5}
                opacity={0.6}
              />
            );
          })}

          {/* ── Edges ──────────────────────────────────────────────────────── */}
          {activeRoadmap.nodes.flatMap((node) =>
            node.prerequisites.map((prereqId) => {
              const prereq = nodeMap.get(prereqId);
              if (!prereq) return null;
              const nState = nodeStates[node.id] ?? NodeState.LOCKED;
              const pState = nodeStates[prereqId] ?? NodeState.LOCKED;
              const unlocked = pState !== NodeState.LOCKED && nState !== NodeState.LOCKED;
              return (
                <line
                  key={`${prereqId}→${node.id}`}
                  x1={prereq.position.x}
                  y1={prereq.position.y}
                  x2={node.position.x}
                  y2={node.position.y}
                  stroke={unlocked ? "#4f46e5" : "#2a2a3a"}
                  strokeWidth={unlocked ? 1.5 : 1}
                  strokeDasharray={unlocked ? undefined : "5 5"}
                  opacity={unlocked ? 0.4 : 0.7}
                />
              );
            })
          )}

          {/* ── Nodes ──────────────────────────────────────────────────────── */}
          {activeRoadmap.nodes.map((node) => (
            <MapNode
              key={node.id}
              node={node}
              state={nodeStates[node.id] ?? NodeState.LOCKED}
              isSelected={selectedNodeId === node.id}
              onSelect={selectNode}
            />
          ))}
        </g>
      </svg>
    </>
  );
}
