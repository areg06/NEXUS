import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Loader2, Hexagon } from 'lucide-react';

export function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { signIn, signUp } = useAuthStore();

  const validateUsername = (val: string) => {
    if (val.length < 3 || val.length > 20) return false;
    return /^[a-zA-Z0-9_]+$/.test(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!isLogin) {
      if (!validateUsername(username)) {
        setError('Username must be 3-20 characters and contain only letters, numbers, and underscores.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
    }

    setIsLoading(true);
    
    try {
      let res;
      if (isLogin) {
        res = await signIn(email, password);
      } else {
        res = await signUp(email, password, username);
      }
      
      if (res?.error) {
        setError(res.error.message);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      width: '100vw', height: '100vh',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#0a0a0f', color: '#e2e8f0', fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Hexagon size={36} color="#4f46e5" />
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, letterSpacing: '0.05em' }}>PROJECT NEXUS</h1>
      </div>

      <div style={{
        width: '100%', maxWidth: '24rem', backgroundColor: '#111120', padding: '2rem',
        borderRadius: '16px', border: '1px solid #1e1e2e',
        boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
      }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #1e1e2e', paddingBottom: '0.5rem' }}>
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setError(''); }}
            style={{ 
              flex: 1, padding: '0.5rem', background: 'none', border: 'none', 
              color: isLogin ? '#fff' : '#64748b', fontWeight: isLogin ? 700 : 500, cursor: 'pointer',
              borderBottom: isLogin ? '2px solid #4f46e5' : '2px solid transparent',
              marginBottom: '-0.5rem', transition: 'color 0.2s'
            }}
          >
            Sign In
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setError(''); }}
            style={{ 
              flex: 1, padding: '0.5rem', background: 'none', border: 'none', 
              color: !isLogin ? '#fff' : '#64748b', fontWeight: !isLogin ? 700 : 500, cursor: 'pointer',
              borderBottom: !isLogin ? '2px solid #4f46e5' : '2px solid transparent',
              marginBottom: '-0.5rem', transition: 'color 0.2s'
            }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.05em' }}>USERNAME</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="nexus_user"
                required={!isLogin}
                style={{ 
                  padding: '0.75rem', borderRadius: '8px', border: '1px solid #1e1e2e', 
                  backgroundColor: '#0a0a0f', color: '#fff', outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
                onBlur={(e) => e.target.style.borderColor = '#1e1e2e'}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.05em' }}>EMAIL ADDRESS</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={{ 
                padding: '0.75rem', borderRadius: '8px', border: '1px solid #1e1e2e', 
                backgroundColor: '#0a0a0f', color: '#fff', outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
              onBlur={(e) => e.target.style.borderColor = '#1e1e2e'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.05em' }}>PASSWORD</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isLogin ? "••••••••" : "Min 8 characters"}
              required
              style={{ 
                padding: '0.75rem', borderRadius: '8px', border: '1px solid #1e1e2e', 
                backgroundColor: '#0a0a0f', color: '#fff', outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
              onBlur={(e) => e.target.style.borderColor = '#1e1e2e'}
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            style={{ 
              marginTop: '0.5rem', padding: '0.85rem', borderRadius: '8px', border: 'none', 
              backgroundColor: '#4f46e5', color: '#fff', fontWeight: 700, fontSize: '0.95rem',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem',
              opacity: isLoading ? 0.7 : 1, transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => { if (!isLoading) e.currentTarget.style.backgroundColor = '#6366f1'; }}
            onMouseOut={(e) => { if (!isLoading) e.currentTarget.style.backgroundColor = '#4f46e5'; }}
          >
            {isLoading && <Loader2 size={18} className="animate-spin" />}
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>

          {error && (
            <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'center', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '6px' }}>
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
