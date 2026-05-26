import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { AuthLeftPanel } from '../components/auth/AuthLeftPanel';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const signIn = useAuthStore((s) => s.signIn);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    
    setLoading(true);
    const { error: signInError } = await signIn(email, password);
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#07070f] font-sans text-slate-200">
      
      <AuthLeftPanel />

      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 relative z-10 bg-grain">
        
        {/* Mobile-only logo */}
        <div className="lg:hidden font-monospace font-bold text-2xl tracking-widest text-indigo-500 mb-12">
          NEXUS
        </div>

        <div className="max-w-md w-full mx-auto lg:mx-0">
          <h1 className="font-space text-3xl md:text-4xl font-bold text-white mb-2">Welcome back.</h1>
          <p className="text-slate-400 mb-8">Access your active track and continue validation.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0a0a14] border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="you@example.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0a0a14] border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-950/30 p-3 rounded-lg border border-red-900/50">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-[#6366f1] text-white font-bold rounded-lg hover:bg-indigo-500 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(99,102,241,0.2)]"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Sign In"}
            </button>
          </form>

          <div className="mt-8 text-center lg:text-left">
            <Link to="/register" className="text-slate-400 hover:text-indigo-400 text-sm transition-colors">
              No account? Start your journey <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
