import React, { useState } from 'react';
import LiveNowGrid from './LiveNowGrid';
import UpcomingStreams from './UpcomingStreams';
import RecommendedStreams from './RecommendedStreams';
import ReplayArchive from './ReplayArchive';
import AnalyticsPanel from './AnalyticsPanel';
import PodcastStream from './PodcastStream';
import StreamOverlay from './StreamOverlay';
import StreamBranding from './StreamBranding';
import ModerationTools from './ModerationTools';
import NativeLiveStream from './NativeLiveStream';

export default function LiveDashboard({ darkMode }) {
  const [activeTab, setActiveTab] = useState('Live');

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    surface: darkMode ? '#1e293b' : '#fff',
    accent: '#0ea5a5',
  };

  const tabs = [
    'Live',
    'Archive',
    'Analytics',
    'Branding',
    'Moderation',
    'Broadcast',
    'Podcast',
    'Overlay',
  ];

  return (
    <div style={{ background: palette.bg, color: palette.text, padding: 20, borderRadius: 12 }}>
      <h2 style={{ marginBottom: 20 }}>🎛️ Streamer Dashboard</h2>

      <div style={{ display: 'flex', gap: 12, marginBottom: 30, flexWrap: 'wrap' }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: 'none',
              background: activeTab === tab ? palette.accent : palette.surface,
              color: activeTab === tab ? '#fff' : palette.text,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Live' && (
        <>
          <LiveNowGrid />
          <UpcomingStreams darkMode={darkMode} />
          <RecommendedStreams darkMode={darkMode} interests={['gaming', 'music', 'tech']} />
        </>
      )}

      {activeTab === 'Archive' && <ReplayArchive darkMode={darkMode} />}
      {activeTab === 'Analytics' && <AnalyticsPanel darkMode={darkMode} />}
      {activeTab === 'Branding' && <StreamBranding darkMode={darkMode} />}
      {activeTab === 'Moderation' && <ModerationTools darkMode={darkMode} />}
      {activeTab === 'Broadcast' && <NativeLiveStream darkMode={darkMode} />}
      {activeTab === 'Podcast' && <PodcastStream darkMode={darkMode} />}
      {activeTab === 'Overlay' && (
        <div style={{ position: 'relative', height: 300, background: '#000', borderRadius: 12 }}>
          <video
            autoPlay
            muted
            loop
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }}
          />
          <StreamOverlay type="electric" />
        </div>
      )}
    </div>
  );
}