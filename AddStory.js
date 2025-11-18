import React, { useState } from 'react';
import { auth, storage, db } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

export default function AddStory({ onDone }) {
  const user = auth.currentUser;
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [tone, setTone] = useState('playful');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleUpload = async () => {
    if (!user || !file) return;
    setLoading(true);
    try {
      const storageRef = ref(storage, `stories/${user.uid}/${uuidv4()}`);
      const uploadTask = uploadBytesResumable(storageRef, file);
      const url = await new Promise((resolve, reject) => {
        uploadTask.on('state_changed', null, reject, async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        });
      });

      await addDoc(collection(db, 'stories'), {
        uid: user.uid,
        name: user.displayName || 'You',
        photo: url,
        emoji,
        tone,
        timestamp: serverTimestamp(),
      });

      onDone();
    } catch (err) {
      console.error(err);
      alert('Story upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h3>Add to Your Story</h3>
      <input type="file" accept="image/*" onChange={handleChange} />
      {preview && <img src={preview} alt="Preview" style={{ width: '100%', marginTop: 12 }} />}
      <div style={{ marginTop: 12 }}>
        <label>Emoji: </label>
        <input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={2} />
        <label style={{ marginLeft: 12 }}>Tone: </label>
        <select value={tone} onChange={(e) => setTone(e.target.value)}>
          <option value="playful">Playful</option>
          <option value="reflective">Reflective</option>
          <option value="bold">Bold</option>
        </select>
      </div>
      <button onClick={handleUpload} disabled={loading} style={{ marginTop: 12 }}>
        {loading ? 'Uploading…' : 'Share Story'}
      </button>
    </div>
  );
}