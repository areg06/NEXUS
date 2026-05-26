import type { RoadmapNode } from "../types";

export function calculateNodeXP(level: number): number {
  return level * 100;
}

export function getRank(totalXP: number): string {
  if (totalXP <= 500) return "Novice";
  if (totalXP <= 1500) return "Apprentice";
  if (totalXP <= 3000) return "Journeyman";
  return "Expert";
}

export function calculateTotalXP(completedNodeIds: string[], allNodes: RoadmapNode[]): number {
  return completedNodeIds.reduce((total, id) => {
    const node = allNodes.find((n) => n.id === id);
    if (!node) return total;
    return total + calculateNodeXP(node.level);
  }, 0);
}
