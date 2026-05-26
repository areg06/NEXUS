import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useRoadmapStore } from "../store/useRoadmapStore";
import { calculateTotalXP, getRank } from "../utils/xp";
import GalaxyMap from "../components/map/GalaxyMap";
import LearningPanel from "../components/panel/LearningPanel";
import { NodeState } from "../types";

// ─── Confirmation Modal ───────────────────────────────────────────────────────

interface AbandonModalProps {
  onKeep: () => void;
  onAbandon: () => void;
}

function AbandonModal({ onKeep, onAbandon }: AbandonModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[100]"
      onClick={onKeep}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#13131a] border border-[#3f1a1a] rounded-2xl p-8 max-w-[420px] w-[90%] flex flex-col gap-5 shadow-[0_32px_80px_rgba(0,0,0,0.6)]"
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-500/10 border border-red-500/30 mb-2">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                stroke="#ef4444"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="m-0 text-[1.15rem] font-bold text-slate-100 tracking-tight">
            Give Up Track?
          </h2>
        </div>

        <p className="m-0 text-sm text-slate-400 leading-relaxed text-center">
          CRITICAL WARNING: You are abandoning your current path. Switching or resetting will permanently delete your database profile, wipe out all cleared levels, and reset your progress to zero. Do you accept total failure on this track to start over?
        </p>

        <div className="flex gap-3 mt-1">
          <button
            onClick={onKeep}
            className="flex-1 px-4 py-2.5 bg-slate-800 text-slate-400 border border-slate-700 rounded-lg font-semibold text-sm hover:bg-slate-700 hover:text-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onAbandon}
            className="flex-1 px-4 py-2.5 bg-red-500/10 text-red-500 border border-red-500/30 rounded-lg font-semibold text-sm hover:bg-red-500/20 hover:border-red-500/60 transition-colors"
          >
            Confirm Delete & Reset
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MapPage ──────────────────────────────────────────────────────────

export default function MapPage() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeRoadmap = useRoadmapStore((s) => s.activeRoadmap);
  const completedNodes = useRoadmapStore((s) => s.userProgress.completedNodes);
  const nodeStates = useRoadmapStore((s) => s.userProgress.nodeStates);
  const selectedNodeId = useRoadmapStore((s) => s.selectedNodeId);
  const selectNode = useRoadmapStore((s) => s.selectNode);
  const abandonRoadmap = useRoadmapStore((s) => s.abandonRoadmap);

  const totalNodes = activeRoadmap?.totalNodes ?? 0;
  const completedCount = completedNodes.length;

  const totalXP = activeRoadmap ? calculateTotalXP(completedNodes, activeRoadmap.nodes) : 0;
  const currentRank = getRank(totalXP);

  // Sync URL ?node= to selectedNodeId
  useEffect(() => {
    if (selectedNodeId) {
      if (searchParams.get("node") !== selectedNodeId) {
        setSearchParams({ node: selectedNodeId }, { replace: true });
      }
    } else {
      if (searchParams.has("node")) {
        searchParams.delete("node");
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [selectedNodeId, setSearchParams, searchParams]);

  // Sync ?node= to selectedNodeId on mount or manual URL change
  useEffect(() => {
    const nodeFromUrl = searchParams.get("node");
    if (nodeFromUrl && nodeFromUrl !== selectedNodeId && activeRoadmap) {
      // Validate node
      const node = activeRoadmap.nodes.find(n => n.id === nodeFromUrl);
      const state = nodeStates[nodeFromUrl];
      if (node && (state === NodeState.AVAILABLE || state === NodeState.COMPLETED)) {
        selectNode(nodeFromUrl);
      } else {
        // Remove invalid node from URL
        searchParams.delete("node");
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, activeRoadmap, nodeStates, selectNode, selectedNodeId, setSearchParams]);

  const handleAbandon = () => {
    setShowConfirm(false);
    abandonRoadmap();
    navigate('/dashboard');
  };

  // If no active roadmap, redirect to dashboard
  useEffect(() => {
    if (!activeRoadmap && useRoadmapStore.getState()._hasHydrated) {
      navigate('/dashboard');
    }
  }, [activeRoadmap, navigate]);

  if (!activeRoadmap) return null;

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f] overflow-hidden font-sans">
      
      {/* ── Map Specific Navbar ────────────────────────────────────────────── */}
      <nav className="h-14 shrink-0 flex items-center justify-between px-6 bg-[#0a0a0f]/90 border-b border-[#1e1e2e] backdrop-blur-md relative z-10">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-2 min-w-[160px]">
          <Link to="/dashboard" className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-500 to-indigo-400 font-bold text-base tracking-tight hover:opacity-80 transition-opacity">
            ✦ Project Nexus
          </Link>
        </div>

        {/* Center: roadmap title + XP Badge */}
        <div className="absolute left-1/2 -translate-x-1/2 text-center flex items-center gap-3">
          <div>
            <span className="text-xs text-slate-500 font-medium mr-1">{activeRoadmap.icon}</span>
            <span className="text-sm text-slate-200 font-semibold">{activeRoadmap.title}</span>
          </div>
          <div className="w-[1px] h-4 bg-slate-800" />
          <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-1">
            <span className="text-[0.7rem] text-indigo-300 font-bold uppercase tracking-wider">{currentRank}</span>
            <span className="text-xs text-indigo-400 font-black">{totalXP} XP</span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="min-w-[160px] flex items-center justify-end gap-3">
          <Link
            to="/leaderboard"
            className="px-4 py-1.5 bg-transparent text-slate-100 border border-slate-800 rounded-lg text-xs font-semibold hover:bg-indigo-500/10 hover:border-indigo-500 hover:text-indigo-400 transition-colors"
          >
            Leaderboard
          </Link>
          <button
            onClick={() => setShowConfirm(true)}
            className="px-4 py-1.5 bg-transparent text-red-500 border border-red-500/30 rounded-lg text-xs font-semibold hover:bg-red-500/10 hover:border-red-500/60 transition-colors"
          >
            Give Up Track
          </button>
        </div>
      </nav>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-[#111120] shrink-0">
        <div
          className="h-full bg-indigo-600 transition-all duration-700 ease-out"
          style={{ width: `${totalNodes > 0 ? (completedCount / totalNodes) * 100 : 0}%` }}
        />
      </div>

      {/* ── Main area ───────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Galaxy map */}
        <div className="flex-1 overflow-hidden relative">
          <GalaxyMap />
        </div>

        {/* Right panel — 480px */}
        <div
          className="w-[480px] shrink-0 border-l border-[#1e1e2e] bg-[#0d0d14] flex flex-col overflow-hidden absolute right-0 top-0 bottom-0 z-[5] transition-transform duration-300 ease-out"
          style={{ transform: selectedNodeId ? "translateX(0)" : "translateX(100%)" }}
        >
          {selectedNodeId ? (
            <LearningPanel />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
              <div className="w-12 h-12 rounded-full border border-slate-800 flex items-center justify-center text-xl text-slate-500">
                ✦
              </div>
              <p className="m-0 text-sm text-slate-500 font-medium text-center leading-relaxed">
                Select an available node<br />on the map to begin
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Abandon confirmation modal ───────────────────────────────────────── */}
      {showConfirm && activeRoadmap && (
        <AbandonModal
          onKeep={() => setShowConfirm(false)}
          onAbandon={handleAbandon}
        />
      )}
    </div>
  );
}
