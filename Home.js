import React, { useContext, useState } from 'react';
import { ThemeContext } from '../ThemeContext';
import HeaderBar from './HeaderBar';
import WelcomeStrip from './WelcomeStrip';
import CreatePost from './CreatePost';
import StoryScriptStrip from './StoryScriptStrip';
import PostFeed from './PostFeed'; // ✅ Add this
import AuthorPostViewer from './AuthorPostViewer'; // ✅ Add this if not already

export default function Home() {
  const { darkMode } = useContext(ThemeContext);
  const [showComposer, setShowComposer] = useState(false);
  const [latestPost, setLatestPost] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState('/default-avatar.jpg');

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
  };

  const defaultStats = {
    followers: 210,
    reactions: 1025,
    engagementRate: 3.5,
  };

  return (
    <>
      <style>
        {`
          @media (max-width: 600px) {
            .home-container {
              padding: 16px 12px 80px;
            }
          }
        `}
      </style>

      <div style={{ minHeight: '100vh', background: palette.bg, color: palette.text }}>
        {/* ✅ Header */}
        <HeaderBar profilePhoto={profilePhoto} />

        {/* ✅ Welcome Banner */}
        {!showComposer && !latestPost && (
          <WelcomeStrip
            name="Steven"
            stats={defaultStats}
            profilePhoto={profilePhoto}
          />
        )}

        {/* ✅ Main Content */}
        <div
          className="home-container"
          style={{
            width: '100%',
            maxWidth: 760,
            margin: '0 auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            boxSizing: 'border-box',
          }}
        >
          {/* ✅ Create Post Button */}
          {!showComposer && !latestPost && (
            <button
              style={{
                padding: '10px 16px',
                background: palette.accent,
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                alignSelf: 'flex-start',
              }}
              onClick={() => setShowComposer(true)}
            >
              Create Post
            </button>
          )}

          {/* ✅ Composer */}
          {showComposer && (
            <CreatePost
              darkMode={darkMode}
              onDone={() => setShowComposer(false)}
              onCancel={() => setShowComposer(false)}
              showSlogan={true}
            />
          )}

          {/* ✅ Stories */}
          {!showComposer && !latestPost && (
            <StoryScriptStrip darkMode={darkMode} />
          )}

          {/* ✅ Post Feed */}
          {!showComposer && (
            <PostFeed darkMode={darkMode} />
          )}
        </div>
      </div>
    </>
  );
}