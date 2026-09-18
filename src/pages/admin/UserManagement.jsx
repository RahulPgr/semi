import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Search, Ban, CheckCircle2, History, X, Shield, Calendar } from 'lucide-react';

export const UserManagement = () => {
  const { users, bookings, toggleUserBan } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUserHistory, setSelectedUserHistory] = useState(null);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getUserBookings = (userId, email) => {
    return bookings.filter(b => b.userId === userId || b.userEmail === email);
  };

  return (
    <div className="container animate-fade" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', margin: 0 }}>User & Facility Owner Directory</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
            Manage platform accounts, enforce ban/unban status, and view customer booking histories
          </p>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '240px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.4rem' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>

          <select
            className="form-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="All">All Roles</option>
            <option value="User">User / Player</option>
            <option value="Facility Owner">Facility Owner</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
      </div>

      {/* User Table Card List */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredUsers.map(user => {
            const history = getUserBookings(user.id, user.email);
            const isBanned = user.status === 'Banned';

            return (
              <div
                key={user.id}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem 1.4rem',
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img
                    src={user.avatar}
                    alt={user.name}
                    style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover' }}
                  />

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <h4 style={{ fontSize: '1.1rem', margin: 0 }}>{user.name}</h4>
                      <span className={`badge ${
                        user.role === 'Admin' ? 'badge-purple' : user.role === 'Facility Owner' ? 'badge-cyan' : 'badge-emerald'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {user.role}
                      </span>
                      <span className={`badge ${isBanned ? 'badge-danger' : 'badge-emerald'}`} style={{ fontSize: '0.65rem' }}>
                        {user.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {user.email} • {user.phone || 'Phone N/A'} • <strong>{history.length} Bookings</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button
                    onClick={() => setSelectedUserHistory(user)}
                    className="btn btn-secondary btn-sm"
                  >
                    <History size={14} /> Booking History ({history.length})
                  </button>

                  {user.role !== 'Admin' && (
                    <button
                      onClick={() => toggleUserBan(user.id)}
                      className={`btn btn-sm ${isBanned ? 'btn-primary' : 'btn-outline-danger'}`}
                    >
                      {isBanned ? <CheckCircle2 size={14} /> : <Ban size={14} />}
                      {isBanned ? 'Unban Account' : 'Ban User'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* USER BOOKING HISTORY INSPECTION MODAL */}
      {selectedUserHistory && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade" style={{ maxWidth: '600px' }}>
            <button onClick={() => setSelectedUserHistory(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.2rem' }}>Booking History for {selectedUserHistory.name}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{selectedUserHistory.email}</p>

            {getUserBookings(selectedUserHistory.id, selectedUserHistory.email).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No booking records found for this user.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', maxHeight: '350px', overflowY: 'auto' }}>
                {getUserBookings(selectedUserHistory.id, selectedUserHistory.email).map(b => (
                  <div key={b.id} style={{ background: 'rgba(10,15,26,0.6)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>{b.venueName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.courtName} • {b.date} ({b.timeSlot})</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-light)' }}>${b.totalPrice}</div>
                      <span className="badge badge-emerald" style={{ fontSize: '0.6rem' }}>{b.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
