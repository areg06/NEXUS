// ─── Enums ────────────────────────────────────────────────────────────────────

export const NodeState = {
  LOCKED: "LOCKED",
  AVAILABLE: "AVAILABLE",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
} as const;

export type NodeState = (typeof NodeState)[keyof typeof NodeState];

export const ChallengeType = {
  EXACT_MATCH: "EXACT_MATCH",
  NUMERIC: "NUMERIC",
  REGEX: "REGEX",
  AI_EVALUATED: "AI_EVALUATED",
} as const;

export type ChallengeType = (typeof ChallengeType)[keyof typeof ChallengeType];

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface RoadmapNode {
  id: string;
  title: string;
  /** One-line subtitle shown on the map */
  description: string;
  /** Array of node ids that must be completed before this node unlocks */
  prerequisites: string[];
  /** 1 = foundation, higher = advanced */
  level: number;
  /** Markdown string, max 5 paragraphs */
  lesson: string;
  challengeType: ChallengeType;
  /** The question prompt shown to the user */
  challenge: string;
  /** Used for EXACT_MATCH, NUMERIC, and REGEX challenge types */
  correctAnswer?: string;
  /** Used for AI_EVALUATED — injected into the Claude system prompt */
  validationPrompt?: string;
  /** Pixel coordinates on the galaxy map canvas */
  position: { x: number; y: number };
}

export interface Roadmap {
  id: string;
  title: string;
  description: string;
  /** Emoji icon representing the roadmap */
  icon: string;
  totalNodes: number;
  nodes: RoadmapNode[];
}

export interface UserProgress {
  activeRoadmapId: string | null;
  nodeStates: Record<string, NodeState>;
  completedNodes: string[];
  /** ISO date string */
  startedAt: string | null;
}

export interface ValidationResult {
  pass: boolean;
  feedback: string;
}
