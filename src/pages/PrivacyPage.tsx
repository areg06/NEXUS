import { Navbar } from '../components/ui/Navbar';
import { Footer } from '../components/ui/Footer';
import { Link } from 'react-router-dom';

export default function PrivacyPage() {
  return (
    <div className="bg-[#07070f] min-h-screen text-slate-300 font-sans bg-grain selection:bg-indigo-500/30">
      <Navbar />

      <main className="max-w-2xl mx-auto px-6 py-24 relative z-10">
        <header className="mb-16 border-b border-slate-800/50 pb-8">
          <div className="text-indigo-500 font-mono text-sm tracking-widest uppercase mb-4">
            Legal
          </div>
          <h1 className="font-space text-3xl md:text-5xl font-bold text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-slate-500 font-mono text-sm">
            Last Updated: May 2026
          </p>
        </header>

        <article className="space-y-12 text-base leading-relaxed text-slate-400">
          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">1. Information We Collect</h2>
            <p className="mb-4">
              Project Nexus collects the minimum amount of information necessary to provide you with our skill validation services. When you register for an account, we collect:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-400">
              <li>Your email address (for authentication and communication).</li>
              <li>A username (displayed publicly on the global leaderboard).</li>
              <li>Your learning progress data (active tracks, completed nodes, and challenge attempts).</li>
            </ul>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">2. How We Store Your Data</h2>
            <p>
              Your personal information and progress data are securely stored using our backend provider, Supabase. Supabase employs industry-standard security measures, including encryption at rest and in transit. In addition to cloud storage, we may cache portions of your learning progress in your browser's local storage to improve performance and offline resilience.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">3. Data Usage & Third Parties</h2>
            <p className="mb-4">
              We use your data solely to operate, maintain, and improve Project Nexus. This includes populating the global leaderboard, tracking your track commitment, and verifying challenge completions.
            </p>
            <p>
              <strong>We do not sell your personal information.</strong> We do not share your email address with third-party marketers. Your challenge submissions may be passed to the Gemini AI API for evaluation, but these transmissions contain no personally identifiable information.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">4. Account Deletion</h2>
            <p>
              You have the right to request the deletion of your account and all associated data at any time. To request account deletion, please contact support or use the account management features within your dashboard (if available). Upon deletion, your email, username, and progress history will be permanently erased from our active databases.
            </p>
          </section>

          <section>
            <h2 className="font-space text-2xl font-bold text-white mb-4">5. Contact Us</h2>
            <p>
              If you have any questions or concerns about this Privacy Policy or how your data is handled, please reach out to us at{' '}
              <a href="mailto:privacy@projectnexus.dev" className="text-indigo-400 hover:text-indigo-300">
                privacy@projectnexus.dev
              </a>.
            </p>
          </section>
        </article>

        <div className="mt-16 pt-8 border-t border-slate-800/50">
          <Link to="/terms" className="text-sm text-slate-500 hover:text-indigo-400 transition-colors">
            Read our Terms of Service →
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
