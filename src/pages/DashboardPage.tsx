import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useRoadmapStore } from '../store/useRoadmapStore';
import { calculateTotalXP, getRank } from '../utils/xp';
import { Navbar } from '../components/ui/Navbar';
import { Trophy, Activity, AlertTriangle, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const activeRoadmap = useRoadmapStore((s) => s.activeRoadmap);
  const activeRoadmapId = useRoadmapStore((s) => s.userProgress.activeRoadmapId);
  const completedNodes = useRoadmapStore((s) => s.userProgress.completedNodes);
  const availableRoadmaps = useRoadmapStore((s) => s.availableRoadmaps);
  const commitToRoadmap = useRoadmapStore((s) => s.commitToRoadmap);
  const abandonRoadmap = useRoadmapStore((s) => s.abandonRoadmap);
  const navigate = useNavigate();

  const handleCommit = async (id: string) => {
    await commitToRoadmap(id);
    navigate('/map');
  };

  const handleAbandon = async () => {
    if (window.confirm("CRITICAL WARNING: You are abandoning your current path. Switching or resetting will permanently delete your database profile, wipe out all cleared levels, and reset your progress to zero. Do you accept total failure on this track to start over?")) {
      await abandonRoadmap();
    }
  };

  // ─── STATE B: No Active Roadmap ──────────────────────────────────────────────
  if (!activeRoadmapId || !activeRoadmap) {
    return (
      <div className="min-h-screen bg-[#07070f] font-sans text-slate-200 bg-grain selection:bg-indigo-500/30 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-16 md:py-24 relative z-10">
          <div className="text-center mb-16 fade-up-element opacity-100 translate-y-0 transition-all duration-700">
            <h1 className="font-space text-4xl md:text-5xl font-bold text-white mb-4">Choose your path.</h1>
            <p className="text-lg text-slate-400">You can only pursue one track at a time. Choose carefully.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {availableRoadmaps.map((track) => (
              <div key={track.id} className="bg-[#0a0a14] border border-slate-800/60 rounded-2xl p-8 transition-all hover:border-indigo-500/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] group flex flex-col h-full">
                <div className="text-4xl mb-6 bg-slate-900 inline-block p-4 rounded-xl self-start">{track.icon}</div>
                <h3 className="font-space text-2xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">{track.title}</h3>
                <p className="text-slate-500 font-mono text-sm mb-6 flex-1">{track.totalNodes} Nodes Total</p>
                
                <div className="flex gap-2 mb-8">
                  {[1, 2, 3, 4].map(lvl => (
                    <div key={lvl} className="h-1.5 flex-1 rounded-full bg-slate-800" />
                  ))}
                </div>
                
                <button 
                  onClick={() => handleCommit(track.id)}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors mt-auto shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                >
                  Commit to Track
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ─── STATE A: Active Roadmap ─────────────────────────────────────────────────
  const totalXP = calculateTotalXP(completedNodes, activeRoadmap.nodes);
  const currentRank = getRank(totalXP);
  const progressPct = Math.round((completedNodes.length / activeRoadmap.totalNodes) * 100);
  
  // Calculate next rank progression
  const rankTiers = [
    { name: "Novice", threshold: 0 },
    { name: "Apprentice", threshold: 501 },
    { name: "Journeyman", threshold: 1501 },
    { name: "Expert", threshold: 3001 },
    { name: "Master", threshold: 5001 }
  ];
  
  const currentTierIndex = rankTiers.findIndex((t, i) => totalXP >= t.threshold && (i === rankTiers.length - 1 || totalXP < rankTiers[i + 1].threshold));
  const nextTier = rankTiers[currentTierIndex + 1];
  const rankProgressPct = nextTier ? Math.max(0, Math.min(100, ((totalXP - rankTiers[currentTierIndex].threshold) / (nextTier.threshold - rankTiers[currentTierIndex].threshold)) * 100)) : 100;

  // Recent 3 nodes
  const recentNodeIds = [...completedNodes].slice(-3).reverse();
  const recentNodes = recentNodeIds.map(id => activeRoadmap.nodes.find(n => n.id === id)).filter(Boolean);

  return (
    <div className="min-h-screen bg-[#07070f] font-sans text-slate-200 bg-grain selection:bg-indigo-500/30 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-12 relative z-10 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column */}
        <div className="flex-1 flex flex-col gap-8">
          <div>
            <h1 className="font-space text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome back, {user?.user_metadata?.username || 'Pilot'}.
            </h1>
            <p className="text-slate-400">Your journey continues.</p>
          </div>

          {/* Active Track Card */}
          <div className="bg-[#0a0a14] border border-slate-800/60 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-stretch gap-8 relative overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <div className="absolute top-0 right-0 p-32 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
            
            {/* Circular Progress */}
            <div className="relative flex-shrink-0 w-40 h-40 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#1e1e2e" strokeWidth="6" />
                <circle 
                  cx="50" cy="50" r="45" fill="none" stroke="#6366f1" strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - progressPct / 100)}`}
                  className="transition-all duration-1000 ease-out"
                  strokeLinecap="round"
                />
              </svg>
              <div className="text-center">
                <div className="text-3xl font-bold font-mono text-white">{progressPct}%</div>
                <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Complete</div>
              </div>
            </div>

            {/* Track Info */}
            <div className="flex-1 flex flex-col justify-center text-center md:text-left z-10">
              <div className="text-indigo-400 font-mono text-sm uppercase tracking-widest mb-2 flex items-center justify-center md:justify-start gap-2">
                <Activity size={14} /> Active Track
              </div>
              <h2 className="font-space text-3xl font-bold text-white mb-4 flex items-center justify-center md:justify-start gap-3">
                <span className="text-4xl bg-slate-900/50 p-2 rounded-lg border border-slate-800/50">{activeRoadmap.icon}</span>
                {activeRoadmap.title}
              </h2>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-8">
                <div className="bg-[#111120] border border-slate-800/60 px-4 py-2 rounded-lg flex items-center gap-2">
                  <span className="text-slate-500 text-xs font-mono">XP</span>
                  <span className="font-bold text-white font-mono">{totalXP}</span>
                </div>
                <div className="bg-indigo-900/20 border border-indigo-500/30 px-4 py-2 rounded-lg flex items-center gap-2">
                  <Trophy size={14} className="text-yellow-500" />
                  <span className="font-bold text-indigo-200 font-space tracking-wide">{currentRank}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 mt-auto">
                <Link to="/map" className="w-full sm:w-auto px-8 py-3.5 bg-[#6366f1] text-white font-bold rounded-lg hover:bg-indigo-500 transition-all shadow-[0_0_15px_rgba(99,102,241,0.2)] flex items-center justify-center gap-2">
                  Resume Track <ArrowRight size={18} />
                </Link>
                <Link to="/leaderboard" className="text-slate-400 hover:text-indigo-400 font-medium transition-colors text-sm">
                  View Leaderboard
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-[#0a0a14] border border-slate-800/60 rounded-2xl p-6 md:p-8">
            <h3 className="font-space text-xl font-bold text-white mb-6 flex items-center gap-2">
              Recent Transmissions
            </h3>
            
            <div className="space-y-4 mb-6">
              {recentNodes.length === 0 ? (
                <p className="text-slate-500 italic">No nodes validated yet.</p>
              ) : (
                recentNodes.map((node, i) => (
                  <div key={node?.id || i} className="flex items-start gap-4 p-4 rounded-xl bg-[#111120] border border-slate-800/40">
                    <div className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center flex-shrink-0 text-green-500">
                      <Trophy size={18} />
                    </div>
                    <div>
                      <h4 className="text-slate-200 font-medium">{node?.title}</h4>
                      <p className="text-slate-500 text-sm mt-1">Validation successful. Node unlocked.</p>
                    </div>
                    <div className="ml-auto text-xs font-mono text-slate-600 pt-1">
                      Recently
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="text-sm font-mono text-slate-500 flex justify-between items-center border-t border-slate-800/50 pt-4">
              <span>{completedNodes.length} nodes completed</span>
              <span>{activeRoadmap.totalNodes - completedNodes.length} remaining</span>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="w-full lg:w-[320px] flex flex-col gap-6 flex-shrink-0">
          
          {/* Rank Progression Card */}
          <div className="bg-[#0a0a14] border border-slate-800/60 rounded-2xl p-6">
            <div className="text-center mb-6">
              <div className="text-slate-500 font-mono text-xs uppercase tracking-widest mb-1">Current Rank</div>
              <div className="font-space text-2xl font-bold text-white">{currentRank}</div>
            </div>

            {nextTier && (
              <div className="mb-8">
                <div className="flex justify-between text-xs font-mono text-slate-500 mb-2">
                  <span>{totalXP} XP</span>
                  <span>{nextTier.threshold} XP</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${rankProgressPct}%` }} />
                </div>
                <div className="text-center text-xs text-slate-500 mt-2">
                  {nextTier.threshold - totalXP} XP to {nextTier.name}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-4 pb-2 border-b border-slate-800/50">Rank Tiers</div>
              {rankTiers.map((tier, i) => {
                const isAchieved = totalXP >= tier.threshold;
                const isCurrent = i === currentTierIndex;
                return (
                  <div key={tier.name} className={`flex items-center justify-between p-2 rounded-lg ${isCurrent ? 'bg-indigo-900/20 border border-indigo-500/30' : ''}`}>
                    <span className={`font-space font-medium ${isCurrent ? 'text-indigo-300' : isAchieved ? 'text-slate-300' : 'text-slate-600'}`}>
                      {tier.name}
                    </span>
                    <span className="text-xs font-mono text-slate-600">
                      {tier.threshold} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="mt-auto">
            <button 
              onClick={handleAbandon}
              className="w-full py-4 bg-transparent border border-red-900/50 text-red-400 hover:bg-red-950/30 hover:border-red-900 hover:text-red-300 rounded-xl transition-all flex items-center justify-center gap-2 text-sm font-bold"
            >
              <AlertTriangle size={16} /> Give Up Track
            </button>
            <p className="text-center text-xs text-slate-600 mt-3 leading-relaxed px-4">
              Abandoning a track deletes all progress permanently. There is no undo.
            </p>
          </div>

        </div>

      </main>
    </div>
  );
}
