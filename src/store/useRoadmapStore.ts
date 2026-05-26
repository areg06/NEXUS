import { create } from "zustand";
import { persist } from "zustand/middleware";
import { frontendRoadmap } from "../data/frontendRoadmap";
import { backendRoadmap } from "../data/backendRoadmap";
import { uiuxRoadmap } from "../data/uiuxRoadmap";
import { NodeState } from "../types";
import type { Roadmap, UserProgress } from "../types";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "./useAuthStore";

// ─── Constants ────────────────────────────────────────────────────────────────

const AVAILABLE_ROADMAPS: Roadmap[] = [frontendRoadmap, backendRoadmap, uiuxRoadmap];

const INITIAL_PROGRESS: UserProgress = {
  activeRoadmapId: null,
  nodeStates: {},
  completedNodes: [],
  startedAt: null,
};

// ─── Store Interface ────────────────────────────────────────────────────────────

interface RoadmapStore {
  // ── State ──────────────────────────────────────────────────────────────────
  _hasHydrated: boolean;
  userProgress: UserProgress;
  availableRoadmaps: Roadmap[];
  activeRoadmap: Roadmap | null;
  selectedNodeId: string | null;

  // ── Actions ────────────────────────────────────────────────────────────────
  setHasHydrated: (state: boolean) => void;
  commitToRoadmap: (roadmapId: string) => void;
  abandonRoadmap: () => void;
  selectNode: (nodeId: string) => void;
  deselectNode: () => void;
  completeNode: (nodeId: string) => void;
  loadProgressFromSupabase: () => Promise<void>;
}

// ─── Store Implementation ───────────────────────────────────────────────────────

export const useRoadmapStore = create<RoadmapStore>()(
  persist(
    (set, get) => {
      const syncToSupabase = async () => {
        const { user } = useAuthStore.getState();
        if (!user) return;

        const { userProgress } = get();

        if (userProgress.activeRoadmapId) {
          // Upsert into active_roadmap
          await supabase.from("active_roadmap").upsert({
            user_id: user.id,
            roadmap_id: userProgress.activeRoadmapId,
          });

          // Upsert into progress
          await supabase.from("progress").upsert({
            user_id: user.id,
            roadmap_id: userProgress.activeRoadmapId,
            completed_nodes: userProgress.completedNodes,
            node_states: userProgress.nodeStates,
            updated_at: new Date().toISOString(),
          });
        } else {
          // If abandoned, delete the active_roadmap for this user
          await supabase.from("active_roadmap").delete().eq("user_id", user.id);
        }
      };

      return {
      // ── Initial State ───────────────────────────────────────────────────────
      _hasHydrated: false,
      userProgress: INITIAL_PROGRESS,
      availableRoadmaps: AVAILABLE_ROADMAPS,
      activeRoadmap: null,
      selectedNodeId: null,

      // ── setHasHydrated ──────────────────────────────────────────────────────
      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),

      // ── commitToRoadmap ─────────────────────────────────────────────────────
      commitToRoadmap: (roadmapId: string) => {
        const roadmap = AVAILABLE_ROADMAPS.find((r) => r.id === roadmapId);
        if (!roadmap) return;

        // Build initial node states: AVAILABLE for nodes with no prerequisites,
        // LOCKED for everything else.
        const nodeStates: Record<string, NodeState> = {};
        for (const node of roadmap.nodes) {
          nodeStates[node.id] =
            node.prerequisites.length === 0
              ? NodeState.AVAILABLE
              : NodeState.LOCKED;
        }

        set({
          activeRoadmap: roadmap,
          selectedNodeId: null,
          userProgress: {
            activeRoadmapId: roadmapId,
            nodeStates,
            completedNodes: [],
            startedAt: new Date().toISOString(),
          },
        });
        syncToSupabase();
      },

      // ── abandonRoadmap ──────────────────────────────────────────────────────
      abandonRoadmap: () => {
        set({
          userProgress: { ...INITIAL_PROGRESS },
          activeRoadmap: null,
          selectedNodeId: null,
        });
        syncToSupabase();
      },

      // ── selectNode ──────────────────────────────────────────────────────────
      selectNode: (nodeId: string) => {
        const { userProgress } = get();
        const state = userProgress.nodeStates[nodeId];
        if (state === NodeState.AVAILABLE || state === NodeState.COMPLETED) {
          set({ selectedNodeId: nodeId });
        }
      },

      // ── deselectNode ────────────────────────────────────────────────────────
      deselectNode: () => set({ selectedNodeId: null }),

      // ── completeNode ────────────────────────────────────────────────────────
      completeNode: (nodeId: string) => {
        const { userProgress } = get();

        const updatedCompletedNodes = [
          ...new Set([...userProgress.completedNodes, nodeId]),
        ];

        const updatedNodeStates: Record<string, NodeState> = {
          ...userProgress.nodeStates,
          [nodeId]: NodeState.COMPLETED,
        };

        // Run unlock logic inline so it has access to the freshly updated state
        // without requiring an extra round-trip through set().
        const { activeRoadmap } = get();
        if (activeRoadmap) {
          for (const node of activeRoadmap.nodes) {
            if (updatedNodeStates[node.id] === NodeState.LOCKED) {
              const allPrereqsMet = node.prerequisites.every((prereqId) =>
                updatedCompletedNodes.includes(prereqId)
              );
              if (allPrereqsMet) {
                updatedNodeStates[node.id] = NodeState.AVAILABLE;
              }
            }
          }
        }

        set({
          userProgress: {
            ...userProgress,
            completedNodes: updatedCompletedNodes,
            nodeStates: updatedNodeStates,
          },
        });
        syncToSupabase();
      },

      // ── loadProgressFromSupabase ────────────────────────────────────────────
      loadProgressFromSupabase: async () => {
        const { user } = useAuthStore.getState();
        if (!user) return;

        const { data: activeData } = await supabase
          .from("active_roadmap")
          .select("roadmap_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (activeData?.roadmap_id) {
          const { data: progressData } = await supabase
            .from("progress")
            .select("*")
            .eq("user_id", user.id)
            .eq("roadmap_id", activeData.roadmap_id)
            .maybeSingle();

          if (progressData) {
            const roadmap = AVAILABLE_ROADMAPS.find((r) => r.id === activeData.roadmap_id);
            if (roadmap) {
              set({
                activeRoadmap: roadmap,
                userProgress: {
                  activeRoadmapId: activeData.roadmap_id,
                  completedNodes: progressData.completed_nodes || [],
                  nodeStates: progressData.node_states || {},
                  startedAt: progressData.updated_at,
                },
              });
            }
          }
        }
      },
    };
  },

    // ── Persist config ────────────────────────────────────────────────────────
    {
      name: "nexus-progress",

      // Only persist user progress — derived/static state is rebuilt on load.
      partialize: (state) => ({ userProgress: state.userProgress }),

      // After rehydration, rebuild activeRoadmap from the persisted roadmapId
      // so non-serialisable references (the full Roadmap object) are restored.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.setHasHydrated(true);
        const savedId = state.userProgress?.activeRoadmapId;
        if (savedId) {
          const roadmap = AVAILABLE_ROADMAPS.find((r) => r.id === savedId);
          if (roadmap) {
            state.activeRoadmap = roadmap;
          }
        }
      },
    }
  )
);
