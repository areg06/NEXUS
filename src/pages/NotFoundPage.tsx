import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-screen bg-[#07070f] font-sans text-slate-200 bg-grain flex flex-col items-center justify-center p-6 selection:bg-indigo-500/30 overflow-hidden relative">
      
      {/* Decorative SVG floating node */}
      <svg width="200" height="200" viewBox="0 0 200 200" className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 animate-[float_6s_ease-in-out_infinite] pointer-events-none">
        <path d="M100 100 L160 40" stroke="#4f46e5" strokeWidth="2" fill="none" strokeDasharray="4 4" />
        <circle cx="100" cy="100" r="16" fill="#111120" stroke="#334155" strokeWidth="2" />
        <circle cx="100" cy="100" r="4" fill="#334155" />
      </svg>
      
      <div className="relative z-10 text-center max-w-lg mt-16">
        <h1 className="font-mono text-8xl md:text-9xl font-bold text-slate-800 tracking-tighter mb-6">
          404
        </h1>
        <h2 className="font-space text-2xl md:text-3xl font-bold text-white mb-3">
          This node doesn't exist.
        </h2>
        <p className="text-slate-500 text-lg mb-10">
          You've drifted off the map.
        </p>
        
        <Link 
          to={user ? "/dashboard" : "/"} 
          className="inline-flex items-center gap-2 px-8 py-4 bg-[#111120] border border-slate-700/50 hover:border-indigo-500/50 hover:bg-[#1a1a2e] text-slate-300 hover:text-indigo-300 rounded-lg transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)]"
        >
          Return to Base <ArrowRight size={18} />
        </Link>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(-50%, -50%) translateY(0) rotate(0deg); }
          50% { transform: translate(-50%, -50%) translateY(-20px) rotate(5deg); }
        }
      `}</style>
    </div>
  );
}
