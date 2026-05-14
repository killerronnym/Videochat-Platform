import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Edit3, Save, ArrowLeft, Video, Radio } from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState({
    name: '',
    bio: '',
    profilePic: '',
    socialLinks: ''
  });
  const [stats, setStats] = useState({ totalRooms: 0, isLive: false, liveRoomId: null as string | null });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchAll = async () => {
      try {
        const [profileRes, statsRes] = await Promise.all([
          fetch(`/profile/${user.id}`),
          fetch(`/profile/${user.id}/stats`)
        ]);

        if (profileRes.ok) {
          const data = await profileRes.json();
          // socialLinks might be JSON with live status embedded, extract text part
          let socialText = data.socialLinks || '';
          try {
            const parsed = JSON.parse(socialText);
            if (typeof parsed === 'object' && !Array.isArray(parsed)) {
              socialText = parsed.text || '';
            }
          } catch {}
          setProfile({ name: data.name || '', bio: data.bio || '', profilePic: data.profilePic || '', socialLinks: socialText });
        }

        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats(s);
        }
      } catch (e) {
        console.error('Failed to load profile', e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAll();
  }, [user, navigate]);

  const handleSave = async () => {
    try {
      const res = await fetch(`/profile/${user?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        setIsEditing(false);
      } else {
        alert('Fehler beim Speichern');
      }
    } catch (e) {
      console.error(e);
      alert('Netzwerkfehler');
    }
  };

  if (isLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text)' }}>Lädt Profil...</div>;
  }

  const roleColor: Record<string, string> = {
    ADMIN: '#ef4444',
    MODERATOR: '#f59e0b',
    PREMIUM: '#a855f7',
    USER: '#6b7280',
  };

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', background: 'var(--bg)', color: 'var(--text)' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        
        <button 
          onClick={() => navigate('/')} 
          style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}
        >
          <ArrowLeft size={20} /> Zurück zur Lobby
        </button>

        {/* Profile Card */}
        <div className="glass" style={{ padding: '2rem', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
          
          <button 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            {isEditing ? <Save size={18} /> : <Edit3 size={18} />}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ 
                width: '100px', height: '100px', borderRadius: '50%', 
                backgroundImage: profile.profilePic ? `url(${profile.profilePic})` : undefined,
                backgroundSize: 'cover', backgroundPosition: 'center',
                background: profile.profilePic ? undefined : 'var(--bg-secondary)',
                border: `3px solid ${stats.isLive ? '#10b981' : 'var(--primary)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'border-color 0.3s'
              }}>
                {!profile.profilePic && <User size={40} color="var(--text-muted)" />}
              </div>
              {stats.isLive && (
                <div style={{ position: 'absolute', bottom: '2px', right: '2px', background: '#10b981', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--bg)' }}>
                  <Radio size={10} color="white" />
                </div>
              )}
            </div>
            <div>
              <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.8rem' }}>{profile.name || 'Neuer User'}</h1>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', background: `${roleColor[user?.role || 'USER']}22`, color: roleColor[user?.role || 'USER'] }}>
                  {user?.role || 'USER'}
                </span>
                {stats.isLive && (
                  <span style={{ padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', background: 'rgba(16,185,129,0.15)', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
                    onClick={() => stats.liveRoomId && navigate(`/room/${stats.liveRoomId}`)}>
                    <Radio size={10} /> LIVE
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.totalRooms}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}><Video size={12} /> Räume erstellt</div>
            </div>
            <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: stats.isLive ? '#10b981' : 'var(--text-muted)' }}>{stats.isLive ? '🟢' : '⚫'}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status</div>
            </div>
          </div>

          <hr style={{ borderColor: 'var(--border)', margin: '0' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {isEditing ? (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Anzeigename</label>
                  <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Profilbild URL</label>
                  <input type="text" value={profile.profilePic} onChange={e => setProfile({...profile, profilePic: e.target.value})}
                    placeholder="https://..."
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Bio</label>
                  <textarea value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} rows={4}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text)', resize: 'vertical', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Social Links (z.B. Instagram: @name)</label>
                  <input type="text" value={profile.socialLinks} onChange={e => setProfile({...profile, socialLinks: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text)', boxSizing: 'border-box' }} />
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0 0 0.5rem 0' }}>Bio</h3>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{profile.bio || 'Noch keine Bio hinzugefügt.'}</p>
                </div>
                {profile.socialLinks && (
                  <div>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0 0 0.5rem 0' }}>Links</h3>
                    <p style={{ margin: 0, color: 'var(--primary)' }}>{profile.socialLinks}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
