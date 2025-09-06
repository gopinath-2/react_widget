import { useState, useEffect, useRef } from 'react';
import {
  useDaily,
  DailyVideo,
  useParticipantIds,
  useLocalSessionId,
  useAudioTrack,
  DailyAudio,
  useAppMessage,
} from '@daily-co/daily-react';

interface CallProps {
  conversationUrl: string;
  onLeave: () => void;
}

export const Call = ({ conversationUrl, onLeave }: CallProps) => {
  const remoteParticipantIds = useParticipantIds({ filter: 'remote' });
  const localParticipantId = useLocalSessionId();
  const localAudio = useAudioTrack(localParticipantId);
  const daily = useDaily();
  const isMicEnabled = !localAudio.isOff;
  
  const [isAIConnected, setIsAIConnected] = useState(false);
  const [isAIMuted, setIsAIMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);
  const [callTimer, setCallTimer] = useState('00:00');
  const [showInitialTimerMessage, setShowInitialTimerMessage] = useState(true);
  
  const callStartTime = useRef<Date | null>(null);

  // Join call when component mounts
  useEffect(() => {
    if (daily && conversationUrl) {
      daily.join({
        url: conversationUrl,
        inputSettings: {
          audio: {
            processor: {
              type: 'noise-cancellation',
            },
          },
        },
      });
      callStartTime.current = new Date();
    }
  }, [daily, conversationUrl]);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      if (callStartTime.current) {
        const now = new Date();
        const diff = now.getTime() - callStartTime.current.getTime();
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setCallTimer(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        
        if (minutes >= 1) {
          setShowInitialTimerMessage(false);
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Check if AI is connected
  useEffect(() => {
    setIsAIConnected(remoteParticipantIds.length > 0);
  }, [remoteParticipantIds]);

  // Handle app messages
  useAppMessage({
    onAppMessage: (event) => {
      console.log('App message received:', event.data);
      // Handle AI speaking state or other events
    },
  });

  const toggleCamera = async () => {
    try {
      if (!cameraOn) {
        const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
        if (permission.state === 'denied') {
          alert('Camera access is blocked. Please enable camera permissions and try again.');
          return;
        }
      }
      daily?.setLocalVideo(!cameraOn);
      setCameraOn(!cameraOn);
    } catch (error) {
      console.error('Camera error:', error);
      alert('Please enable camera permissions in your browser settings and try again.');
    }
  };

  const toggleMic = async () => {
    try {
      if (!micOn) {
        const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        if (permission.state === 'denied') {
          alert('Microphone access is blocked. Please enable microphone permissions and try again.');
          return;
        }
      }
      daily?.setLocalAudio(!micOn);
      setMicOn(!micOn);
    } catch (error) {
      console.error('Microphone error:', error);
      alert('Please enable microphone permissions in your browser settings and try again.');
    }
  };

  const toggleMuteAI = () => {
    setIsAIMuted(!isAIMuted);
    // Mute/unmute remote audio
    remoteParticipantIds.forEach(id => {
      daily?.updateParticipant(id, { setAudio: isAIMuted });
    });
  };

  const maximize = () => {
    setIsMaximized(!isMaximized);
  };

  return (
    <div className={`video-card ${isMaximized ? 'maximized' : ''}`}>
      <div className="call-video-container">
        {/* Timer */}
        <div className="call-timer">
          {showInitialTimerMessage && (
            <span style={{ color: '#ffb100', fontSize: '12px', fontWeight: 400 }}>
              within this timer call will automatically leave
            </span>
          )}
          {callTimer}
        </div>

        {/* Waiting overlay */}
        {!isAIConnected && (
          <div className="waiting-overlay">
            <div className="waiting-content">
              <i className="fas fa-user-clock fa-2x"></i>
              <p>Waiting for others to join...</p>
            </div>
          </div>
        )}

        {/* Remote video */}
        {remoteParticipantIds.map(id => (
          <DailyVideo
            key={id}
            sessionId={id}
            type="video"
            className="remote-video"
            automirror={false}
          />
        ))}

        {/* Local video */}
        <DailyVideo
          sessionId={localParticipantId}
          type="video"
          className="local-video-overlay"
          mirror={true}
        />

        {/* Mute AI button */}
        <button
          className={`mute-btn-controls ${isAIMuted ? 'muted' : ''}`}
          onClick={toggleMuteAI}
          title={isAIMuted ? 'Unmute AI' : 'Mute AI'}
        >
          <i className={isAIMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up'}></i>
        </button>

        {/* Maximize button */}
        <button
          disabled={!isAIConnected}
          className="maximize-btn"
          onClick={maximize}
          title={isMaximized ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          <i className={`fas ${isMaximized ? 'fa-compress' : 'fa-expand'}`}></i>
        </button>

        {/* Controls */}
        {isAIConnected && (
          <div className="controls-vertical">
            <button 
              onClick={toggleCamera} 
              className={!cameraOn ? 'off' : ''}
              title={cameraOn ? 'Turn off camera' : 'Turn on camera'}
            >
              <i className={`fas ${cameraOn ? 'fa-video' : 'fa-video-slash'}`}></i>
            </button>
            <button 
              onClick={toggleMic} 
              className={!micOn ? 'off' : ''}
              title={micOn ? 'Mute microphone' : 'Unmute microphone'}
            >
              <i className={`fas ${micOn ? 'fa-microphone' : 'fa-microphone-slash'}`}></i>
            </button>
          </div>
        )}
      </div>

      <button className="leave-btn" onClick={onLeave}>
        Leave Call
      </button>
      <span className="displayNone">{isMicEnabled}</span>
      <DailyAudio />
    </div>
  );
};
