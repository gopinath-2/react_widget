import { useState } from 'react';
import { DailyProvider } from '@daily-co/daily-react';
import './Widget.css';
import profileGif from './assets/img/img.gif';
import { createConversation, endConversation, IConversation } from './api/createConversation';
import { Call } from './components/Call';

function Widget() {
  const [count, setCount] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [conversation, setConversation] = useState<IConversation | null>(null);
  const [loading, setLoading] = useState(false);
  const [screen, setScreen] = useState<'welcome' | 'call'>('welcome');

  const handleImageClick = () => {
    console.log('Circular image clicked!');
    setIsChatOpen(true);
  };

  const handleCloseChatbot = () => {
    setIsChatOpen(false);
    setScreen('welcome');
    if (conversation) {
      endConversation(conversation.conversation_id);
      setConversation(null);
    }
  };

  const handleStartConversation = async () => {
    console.log('Starting conversation...');
    setLoading(true);
    
    try {
      // Get user info from localStorage or other source
      const userId ='sadas' //localStorage.getItem('UserID');
      const userName ='dasd' //localStorage.getItem('userName');
      
      const newConversation = await createConversation(
        undefined, // transcription
        userName || undefined,
        userId || undefined
      );
      
      setConversation(newConversation);
      localStorage.setItem('hasStartedConversation', 'true');
      setScreen('call');
      
    } catch (error) {
      console.error('Failed to start conversation:', error);
      alert('Failed to start conversation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveCall = async () => {
    if (conversation) {
      try {
        await endConversation(conversation.conversation_id);
      } catch (error) {
        console.error('Error ending conversation:', error);
      }
    }
    setConversation(null);
    setScreen('welcome');
    setIsChatOpen(false);
  };

  return (
    <DailyProvider>
      <div className="widget">
        <h1>Widget Component</h1>
        {/* <div className="card">
          <button onClick={() => setCount((count) => count + 1)}>
            count is {count}
          </button>
          <p>
            Edit <code>src/Widget.tsx</code> and save to test HMR
          </p>
        </div> */}
        {/* <p className="read-the-docs">
          Click on the Vite and React logos to learn more
        </p> */}
      </div>

      {/* Circular Image Component - Only show when chat is closed */}
      {!isChatOpen && (
        <div className="circular-image-container" onClick={handleImageClick}>
          <img
            src={profileGif}
            alt="Profile"
            className="circular-image"
            loading="lazy"
          />
          <div className="hover-overlay">
            <span className="hover-text">Let's talk!</span>
          </div>
        </div>
      )}

      {/* Chatbot Modal */}
      {isChatOpen && (
        <div className="chatbot-overlay">
          <div className="chatbot-modal">
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-header-content">
                <img
                  src={profileGif}
                  alt="Virtual AI Assistant"
                  className="chatbot-header-image"
                />
                <div className="chatbot-header-text">
                  <h3>Virtual AI Assistant</h3>
                  <p>Face-to-face conversations made smart</p>
                </div>
              </div>
              <button className="chatbot-close-btn" onClick={handleCloseChatbot}>
                ×
              </button>
            </div>

            {/* Content */}
            <div className="chatbot-content">
              {screen === 'welcome' && (
                <>
                  <div className="chatbot-video-container">
                    <img
                      src={profileGif}
                      alt="AI Assistant"
                      className="chatbot-main-image"
                    />
                  </div>
                  
                  <button 
                    className="start-conversation-btn"
                    onClick={handleStartConversation}
                    disabled={loading}
                  >
                    {loading ? 'Starting...' : 'Start Conversation'}
                  </button>
                </>
              )}

              {screen === 'call' && conversation && (
                <Call 
                  conversationUrl={conversation.conversation_url}
                  onLeave={handleLeaveCall}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </DailyProvider>
  );
}

export default Widget;

