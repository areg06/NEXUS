import { Navbar } from '../components/ui/Navbar';
import { Footer } from '../components/ui/Footer';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="bg-[#07070f] min-h-screen text-slate-300 font-sans bg-grain selection:bg-indigo-500/30">
      <Navbar />

      <main className="max-w-2xl mx-auto px-6 py-24 md:py-32 relative z-10">
        
        {/* HERO */}
        <header className="mb-24">
          <div className="text-indigo-500 font-mono text-sm tracking-widest uppercase mb-6">
            The Philosophy
          </div>
          <h1 className="font-space text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Why 99% of Self-Learners Fail
          </h1>
          <p className="text-xl md:text-2xl text-slate-400 leading-relaxed font-light">
            And what Project Nexus does differently.
          </p>
        </header>

        {/* BODY SECTIONS */}
        <article className="space-y-24 text-lg leading-relaxed">
          
          {/* Section A */}
          <section>
            <div className="text-slate-500 font-mono text-sm mb-4">I. The Illusion</div>
            <h2 className="font-space text-3xl font-bold text-white mb-6">Reading Is Not Learning</h2>
            <div className="space-y-6">
              <p>
                The modern internet has commoditized information. You can find a tutorial for anything within seconds. Yet, despite this infinite access to knowledge, the completion rate for online courses hovers around 5%. Why? Because we have confused consuming information with acquiring skill.
              </p>
              <p>
                Passive learning is a trap. Watching a four-hour video tutorial creates a powerful illusion of competence. You nod along, the code makes sense, and you feel productive. But the moment you face a blank text editor, you realize you haven't actually learned anything. AI-generated syllabuses and endless roadmaps only exacerbate this problem by giving you an infinite list of things to read, without forcing you to actually use them.
              </p>
              <p>
                Cognitive science is brutally clear on this: the brain does not learn by absorbing information. It learns through <em>retrieval practice</em>. The act of struggling to pull information out of your brain is what cements the neural pathways. Project Nexus forces this struggle. You are given the bare minimum theory required, and then you are immediately forced to prove you understand it before you are allowed to move forward.
              </p>
            </div>
          </section>

          {/* Section B */}
          <section>
            <div className="text-slate-500 font-mono text-sm mb-4">II. The 42 Model</div>
            <h2 className="font-space text-3xl font-bold text-white mb-6">The School With No Teachers</h2>
            <div className="space-y-6">
              <p>
                The inspiration for Project Nexus comes directly from the pedagogy of 42 (like 42 Yerevan) and TUMO Labs. These institutions produce some of the most capable, autonomous engineers in the world—and they do it entirely without teachers, classes, or lectures.
              </p>
              <p>
                Their model relies on a massive, interconnected "galaxy map" of projects. Students must conquer nodes to unlock subsequent paths, relying on peer evaluation and rigorous, automated testing to pass. If your code fails a single edge case, you fail the project. It is frustrating, difficult, and profoundly effective.
              </p>
              <p>
                Project Nexus adapts this philosophy for the solo learner across any skill domain. By structuring learning as a strict dependency graph, you cannot skip the hard parts. You cannot fast-forward the video. You must either solve the node, or you stop progressing.
              </p>
            </div>
          </section>

          {/* Section C */}
          <section>
            <div className="text-slate-500 font-mono text-sm mb-4">III. The Commitment Rule</div>
            <h2 className="font-space text-3xl font-bold text-white mb-6">Grit Is a Feature, Not a Bug</h2>
            <div className="space-y-6">
              <p>
                When you sign up for Project Nexus, you are forced to make a choice. You can only pursue one professional track at a time. If you decide to switch tracks, you must press the "Give Up Track" button. Doing so will permanently, irreversibly delete all of your progress on your current path.
              </p>
              <p>
                In a world obsessed with optionality, this feels hostile. It is meant to. Optionality kills depth. When things get difficult, the easiest thing to do is pivot to a new, shiny topic. The reset mechanic forces real commitment. It ensures that when you hit the inevitable wall of difficulty, the pain of losing your hard-earned progress outweighs the desire to quit. Grit is engineered into the system.
              </p>
            </div>
          </section>

          {/* Section D */}
          <section>
            <div className="text-slate-500 font-mono text-sm mb-4">IV. The Validation Engine</div>
            <h2 className="font-space text-3xl font-bold text-white mb-6">An Unyielding Evaluator</h2>
            <div className="space-y-6">
              <p>
                Multiple-choice questions are useless. They test recognition, not recall. To genuinely validate skill, an evaluator must be able to read and understand open-ended reasoning, code implementations, and architectural decisions.
              </p>
              <p>
                Project Nexus utilizes a hybrid validation engine. For concrete facts, it uses strict deterministic checking (regex, exact matches). For complex, open-ended challenges, it securely proxies your answer to a strictly-prompted AI evaluator (Google Gemini 2.5 Flash). The AI evaluates your answer against hidden criteria. It will not give you the answer. It will simply tell you if you passed, and if not, exactly where your logic failed. The system never lowers the bar—it only adjusts the feedback.
              </p>
            </div>
          </section>

        </article>

        {/* CTA BLOCK */}
        <div className="mt-32 pt-16 border-t border-slate-800/50 text-center">
          <h2 className="font-space text-2xl md:text-3xl font-bold text-white mb-8">
            Ready to prove what you know?
          </h2>
          <Link
            to="/register"
            className="inline-block px-8 py-4 bg-[#6366f1] text-white font-semibold rounded-lg hover:bg-indigo-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)]"
          >
            Start Your Track →
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
