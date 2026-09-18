import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { handleImageError } from '../../utils/imageUtils';
import { MapPin, Star, Clock, CheckCircle2, Calendar, CreditCard, Share2, Plus, Trash2, ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-react';

export const VenueDetails = ({ venueId, onBack, onNavigateTab }) => {
  const { venues, courts, addBooking, setActiveSplitModalBooking, showToast } = useApp();

  const venue = venues.find(v => v.id === venueId);
  const venueCourts = courts.filter(c => c.venueId === venueId);

  const [selectedCourtId, setSelectedCourtId] = useState(venueCourts[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState('2026-09-22');
  const [selectedSlot, setSelectedSlot] = useState('18:00 - 19:00');

  // Interactive Photo Modal Lightbox state
  const [activePhotoModalIndex, setActivePhotoModalIndex] = useState(null);

  // Split-Pay state
  const [isSplitPayEnabled, setIsSplitPayEnabled] = useState(false);
  const [teammates, setTeammates] = useState(['sam@example.com']);
  const [newEmail, setNewEmail] = useState('');

  if (!venue) {
    return (
      <div className="container" style={{ paddingTop: '4rem', textAlign: 'center' }}>
        <h3>Venue not found</h3>
        <button onClick={onBack} className="btn btn-secondary" style={{ marginTop: '1rem' }}>Go Back</button>
      </div>
    );
  }

  const activeCourt = venueCourts.find(c => c.id === selectedCourtId) || venueCourts[0];
  const pricePerHour = activeCourt ? activeCourt.pricePerHour : venue.startingPrice;
  
  const timeSlots = [
    '06:00 - 07:00', '07:00 - 08:00', '08:00 - 09:00', '17:00 - 18:00',
    '18:00 - 19:00', '19:00 - 20:00', '20:00 - 21:00', '21:00 - 22:00'
  ];

  const handleAddTeammate = () => {
    if (!newEmail || !newEmail.includes('@')) {
      showToast('Please enter a valid teammate email address.', 'error');
      return;
    }
    setTeammates(prev => [...prev, newEmail]);
    setNewEmail('');
  };

  const handleRemoveTeammate = (index) => {
    setTeammates(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleConfirmBooking = () => {
    try {
      const created = addBooking({
        venueId: venue.id,
        venueName: venue.name,
        courtName: activeCourt ? activeCourt.name : 'Court 1',
        sport: activeCourt ? activeCourt.sport : venue.sports[0],
        date: selectedDate,
        timeSlot: selectedSlot,
        totalPrice: pricePerHour,
        splitPay: isSplitPayEnabled,
        splitEmails: isSplitPayEnabled ? teammates : []
      });

      if (isSplitPayEnabled) {
        setActiveSplitModalBooking(created);
      }

      onNavigateTab('bookings');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const perPersonShare = isSplitPayEnabled ? (pricePerHour / (teammates.length + 1)).toFixed(2) : pricePerHour.toFixed(2);

  return (
    <div className="container animate-fade" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <button onClick={onBack} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Venues
      </button>

      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              {venue.sports.map(s => (
                <span key={s} className="badge badge-emerald">{s}</span>
              ))}
            </div>
            <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>{venue.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <MapPin size={16} style={{ color: 'var(--accent-primary)' }} /> {venue.address}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#f59e0b' }}>
                <Star size={16} fill="#f59e0b" /> {venue.rating} ({venue.reviewsCount} reviews)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Clock size={16} style={{ color: 'var(--accent-cyan)' }} /> {venue.operatingHours}
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Court Rate</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-mint)' }}>
              ${pricePerHour} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 400 }}>/ hour</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Details & Photos + Booking Matrix */}
      <div className="grid-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Photo Gallery Grid */}
          <div className="glass-panel" style={{ padding: '1.2rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Photo Gallery (Click to Expand)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.8rem' }}>
              {venue.photos.map((p, idx) => (
                <img
                  key={idx}
                  src={p}
                  alt={`venue photo ${idx}`}
                  onError={(e) => handleImageError(e, venue.sports[0])}
                  onClick={() => setActivePhotoModalIndex(idx)}
                  style={{
                    width: '100%',
                    height: '140px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease',
                    background: '#0f172a'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Description & Amenities */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.8rem' }}>About this Venue</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              {venue.description}
            </p>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.8rem' }}>Amenities Offered</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.8rem' }}>
              {venue.amenities.map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: '#fff' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} /> {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Court Booking Matrix */}
        <div className="glass-panel" style={{ padding: '1.5rem', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={20} style={{ color: 'var(--accent-primary)' }} /> Book a Court
          </h3>

          <div className="form-group">
            <label className="form-label">Select Court</label>
            <select
              className="form-select"
              value={selectedCourtId}
              onChange={(e) => setSelectedCourtId(e.target.value)}
            >
              {venueCourts.map(c => (
                <option key={c.id} value={c.id}>{c.name} (${c.pricePerHour}/hr)</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Booking Date</label>
            <input
              type="date"
              className="form-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Select Available Time Slot</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
              {timeSlots.map(slot => {
                const isBlocked = activeCourt?.blockedSlots?.includes(slot);
                const isSelected = selectedSlot === slot;

                return (
                  <button
                    key={slot}
                    disabled={isBlocked}
                    onClick={() => setSelectedSlot(slot)}
                    className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      fontSize: '0.78rem',
                      opacity: isBlocked ? 0.4 : 1,
                      textDecoration: isBlocked ? 'line-through' : 'none'
                    }}
                  >
                    {slot} {isBlocked && '(Maint)'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split-Pay Feature Section */}
          <div style={{
            background: 'rgba(6, 182, 212, 0.08)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            margin: '1.5rem 0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#67e8f9', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Share2 size={16} /> Enable Split-Pay Checkout
              </span>
              <input
                type="checkbox"
                checked={isSplitPayEnabled}
                onChange={(e) => setIsSplitPayEnabled(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
              />
            </div>

            {isSplitPayEnabled && (
              <div style={{ marginTop: '0.8rem' }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  Add your teammates' emails. We will generate shareable payment links for their fraction!
                </p>

                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.6rem' }}>
                  <input
                    type="email"
                    placeholder="teammate@example.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '0.4rem 0.6rem' }}
                  />
                  <button onClick={handleAddTeammate} type="button" className="btn btn-accent btn-sm">
                    <Plus size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  {teammates.map((tm, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.3)', padding: '0.3rem 0.6rem', borderRadius: '4px', fontSize: '0.78rem' }}>
                      <span>{tm}</span>
                      <button onClick={() => handleRemoveTeammate(idx)} style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Price Calculation Summary */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {isSplitPayEnabled ? 'Your Split Share:' : 'Total Price:'}
            </span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-mint)' }}>
              ${perPersonShare}
            </span>
          </div>

          <button onClick={handleConfirmBooking} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
            <CreditCard size={18} /> Confirm & Simulate Payment
          </button>
        </div>
      </div>

      {/* FULLSCREEN PHOTO LIGHTBOX MODAL */}
      {activePhotoModalIndex !== null && (
        <div className="modal-overlay">
          <div style={{ position: 'relative', maxWidth: '800px', width: '90%' }}>
            <button
              onClick={() => setActivePhotoModalIndex(null)}
              style={{
                position: 'absolute',
                top: '-2.5rem',
                right: 0,
                background: 'none',
                border: 'none',
                color: '#fff',
                cursor: 'pointer'
              }}
            >
              <X size={28} />
            </button>

            <img
              src={venue.photos[activePhotoModalIndex]}
              alt="fullscreen venue photo"
              onError={(e) => handleImageError(e, venue.sports[0])}
              style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 'var(--radius-lg)' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
