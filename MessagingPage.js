import React, { useState, useEffect, useContext, useRef } from 'react';
import { auth, db } from '../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  onSnapshot,
  serverTimestamp,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion
} from 'firebase/firestore';
import { ThemeContext } from '../ThemeContext';
import { ToneContext } from '../ToneContext';
import MessageBubble from './MessageBubble';
import GroupHeader from './GroupHeader';
import '../styles/messaging.css';

export default function MessagingPage() {
  const { theme } = useContext(ThemeContext);
  const { tone } = useContext(ToneContext);
  const isDark = theme === 'dark';

  const [searchTerm, setSearchTerm] = useState('');
  const [friends, setFriends] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [effect, setEffect] = useState('none');
  const [showEffects, setShowEffects] = useState(false);
  const [text, setText] = useState('');
  const [media, setMedia] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const bottomRef = useRef(null);
  const [isGroup, setIsGroup] = useState(true);

  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const audioStreamRef = useRef(null);

  useEffect(() => {
    if (!searchTerm) return setFriends([]);
    const fetch = async () => {
      const q = query(
        collection(db, 'users'),
        where('displayName', '>=', searchTerm),
        where('displayName', '<=', searchTerm + '\uf8ff')
      );
      const snap = await getDocs(q);
      setFriends(snap.docs.map(d => ({ uid: d.id, ...d.data() })));
    };
    fetch();
  }, [searchTerm]);

  const handleSelectFriend = async (user) => {
    const id = [auth.currentUser.uid, user.uid].sort().join('_');
    const ref = doc(db, 'threads', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        participants: [auth.currentUser.uid, user.uid],
        createdAt: serverTimestamp(),
        isGroup: false
      });
    }
    setSelectedFriend(user);
    setThreadId(id);
    setIsGroup(false);
    setGroupMembers([
      user,
      {
        uid: auth.currentUser.uid,
        displayName: auth.currentUser.displayName,
        avatar: auth.currentUser.photoURL
      }
    ]);
  };

  useEffect(() => {
    if (!threadId) return;
    const q = query(
      collection(db, 'messages'),
      where('threadId', '==', threadId),
      orderBy('timestamp')
    );
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [threadId]);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleVoiceSend = async (blob) => {
    if (!threadId) return;
    const url = URL.createObjectURL(blob);
    await addDoc(collection(db, 'messages'), {
      threadId,
      senderId: auth.currentUser.uid,
      senderName: auth.currentUser.displayName,
      senderAvatar: auth.currentUser.photoURL,
      voiceUrl: url,
      effect,
      timestamp: serverTimestamp()
    });
    setShowEffects(false);
  };

  const handleSend = async () => {
    if (!text.trim() && !media) return;
    const message = {
      threadId,
      senderId: auth.currentUser.uid,
      senderName: auth.currentUser.displayName,
      senderAvatar: auth.currentUser.photoURL,
      timestamp: serverTimestamp(),
      text: text || null,
      replyTo: replyTo ? { id: replyTo.id, text: replyTo.text } : null
    };
    if (media) {
      message.mediaUrl = URL.createObjectURL(media);
      message.mediaCaption = media.name || 'Media';
      message.mediaType = media.type?.startsWith('image') ? 'image' : 'video';
    }
    await addDoc(collection(db, 'messages'), message);
    const threadRef = doc(db, 'threads', threadId);
    await updateDoc(threadRef, {
      lastMessage: message.text || 'Media',
      lastSender: auth.currentUser.uid,
      updatedAt: serverTimestamp()
    });
    setText('');
    setMedia(null);
    setReplyTo(null);
  };

  const handleReact = async (messageId, icon) => {
    const refMsg = doc(db, 'messages', messageId);
    await updateDoc(refMsg, {
      reactions: arrayUnion(icon)
    });
  };

  const grouped = messages.reduce((acc, msg) => {
    const parentId = msg.replyTo?.id || 'root';
    acc[parentId] = acc[parentId] || [];
    acc[parentId].push(msg);
    return acc;
  }, {});

  const startRecording = async () => {
    if (isRecording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      recordedChunksRef.current = [];

      const options = { mimeType: 'audio/webm' };
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        try {
          const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
          recordedChunksRef.current = [];
          await handleVoiceSend(blob);
        } catch (err) {
          console.error('onstop error', err);
        } finally {
          if (audioStreamRef.current) {
            audioStreamRef.current.getTracks().forEach(t => t.stop());
            audioStreamRef.current = null;
          }
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('startRecording error:', err);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;
    try {
      mediaRecorderRef.current.stop();
    } catch (err) {
      console.error('stopRecording error:', err);
    } finally {
      setIsRecording(false);
      mediaRecorderRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(t => t.stop());
        audioStreamRef.current = null;
      }
    };
  }, []);

  return (
    <div className="messaging-root">
      <div className="messaging-header">
        <input
          className="messaging-search"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search friends..."
        />
      </div>

      <div className="thread-wrap">
        {isGroup && <GroupHeader participants={groupMembers} />}

        <div className="message-list">
          {grouped['root']?.map(msg => (
            <div key={msg.id} className={`message-row ${msg.senderId === auth.currentUser.uid ? 'outgoing' : 'incoming'}`}>
              <MessageBubble
                message={msg}
                index={0}
                currentUserId={auth.currentUser.uid}
                onReact={handleReact}
                onReply={() => setReplyTo(msg)}
                isGroup={isGroup}
              />
              {grouped[msg.id]?.map(reply => (
                <div key={reply.id} style={{ marginLeft: 24 }}>
                  <MessageBubble
                    message={reply}
                    index={1}
                    currentUserId={auth.currentUser.uid}
                    onReact={handleReact}
                    onReply={() => setReplyTo(reply)}
                    isGroup={isGroup}
                  />
                </div>
              ))}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="composer">
          {replyTo && (
            <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>
              Replying to: {replyTo.text?.slice(0, 80)}...
              <button onClick={() => setReplyTo(null)} style={{ marginLeft: 8 }}>Cancel</button>
            </div>
          )}
          <textarea
            className="input"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Type a message..."
          />
          <input type="file" className="file-input" accept="image/*,video/*" onChange={e => setMedia(e.target.files[0])} />

          {/* live media preview */}
          {media && (
            <div style={{ marginTop: 8 }}>
              {media.type.startsWith('image') ? (
                <img src={URL.createObjectURL(media)} alt="Preview" style={{ maxWidth: '100%', borderRadius: 10 }} />
              ) : (
                <video controls style={{ maxWidth: '100%', borderRadius: 10 }}>
                  <source src={URL.createObjectURL(media)} type={media.type} />
                </video>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button className="button" onClick={handleSend}>Send</button>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div
                onMouseDown={() => setShowEffects(true)}
                onTouchStart={() => setShowEffects(true)}
                style={{
                  padding: 12,
                  borderRadius: 50,
                  background: '#0ea5e9',
                  color: '#fff',
                  display: 'inline-block',
                  cursor: 'pointer'
                }}
              >
                🎤 Effects
              </div>

              {showEffects && (
                <div style={{ marginTop: 0 }}>
                  {['none', 'chipmunk', 'robot', 'echo'].map(e => (
                    <button
                      key={e}
                      onClick={() => setEffect(e)}
                      style={{
                        marginRight: 8,
                        padding: '6px 12px',
                        backgroundColor: effect === e ? '#2563eb' : '#e5e7eb',
                        borderRadius: 6
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              )}

              <button
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                style={{
                  padding: 12,
                  borderRadius: 50,
                  background: isRecording ? '#ef4444' : '#0ea5e9',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                {isRecording ? '🔴 Recording...' : '🎤 Hold to record'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}