import { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useRoadmapStore } from '../store/useRoadmapStore';
import { AuthLeftPanel } from '../components/auth/AuthLeftPanel';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

const TRACK_NAMES: Record<string, string> = {
  frontend: "Frontend Developer",
  backend: "Backend Developer",
  uiux: "UI/UX Designer",
};

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const trackId = searchParams.get('track');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const signUp = useAuthStore((s) => s.signUp);
  const commitToRoadmap = useRoadmapStore((s) => s.commitToRoadmap);
  const navigate = useNavigate();

  // Username validation: 3-20 chars, alphanumeric + underscore
  const isUsernameValid = useMemo(() => {
    if (!username) return null;
    return username.length >= 3 && username.length <= 20 && /^[a-zA-Z0-9_]+$/.test(username);
  }, [username]);

  // Password strength
  const passStrength = useMemo(() => {
    if (!password) return { label: '', color: 'bg-transparent', width: 'w-0' };
    if (password.length < 6) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/3' };
    if (password.length < 10 && !/\d/.test(password)) return { label: 'Medium', color: 'bg-yellow-500', width: 'w-2/3' };
    if (password.length < 8) return { label: 'Medium', color: 'bg-yellow-500', width: 'w-2/3' };
    return { label: 'Strong', color: 'bg-green-500', width: 'w-full' };
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password || !username) {
      setError('Please fill in all fields.');
      return;
    }

    if (isUsernameValid === false) {
      setError('Username must be 3-20 characters and contain only letters, numbers, or underscores.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    
    setLoading(true);
    const { error: signUpError } = await signUp(email, password, username);
    
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }
    
    // On success
    if (trackId && TRACK_NAMES[trackId]) {
      await commitToRoadmap(trackId);
      setLoading(false);
      navigate('/map');
    } else {
      setLoading(false);
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#07070f] font-sans text-slate-200">
      
      <AuthLeftPanel />

      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 relative z-10 bg-grain py-12">
        
        {/* Mobile-only logo */}
        <div className="lg:hidden font-monospace font-bold text-2xl tracking-widest text-indigo-500 mb-8">
          NEXUS
        </div>

        <div className="max-w-md w-full mx-auto lg:mx-0">
          
          {trackId && TRACK_NAMES[trackId] && (
            <div className="mb-8 p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 text-sm">
              You're about to commit to <strong>{TRACK_NAMES[trackId]}</strong>. Create your account to begin.
            </div>
          )}

          <h1 className="font-space text-3xl md:text-4xl font-bold text-white mb-2">Begin your track.</h1>
          <p className="text-slate-400 mb-8">Create an account to save your progress.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Username</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0a0a14] border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors pr-10"
                  placeholder="hacker_99"
                />
                {isUsernameValid !== null && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {isUsernameValid ? (
                      <CheckCircle2 size={18} className="text-green-500" />
                    ) : (
                      <XCircle size={18} className="text-red-500" />
                    )}
                  </div>
                )}
              </div>
            </div>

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
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${passStrength.color} ${passStrength.width} transition-all duration-300`} />
                </div>
                <span className="text-[10px] uppercase font-mono text-slate-500 w-12 text-right">
                  {passStrength.label}
                </span>
              </div>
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
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Create Account & Begin"}
            </button>
          </form>

          <div className="mt-8 text-center lg:text-left">
            <Link to="/login" className="text-slate-400 hover:text-indigo-400 text-sm transition-colors">
              Already have an account? Sign in <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
