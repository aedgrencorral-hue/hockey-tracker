import { useState } from 'react';
import MatchSetup from './components/MatchSetup';
import LiveTracker from './components/LiveTracker';
import Summary from './components/Summary';
import SessionList from './components/SessionList';
import Auth from './components/Auth';
import { useSessions } from './hooks/useSession';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { user, loading, signIn, signUp, signOut } = useAuth();
  const { sessions, saveSession, deleteSession, loadingCloud } = useSessions(user?.id);
  const [screen, setScreen] = useState('list');
  const [activeSession, setActiveSession] = useState(null);
  const [summarySession, setSummarySession] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-lg">🏒</div>
      </div>
    );
  }

  if (!user) {
    return <Auth onSignIn={signIn} onSignUp={signUp} />;
  }

  function handleStartMatch(matchData) {
    setActiveSession(matchData);
    setScreen('live');
  }

  function handleFinishMatch(session) {
    setSummarySession(session);
    setScreen('summary');
  }

  function handleSelectSession(session) {
    setSummarySession(session);
    setScreen('summary');
  }

  return (
    <div className="dark max-w-md mx-auto">
      {screen === 'list' && (
        <SessionList
          sessions={sessions}
          loadingCloud={loadingCloud}
          user={user}
          onSelect={handleSelectSession}
          onDelete={deleteSession}
          onNewMatch={() => setScreen('setup')}
          onSignOut={signOut}
        />
      )}
      {screen === 'setup' && (
        <MatchSetup onStart={handleStartMatch} onBack={() => setScreen('list')} />
      )}
      {screen === 'live' && activeSession && (
        <LiveTracker
          matchData={activeSession}
          saveSession={saveSession}
          onFinish={handleFinishMatch}
        />
      )}
      {screen === 'summary' && summarySession && (
        <Summary
          session={summarySession}
          onBack={() => setScreen('list')}
          onNewMatch={() => setScreen('setup')}
        />
      )}
    </div>
  );
}
