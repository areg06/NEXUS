import { Navbar } from '../components/ui/Navbar';
import { Footer } from '../components/ui/Footer';

export default function TermsPage() {
  return (
    <div className="bg-[#07070f] min-h-screen text-slate-300 font-sans bg-grain selection:bg-indigo-500/30">
      <Navbar />

      <main className="max-w-2xl mx-auto px-6 py-24 relative z-10">
        <header className="mb-16 border-b border-slate-800/50 pb-8">
          <div className="text-indigo-500 font-mono text-sm tracking-widest uppercase mb-4">
            Legal
          </div>
          <h1 className="font-space text-3xl md:text-5xl font-bold text-white mb-4">
            Terms of Service
          </h1>
          <p className="text-slate-500 font-mono text-sm">
            Last Updated: May 2026
          </p>
        </header>

        <article className="space-y-12 text-base leading-relaxed text-slate-400">
          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing or using Project Nexus ("the Service"), you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the Service. The Service is an educational platform designed to validate technical skills through rigorous challenges.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">2. The Commitment Rule</h2>
            <p>
              Project Nexus enforces a strict "One Path" commitment rule. By using this service, you acknowledge that abandoning an active learning track will result in the permanent, irrecoverable deletion of all progress associated with that track. We do not provide backups, undos, or restorations for abandoned tracks. This is an intentional feature of the platform.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">3. Account Usage & Integrity</h2>
            <p className="mb-4">
              You are responsible for safeguarding the password that you use to access the Service. You agree not to disclose your password to any third party.
            </p>
            <p>
              You agree not to use automated scripts, bots, or third-party AI tools to bypass or solve the validation challenges. The purpose of Project Nexus is skill validation; circumventing the evaluator defeats the purpose of the platform and may result in account termination.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">4. Data Handling & Storage</h2>
            <p>
              Your progression data is synced to our backend infrastructure (Supabase) to maintain your global state and calculate leaderboard rankings. A local copy may also be cached in your browser's <code>localStorage</code>. By using the Service, you consent to this data collection as required for the Service to function.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">5. No Warranty</h2>
            <p>
              The Service is provided on an "AS IS" and "AS AVAILABLE" basis. Project Nexus makes no warranties, expressed or implied, regarding the accuracy, reliability, or availability of the Service. The educational content and validation AI are provided for learning purposes and may occasionally contain inaccuracies.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">6. Changes to Terms</h2>
            <p>
              We reserve the right to modify or replace these Terms at any time. Material changes will be communicated via the platform. Your continued use of the Service after any changes constitutes acceptance of the new Terms.
            </p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
