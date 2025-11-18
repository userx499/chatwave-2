import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

import Navbar from './components/Navbar';
import Home from './components/Home';
import Explore from './components/Explore';
import Discover from './components/Discover';
import Profile from './components/Profile';
import Notifications from './components/Notifications';
import CreatePost from './components/CreatePost';
import AppSettingsPanel from './components/AppSettingsPanel';
import Videos from './components/Videos';
import ViewVideo from './components/ViewVideo';
import VideoFeed from './components/VideoFeed';
import LiveStream from './components/LiveStream';
import LiveNowGrid from './components/LiveNowGrid';
import LiveDashboard from './components/LiveDashboard';
import WatchLive from './components/WatchLive';
import MessagingPage from './components/MessagingPage';

import Login from './components/Login';
import Signup from './components/Signup';
import PhoneAuth from './components/PhoneAuth';
import Logout from './components/Logout';
import Onboarding from './components/Onboarding';

import { ThemeContext } from './ThemeContext';
import { ToneProvider } from './ToneContext';

const Page = ({ name }) => (
  <div style={{ padding: 40 }}>
    <h2>{name}</h2>
    <p>This is the {name} page.</p>
  </div>
);

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const snap = await getDoc(doc(db, 'users', u.uid));
        setUserData(snap.exists() ? snap.data() : null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b1120',
          color: '#e2e8f0',
          fontSize: 20,
          letterSpacing: 1,
        }}
      >
        Loading...
      </div>
    );
  }

  const needsOnboarding = user && userData && !userData.isOnboarded;

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
      <ToneProvider>
        <BrowserRouter>
          {user && !needsOnboarding && <Navbar />}
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Page name="Home" />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/videos" element={<Videos darkMode={darkMode} />} />
            <Route path="/video/:videoId" element={<ViewVideo darkMode={darkMode} />} />
            <Route path="/videos/live" element={<LiveDashboard />} />
            <Route path="/watch/:streamId" element={<WatchLive />} />
            <Route path="/live/:streamId" element={<LiveStream darkMode={darkMode} />} />
            <Route path="/live-now" element={<LiveNowGrid darkMode={darkMode} />} />

            {/* Auth Routes */}
            <Route path="/login" element={user ? <Navigate to="/feed" replace /> : <Login />} />
            <Route path="/signup" element={user ? <Navigate to="/feed" replace /> : <Signup />} />
            <Route path="/phone" element={user ? <Navigate to="/feed" replace /> : <PhoneAuth />} />

            {/* Onboarding Route */}
            {user && needsOnboarding && (
              <Route path="/onboarding" element={<Onboarding />} />
            )}

            {/* Protected Routes */}
            {user && !needsOnboarding ? (
              <>
                <Route path="/feed" element={<Home />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/create" element={<CreatePost />} />
                <Route path="/app-settings" element={<AppSettingsPanel darkMode={darkMode} setDarkMode={setDarkMode} />} />
                <Route path="/messaging" element={<MessagingPage />} />
                <Route path="/logout" element={<Logout />} />
              </>
            ) : (
              <>
                <Route path="/feed" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/discover" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/profile" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/notifications" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/create" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/app-settings" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/messaging" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
                <Route path="/logout" element={<Navigate to={user ? "/onboarding" : "/login"} replace />} />
              </>
            )}

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </ToneProvider>
    </ThemeContext.Provider>
  );
}