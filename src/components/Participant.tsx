import React, { useEffect, useRef } from 'react';

interface ParticipantProps {
  name: string;
  stream?: MediaStream;
  isMuted: boolean;
  isCameraOff: boolean;
  isLocal?: boolean;
}

const Participant: React.FC<ParticipantProps> = ({ 
  name, 
  stream, 
  isMuted, 
  isCameraOff, 
  isLocal = false 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="glass participant-card" style={{ 
      position: 'relative', 
      borderRadius: '24px', 
      overflow: 'hidden', 
      aspectRatio: '16/9', 
      background: '#1e293b',
      transition: 'var(--transition)'
    }}>
      {stream && !isCameraOff ? (
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted={isLocal} 
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'cover', 
            transform: isLocal ? 'scaleX(-1)' : 'none' 
          }} 
        />
      ) : (
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' 
        }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            borderRadius: '50%', 
            background: 'var(--primary)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: '2rem',
            color: 'white',
            boxShadow: '0 0 30px rgba(99, 102, 241, 0.3)'
          }}>
            {name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Info Overlay */}
      <div style={{ 
        position: 'absolute', 
        bottom: '1rem', 
        left: '1rem', 
        background: 'rgba(0,0,0,0.4)', 
        padding: '0.4rem 1rem', 
        borderRadius: '20px', 
        fontSize: '0.85rem', 
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <span>{name} {isLocal && '(Du)'}</span>
        {isMuted && <span title="Stummgeschaltet">🔇</span>}
      </div>

      {/* Status Indicators */}
      <div style={{ 
        position: 'absolute', 
        top: '1rem', 
        right: '1rem',
        display: 'flex',
        gap: '0.5rem'
      }}>
        {isCameraOff && (
          <div style={{ background: 'rgba(239, 68, 68, 0.8)', padding: '0.3rem', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            📹
          </div>
        )}
      </div>
    </div>
  );
};

export default Participant;
