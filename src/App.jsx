import { useState } from 'react';
import MatchSetup from './components/MatchSetup';
import LiveTracker from './components/LiveTracker';
import Summary from './components/Summary';
import SessionList from './components/SessionList';
import Auth from './components/Auth';
import ProfileSetup from './components/ProfileSetup';
import { useSessions } from './hooks/useSession';
import { useAuth } from './hooks/useAuth';
import { useProfile } from './hooks/useProfile';
import logo from './assets/future-academy-logo.png';

export default function App() {
  const { user, loading, signIn, signUp, signOut } = useAuth();
  const { sessions, saveSession, deleteSession, loadingCloud } = useSessions(user?.id);
  const { profile, loading: profileLoading, saveProfile } = useProfile(user?.id);
  const [screen, setScreen] = useState('list');
  const [activeSession, setActiveSession] = useState(null);
  const [summarySession, setSummarySession] = useState(null);
  const [profileDismissed, setProfileDismissed] = useState(false);
  const [guestMode, setGuestMode] = useState(false);

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center gap-2">
        <img src={logo} alt="Future Academy" className="h-16 w-auto" />
        <div className="text-4xl">🏒</div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return <Auth onSignIn={signIn} onSignUp={signUp} onGuest={() => setGuestMode(true)} />;
  }

  async function handleSignOut() {
    await signOut();
    setGuestMode(false);
  }

  // Show profile setup after first login if no profile and not dismissed
  if (!profile && !profileDismissed) {
    return (
      <div className="max-w-md mx-auto">
        <ProfileSetup
          profile={profile}
          onSave={async (data) => { await saveProfile(data); }}
          onSkip={() => setProfileDismissed(true)}
        />
      </div>
    );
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
    <div className="max-w-md mx-auto">
      {screen === 'list' && (
        <SessionList
          sessions={sessions}
          loadingCloud={loadingCloud}
          user={user}
          profile={profile}
          guestMode={guestMode}
          onSelect={handleSelectSession}
          onDelete={deleteSession}
          onNewMatch={() => setScreen('setup')}
          onSignOut={handleSignOut}
          onEditProfile={() => setProfileDismissed(false)}
        />
      )}
      {screen === 'setup' && (
        <MatchSetup
          onStart={handleStartMatch}
          onBack={() => setScreen('list')}
          profile={profile}
        />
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
