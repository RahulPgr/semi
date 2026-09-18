import React from 'react';
import { useApp } from '../context/AppContext';
import { Zap, Shield, Store, User, Users, Calendar, LogOut } from 'lucide-react';

/**
 * Navbar Component
 * High-contrast top header navigation bar with clear tab styling and role switcher.
 */
export const Navbar = ({ activeTab, setActiveTab }) => {
  const { currentUser, switchRole, logout } = useApp();

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(9, 13, 22, 0.95)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-color)',
    }}>
      <div style={{
        background: 'linear-gradient(90deg, #1e1b4b 0%, #0f172a 50%, #064e3b 100%)',
        padding: '0.4rem 1rem',
        fontSize: '0.8rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        borderBottom: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            onClick={() => switchRole('User')}
            className={`btn btn-sm ${currentUser?.role === 'User' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.2rem 0.65rem', fontSize: '0.75rem' }}
          >
            <User size={12} /> User Role
          </button>

          <button
            onClick={() => switchRole('Facility Owner')}
            className={`btn btn-sm ${currentUser?.role === 'Facility Owner' ? 'btn-accent' : 'btn-secondary'}`}
            style={{ padding: '0.2rem 0.65rem', fontSize: '0.75rem' }}
          >
            <Store size={12} /> Owner Role
          </button>

          <button
            onClick={() => switchRole('Admin')}
            className={`btn btn-sm ${currentUser?.role === 'Admin' ? 'badge-purple' : 'btn-secondary'}`}
            style={{ padding: '0.2rem 0.65rem', fontSize: '0.75rem' }}
          >
            <Shield size={12} /> Admin Role
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('home')} 
          style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-emerald) 100%)',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            color: '#ffffff',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)'
          }}>
            <Zap size={24} strokeWidth={2.5} />
          </div>

          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, lineHeight: 1 }}>
              Quick<span style={{ color: 'var(--accent-light)' }}>Court</span>
            </h2>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-subtle)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Sports Booking & Community
            </span>
          </div>
        </div>

        {/* Dynamic Navigation Links (HIGH CONTRAST ACTIVE VS INACTIVE TABS) */}
        <nav style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          {currentUser?.role === 'User' && (
            <>
              <button 
                onClick={() => setActiveTab('home')}
                className={`nav-tab ${activeTab === 'home' ? 'nav-tab-active' : ''}`}
              >
                Explore Venues
              </button>

              <button 
                onClick={() => setActiveTab('matchmaking')}
                className={`nav-tab ${activeTab === 'matchmaking' ? 'nav-tab-active-cyan' : ''}`}
              >
                <Users size={16} /> Join a Game (Solo)
              </button>

              <button 
                onClick={() => setActiveTab('bookings')}
                className={`nav-tab ${activeTab === 'bookings' ? 'nav-tab-active-emerald' : ''}`}
              >
                <Calendar size={16} /> My Bookings
              </button>
            </>
          )}

          {currentUser?.role === 'Facility Owner' && (
            <>
              <button 
                onClick={() => setActiveTab('owner-dashboard')}
                className={`nav-tab ${activeTab === 'owner-dashboard' ? 'nav-tab-active' : ''}`}
              >
                <Store size={16} /> Facility Management
              </button>

              <button 
                onClick={() => setActiveTab('owner-bookings')}
                className={`nav-tab ${activeTab === 'owner-bookings' ? 'nav-tab-active-emerald' : ''}`}
              >
                <Calendar size={16} /> Court Bookings
              </button>
            </>
          )}

          {currentUser?.role === 'Admin' && (
            <>
              <button 
                onClick={() => setActiveTab('admin-dashboard')}
                className={`nav-tab ${activeTab === 'admin-dashboard' ? 'nav-tab-active' : ''}`}
              >
                <Shield size={16} /> Approvals & Overview
              </button>

              <button 
                onClick={() => setActiveTab('user-management')}
                className={`nav-tab ${activeTab === 'user-management' ? 'nav-tab-active-emerald' : ''}`}
              >
                <Users size={16} /> User Management
              </button>
            </>
          )}
        </nav>

        {/* User Profile Badge & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div 
                onClick={() => setActiveTab('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.35rem 0.75rem',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
              >
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser.name}
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>{currentUser.name}</div>
                  <span className={`badge ${
                    currentUser.role === 'Admin' ? 'badge-purple' : currentUser.role === 'Facility Owner' ? 'badge-cyan' : 'badge-emerald'
                  }`} style={{ fontSize: '0.62rem', padding: '0.08rem 0.4rem' }}>
                    {currentUser.role}
                  </span>
                </div>
              </div>

              <button 
                onClick={logout} 
                className="btn btn-secondary btn-sm"
                title="Sign Out"
                style={{ padding: '0.5rem' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setActiveTab('auth')} 
              className="btn btn-primary"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
