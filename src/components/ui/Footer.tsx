import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer style={{ borderTop: '1px solid #1e1e2e', padding: '4rem 2rem', background: '#07070f' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2rem' }}>
          <div>
            <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.25rem', color: '#f8fafc', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
              NEXUS
            </div>
            <div style={{ color: '#64748b', fontSize: '0.9rem' }}>A skill validation engine.</div>
          </div>

          <div style={{ display: 'flex', gap: '2rem' }}>
            <Link to="/about" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem' }}>About</Link>
            <Link to="/leaderboard" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem' }}>Leaderboard</Link>
            <a href="#" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem' }}>Terms</a>
            <a href="#" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem' }}>Privacy</a>
          </div>

          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Built with determination.
          </div>
        </div>

        <div style={{ borderTop: '1px solid #1e1e2e', paddingTop: '2rem', textAlign: 'center', color: '#475569', fontSize: '0.8rem' }}>
          &copy; {new Date().getFullYear()} Project Nexus. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
