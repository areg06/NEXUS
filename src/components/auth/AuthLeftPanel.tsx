import { useState, useEffect } from 'react';

const QUOTES = [
  "The node unlocks when you prove it, not when you read it.",
  "One path. Full commitment. No shortcuts.",
  "Passive reading is not learning. Prove what you know."
];

export function AuthLeftPanel() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
        setFade(true);
      }, 500); // Wait for fade out to complete
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hidden lg:flex flex-col relative w-1/2 bg-[#07070f] border-r border-slate-800/50 overflow-hidden">
      
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-40 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)',
        backgroundSize: '80px 80px',
        animation: 'drift 60s linear infinite'
      }} />
      <style>{`
        @keyframes drift {
          from { transform: translateY(0); }
          to { transform: translateY(80px); }
        }
      `}</style>
      
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-[#07070f] to-[#07070f]" />

      <div className="flex-1 flex items-center justify-center relative z-10">
        {/* Decorative SVG Map */}
        <svg width="300" height="200" viewBox="0 0 300 200" className="opacity-40">
          <path d="M40 100 L120 50 L200 120 L260 80" stroke="#4f46e5" strokeWidth="2" fill="none" strokeDasharray="4 4" />
          <circle cx="40" cy="100" r="8" fill="#6366f1" />
          <circle cx="120" cy="50" r="12" fill="#10b981" />
          <circle cx="200" cy="120" r="8" fill="#334155" />
          <circle cx="260" cy="80" r="8" fill="#334155" />
          
          <text x="40" y="125" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace">LVL 1</text>
          <text x="120" y="75" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace">LVL 2</text>
        </svg>
      </div>

      <div className="p-12 relative z-10 h-40">
        <p 
          className={`font-space text-2xl font-light text-slate-300 leading-snug transition-opacity duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`}
        >
          "{QUOTES[quoteIndex]}"
        </p>
      </div>
      
    </div>
  );
}
