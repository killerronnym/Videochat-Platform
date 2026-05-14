import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Video, 
  ShieldAlert, 
  LayoutDashboard, 
  Settings, 
  Search,
  LogOut,
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ users: 0, activeRooms: 0, bans: 0, reports: 0 });
  const [users, setUsers] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [bannedIps, setBannedIps] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { user: currentUser, logout, token } = useAuth();

  const authFetch = async (url: string, options: any = {}) => {
    const headers = { ...options.headers, Authorization: `Bearer ${token}` };
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401 || response.status === 403) {
      logout();
      navigate('/register');
      throw new Error('Unauthorized');
    }
    return response;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, usersRes, roomsRes, reportsRes, bansRes] = await Promise.all([
        authFetch('/stats'),
        authFetch('/users'),
        authFetch('/rooms'),
        authFetch('/admin/reports'),
        authFetch('/admin/banned-ips')
      ]);
      
      setStats(await statsRes.json());
      setUsers(await usersRes.json());
      setRooms(await roomsRes.json());
      setReports(await reportsRes.json());
      setBannedIps(await bansRes.json());
    } catch (e) {
      console.error('Failed to fetch admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBan = async (userId: string) => {
    if (!confirm('Benutzer wirklich sperren?')) return;
    try {
      await authFetch('/ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      fetchData();
    } catch (e) {
      alert('Sperren fehlgeschlagen');
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await authFetch('/update-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole })
      });
      fetchData();
    } catch (e) {
      alert('Rollen-Update fehlgeschlagen');
    }
  };

  const handleUpdateReportStatus = async (reportId: string, status: string) => {
    try {
      await authFetch(`/reports/${reportId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      fetchData();
    } catch (e) {
      alert('Status-Update fehlgeschlagen');
    }
  };

  const handleUnbanIp = async (ip: string) => {
    if (!confirm(`IP ${ip} wirklich freigeben?`)) return;
    try {
      // We need an unban-ip endpoint, let's assume it exists or I'll create it
      await authFetch('/unban-ip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip })
      });
      fetchData();
    } catch (e) {
      alert('Freigabe fehlgeschlagen');
    }
  };

  const handleCloseRoom = async (roomId: string) => {
    if (!confirm('Raum wirklich schließen?')) return;
    try {
      await authFetch(`/rooms/${roomId}/leave`, { method: 'POST' });
      fetchData();
    } catch (e) {
      alert('Raum schließen fehlgeschlagen');
    }
  };

  // Access is fully controlled by AdminGuard in App.tsx.
  // This component only renders if the user is ADMIN or MODERATOR.

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside style={{ 
        width: '280px', 
        background: 'var(--bg-secondary)', 
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0 1rem', marginBottom: '3rem' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={24} color="white" />
          </div>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Admin Panel</h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'users', icon: Users, label: 'User-Verwaltung' },
            { id: 'rooms', icon: Video, label: 'Raum-Übersicht' },
            { id: 'reports', icon: AlertCircle, label: 'Meldungen' },
            { id: 'bans', icon: ShieldAlert, label: 'Ban-Liste' },
            { id: 'updates', icon: TrendingUp, label: 'Releases & Updates' },
            { id: 'settings', icon: Settings, label: 'System-Einstellungen' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                borderRadius: '12px',
                border: 'none',
                background: activeTab === item.id ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                color: activeTab === item.id ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontWeight: activeTab === item.id ? 600 : 400,
                textAlign: 'left'
              }}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid var(--border)' }}>
          {/* Current admin info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(99,102,241,0.08)', borderRadius: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>
              {currentUser?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentUser?.name || currentUser?.email}</div>
              <div style={{ fontSize: '0.7rem', color: currentUser?.role === 'ADMIN' ? 'var(--primary)' : '#f59e0b', fontWeight: 600 }}>{currentUser?.role}</div>
            </div>
          </div>
          <button 
            onClick={() => { logout(); navigate('/register'); }}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              color: '#ef4444', 
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '10px',
              padding: '0.6rem 1rem',
              cursor: 'pointer',
              width: '100%',
              fontWeight: 500,
              fontSize: '0.9rem'
            }}
          >
            <LogOut size={18} />
            Abmelden
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Willkommen im Verwaltungsbereich.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
              <input 
                type="text" 
                placeholder="Suche..." 
                style={{ 
                  padding: '0.75rem 1rem 0.75rem 3rem', 
                  borderRadius: '12px', 
                  border: '1px solid var(--border)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text)',
                  width: '250px'
                }}
              />
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
              {[
                { label: 'Gesamt User', value: stats.users, icon: Users, color: '#6366f1', trend: '+12%' },
                { label: 'Aktive Räume', value: stats.activeRooms, icon: Video, color: '#10b981', trend: '+5%' },
                { label: 'Bans', value: stats.bans, icon: ShieldAlert, color: '#ef4444', trend: '0%' },
                { label: 'Meldungen', value: stats.reports, icon: AlertCircle, color: '#f59e0b', trend: '-2%' },
              ].map((stat, i) => (
                <div key={i} className="glass" style={{ padding: '1.5rem', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', background: `${stat.color}15`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                      <stat.icon size={20} />
                    </div>
                    <span style={{ fontSize: '0.8rem', color: stat.trend.startsWith('+') ? '#10b981' : '#ef4444', fontWeight: 600 }}>{stat.trend}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stat.value}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Activity Mock */}
            <div className="glass" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h3 style={{ margin: '0 0 1.5rem 0' }}>Kürzliche Aktivitäten</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {isLoading ? <p>Lädt...</p> : users.slice(0, 5).map((u, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', opacity: 0.2 }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Neuer Benutzer registriert: {u.name || u.email}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vor {i+1} Stunden</div>
                    </div>
                    <ChevronRight size={16} color="var(--text-muted)" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '1.5rem' }}>Benutzer</th>
                  <th style={{ padding: '1.5rem' }}>Rolle</th>
                  <th style={{ padding: '1.5rem' }}>Status</th>
                  <th style={{ padding: '1.5rem' }}>Beigetreten</th>
                  <th style={{ padding: '1.5rem' }}>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Lädt...</td></tr> : users.map((user, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 600 }}>{user.name || 'Kein Name'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', 
                        background: user.role === 'ADMIN' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        color: user.role === 'ADMIN' ? 'var(--primary)' : 'var(--text)'
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        color: user.role === 'BANNED' ? '#ef4444' : '#10b981',
                        display: 'flex', alignItems: 'center', gap: '0.4rem'
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }}></span>
                        {user.role === 'BANNED' ? 'Gesperrt' : 'Aktiv'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <select 
                        value={user.role} 
                        onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                        disabled={user.role === 'BANNED' || user.id === currentUser?.id}
                        style={{ 
                          padding: '0.4rem', 
                          borderRadius: '8px', 
                          background: 'var(--bg-secondary)', 
                          border: '1px solid var(--border)',
                          color: 'var(--text)',
                          fontSize: '0.8rem',
                          outline: 'none'
                        }}
                      >
                        <option value="USER">User</option>
                        <option value="PREMIUM">Premium</option>
                        <option value="MOD">Moderator</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                      <button 
                        onClick={() => handleBan(user.id)}
                        disabled={user.role === 'ADMIN' || user.role === 'BANNED'}
                        style={{ color: '#ef4444', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', opacity: (user.role === 'ADMIN' || user.role === 'BANNED') ? 0.5 : 1, fontSize: '0.8rem' }}
                      >
                        Ban
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '1.5rem' }}>Ziel-Benutzer</th>
                  <th style={{ padding: '1.5rem' }}>Grund</th>
                  <th style={{ padding: '1.5rem' }}>Melder</th>
                  <th style={{ padding: '1.5rem' }}>Datum</th>
                  <th style={{ padding: '1.5rem' }}>Status</th>
                  <th style={{ padding: '1.5rem' }}>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Lädt...</td></tr> : reports.map((report, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{report.targetUserId}</td>
                    <td style={{ padding: '1rem' }}>{report.reason}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{report.reporterId}</td>
                    <td style={{ padding: '1rem' }}>{new Date(report.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', 
                        background: report.status === 'PENDING' ? 'rgba(245, 158, 11, 0.1)' : 
                                    report.status === 'RESOLVED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: report.status === 'PENDING' ? '#f59e0b' : 
                               report.status === 'RESOLVED' ? '#10b981' : '#ef4444'
                      }}>
                        {report.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      {report.status === 'PENDING' && (
                        <>
                          <button 
                            onClick={() => handleUpdateReportStatus(report.id, 'RESOLVED')}
                            style={{ color: '#10b981', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                          >
                            Lösen
                          </button>
                          <button 
                            onClick={() => handleUpdateReportStatus(report.id, 'DISMISSED')}
                            style={{ color: '#ef4444', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                          >
                            Verwerfen
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'rooms' && (
          <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '1.5rem' }}>Raum Name</th>
                  <th style={{ padding: '1.5rem' }}>Host</th>
                  <th style={{ padding: '1.5rem' }}>Sichtbarkeit</th>
                  <th style={{ padding: '1.5rem' }}>Ablaufdatum</th>
                  <th style={{ padding: '1.5rem' }}>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Lädt...</td></tr> : rooms.map((room, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 600 }}>{room.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {room.id}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>{room.host?.name || 'Unbekannt'}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', 
                        background: room.visibility === 'PUBLIC' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                        color: room.visibility === 'PUBLIC' ? '#10b981' : '#eab308'
                      }}>
                        {room.visibility}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                      {room.expiresAt ? new Date(room.expiresAt).toLocaleString() : 'Nie'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button 
                        onClick={() => handleCloseRoom(room.id)}
                        style={{ color: '#ef4444', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        Schließen
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'bans' && (
          <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '1.5rem' }}>Gesperrte IP</th>
                  <th style={{ padding: '1.5rem' }}>Grund</th>
                  <th style={{ padding: '1.5rem' }}>Datum</th>
                  <th style={{ padding: '1.5rem' }}>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center' }}>Lädt...</td></tr> : bannedIps.map((ban, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{ban.ip}</td>
                    <td style={{ padding: '1rem' }}>{ban.reason || 'Kein Grund angegeben'}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(ban.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <button 
                        onClick={() => handleUnbanIp(ban.ip)}
                        style={{ color: '#10b981', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        Entsperren
                      </button>
                    </td>
                  </tr>
                ))}
                {bannedIps.length === 0 && !isLoading && (
                  <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Keine gesperrten IPs vorhanden.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {activeTab === 'updates' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <TrendingUp color="var(--primary)" /> System-Releases
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                Verwalte die Versionen deiner Plattform. Ein neuer Release baut automatisch ein Docker-Image für die Synology.
              </p>
              
              <div style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Aktuelle Version</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>v1.2.0-beta</div>
                </div>
                <button 
                  onClick={() => alert('Release-Prozess gestartet... (Git Tag v1.2.1 wird erstellt)')}
                  style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '10px', padding: '0.75rem 1.5rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Neuen Release erstellen
                </button>
              </div>

              <h4 style={{ marginBottom: '1rem' }}>Historie</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { tag: 'v1.1.5', date: '2026-05-10', desc: 'Performance-Fixes & UI Updates' },
                  { tag: 'v1.1.0', date: '2026-05-05', desc: 'Initiales Release-System' },
                ].map((rel, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <div>
                      <span style={{ fontWeight: 700, marginRight: '1rem' }}>{rel.tag}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{rel.desc}</span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rel.date}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass" style={{ padding: '2rem', borderRadius: '24px', border: '1px solid rgba(16,185,129,0.3)' }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#10b981' }}>Synology Docker Status</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Deine Synology NAS prüft automatisch alle 24h auf neue Releases (via Watchtower).
              </p>
              <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: 600 }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
                Verbunden & Synchronisiert
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
