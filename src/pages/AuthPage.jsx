import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Zap, Mail, Lock, User, Shield, Store, Sparkles, ArrowRight } from 'lucide-react';

export const AuthPage = () => {
  const { login, startRegistration, showToast } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('User');
  const [avatar, setAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80');

  const avatarOptions = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      if (isSignUp) {
        if (!fullName || !email || !password) {
          showToast('Please fill in all required fields.', 'error');
          return;
        }
        startRegistration({ name: fullName, email, password, role, avatar });
      } else {
        login(email, password);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const fillDemoUser = (roleType) => {
    if (roleType === 'User') {
      setEmail('alex@example.com');
      setPassword('password123');
    } else if (roleType === 'Facility Owner') {
      setEmail('owner@apex-sports.com');
      setPassword('password123');
    } else if (roleType === 'Admin') {
      setEmail('admin@quickcourt.com');
      setPassword('password123');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '4rem', display: 'flex', justifyContent: 'center' }}>
      <div className="glass-panel animate-fade" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}>
        {/* Header Branding */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            color: '#000',
            margin: '0 auto 1rem auto',
            boxShadow: '0 0 25px rgba(16, 185, 129, 0.4)'
          }}>
            <Zap size={32} strokeWidth={2.5} />
          </div>
          <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{isSignUp ? 'Create QuickCourt Account' : 'Welcome Back'}</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            {isSignUp ? 'Join open matches, book courts & split pay' : 'Sign in to access your bookings & facilities'}
          </p>
        </div>

        {/* Demo One-Click Login Bar */}
        {!isSignUp && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '0.8rem',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
              <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} /> Quick Demo One-Click Autofill:
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
              <button onClick={() => fillDemoUser('User')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.72rem' }}>
                <User size={12} /> Player
              </button>
              <button onClick={() => fillDemoUser('Facility Owner')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.72rem' }}>
                <Store size={12} /> Owner
              </button>
              <button onClick={() => fillDemoUser('Admin')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.72rem' }}>
                <Shield size={12} /> Admin
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Alex Rivera"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Select Account Role</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setRole('User')}
                    className={`btn ${role === 'User' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                  >
                    User / Player
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('Facility Owner')}
                    className={`btn ${role === 'Facility Owner' ? 'btn-accent' : 'btn-secondary'}`}
                    style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                  >
                    Facility Owner
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('Admin')}
                    className={`btn ${role === 'Admin' ? 'badge-purple' : 'btn-secondary'}`}
                    style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                  >
                    Admin
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Choose Avatar</label>
                <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
                  {avatarOptions.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt="avatar option"
                      onClick={() => setAvatar(url)}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        border: avatar === url ? '3px solid var(--accent-primary)' : '2px solid transparent',
                        transform: avatar === url ? 'scale(1.1)' : 'scale(1)',
                        transition: 'all 0.2s ease'
                      }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '1rem' }}>
            {isSignUp ? 'Proceed to OTP Verification' : 'Sign In'} <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: 700, cursor: 'pointer' }}
          >
            {isSignUp ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
