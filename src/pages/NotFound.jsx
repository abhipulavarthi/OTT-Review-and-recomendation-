import { Link, useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';

export default function NotFound() {
    const location = useLocation();
    return (
        <div className="page-transition" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '60vh', gap: '2rem' }}>
            <Construction size={64} color="var(--primary)" className="glow-effect" />
            <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Module in Development</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '2rem' }}>
                    The <span style={{ color: 'var(--secondary)' }}>{location.pathname}</span> intelligence module is currently being trained.
                </p>
                <Link to="/" className="btn-primary" style={{ display: 'inline-flex', padding: '12px 24px', background: 'var(--primary)', color: 'white', borderRadius: 'var(--radius-md)' }}>
                    Return to Dashboard
                </Link>
            </div>
        </div>
    );
}
