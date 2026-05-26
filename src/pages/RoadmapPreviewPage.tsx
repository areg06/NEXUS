import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import GalaxyMap from '../components/map/GalaxyMap';
import { useAuthStore } from '../store/useAuthStore';
import { useRoadmapStore } from '../store/useRoadmapStore';
import { frontendRoadmap } from '../data/frontendRoadmap';
import { backendRoadmap } from '../data/backendRoadmap';
import { uiuxRoadmap } from '../data/uiuxRoadmap';
import { Lock } from 'lucide-react';
import type { Roadmap, RoadmapNode } from '../types';

const ROADMAPS: Record<string, Roadmap> = {
  frontend: frontendRoadmap,
  backend: backendRoadmap,
  uiux: uiuxRoadmap,
};

const DESCRIPTIONS: Record<string, string> = {
  frontend: "Master the browser. Build interactive, accessible, and performant user interfaces from scratch using HTML, CSS, JavaScript, and modern frameworks.",
  backend: "Architect the unseen. Design robust APIs, manage databases, and ensure secure, scalable server infrastructure.",
  uiux: "Design with purpose. Master user research, wireframing, high-fidelity prototyping, and design systems.",
};

const LEVEL_NAMES: Record<number, string> = {
  1: "Foundations",
  2: "Core Skills",
  3: "Advanced",
  4: "Production",
};

export default function RoadmapPreviewPage() {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const commitToRoadmap = useRoadmapStore((s) => s.commitToRoadmap);
  const activeRoadmapId = useRoadmapStore((s) => s.userProgress.activeRoadmapId);

  // Validate route
  if (!trackId || !ROADMAPS[trackId]) {
    return <Navigate to="/404" replace />;
  }

  const roadmap = ROADMAPS[trackId];
  const description = DESCRIPTIONS[trackId];

  // If already committed to THIS track, just go to map.
  // If committed to a DIFFERENT track, they can view the preview, but committing will show the warning.
  const handleCommit = async () => {
    if (!user) {
      navigate(`/register?track=${trackId}`);
      return;
    }
    
    // If they have an active track and it's different, maybe we just call commitToRoadmap which abandons it
    // Wait, the prompt says "On click: if logged in -> commitToRoadmap(trackId) + navigate to /map"
    // (If the user wants a warning here, they didn't specify it, but commitToRoadmap will overwrite)
    if (activeRoadmapId !== trackId && activeRoadmapId !== null) {
      if (!window.confirm("You are currently committed to another track. Are you sure you want to abandon it and lose all progress?")) {
        return;
      }
    }
    
    await commitToRoadmap(trackId);
    navigate('/map');
  };

  // Group nodes by level
  const nodesByLevel = roadmap.nodes.reduce((acc, node) => {
    if (!acc[node.level]) acc[node.level] = [];
    acc[node.level].push(node);
    return acc;
  }, {} as Record<number, RoadmapNode[]>);

  const levels = [1, 2, 3, 4].filter(lvl => nodesByLevel[lvl]?.length > 0);

  return (
    <div className="flex flex-col h-screen bg-[#07070f] font-sans selection:bg-indigo-500/30">
      <Navbar />

      <div className="flex flex-1 overflow-hidden">
        
        {/* LEFT COLUMN: Map Preview */}
        <div className="flex-1 relative bg-[#0a0a0f] overflow-hidden border-r border-slate-800/50">
          <GalaxyMap previewMode={true} previewRoadmap={roadmap} />
          
          {/* Subtle Overlay */}
          <div className="absolute inset-0 bg-[#07070f]/20 pointer-events-none flex items-center justify-center backdrop-blur-[1px]">
            <div className="bg-[#111120]/90 border border-slate-700/50 px-6 py-3 rounded-full flex items-center gap-3 backdrop-blur-md shadow-2xl">
              <Lock size={18} className="text-indigo-400" />
              <span className="text-slate-300 font-medium tracking-wide">Commit to this track to begin</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Info Sidebar */}
        <div className="w-full md:w-[450px] bg-[#0a0a14] flex flex-col h-full flex-shrink-0">
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar pb-32">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">{roadmap.icon}</div>
              <h1 className="font-space text-2xl font-bold text-white leading-tight">{roadmap.title}</h1>
            </div>
            
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              {description}
            </p>

            <div className="space-y-8">
              {levels.map((lvl) => (
                <div key={lvl}>
                  {/* Level Header */}
                  <div className="flex items-baseline justify-between mb-4 border-b border-slate-800/50 pb-2">
                    <h3 className="font-space text-lg font-bold text-slate-200 flex items-center gap-2">
                      <span className="text-indigo-500 font-mono text-sm">LVL {lvl}</span>
                      {LEVEL_NAMES[lvl]}
                    </h3>
                    <span className="text-slate-500 font-mono text-xs">{nodesByLevel[lvl].length} Nodes</span>
                  </div>

                  {/* Nodes List */}
                  <div className="space-y-3">
                    {nodesByLevel[lvl].map(node => (
                      <div key={node.id} className="bg-[#111120] border border-slate-800/60 rounded-lg p-3 flex gap-3 opacity-80 hover:opacity-100 transition-opacity">
                        <Lock size={16} className="text-slate-500 mt-1 flex-shrink-0" />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-slate-300 font-semibold text-sm">{node.title}</h4>
                            <span className="text-[10px] uppercase font-mono tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                              {node.challengeType.replace('_', ' ')}
                            </span>
                          </div>
                          {/* We don't have a specific 1-line description in RoadmapNode, so we use the first few words of the lesson or challenge */}
                          <p className="text-slate-500 text-xs line-clamp-1 leading-relaxed">
                            {node.challenge}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky CTA Bottom */}
          <div className="absolute bottom-0 right-0 w-full md:w-[450px] p-6 bg-gradient-to-t from-[#0a0a14] via-[#0a0a14] to-transparent border-t border-slate-800/50 backdrop-blur-sm">
            <button
              onClick={handleCommit}
              className="w-full py-4 bg-[#6366f1] text-white font-bold rounded-lg hover:bg-indigo-500 transition-colors shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] flex justify-center items-center gap-2"
            >
              Commit to This Track <span>→</span>
            </button>
          </div>
          
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e1e2e; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
      `}</style>
    </div>
  );
}
