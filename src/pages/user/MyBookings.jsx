import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar, Clock, MapPin, Share2, AlertCircle, XCircle, CheckCircle, Navigation } from 'lucide-react';

export const MyBookings = () => {
  const { bookings, currentUser, cancelBooking, setActiveSplitModalBooking } = useApp();
  const [filterStatus, setFilterStatus] = useState('All');

  const userBookings = bookings.filter(b => b.userId === currentUser?.id || b.userEmail === currentUser?.email);

  const filteredBookings = userBookings.filter(b => {
    if (filterStatus === 'All') return true;
    return b.status === filterStatus;
  });

  return (
    <div className="container animate-fade" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', margin: 0 }}>My Court Bookings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
            Manage upcoming reservations, split payments with teammates, or review past games
          </p>
        </div>

        {/* Filter Status */}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {['All', 'Confirmed', 'Completed', 'Cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`btn btn-sm ${filterStatus === status ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem' }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
          <Calendar size={40} style={{ color: 'var(--text-subtle)', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>No bookings found under this filter.</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {filteredBookings.map(booking => {
            const isFuture = booking.status === 'Confirmed';
            const pendingSplitCount = booking.splitPlayers?.filter(p => p.status !== 'Paid').length || 0;

            return (
              <div key={booking.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
                  <div style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '16px',
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    fontWeight: 800,
                    fontSize: '1.2rem'
                  }}>
                    {booking.sport.charAt(0)}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                      <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{booking.venueName}</h3>
                      <span className={`badge ${
                        booking.status === 'Confirmed' ? 'badge-emerald' : booking.status === 'Cancelled' ? 'badge-danger' : 'badge-purple'
                      }`}>
                        {booking.status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      <span><strong>Court:</strong> {booking.courtName}</span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={14} style={{ color: 'var(--accent-primary)' }} /> {booking.date}
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Clock size={14} style={{ color: 'var(--accent-secondary)' }} /> {booking.timeSlot}
                      </span>
                    </div>

                    {booking.isSplitPay && (
                      <div style={{ marginTop: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#67e8f9' }}>
                        <Share2 size={14} /> Split-Pay Active ({booking.splitPlayers.length} Teammates)
                        {pendingSplitCount > 0 && (
                          <span style={{ color: '#fcd34d', fontWeight: 600 }}>• {pendingSplitCount} Pending Link(s)</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Booking Total</span>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-light)' }}>
                      ${booking.totalPrice.toFixed(2)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {booking.isSplitPay && (
                      <button
                        onClick={() => setActiveSplitModalBooking(booking)}
                        className="btn btn-accent btn-sm"
                      >
                        <Share2 size={14} /> Split-Pay Hub
                      </button>
                    )}

                    {isFuture && (
                      <button
                        onClick={() => cancelBooking(booking.id)}
                        className="btn btn-outline-danger btn-sm"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
