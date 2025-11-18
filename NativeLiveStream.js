import React, { useRef, useState } from 'react';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db } from '../firebase';

export default function NativeLiveStream({ darkMode }) {
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const [streaming, setStreaming] = useState(false);
  const [chunks, setChunks] = useState([]);
  const [uploadUrl, setUploadUrl] = useState(null);

  const startStream = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    videoRef.current.srcObject = stream;
    videoRef.current.play();

    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;
    recorder.ondataavailable = (e) => setChunks((prev) => [...prev, e.data]);
    recorder.start();
    setStreaming(true);
  };

  const stopStream = async () => {
    mediaRecorderRef.current.stop();
    videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    setStreaming(false);

    const blob = new Blob(chunks, { type: 'video/webm' });
    const storage = getStorage();
    const fileRef = ref(storage, `recordings/stream-${Date.now()}.webm`);
    await uploadBytes(fileRef, blob);
    const url = await getDownloadURL(fileRef);
    setUploadUrl(url);
    console.log('Uploaded to Firebase:', url);
  };

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
  };

  return (
    <div style={{ background: palette.bg, color: palette.text, padding: 20 }}>
      <h3>🎥 Native Livestream</h3>
      <video ref={videoRef} style={{ width: '100%', borderRadius: 12 }} muted />
      <div style={{ marginTop: 20 }}>
        {!streaming ? (
          <button onClick={startStream} style={{ padding: '10px 16px', background: '#0ea5a5', color: '#fff', border: 'none', borderRadius: 8 }}>
            🔴 Start Stream
          </button>
        ) : (
          <button onClick={stopStream} style={{ padding: '10px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8 }}>
            ⏹️ Stop Stream
          </button>
        )}
      </div>
      {uploadUrl && (
        <div style={{ marginTop: 20 }}>
          ✅ Stream uploaded: <a href={uploadUrl} target="_blank" rel="noopener noreferrer">{uploadUrl}</a>
        </div>
      )}
    </div>
  );
}