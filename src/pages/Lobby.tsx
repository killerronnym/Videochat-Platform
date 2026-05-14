import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Lobby: React.FC = () => {
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const [roomInput, setRoomInput] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [roomVisibility, setRoomVisibility] = useState('PUBLIC');
  const [roomDuration, setRoomDuration] = useState('never');
  const [rooms, setRooms] = useState<any[]>([]);

  // Admin panel state
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);



  useEffect(() => {
    fetchRooms();
    // If already admin/mod, show the nav button
  }, []);

  const fetchRooms = async () => {
    try {
      const resp = await fetch('/rooms');
      const data = await resp.json();
      setRooms(data);
    } catch (e) {
      console.error('Failed to fetch rooms');
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    if (!user) { navigate('/login'); return; }

    let expiresAt: string | null = null;
    if (roomDuration !== 'never') {
      const date = new Date();
      date.setMinutes(date.getMinutes() + parseInt(roomDuration));
      expiresAt = date.toISOString();
    }

    try {
      const resp = await fetch('/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: roomName, hostId: user.id, password: roomPassword, visibility: roomVisibility, expiresAt }),
      });
      const newRoom = await resp.json();
      navigate(`/room/${newRoom.id}`);
    } catch (e) {
      console.error('Failed to create room');
    }
  };

  const handleJoinRoom = () => {
    if (roomInput.trim()) {
      const id = roomInput.split('/').pop();
      navigate(`/room/${id}`);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);
    try {
      await login(adminEmail, adminPassword);
      // After login, user state updates — check role via localStorage as login updates it
      const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (!savedUser || (savedUser.role !== 'ADMIN' && savedUser.role !== 'MODERATOR')) {
        setAdminError('Kein Zugriff – nur für Admins und Moderatoren.');
        // Logout if wrong role
        logout();
        return;
      }
      setShowAdminPanel(false);
      navigate('/admin');
    } catch (e: any) {
      setAdminError(e?.message || 'Anmeldung fehlgeschlagen');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0 4rem 0', textAlign: 'center' }}>

      {/* ─── Nav ─────────────────────────────────────── */}
      <nav style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1.5rem', padding: '1rem 0', marginBottom: '2rem' }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600 }}>
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span style={{ fontWeight: 500 }}>{user.name || user.email}</span>
            </div>
            <button onClick={() => navigate('/profile')} style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Profil</button>
            {(user.role === 'ADMIN' || (user.role as string) === 'MOD') && (
              <button
                onClick={() => navigate('/admin')}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(168,85,247,0.15)', border: '1px solid var(--primary)', color: 'var(--primary)', borderRadius: '8px', padding: '0.4rem 0.9rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
              >
                🛡️ {user.role === 'ADMIN' ? 'Admin Panel' : 'Mod Panel'}
              </button>
            )}
            <button onClick={logout} style={{ color: '#ef4444', fontWeight: 500 }}>Abmelden</button>
          </>
        ) : (
          <>
            <button onClick={() => navigate('/login')} style={{ color: 'var(--text)', fontWeight: 500, padding: '0.5rem 1rem' }}>Anmelden</button>
            <button onClick={() => navigate('/register')} className="btn-primary" style={{ padding: '0.5rem 1.25rem' }}>Registrieren</button>
          </>
        )}
      </nav>

      {/* ─── Hero ────────────────────────────────────── */}
      <header style={{ marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem', background: 'linear-gradient(to right, var(--primary), #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          VideoChat Platform
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
          Verbinde dich sofort per Video-Link. Einfach, sicher und vollständig mobiloptimiert.
        </p>
      </header>

      {/* ─── Cards ───────────────────────────────────── */}
      <main style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <div className="glass" style={{ padding: '2.5rem', borderRadius: '24px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem' }}>Raum erstellen</h2>
          <p style={{ color: 'var(--text-muted)' }}>Starte einen neuen Raum und lade andere über einen einfachen Link ein.</p>
          <form onSubmit={handleCreateRoom} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input type="text" value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="Name des Raums (z.B. Team-Meeting)" required
              style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text)', outline: 'none' }} />
            <input type="password" value={roomPassword} onChange={e => setRoomPassword(e.target.value)} placeholder="Passwort (optional)"
              style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text)', outline: 'none' }} />
            <select value={roomVisibility} onChange={e => setRoomVisibility(e.target.value)}
              style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text)', outline: 'none', appearance: 'none' }}>
              <option value="PUBLIC">Öffentlich (Sichtbar in der Lobby)</option>
              <option value="PRIVATE">Privat (Nur per Link erreichbar)</option>
            </select>
            <select value={roomDuration} onChange={e => setRoomDuration(e.target.value)}
              style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text)', outline: 'none', appearance: 'none' }}>
              <option value="never">Unbegrenzt gültig</option>
              <option value="30">Gültig für 30 Minuten</option>
              <option value="60">Gültig für 1 Stunde</option>
              <option value="1440">Gültig für 24 Stunden</option>
            </select>
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Raum erstellen &amp; beitreten</button>
          </form>
        </div>

        <div className="glass" style={{ padding: '2.5rem', borderRadius: '24px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem' }}>Raum beitreten</h2>
          <p style={{ color: 'var(--text-muted)' }}>Hast du einen Link erhalten? Gib ihn hier ein oder klicke einfach darauf.</p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" value={roomInput} onChange={e => setRoomInput(e.target.value)} placeholder="Raum-ID oder Link"
              style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text)', outline: 'none' }} />
            <button onClick={handleJoinRoom} className="btn-secondary" disabled={!roomInput.trim()}>Beitreten</button>
          </div>
        </div>
      </main>

      {/* ─── Active Rooms ────────────────────────────── */}
      {rooms.length > 0 && (
        <section style={{ marginTop: '4rem', textAlign: 'left', maxWidth: '800px', margin: '4rem auto 0' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Aktive Räume</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
            {rooms.map(room => (
              <div key={room.id} className="glass" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{room.name}</h3>
                  {room.password && <span title="Passwortgeschützt" style={{ color: 'var(--primary)' }}>🔒</span>}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Host: {room.host?.name || 'Unbekannt'}</p>
                <button onClick={() => navigate(`/room/${room.id}`)}
                  style={{ marginTop: '0.5rem', padding: '0.5rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.85rem', cursor: 'pointer' }}>
                  Beitreten
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── Footer ──────────────────────────────────── */}
      <footer style={{ marginTop: '6rem', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
        <p>© 2026 VideoChat Platform. Mobile-First &amp; Premium Experience.</p>
        {/* Discreet admin entry — small shield icon in footer */}
        <button
          onClick={() => setShowAdminPanel(true)}
          title="Verwaltung"
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', opacity: 0.35, fontSize: '1rem', padding: '0.25rem', transition: 'opacity 0.2s' }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '0.35')}
        >
          🛡️
        </button>
      </footer>

      {/* ─── Admin Login Modal ───────────────────────── */}
      {showAdminPanel && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowAdminPanel(false); }}
        >
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '24px', padding: '2.5rem', width: '100%', maxWidth: '400px', position: 'relative', boxShadow: '0 25px 60px rgba(0,0,0,0.5)' }}>
            {/* Close */}
            <button onClick={() => setShowAdminPanel(false)} style={{ position: 'absolute', top: '1rem', right: '1.25rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}>✕</button>

            {/* Icon + Title */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🛡️</div>
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Verwaltungs-Login</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>Nur für Admins &amp; Moderatoren</p>
            </div>

            <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>E-Mail</label>
                <input
                  type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} required autoFocus
                  placeholder="admin@videochat.com"
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Passwort</label>
                <input
                  type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} required
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              {adminError && (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', borderRadius: '8px', padding: '0.75rem', color: '#ef4444', fontSize: '0.85rem', textAlign: 'center' }}>
                  {adminError}
                </div>
              )}

              <button type="submit" disabled={adminLoading}
                style={{ marginTop: '0.5rem', padding: '0.85rem', borderRadius: '10px', background: 'var(--primary)', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '1rem', opacity: adminLoading ? 0.7 : 1, transition: 'opacity 0.2s' }}>
                {adminLoading ? 'Anmelden...' : 'Anmelden & zum Panel'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lobby;
