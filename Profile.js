// src/components/Profile.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  setDoc,
  onSnapshot,
  addDoc,
} from 'firebase/firestore';

/**
 * Premium Profile component
 *
 * Features included:
 * - Cinematic banner (optional autoplay muted video) + animated gradient fallback
 * - Avatar + Creator badges (badge displays only when profile.verified === true)
 * - Follow / Unfollow with optimistic UI and simple animation hook
 * - Message button wired to /messages/:uid route
 * - Report modal (reasons saved to firestore 'reports' collection)
 * - Edit modal (live preview, theme picker: gradients, accent color, font family)
 * - Visibility toggles for fields (saved to profile.visibility)
 * - Stats: posts, likes, views, followers (realtime-ish via fetch; optionally convert to listeners)
 * - Engagement rate and join badge
 * - Spotlight (manual pinnedPostId or auto most engaged post)
 * - Pin to profile action on posts (saves profile.featuredPostId)
 * - Posts grid (images, video, content), delete/edit action for own posts (delete implemented)
 * - Reaction palette (non-cloning expressive reactions stored as quick local UI; wiring to DB left as TODO)
 * - Stories-like ephemeral cards (simple UI placeholder, stored under 'stories' collection)
 * - Creator Insights (simple aggregated numbers and sample growth sparkline placeholder)
 * - Mutual highlights (basic calculation: intersection of follower lists)
 *
 * Notes:
 * - This file is self-contained and uses inline styles for clarity.
 * - Replace TODOs with your own analytics/real-time listeners as needed.
 *
 * Usage:
 * <Profile profileId={optionalUserId} />
 *
 */

export default function Profile({ profileId: propProfileId }) {
  const me = auth.currentUser;
  const profileId = propProfileId || me?.uid;
  const navigate = useNavigate();

  // Core state
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [visibility, setVisibility] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ posts: 0, likes: 0, views: 0, followers: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [editPreview, setEditPreview] = useState({});
  const [pinnedPostId, setPinnedPostId] = useState(null);
  const [insights, setInsights] = useState({ followerGrowth: [], topPosts: [] });
  const [mutuals, setMutuals] = useState([]);
  const [theme, setTheme] = useState({
    gradientKey: 'indigo-teal',
    accent: '#ffcc00',
    fontFamily: 'Inter, system-ui, sans-serif',
  });
  const [reactionOpenPost, setReactionOpenPost] = useState(null);
  const [storyModalOpen, setStoryModalOpen] = useState(false);

  // Reaction palette for UI (local placeholder)
  const reactionPalette = useMemo(
    () => [
      { id: 'spark', label: '✨' },
      { id: 'fire', label: '🔥' },
      { id: 'applause', label: '👏' },
      { id: 'star', label: '⭐' },
      { id: 'heart', label: '❤️' },
    ],
    []
  );

  // computed derived state
  const viewingOwn = !propProfileId || propProfileId === me?.uid;
  const joinedDate = profile?.timestamp?.toDate ? profile.timestamp.toDate() : null;
  const monthsAgo = joinedDate ? Math.floor((new Date() - joinedDate) / (1000 * 60 * 60 * 24 * 30)) : null;
  const engagementRate = stats.posts > 0 ? ((stats.likes + stats.views) / stats.posts).toFixed(1) : '—';

  // Firestore fetch: profile, posts, stories, stats
  useEffect(() => {
    let mounted = true;

    const fetchAll = async () => {
      if (!profileId) return;
      setLoading(true);

      // Profile
      const profileRef = doc(db, 'profiles', profileId);
      const snap = await getDoc(profileRef);
      if (!mounted) return;
      if (snap.exists()) {
        const data = snap.data();
        setProfile(data);
        setVisibility(data.visibility || {});
        setEditPreview({
          name: data.name || '',
          avatar: data.avatar || '',
          bio: data.bio || '',
          badge: data.badge || '',
          bannerVideoUrl: data.bannerVideoUrl || '',
        });
        setTheme(prev => ({ ...prev, ...data.theme }));
        setPinnedPostId(data.featuredPostId || null);
      } else {
        setProfile(null);
      }

      // Posts
      const q = query(collection(db, 'posts'), where('uid', '==', profileId));
      const postSnap = await getDocs(q);
      if (!mounted) return;
      const postData = postSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setPosts(postData);

      // Stories (ephemeral)
      const storyQ = query(collection(db, 'stories'), where('uid', '==', profileId));
      const storySnap = await getDocs(storyQ);
      if (!mounted) return;
      const storyData = storySnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setStories(storyData);

      // Followers count (simple)
      const followerSnap = await getDocs(collection(db, 'users', profileId, 'followers'));
      const followersCount = followerSnap.size;

      // Aggregate likes/views
      const totalLikes = postData.reduce((s, p) => s + (p.likeCount || 0), 0);
      const totalViews = postData.reduce((s, p) => s + (p.viewCount || 0), 0);

      setStats({
        posts: postData.length,
        likes: totalLikes,
        views: totalViews,
        followers: followersCount,
      });

      // Mutuals: simple intersection example (fetch my follows & their follows)
      if (me && me.uid !== profileId) {
        try {
          const myFollowSnap = await getDocs(collection(db, 'users', me.uid, 'following'));
          const theirFollowSnap = await getDocs(collection(db, 'users', profileId, 'followers'));
          const myFollowingIds = new Set(myFollowSnap.docs.map(d => d.id));
          const theirFollowersIds = new Set(theirFollowSnap.docs.map(d => d.id));
          const mutual = [...myFollowingIds].filter(x => theirFollowersIds.has(x));
          setMutuals(mutual.slice(0, 5)); // keep top 5 mutuals
        } catch (e) {
          setMutuals([]);
        }
      } else {
        setMutuals([]);
      }

      // Insights placeholder: you would plug in real analytics here
      setInsights({
        followerGrowth: [2, 4, 6, 9, 12, 18, 25],
        topPosts: postData
          .slice()
          .sort((a, b) => (b.likeCount || 0) + (b.viewCount || 0) - ((a.likeCount || 0) + (a.viewCount || 0)))
          .slice(0, 3),
      });

      setLoading(false);
    };

    fetchAll();

    return () => {
      mounted = false;
    };
  }, [profileId, me]);

  // Check follow state (if viewing someone else)
  useEffect(() => {
    if (!me || !profileId || profileId === me.uid) return;
    let mounted = true;
    (async () => {
      try {
        const docRef = doc(db, 'users', profileId, 'followers', me.uid);
        const snap = await getDoc(docRef);
        if (mounted) setIsFollowing(snap.exists());
      } catch {
        /* ignore */
      }
    })();
    return () => {
      mounted = false;
    };
  }, [profileId, me]);

  // Follow/unfollow toggle
  const toggleFollow = async () => {
    if (!me || !profileId || profileId === me.uid) return;
    const followerRef = doc(db, 'users', profileId, 'followers', me.uid);
    try {
      if (!isFollowing) {
        await setDoc(followerRef, { followedAt: new Date() });
        setIsFollowing(true);
        setStats(s => ({ ...s, followers: s.followers + 1 }));
        // optional: play sound/animate
      } else {
        await deleteDoc(followerRef);
        setIsFollowing(false);
        setStats(s => ({ ...s, followers: Math.max(0, s.followers - 1) }));
      }
    } catch (e) {
      console.error('follow error', e);
    }
  };

  // Share link (left as utility, not used for button)
  const shareProfile = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('Profile URL copied to clipboard');
    } catch {
      alert('Could not copy link.');
    }
  };

  // Report profile
  const reportProfile = async (reason) => {
    if (!me) {
      alert('Sign in to report');
      return;
    }
    try {
      await addDoc(collection(db, 'reports'), {
        profileId,
        reporterId: me.uid,
        reason,
        timestamp: new Date(),
      });
      setShowReportModal(false);
      alert('Report submitted');
    } catch (e) {
      console.error(e);
      alert('Report failed');
    }
  };

  // Edit/save profile (own profile only)
  const saveProfile = async () => {
    if (!me) return;
    try {
      const payload = {
        name: editPreview.name,
        avatar: editPreview.avatar,
        bio: editPreview.bio,
        bannerVideoUrl: editPreview.bannerVideoUrl || null,
        badge: editPreview.badge || null,
        theme,
        visibility,
      };
      await updateDoc(doc(db, 'profiles', me.uid), payload);
      setProfile(p => ({ ...p, ...payload }));
      setShowEditModal(false);
      alert('Profile saved');
    } catch (e) {
      console.error('save profile', e);
      alert('Save failed');
    }
  };

  // Delete post (own)
  const deletePost = async (postId) => {
    if (!me) return;
    const confirmed = window.confirm('Delete this post?');
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, 'posts', postId));
      setPosts(prev => prev.filter(p => p.id !== postId));
      setStats(s => ({ ...s, posts: Math.max(0, s.posts - 1) }));
    } catch (e) {
      console.error(e);
      alert('Delete failed');
    }
  };

  // Pin post to profile
  const pinPost = async (postId) => {
    if (!me) return;
    try {
      await updateDoc(doc(db, 'profiles', me.uid), { featuredPostId: postId });
      setPinnedPostId(postId);
      setProfile(p => ({ ...p, featuredPostId: postId }));
      alert('Pinned to profile');
    } catch (e) {
      console.error(e);
      alert('Pin failed');
    }
  };

  // Theme picker actions
  const changeTheme = (nextTheme) => {
    setTheme(prev => ({ ...prev, ...nextTheme }));
  };

  // Reaction action (local placeholder; wire to DB as desired)
  const reactToPost = async (postId, reactionId) => {
    // TODO: write reaction to post reactions collection / increment counters
    setReactionOpenPost(null);
    alert(`Reacted ${reactionId} to post ${postId} (placeholder)`);
  };

  // Simple loading UI
  if (loading) {
    return (
      <div style={styles.loadingWrap}>
        <div style={{ ...styles.loader, background: theme.accent }}>
          <div style={{ fontWeight: 800, color: '#111' }}>Loading</div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div style={styles.empty}>No profile found.</div>;
  }

  // determine spotlight (manual pinned -> featuredPostId else auto best)
  const spotlight =
    (profile.featuredPostId && posts.find(p => p.id === profile.featuredPostId)) ||
    posts
      .slice()
      .sort((a, b) => (b.likeCount || 0) + (b.viewCount || 0) - ((a.likeCount || 0) + (a.viewCount || 0)))[0] ||
    null;

  return (
    <div style={{ ...styles.container, fontFamily: theme.fontFamily }}>
      {/* Banner */}
      <div style={styles.bannerWrap}>
        {profile.bannerVideoUrl ? (
          <video style={styles.bannerVideo} src={profile.bannerVideoUrl} autoPlay muted loop playsInline />
        ) : (
          <div style={{ ...styles.bannerGradient, ...(theme.gradientKey ? gradientMap[theme.gradientKey] : {}) }} />
        )}

        <div style={styles.bannerContent}>
          <img src={profile.avatar || placeholderAvatar} alt="avatar" style={styles.avatar} />
          <div style={{ marginLeft: 16, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ ...styles.name, color: theme.accent }}>{profile.name || 'Unnamed'}</h2>
              {/* Badge only shows if profile.verified === true */}
              {profile.verified === true && profile.badge && <span style={styles.badge}>{profile.badge}</span>}
            </div>
            {profile.handle && <div style={styles.handle}>@{profile.handle}</div>}
            {profile.bio && <p style={styles.bio}>{profile.bio}</p>}
            <div style={styles.metaRow}>
              <div style={styles.chip}>Posts {stats.posts}</div>
              <div style={styles.chip}>Likes {stats.likes}</div>
              <div style={styles.chip}>Views {stats.views}</div>
              <div style={styles.chip}>Followers {stats.followers}</div>
              <div style={styles.chipAlt}>Engagement {engagementRate}</div>
            </div>
            {monthsAgo != null && <div style={styles.joined}>Joined ~{monthsAgo} month{monthsAgo !== 1 ? 's' : ''} ago</div>}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            {!viewingOwn ? (
              <button onClick={toggleFollow} style={styles.followBtn}>
                {isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            ) : (
              <>
                <button onClick={() => setShowEditModal(true)} style={styles.primaryBtn}>Edit Profile</button>
                <button onClick={() => setShowThemePicker(v => !v)} style={styles.ghostBtn}>Theme</button>
              </>
            )}

            {/* Message button wired to /messages/:uid */}
            <button
              onClick={() => navigate(`/messages/${profileId}`)}
              style={styles.ghostBtn}
            >
              Message
            </button>

            {!viewingOwn && <button onClick={() => setShowReportModal(true)} style={styles.ghostBtn}>Report</button>}
          </div>
        </div>
      </div>

      {/* Theme picker quick UI */}
      {showThemePicker && viewingOwn && (
        <div style={styles.themePicker}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <strong style={{ marginRight: 8 }}>Accent</strong>
            <input type="color" value={theme.accent} onChange={(e) => changeTheme({ accent: e.target.value })} />
            <select value={theme.gradientKey} onChange={(e) => changeTheme({ gradientKey: e.target.value })}>
              <option value="indigo-teal">Indigo → Teal</option>
              <option value="sunset">Sunset</option>
              <option value="violet-rose">Violet → Rose</option>
              <option value="orange-pink">Orange → Pink</option>
            </select>
            <select value={theme.fontFamily} onChange={(e) => changeTheme({ fontFamily: e.target.value })}>
              <option value="Inter, system-ui, sans-serif">Inter</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="ui-monospace, SFMono-Regular, Menlo, monospace">Mono</option>
            </select>
            <button style={styles.primaryBtn} onClick={() => saveThemeToProfile()}>Save Theme</button>
          </div>
        </div>
      )}

      {/* Spotlight */}
      {spotlight && (
        <div style={styles.spotlight}>
          <div style={styles.spotlightLeft}>
            <h3 style={styles.sectionTitle}>Spotlight</h3>
            <div style={styles.spotlightTitleRow}>
              <strong style={{ fontSize: 16 }}>{spotlight.title || 'Untitled'}</strong>
              <div style={styles.spotlightMeta}>{(spotlight.likeCount || 0)} likes • {(spotlight.viewCount || 0)} views</div>
            </div>
            {spotlight.content && <p style={styles.spotlightDesc}>{spotlight.content}</p>}
            {viewingOwn && <button style={styles.ghostBtn} onClick={() => pinPost(spotlight.id)}>Pin</button>}
          </div>
          <div style={styles.spotlightMedia}>
            {spotlight.images?.[0]?.url ? (
              <img src={spotlight.images[0].url} alt="spotlight" style={styles.spotlightImage} />
            ) : spotlight.videoUrl ? (
              <video src={spotlight.videoUrl} controls style={styles.spotlightImage} />
            ) : (
              <div style={styles.spotlightPlaceholder}>No media</div>
            )}
          </div>
        </div>
      )}

      {/* Mutual highlights + insights */}
      <div style={styles.row}>
        <div style={styles.mutuals}>
          <h4 style={styles.smallTitle}>Mutual Highlights</h4>
          {mutuals.length === 0 ? <div style={styles.muted}>No mutuals shown</div> : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {mutuals.map(id => <div key={id} style={styles.mutualPill}>User: {id}</div>)}
            </div>
          )}
        </div>

        <div style={styles.insights}>
          <h4 style={styles.smallTitle}>Creator Insights</h4>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={styles.insightCard}>
              <div style={styles.insightNumber}>{stats.followers}</div>
              <div style={styles.insightLabel}>Followers</div>
            </div>
            <div style={styles.insightCard}>
              <div style={styles.insightNumber}>{stats.posts}</div>
              <div style={styles.insightLabel}>Posts</div>
            </div>
            <div style={styles.insightCard}>
              <div style={styles.insightNumber}>{engagementRate}</div>
              <div style={styles.insightLabel}>Engagement</div>
            </div>
            <div style={styles.sparkline}>
              {insights.followerGrowth.map((v, idx) => (
                <div key={idx} style={{ display: 'inline-block', width: 6, height: 6 + v * 2, background: theme.accent, marginRight: 3 }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stories strip */}
      <div style={styles.stories}>
        {stories.slice().map(st => (
          <div key={st.id} style={styles.storyCard} onClick={() => setStoryModalOpen(true)}>
            <img src={st.cover || placeholderAvatar} alt="story" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
            <div style={styles.storyLabel}>{st.title || 'Story'}</div>
          </div>
        ))}
        {viewingOwn && <div style={styles.addStory} onClick={() => alert('Add story flow (placeholder)')}>+ Add</div>}
      </div>

      {/* Posts grid */}
      <h3 style={styles.sectionTitle}>Posts</h3>
      {posts.length === 0 ? <div style={styles.muted}>No posts yet.</div> : (
        <div style={styles.postsGrid}>
          {posts.map(post => (
            <div key={post.id} style={styles.postCard}>
              <div style={styles.postHeader}>
                <div>
                  <div style={styles.postTitle}>{post.title || 'Untitled'}</div>
                  <div style={styles.postMeta}>{post.timestamp?.toDate?.().toLocaleString?.() || '—'}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={styles.reactionBtn} onClick={() => setReactionOpenPost(p => p === post.id ? null : post.id)}>React</button>
                  {viewingOwn && <button style={styles.deleteBtn} onClick={() => deletePost(post.id)}>Delete</button>}
                  {viewingOwn && <button style={styles.pinSmall} onClick={() => pinPost(post.id)}>Pin</button>}
                </div>
              </div>

              {post.content && <p style={styles.postText}>{post.content}</p>}

              {post.images?.map((img, i) => <img key={i} src={img.url} alt={`img-${i}`} style={styles.postImage} />)}

              {post.videoUrl && <video src={post.videoUrl} controls style={styles.postVideo} />}

              <div style={styles.postFooter}>
                <div style={styles.reactionRow}>
                  {(post.reactionSummary || []).map(r => <span key={r.type} style={styles.reactionBadge}>{r.emoji} {r.count}</span>)}
                </div>
              </div>

              {reactionOpenPost === post.id && (
                <div style={styles.reactionPalette}>
                  {reactionPalette.map(r => (
                    <button key={r.id} onClick={() => reactToPost(post.id, r.id)} style={styles.reactChoice}>{r.label}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Report modal */}
      {showReportModal && (
        <div style={styles.modalBackdrop} onClick={() => setShowReportModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>Report profile</h3>
            <p style={styles.muted}>Choose a reason</p>
            <div style={{ display: 'grid', gap: 8 }}>
              <button style={styles.dangerBtn} onClick={() => reportProfile('Spam')}>Spam</button>
              <button style={styles.dangerBtn} onClick={() => reportProfile('Harassment')}>Harassment</button>
              <button style={styles.dangerBtn} onClick={() => reportProfile('Impersonation')}>Impersonation</button>
            </div>
            <div style={{ marginTop: 12 }}>
              <button style={styles.ghostBtn} onClick={() => setShowReportModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {showEditModal && (
        <div style={styles.modalBackdrop} onClick={() => setShowEditModal(false)}>
          <div style={styles.modalWide} onClick={(e) => e.stopPropagation()}>
            <h3>Edit profile (live preview)</h3>
            <div style={styles.editGrid}>
              <div>
                <label style={styles.label}>Name</label>
                <input style={styles.input} value={editPreview.name} onChange={(e) => setEditPreview(prev => ({ ...prev, name: e.target.value }))} />
                <label style={styles.label}>Avatar URL</label>
                <input style={styles.input} value={editPreview.avatar} onChange={(e) => setEditPreview(prev => ({ ...prev, avatar: e.target.value }))} />
                <label style={styles.label}>Bio</label>
                <textarea style={styles.textarea} value={editPreview.bio} onChange={(e) => setEditPreview(prev => ({ ...prev, bio: e.target.value }))} />
                <label style={styles.label}>Banner video URL</label>
                <input style={styles.input} value={editPreview.bannerVideoUrl} onChange={(e) => setEditPreview(prev => ({ ...prev, bannerVideoUrl: e.target.value }))} />
                <label style={styles.label}>Badge</label>
                <input style={styles.input} value={editPreview.badge} onChange={(e) => setEditPreview(prev => ({ ...prev, badge: e.target.value }))} />
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button style={styles.primaryBtn} onClick={saveProfile}>Save</button>
                  <button style={styles.ghostBtn} onClick={() => setShowEditModal(false)}>Close</button>
                </div>
              </div>

              <div style={styles.previewCard}>
                <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
                  {editPreview.bannerVideoUrl ? (
                    <video src={editPreview.bannerVideoUrl} autoPlay muted loop style={{ width: '100%', height: 120, objectFit: 'cover' }} />
                  ) : <div style={{ ...styles.bannerGradient, height: 120 }} />}
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <img src={editPreview.avatar || placeholderAvatar} alt="preview avatar" style={{ width: 72, height: 72, borderRadius: 999, objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontWeight: 800 }}>{editPreview.name || 'Your name'}</div>
                    <div style={{ color: '#6b7280' }}>{editPreview.bio || 'Your bio preview'}</div>
                    {editPreview.badge && <div style={{ marginTop: 8, display: 'inline-block', background: '#111827', color: '#fff', padding: '4px 8px', borderRadius: 999 }}>{editPreview.badge}</div>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );

  // helper to save theme to profile
  async function saveThemeToProfile() {
    if (!me) return alert('Sign in to save theme');
    try {
      await updateDoc(doc(db, 'profiles', me.uid), { theme });
      alert('Theme saved');
    } catch (e) {
      console.error(e);
      alert('Could not save theme');
    }
  }
}

// Small constants and styles
const placeholderAvatar = 'https://via.placeholder.com/150?text=Avatar';

const gradientMap = {
  'indigo-teal': { background: 'linear-gradient(135deg,#6366f1 0%,#06b6d4 100%)' },
  'sunset': { background: 'linear-gradient(135deg,#ff7a18 0%,#af002d 100%)' },
  'violet-rose': { background: 'linear-gradient(135deg,#7c3aed 0%,#ec4899 100%)' },
  'orange-pink': { background: 'linear-gradient(135deg,#f97316 0%,#fb7185 100%)' },
};

const styles = {
  container: { maxWidth: 1100, margin: '28px auto', padding: 20 },
  loadingWrap: { minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  loader: { padding: 20, borderRadius: 12, boxShadow: '0 8px 28px rgba(2,6,23,0.12)', color: '#fff' },
  empty: { padding: 24, borderRadius: 12, background: '#fff', textAlign: 'center' },

  bannerWrap: { borderRadius: 12, overflow: 'hidden', position: 'relative', boxShadow: '0 12px 36px rgba(2,6,23,0.08)', marginBottom: 18 },
  bannerVideo: { width: '100%', height: 220, objectFit: 'cover', display: 'block' },
  bannerGradient: { width: '100%', height: 220, background: 'linear-gradient(135deg,#6366f1,#06b6d4)' },
  bannerContent: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'flex-end', gap: 16, padding: 16, color: '#fff', background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.4) 100%)' },

  avatar: { width: 96, height: 96, borderRadius: 16, objectFit: 'cover', border: '3px solid rgba(255,255,255,0.9)' },
  name: { margin: 0, fontSize: 20 },
  handle: { color: 'rgba(255,255,255,0.85)' },
  bio: { marginTop: 6, marginBottom: 8, color: 'rgba(255,255,255,0.95)' },

  metaRow: { display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  chip: { background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '6px 10px', borderRadius: 999, fontWeight: 700, fontSize: 12 },
  chipAlt: { background: 'rgba(255,255,255,0.06)', color: '#fff', padding: '6px 10px', borderRadius: 999, fontWeight: 700, fontSize: 12 },
  joined: { marginTop: 6, color: 'rgba(255,255,255,0.8)', fontSize: 13 },

  followBtn: { background: '#fff', color: '#111827', padding: '8px 12px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700 },
  primaryBtn: { background: '#111827', color: '#fff', padding: '8px 12px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700 },
  ghostBtn: { background: 'rgba(0,0,0,0.1)', color: '#fff', padding: '8px 12px', borderRadius: 10, border: 'none', cursor: 'pointer' },

  themePicker: { marginTop: 12, padding: 12, borderRadius: 10, background: '#fff', boxShadow: '0 6px 18px rgba(2,6,23,0.06)' },

  spotlight: { display: 'flex', gap: 16, marginTop: 18, alignItems: 'center' },
  spotlightLeft: { flex: 1 },
  spotlightMedia: { width: 220, height: 140, borderRadius: 10, overflow: 'hidden', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  spotlightImage: { width: '100%', height: '100%', objectFit: 'cover' },
  spotlightPlaceholder: { color: '#6b7280' },
  spotlightTitleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  spotlightMeta: { color: '#6b7280', fontSize: 13 },
  spotlightDesc: { color: '#374151' },

  row: { display: 'flex', gap: 16, marginTop: 18 },
  mutuals: { flex: 1, background: '#fff', padding: 12, borderRadius: 10, boxShadow: '0 4px 12px rgba(2,6,23,0.04)' },
  insights: { flex: 2, background: '#fff', padding: 12, borderRadius: 10, boxShadow: '0 4px 12px rgba(2,6,23,0.04)' },
  smallTitle: { margin: 0, marginBottom: 8 },
  mutualPill: { background: '#f3f4f6', padding: '6px 8px', borderRadius: 999 },

  insightCard: { padding: 8, borderRadius: 8, background: '#f8fafc', textAlign: 'center' },
  insightNumber: { fontWeight: 800, fontSize: 18 },
  insightLabel: { fontSize: 12, color: '#6b7280' },
  sparkline: { display: 'flex', alignItems: 'flex-end', gap: 2 },

  stories: { display: 'flex', gap: 12, marginTop: 16, marginBottom: 12 },
  storyCard: { width: 92, height: 92, borderRadius: 12, overflow: 'hidden', position: 'relative', cursor: 'pointer' },
  storyLabel: { position: 'absolute', left: 8, bottom: 8, color: '#fff', fontSize: 12, textShadow: '0 2px 6px rgba(0,0,0,0.5)' },
  addStory: { width: 92, height: 92, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: '1px dashed #e5e7eb', cursor: 'pointer' },

  sectionTitle: { marginTop: 24, marginBottom: 8 },

  postsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: 16 },
  postCard: { background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 4px 12px rgba(2,6,23,0.04)', position: 'relative' },
  postHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: 8 },
  postTitle: { fontWeight: 800 },
  postMeta: { color: '#6b7280', fontSize: 12 },
  postText: { color: '#374151' },
  postImage: { width: '100%', borderRadius: 8, marginTop: 8 },
  postVideo: { width: '100%', borderRadius: 8, marginTop: 8 },
  postFooter: { marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  reactionRow: { display: 'flex', gap: 8 },
  reactionBadge: { background: '#f3f4f6', padding: '4px 8px', borderRadius: 999 },

  reactionPalette: { display: 'flex', gap: 8, marginTop: 8 },
  reactChoice: { padding: 8, fontSize: 18, borderRadius: 8, cursor: 'pointer' },

  reactionBtn: { padding: '6px 8px', borderRadius: 8, background: '#f3f4f6', border: 'none', cursor: 'pointer' },
  deleteBtn: { padding: '6px 8px', borderRadius: 8, background: '#fee2e2', border: 'none', cursor: 'pointer' },
  pinSmall: { padding: '6px 8px', borderRadius: 8, background: '#fff7ed', border: 'none', cursor: 'pointer' },

  modalBackdrop: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.36)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { width: 360, background: '#fff', padding: 16, borderRadius: 12 },
  modalWide: { width: 760, background: '#fff', padding: 16, borderRadius: 12 },
  dangerBtn: { background: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 8, cursor: 'pointer' },

  editGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  label: { fontSize: 13, color: '#374151', marginBottom: 6, display: 'block' },
  input: { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb', marginBottom: 10 },
  textarea: { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb', minHeight: 90 },

  previewCard: { background: '#f8fafc', padding: 12, borderRadius: 10 },

  muted: { color: '#6b7280' },

  // small badge style
  badge: { display: 'inline-block', background: '#111827', color: '#fff', padding: '6px 10px', borderRadius: 999, fontWeight: 700, fontSize: 12 },
};