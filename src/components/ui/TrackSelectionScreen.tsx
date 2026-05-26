import { useRoadmapStore } from "../../store/useRoadmapStore";
import type { Roadmap } from "../../types";

// ─── RoadmapCard ──────────────────────────────────────────────────────────────

interface RoadmapCardProps {
  roadmap: Roadmap;
  onCommit: (id: string) => void;
}

function RoadmapCard({ roadmap, onCommit }: RoadmapCardProps) {
  return (
    <div
      style={{
        background: "#13131a",
        border: "1px solid #2a2a3a",
        borderRadius: "16px",
        padding: "2rem",
        display: "flex",
        flexDirection: "column",
        gap: "1.25rem",
        cursor: "default",
        transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.transform = "scale(1.025) translateY(-4px)";
        el.style.boxShadow = "0 20px 60px rgba(99, 102, 241, 0.18)";
        el.style.borderColor = "#4f46e5";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.transform = "scale(1) translateY(0)";
        el.style.boxShadow = "none";
        el.style.borderColor = "#2a2a3a";
      }}
    >
      {/* Icon */}
      <div style={{ fontSize: "3.5rem", lineHeight: 1 }}>{roadmap.icon}</div>

      {/* Text */}
      <div style={{ flex: 1 }}>
        <h2
          style={{
            margin: "0 0 0.4rem",
            fontSize: "1.35rem",
            fontWeight: 700,
            color: "#f1f5f9",
            letterSpacing: "-0.01em",
          }}
        >
          {roadmap.title}
        </h2>
        <p
          style={{
            margin: 0,
            fontSize: "0.9rem",
            color: "#94a3b8",
            lineHeight: 1.6,
          }}
        >
          {roadmap.description}
        </p>
      </div>

      {/* Node count badge */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
          background: "rgba(99, 102, 241, 0.12)",
          border: "1px solid rgba(99, 102, 241, 0.25)",
          borderRadius: "999px",
          padding: "0.3rem 0.75rem",
          alignSelf: "flex-start",
        }}
      >
        <span style={{ fontSize: "0.75rem", color: "#818cf8", fontWeight: 600 }}>
          {roadmap.totalNodes} nodes
        </span>
      </div>

      {/* CTA */}
      <button
        onClick={() => onCommit(roadmap.id)}
        style={{
          width: "100%",
          padding: "0.75rem 1rem",
          background: "linear-gradient(135deg, #4f46e5, #6366f1)",
          color: "#fff",
          fontFamily: "inherit",
          fontSize: "0.9rem",
          fontWeight: 600,
          border: "none",
          borderRadius: "10px",
          cursor: "pointer",
          letterSpacing: "0.01em",
          transition: "opacity 0.15s ease, transform 0.15s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "0.88";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "1";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        Commit to Track →
      </button>
    </div>
  );
}

// ─── TrackSelectionScreen ─────────────────────────────────────────────────────

export default function TrackSelectionScreen() {
  const availableRoadmaps = useRoadmapStore((s) => s.availableRoadmaps);
  const commitToRoadmap = useRoadmapStore((s) => s.commitToRoadmap);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "5rem 1.5rem 4rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient glow behind the hero */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: "-10%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "700px",
          height: "400px",
          background:
            "radial-gradient(ellipse at center, rgba(99,102,241,0.18) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Star-field dots */}
      <StarField />

      {/* Header */}
      <header
        style={{
          textAlign: "center",
          marginBottom: "4rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Wordmark */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "1.5rem",
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.25)",
            borderRadius: "999px",
            padding: "0.35rem 1rem",
          }}
        >
          <span style={{ fontSize: "0.8rem", color: "#818cf8", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            ✦ Project Nexus
          </span>
        </div>

        <h1
          style={{
            fontSize: "clamp(2.4rem, 5vw, 3.8rem)",
            fontWeight: 800,
            color: "#f8fafc",
            margin: "0 0 1rem",
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            background: "linear-gradient(135deg, #f8fafc 30%, #94a3b8 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Choose your path.
          <br />
          Commit fully.
        </h1>

        <p
          style={{
            fontSize: "1.05rem",
            color: "#64748b",
            margin: 0,
            maxWidth: "480px",
            lineHeight: 1.65,
          }}
        >
          Select a learning track to begin your journey. Progress is saved
          automatically — no accounts required.
        </p>
      </header>

      {/* Cards grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 400px))",
          gap: "1.5rem",
          width: "100%",
          maxWidth: "900px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {availableRoadmaps.map((roadmap) => (
          <RoadmapCard
            key={roadmap.id}
            roadmap={roadmap}
            onCommit={commitToRoadmap}
          />
        ))}
      </div>
    </div>
  );
}

// ─── StarField decoration ─────────────────────────────────────────────────────

function StarField() {
  // Deterministic pseudo-random positions — no useEffect needed.
  const stars = Array.from({ length: 80 }, (_, i) => {
    const seed = (i * 2654435761) >>> 0;
    const x = (seed % 10000) / 100;
    const y = ((seed >> 8) % 10000) / 100;
    const opacity = 0.15 + ((seed % 60) / 100);
    const size = 1 + (seed % 2);
    return { x, y, opacity, size };
  });

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            borderRadius: "50%",
            background: "#fff",
            opacity: s.opacity,
          }}
        />
      ))}
    </div>
  );
}
