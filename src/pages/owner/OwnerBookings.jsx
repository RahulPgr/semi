import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar, Clock, User, CheckCircle2, Search } from 'lucide-react';

export const OwnerBookings = () => {
  const { bookings, venues, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const ownerVenueIds = venues.filter(v => v.ownerId === currentUser?.id || currentUser?.role === 'Admin').map(v => v.id);
  const ownerBookingsList = bookings.filter(b => ownerVenueIds.includes(b.venueId) || currentUser?.role === 'Admin');

  const filtered = ownerBookingsList.filter(b => 
    b.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.venueName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.courtName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container animate-fade" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', margin: 0 }}>Customer Court Bookings Overview</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
            Live feed of reservations made at your sports facilities
          </p>
        </div>

        <div style={{ position: 'relative', width: '280px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Filter by customer name or court..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.4rem' }}
          />
          <Search size={16} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
          <Calendar size={40} style={{ color: 'var(--text-subtle)', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>No customer bookings recorded yet.</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(booking => (
            <div key={booking.id} className="glass-panel" style={{ padding: '1.2rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: 'rgba(6, 182, 212, 0.15)',
                  color: 'var(--accent-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'center'
                }}>
                  <User size={20} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <h4 style={{ fontSize: '1.1rem', margin: 0 }}>{booking.userName}</h4>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>({booking.userEmail})</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    <strong>{booking.venueName}</strong> • {booking.courtName} ({booking.sport})
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={13} style={{ color: 'var(--accent-primary)' }} /> {booking.date}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={13} style={{ color: 'var(--accent-secondary)' }} /> {booking.timeSlot}
                  </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-light)' }}>
                    ${booking.totalPrice.toFixed(2)}
                  </div>
                  <span className={`badge ${
                    booking.status === 'Confirmed' ? 'badge-emerald' : booking.status === 'Completed' ? 'badge-cyan' : 'badge-danger'
                  }`} style={{ fontSize: '0.65rem' }}>
                    {booking.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
