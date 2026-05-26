import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/useAuthStore';
import { frontendRoadmap } from '../data/frontendRoadmap';
import { backendRoadmap } from '../data/backendRoadmap';
import { uiuxRoadmap } from '../data/uiuxRoadmap';
import { Trophy, ArrowLeft, RefreshCw } from 'lucide-react';
import { Navbar } from '../components/ui/Navbar';

const ROADMAPS = {
  frontend: { title: 'Frontend Developer', total: frontendRoadmap.totalNodes },
  backend: { title: 'Backend Developer', total: backendRoadmap.totalNodes },
  uiux: { title: 'UI/UX Designer', total: uiuxRoadmap.totalNodes },
};

interface LeaderboardEntry {
  user_id: string;
  username: string;
  roadmap_id: string;
  completed_nodes: string[];
  updated_at: string;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');
  
  const currentUser = useAuthStore((s) => s.user);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError('');
      
      const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .limit(50);
        
      if (error) throw error;
      setEntries(data as LeaderboardEntry[]);
    } catch (err: any) {
      console.error(err);
      setError('Could not load rankings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const getRelativeTime = (dateString: string) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  const filteredEntries = filter === 'all' 
    ? entries 
    : entries.filter((e) => e.roadmap_id === filter);

  return (
    <div className="min-h-screen bg-[#07070f] font-sans text-slate-200 bg-grain selection:bg-indigo-500/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 relative z-10 flex flex-col">
        
        {/* Top Header / Back Button */}
        <div className="mb-8">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </div>

        {/* Page Title */}
        <header className="mb-10 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
            <Trophy className="text-yellow-500" size={32} />
            <h1 className="font-space text-3xl md:text-4xl font-bold text-white">Global Rankings</h1>
          </div>
          <p className="text-slate-400 text-lg">Updated in real time. Ranked by nodes completed.</p>
        </header>

        {/* Filter Bar */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2 hide-scrollbar">
          {[
            { id: 'all', label: 'All Tracks' },
            { id: 'frontend', label: 'Frontend' },
            { id: 'backend', label: 'Backend' },
            { id: 'uiux', label: 'UI/UX' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
                filter === tab.id 
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]' 
                  : 'bg-transparent border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Leaderboard Table Container */}
        <div className="bg-[#0a0a14] border border-slate-800/60 rounded-2xl overflow-hidden flex-1 flex flex-col">
          
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-[#111120] border-b border-slate-800/60 text-xs font-mono uppercase tracking-wider text-slate-500">
            <div className="col-span-1 text-center">Rank</div>
            <div className="col-span-4">Username</div>
            <div className="col-span-3">Track</div>
            <div className="col-span-2 text-right">Nodes Completed</div>
            <div className="col-span-2 text-right">Last Active</div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 custom-scrollbar">
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-20 bg-slate-800/20 rounded-xl animate-pulse border border-slate-800/40" />
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-red-400 mb-4">{error}</p>
                <button onClick={fetchLeaderboard} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors">
                  <RefreshCw size={16} /> Retry
                </button>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Trophy size={48} className="text-slate-800 mb-4" />
                <p className="text-slate-400 font-medium">No rankings yet. Be the first to complete a node.</p>
              </div>
            ) : (
              filteredEntries.map((entry, index) => {
                const rank = index + 1;
                const rData = ROADMAPS[entry.roadmap_id as keyof typeof ROADMAPS];
                const trackName = rData?.title || entry.roadmap_id;
                const totalNodes = rData?.total || 28;
                const completedCount = entry.completed_nodes?.length || 0;
                const progressPct = Math.min(100, Math.round((completedCount / totalNodes) * 100));
                
                const isCurrentUser = currentUser?.id === entry.user_id;

                let rankStyle = "text-slate-400 font-bold text-lg";
                if (rank === 1) rankStyle = "text-yellow-400 font-black text-2xl drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]";
                if (rank === 2) rankStyle = "text-slate-300 font-bold text-xl";
                if (rank === 3) rankStyle = "text-amber-600 font-bold text-xl";

                return (
                  <div 
                    key={`${entry.user_id}-${entry.roadmap_id}`} 
                    className={`flex flex-col md:grid md:grid-cols-12 gap-4 items-center p-4 rounded-xl border transition-all ${
                      isCurrentUser 
                        ? 'bg-indigo-900/20 border-indigo-500/50 shadow-[0_0_20px_rgba(79,70,229,0.15)]' 
                        : 'bg-[#111120] border-slate-800/40 hover:border-slate-700/60'
                    }`}
                  >
                    {/* Rank */}
                    <div className="col-span-1 w-full md:w-auto text-center md:text-center flex justify-between md:block items-center">
                      <span className="md:hidden text-xs text-slate-500 font-mono">RANK</span>
                      <span className={rankStyle}>#{rank}</span>
                    </div>
                    
                    {/* Username */}
                    <div className="col-span-4 w-full flex items-center gap-3">
                      <span className={`font-space font-bold text-lg ${isCurrentUser ? 'text-white' : 'text-slate-200'} truncate`}>
                        {entry.username || 'Unknown'}
                      </span>
                      {isCurrentUser && (
                        <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-indigo-500 text-white rounded-full">
                          YOU
                        </span>
                      )}
                    </div>

                    {/* Track */}
                    <div className="col-span-3 w-full flex justify-between md:block items-center">
                      <span className="md:hidden text-xs text-slate-500 font-mono">TRACK</span>
                      <span className="text-slate-400 text-sm">{trackName}</span>
                    </div>

                    {/* Nodes Completed */}
                    <div className="col-span-2 w-full md:text-right flex flex-col md:items-end justify-center">
                      <div className="flex justify-between md:block w-full md:w-auto mb-2 md:mb-1">
                        <span className="md:hidden text-xs text-slate-500 font-mono">COMPLETED</span>
                        <span className="text-slate-200 font-bold text-sm">
                          {completedCount} <span className="text-slate-600 font-normal">/ {totalNodes}</span>
                        </span>
                      </div>
                      <div className="w-full max-w-[120px] h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${rank === 1 ? 'bg-yellow-400' : 'bg-indigo-500'}`} 
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Last Active */}
                    <div className="col-span-2 w-full md:text-right flex justify-between md:block items-center">
                      <span className="md:hidden text-xs text-slate-500 font-mono">LAST ACTIVE</span>
                      <span className="text-slate-500 text-sm">{getRelativeTime(entry.updated_at)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </main>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e1e2e; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
      `}</style>
    </div>
  );
}
