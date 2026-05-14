import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LiveKitRoom,
  ControlBar,
  RoomAudioRenderer,
  GridLayout,
  ParticipantTile,
  useTracks,
  useChat,
  useParticipants,
  useLocalParticipant
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import '@livekit/components-styles';

const Room: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [knockStatus, setKnockStatus] = useState<'NONE' | 'PENDING' | 'REJECTED'>('NONE');
  const [guestName, setGuestName] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    let pollingInterval: any;

    const fetchToken = async (providedPassword?: string) => {
      try {
        let username = user?.name || guestName;

        if (!username) {
          const inputName = prompt('Bitte gib einen Spitznamen ein, um dem Raum beizutreten:');
          if (!inputName || inputName.trim() === '') { navigate('/'); return; }
          username = inputName.trim() + ' (Gast)';
          setGuestName(username);
        }

        let apiUrl = `/getToken?room=${roomId}&username=${encodeURIComponent(username)}`;
        if (user?.id) apiUrl += `&userId=${user.id}`;
        if (providedPassword) apiUrl += `&password=${providedPassword}`;

        const resp = await fetch(apiUrl);

        if (resp.status === 401) {
          const pass = prompt('Dieser Raum ist passwortgeschützt. Bitte gib das Passwort ein:');
          if (pass) fetchToken(pass); else navigate('/');
          return;
        }

        if (resp.status === 402) {
          setKnockStatus('PENDING');
          await fetch(`/rooms/${roomId}/knock`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username })
          });
          pollingInterval = setInterval(async () => {
            const statusResp = await fetch(`/rooms/${roomId}/knock/status?username=${encodeURIComponent(username!)}`);
            const statusData = await statusResp.json();
            if (statusData.status === 'ACCEPTED') { clearInterval(pollingInterval); setKnockStatus('NONE'); fetchToken(); }
            else if (statusData.status === 'REJECTED') { clearInterval(pollingInterval); setKnockStatus('REJECTED'); }
          }, 3000);
          return;
        }

        if (resp.status === 403) { alert('Dieser Raum ist leider voll.'); navigate('/'); return; }
        if (!resp.ok) throw new Error('Failed to fetch token');

        const data = await resp.json();
        setToken(data.token);
        setUrl(data.url);
      } catch (e) {
        console.error('Failed to fetch token:', e);
      }
    };

    fetchToken();
    return () => { if (pollingInterval) clearInterval(pollingInterval); };
  }, [roomId, user]);

  const handleReport = async () => {
    const targetUser = prompt('Wen möchtest du melden? (Benutzername)');
    const reason = prompt('Grund für die Meldung:');
    if (targetUser && reason) {
      try {
        await fetch('/reports', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetUserId: targetUser, reporterId: user?.id || 'Guest', reason })
        });
        alert('Meldung wurde gesendet.');
      } catch (e) { alert('Fehler beim Senden der Meldung.'); }
    }
  };

  if (knockStatus === 'PENDING') {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--primary)', borderTopColor: 'transparent', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem' }}></div>
          <h2>Anklopfen...</h2>
          <p style={{ color: 'var(--text-muted)' }}>Der Raum ist privat. Bitte warte auf die Freigabe des Hosts.</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (knockStatus === 'REJECTED') {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center', background: 'var(--bg-secondary)', padding: '3rem', borderRadius: '24px' }}>
          <h2 style={{ color: '#ef4444' }}>Zutritt abgelehnt</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Der Host hat deine Anfrage abgelehnt.</p>
          <button onClick={() => navigate('/')} className="btn-primary">Zurück zur Lobby</button>
        </div>
      </div>
    );
  }

  if (!token || !url) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--primary)', borderTopColor: 'transparent', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem' }}></div>
          <h2>Verbindung wird hergestellt...</h2>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return <RoomView token={token} url={url} roomId={roomId!} user={user} navigate={navigate} handleReport={handleReport} />;
};

// Separate component to avoid hooks-after-return issues
const RoomView: React.FC<{ token: string; url: string; roomId: string; user: any; navigate: any; handleReport: () => void }> = ({
  token, url, roomId, user, navigate, handleReport
}) => {
  const [pendingKnocks, setPendingKnocks] = useState<any[]>([]);
  const [hostId, setHostId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch room host info
    fetch(`/rooms/${roomId}/host`)
      .then(r => r.json())
      .then(data => setHostId(data.hostId))
      .catch(() => {});

    let knockInterval: any;
    if (user?.id) {
      knockInterval = setInterval(async () => {
        try {
          const resp = await fetch(`/rooms/${roomId}/knocks`);
          if (resp.ok) setPendingKnocks(await resp.json());
        } catch (e) {}
      }, 5000);
    }
    return () => clearInterval(knockInterval);
  }, [roomId, user]);

  const handleResolveKnock = async (knockId: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      await fetch(`/rooms/${roomId}/knock/${knockId}/resolve`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      setPendingKnocks(prev => prev.filter(k => k.id !== knockId));
    } catch (e) { console.error(e); }
  };

  const handleDisconnect = async () => {
    try {
      await fetch(`/rooms/${roomId}/leave`, { method: 'POST' });
      if (user?.id) {
        await fetch(`/users/${user.id}/live-status`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isLive: false, roomId: null })
        }).catch(() => {});
      }
    } catch (e) { console.error(e); }
    navigate('/');
  };

  return (
    <div style={{ height: '100vh', background: '#000' }}>
      <LiveKitRoom
        video={true} audio={true} token={token} serverUrl={url}
        onDisconnected={handleDisconnect}
        data-lk-theme="default"
        style={{ height: '100vh', position: 'relative' }}
        onConnected={async () => {
          if (user?.id) {
            await fetch(`/users/${user.id}/live-status`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ isLive: true, roomId })
            }).catch(() => {});
          }
        }}
      >
        {/* Floating Report Button (Logged-in users only) */}
        {user?.id && (
          <button onClick={handleReport} style={{ position: 'fixed', bottom: '100px', right: '20px', padding: '0.75rem 1.25rem', background: 'rgba(239,68,68,0.2)', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '12px', cursor: 'pointer', fontWeight: 600, zIndex: 100, backdropFilter: 'blur(10px)' }}>
            Problem melden
          </button>
        )}

        {/* Header */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '1rem 2rem', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 100%)' }}>
          <h2 style={{ fontSize: '1.1rem', color: 'white', margin: 0 }}>Raum: {roomId}</h2>
          <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert('Link kopiert!'); }} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            Einladungslink kopieren
          </button>
        </div>

        {/* Pending Knocks */}
        {pendingKnocks.length > 0 && (
          <div style={{ position: 'absolute', top: '80px', left: '20px', zIndex: 100, background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '16px', border: '1px solid var(--border)', maxWidth: '300px' }}>
            <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem', color: 'var(--primary)' }}>Anfragen ({pendingKnocks.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {pendingKnocks.map(k => (
                <div key={k.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg)', padding: '0.5rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.username}</span>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button onClick={() => handleResolveKnock(k.id, 'ACCEPTED')} style={{ background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', padding: '0.2rem 0.5rem', cursor: 'pointer' }}>✓</button>
                    <button onClick={() => handleResolveKnock(k.id, 'REJECTED')} style={{ background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', padding: '0.2rem 0.5rem', cursor: 'pointer' }}>✗</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <CustomLayout currentUser={user} roomId={roomId} roomHostId={hostId} />
        <RoomAudioRenderer />
      </LiveKitRoom>
    </div>
  );
};

const CustomLayout: React.FC<{ currentUser: any; roomId: string; roomHostId: string | null }> = ({ currentUser, roomId, roomHostId }) => {
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const { send, chatMessages } = useChat();
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const [msg, setMsg] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; name: string; text: string } | null>(null);
  const [mutedParticipants, setMutedParticipants] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'chat' | 'participants'>('chat');
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  // Control messages handled by metadata sync now
  useEffect(() => {
    // Spotlight and other states are now synced via participant metadata
  }, []);

  const [deletedMessageIds, setDeletedMessageIds] = useState<Set<string>>(new Set());

  // Update spotlightId and deletedMessages based on chat messages (control messages)
  // Update spotlightId and deletedMessages based on chat messages and participant metadata
  useEffect(() => {
    const controlMsgs = chatMessages.filter(m => {
      try {
        const p = JSON.parse(m.message);
        return p.type === 'DELETE';
      } catch { return false; }
    });
    
    const newDeleted = new Set<string>();
    controlMsgs.forEach(m => {
      const p = JSON.parse(m.message);
      if (p.type === 'DELETE' && p.targetId) newDeleted.add(p.targetId);
    });
    setDeletedMessageIds(newDeleted);
  }, [chatMessages]);

  useEffect(() => {
    const spotlighted = participants.find(p => {
      try {
        const meta = JSON.parse(p.metadata || '{}');
        return meta.spotlight === true;
      } catch { return false; }
    });
    setSpotlightId(spotlighted?.identity || null);
  }, [participants]);

  const handleMute = async (identity: string) => {
    const muted = !mutedParticipants.has(identity);
    try {
      await fetch(`/rooms/${roomId}/mute`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity, muted })
      });
      setMutedParticipants(prev => { const next = new Set(prev); if (muted) next.add(identity); else next.delete(identity); return next; });
    } catch (e) { console.error(e); }
  };

  const handleCoHost = async (identity: string, isCoHost: boolean) => {
    try {
      await fetch(`/rooms/${roomId}/update-metadata`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity, metadata: { role: isCoHost ? 'co-host' : 'participant' } })
      });
    } catch (e) { console.error(e); }
  };

  const handleSpotlight = async (identity: string) => {
    const isSpotlight = spotlightId !== identity;
    // Clear spotlight from everyone else first? (Server-side logic would be better but let's do it client-side for now)
    // Actually, LiveKit metadata is per participant. We need to clear it from the old spotlighted user.
    if (spotlightId) {
      await fetch(`/rooms/${roomId}/update-metadata`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity: spotlightId, metadata: { spotlight: false } })
      }).catch(() => {});
    }

    try {
      await fetch(`/rooms/${roomId}/update-metadata`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity, metadata: { spotlight: isSpotlight } })
      });
    } catch (e) { console.error(e); }
  };

  const parsedMessages = chatMessages.map(m => {
    try { if (m.message.startsWith('{')) return { ...m, payload: JSON.parse(m.message) }; } catch {}
    return { ...m, payload: { type: 'TEXT', text: m.message } };
  });
  const likes: Record<string, number> = {};
  parsedMessages.forEach(m => { if (m.payload.type === 'LIKE' && m.payload.targetId) likes[m.payload.targetId] = (likes[m.payload.targetId] || 0) + 1; });
  const displayMessages = parsedMessages.filter(m => m.payload.type === 'TEXT' && !deletedMessageIds.has(m.id));

  const handleDeleteMessage = (id: string) => {
    send(JSON.stringify({ type: 'DELETE', targetId: id }));
  };

  const [lastMessageTime, setLastMessageTime] = useState(0);
  const BAD_WORDS = ['schlecht', 'beleidigung', 'spam']; // Beispiel-Liste

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return;

    // Slow-mode check (2 seconds)
    const now = Date.now();
    if (now - lastMessageTime < 2000) {
      alert('Bitte warte kurz, bevor du die nächste Nachricht sendest (Slow-Mode).');
      return;
    }

    // Bad word filter
    let filteredMsg = msg;
    BAD_WORDS.forEach(word => {
      const reg = new RegExp(word, 'gi');
      filteredMsg = filteredMsg.replace(reg, '***');
    });

    send(JSON.stringify({ type: 'TEXT', text: filteredMsg, replyTo: replyTo?.id || null, replyText: replyTo?.text || null, replyName: replyTo?.name || null }));
    setMsg(''); 
    setReplyTo(null);
    setLastMessageTime(now);
  };

  const spotlightTrack = tracks.find(t => t.participant.identity === spotlightId);
  const otherTracks = tracks.filter(t => t.participant.identity !== spotlightId);

  return (
    <>
      <div style={{ display: 'flex', height: 'calc(100vh - 80px)' }}>
        <div style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {spotlightId && spotlightTrack && (
            <div style={{ flex: 2, position: 'relative', borderRadius: '16px', overflow: 'hidden', border: '2px solid #eab308', boxShadow: '0 0 20px rgba(234,179,8,0.3)' }}>
              <ParticipantTile trackRef={spotlightTrack} />
              <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#eab308', color: '#000', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>SPOTLIGHT</div>
            </div>
          )}
          <div style={{ flex: 1 }}>
            <GridLayout tracks={otherTracks} style={{ height: '100%' }}>
              <ParticipantTile />
            </GridLayout>
          </div>
        </div>

        <div style={{ width: '320px', background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            {(['chat', 'participants'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent', fontWeight: activeTab === tab ? 600 : 400, fontSize: '0.85rem' }}>
                {tab === 'chat' ? '💬 Chat' : `👥 (${participants.length})`}
              </button>
            ))}
          </div>

          {/* Participants Tab */}
          {activeTab === 'participants' && (
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {participants.map(p => {
                let role = 'User';
                let roleColor = 'var(--text-muted)';
                try {
                  const meta = JSON.parse(p.metadata || '{}');
                  if (p.identity === roomHostId) { role = 'Host'; roleColor = '#ef4444'; }
                  else if (meta.role === 'co-host') { role = 'Co-Host'; roleColor = 'var(--primary)'; }
                } catch {}

                return (
                  <div key={p.identity} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg)', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: role === 'Host' ? '#ef4444' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>
                        {(p.name || p.identity || '?').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{p.name || p.identity}</span>
                        <span style={{ fontSize: '0.7rem', color: roleColor, fontWeight: 600 }}>{role}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      {/* Co-Host Button (Host Only) */}
                      {currentUser?.id === roomHostId && p.identity !== currentUser.name && (
                        <button 
                          onClick={() => {
                            const meta = JSON.parse(p.metadata || '{}');
                            handleCoHost(p.identity, meta.role !== 'co-host');
                          }}
                          style={{ background: 'rgba(168,85,247,0.15)', border: 'none', borderRadius: '8px', padding: '0.4rem 0.7rem', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.75rem' }}
                          title="Co-Host"
                        >
                          {(() => {
                            try { return JSON.parse(p.metadata || '{}').role === 'co-host' ? '⭐️' : '☆'; } catch { return '☆'; }
                          })()}
                        </button>
                      )}
                      
                      {/* Spotlight Button (Host & Co-Host Only) */}
                      {(() => {
                        let canMod = currentUser?.id === roomHostId;
                        try {
                          const localMeta = JSON.parse(localParticipant.metadata || '{}');
                          if (localMeta.role === 'co-host') canMod = true;
                        } catch {}
                        
                        if (!canMod) return null;
                        
                        return (
                          <button 
                            onClick={() => handleSpotlight(p.identity)}
                            style={{ background: spotlightId === p.identity ? 'rgba(234,179,8,0.2)' : 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '8px', padding: '0.4rem 0.7rem', cursor: 'pointer', color: spotlightId === p.identity ? '#eab308' : 'var(--text-muted)', fontSize: '0.75rem' }}
                            title="Spotlight"
                          >
                            🔦
                          </button>
                        );
                      })()}

                      <button onClick={() => handleMute(p.identity)} style={{ background: mutedParticipants.has(p.identity) ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.15)', border: 'none', borderRadius: '8px', padding: '0.4rem 0.7rem', cursor: 'pointer', color: mutedParticipants.has(p.identity) ? '#ef4444' : '#10b981', fontSize: '0.75rem' }}>
                        {mutedParticipants.has(p.identity) ? '🔇' : '🔊'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <>
              <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {displayMessages.map((m, i) => (
                  <div key={m.id || i} style={{ background: 'var(--bg)', padding: '0.75rem', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold' }}>{m.from?.name || m.from?.identity}</span>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {(() => {
                          let canMod = currentUser?.id === roomHostId;
                          try {
                            const localMeta = JSON.parse(localParticipant.metadata || '{}');
                            if (localMeta.role === 'co-host') canMod = true;
                          } catch {}
                          
                          if (canMod) {
                            return <button onClick={() => handleDeleteMessage(m.id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }} title="Löschen">🗑️</button>;
                          }
                          return null;
                        })()}
                        <button onClick={() => setReplyTo({ id: m.id, name: m.from?.name || m.from?.identity || 'User', text: m.payload.text })} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}>↩</button>
                        <button onClick={() => send(JSON.stringify({ type: 'LIKE', targetId: m.id }))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}>
                          ❤️{likes[m.id] ? <span style={{ color: '#ef4444', marginLeft: '2px' }}>{likes[m.id]}</span> : null}
                        </button>
                      </div>
                    </div>
                    {m.payload.replyTo && (
                      <div style={{ borderLeft: '2px solid var(--primary)', paddingLeft: '0.5rem', marginBottom: '0.4rem', opacity: 0.7 }}>
                        <div style={{ fontSize: '0.65rem', color: 'var(--primary)' }}>{m.payload.replyName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.payload.replyText}</div>
                      </div>
                    )}
                    <div style={{ fontSize: '0.9rem', wordBreak: 'break-word' }}>{m.payload.text}</div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSend} style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                {replyTo && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.75rem' }}>
                    <span>↩ <strong>{replyTo.name}</strong></span>
                    <button type="button" onClick={() => setReplyTo(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Nachricht..." style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                  <button type="submit" style={{ background: 'var(--primary)', border: 'none', color: 'white', borderRadius: '8px', padding: '0 1rem', cursor: 'pointer' }}>➤</button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ControlBar />
      </div>
    </>
  );
};

export default Room;
