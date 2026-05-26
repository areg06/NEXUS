import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import { Footer } from '../components/ui/Footer';

export default function LandingPage() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-8');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.fade-up-element');
    elements.forEach((el) => observerRef.current?.observe(el));

    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="bg-[#07070f] min-h-screen text-slate-200 font-sans bg-grain selection:bg-indigo-500/30">
      <Navbar />

      {/* 2. HERO SECTION */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden px-4">
        {/* Animated star field background (simplified via CSS) */}
        <div className="absolute inset-0 opacity-40 pointer-events-none" style={{
          backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)',
          backgroundSize: '100px 100px',
          animation: 'drift 100s linear infinite'
        }} />
        <style>{`
          @keyframes drift {
            from { transform: translateY(0); }
            to { transform: translateY(100px); }
          }
          .hero-gradient {
            background: radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.15) 0%, transparent 50%);
          }
        `}</style>
        
        <div className="hero-gradient absolute inset-0 pointer-events-none" />

        <div className="z-10 text-center max-w-4xl mx-auto mt-[-5vh]">
          <h1 className="font-space font-bold leading-tight mb-6">
            <span className="block text-3xl md:text-5xl text-slate-400 mb-2" style={{ animation: 'fadeSlideUp 0.8s ease forwards', opacity: 0 }}>Stop Reading.</span>
            <span className="block text-5xl md:text-8xl text-white" style={{ animation: 'fadeSlideUp 0.8s ease 0.1s forwards', opacity: 0 }}>Start Proving.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed" style={{ animation: 'fadeSlideUp 0.8s ease 0.2s forwards', opacity: 0 }}>
            Project Nexus is a skill validation engine. You read micro-lessons, then immediately prove mastery. One track. No shortcuts. No passive learning.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4" style={{ animation: 'fadeSlideUp 0.8s ease 0.3s forwards', opacity: 0 }}>
            <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-[#6366f1] text-white font-semibold rounded-lg hover:bg-indigo-500 transition-colors shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              Choose Your Path →
            </Link>
            <a href="#how-it-works" className="w-full sm:w-auto px-8 py-4 bg-transparent border border-slate-700 text-slate-300 font-semibold rounded-lg hover:bg-slate-800/50 hover:text-white transition-colors">
              See How It Works
            </a>
          </div>
        </div>

        {/* Decorative mini map */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-30 pointer-events-none">
          <svg width="200" height="60" viewBox="0 0 200 60">
            <path d="M20 30 L80 15 L140 45 L180 30" stroke="#4f46e5" strokeWidth="2" fill="none" strokeDasharray="4 4" />
            <circle cx="20" cy="30" r="6" fill="#6366f1" />
            <circle cx="80" cy="15" r="8" fill="#10b981" />
            <circle cx="140" cy="45" r="6" fill="#334155" />
            <circle cx="180" cy="30" r="6" fill="#334155" />
          </svg>
        </div>
      </section>

      {/* 3. STATS BAR */}
      <section className="border-y border-slate-800/50 bg-[#0a0a14]/80 backdrop-blur-sm py-6 relative z-20">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center items-center gap-8 md:gap-16 font-mono text-sm md:text-base text-slate-400 uppercase tracking-widest">
          <div><span className="text-white font-bold mr-2 text-xl">3</span> Tracks</div>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
          <div><span className="text-white font-bold mr-2 text-xl">86</span> Nodes</div>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
          <div><span className="text-indigo-400 font-bold mr-2 text-xl">1</span> Rule</div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="py-24 px-4 max-w-6xl mx-auto relative z-20">
        <h2 className="font-space text-3xl md:text-4xl font-bold text-center mb-16 text-white">The Method</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { num: '01', title: 'Commit', icon: '🔗', desc: "Choose one professional track. You're locked in. No multitasking, no hedging." },
            { num: '02', title: 'Learn', icon: '📖', desc: "Read a tight, high-density micro-lesson. No fluff. No 4-hour videos." },
            { num: '03', title: 'Prove', icon: '🛡️', desc: "Answer a concrete challenge. AI-evaluated or deterministic. Pass to unlock the next node." }
          ].map((step, i) => (
            <div key={i} className="fade-up-element opacity-0 translate-y-8 transition-all duration-700 bg-[#0a0a14] border border-slate-800/60 rounded-2xl p-8 relative overflow-hidden" style={{ transitionDelay: `${i * 150}ms` }}>
              <div className="absolute top-4 right-4 text-4xl">{step.icon}</div>
              <div className="font-mono text-5xl font-bold text-slate-800 mb-6">{step.num}</div>
              <h3 className="font-space text-xl font-bold text-white mb-3">{step.title}</h3>
              <p className="text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. TRACKS SECTION */}
      <section className="py-24 px-4 max-w-6xl mx-auto border-t border-slate-800/50 relative z-20">
        <h2 className="font-space text-3xl md:text-4xl font-bold text-center mb-16 text-white">Available Tracks</h2>
        <div className="flex overflow-x-auto pb-8 gap-6 snap-x snap-mandatory hide-scrollbar">
          {[
            { id: 'frontend', name: 'Frontend Developer', icon: '🌐', nodes: 28 },
            { id: 'backend', name: 'Backend Developer', icon: '⚙️', nodes: 28 },
            { id: 'uiux', name: 'UI/UX Designer', icon: '🎨', nodes: 24 }
          ].map((track) => (
            <div key={track.id} className="min-w-[300px] flex-1 snap-center bg-[#0a0a14] border border-slate-800/60 rounded-2xl p-8 transition-all hover:border-indigo-500/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] group">
              <div className="text-4xl mb-6 bg-slate-900 inline-block p-4 rounded-xl">{track.icon}</div>
              <h3 className="font-space text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">{track.name}</h3>
              <p className="text-slate-500 font-mono text-sm mb-6">{track.nodes} Nodes Total</p>
              
              <div className="flex gap-2 mb-8">
                {[1, 2, 3, 4].map(lvl => (
                  <div key={lvl} className="h-1.5 flex-1 rounded-full bg-slate-800" />
                ))}
              </div>
              
              <Link to={`/roadmap/${track.id}`} className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-2">
                Preview Track <span>→</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 6. THE COMMITMENT SECTION */}
      <section className="py-32 px-4 relative overflow-hidden bg-[#1a0505] z-20 border-t border-red-900/30">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #ef4444 0%, transparent 70%)' }} />
        <div className="max-w-3xl mx-auto text-center relative z-10 fade-up-element opacity-0 translate-y-8 transition-all duration-700">
          <div className="text-5xl mb-6">⚔️</div>
          <h2 className="font-space text-3xl md:text-5xl font-bold text-white mb-6">One Path. Full Commitment.</h2>
          <p className="text-lg md:text-xl text-red-200/70 leading-relaxed mb-10">
            If you abandon your chosen track, all progress is permanently deleted. There is no pause. There is no undo. This is intentional.
          </p>
          <Link to="/register" className="inline-block px-10 py-5 bg-red-600 text-white font-bold rounded-lg hover:bg-red-500 transition-colors shadow-[0_0_30px_rgba(220,38,38,0.4)]">
            I'm Ready →
          </Link>
        </div>
      </section>

      <Footer />

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
