import React, { useRef, useState } from 'react';

export default function PodcastStream({ darkMode }) {
  const audioRef = useRef(null);
  const recorderRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [chunks, setChunks] = useState([]);
  const [url, setUrl] = useState(null);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioRef.current.srcObject = stream;
    audioRef.current.play();

    const recorder = new MediaRecorder(stream);
    recorderRef.current = recorder;
    recorder.ondataavailable = (e) => setChunks((prev) => [...prev, e.data]);
    recorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    recorderRef.current.stop();
    audioRef.current.srcObject.getTracks().forEach((track) => track.stop());
    setRecording(false);

    const blob = new Blob(chunks, { type: 'audio/webm' });
    const url = URL.createObjectURL(blob);
    setUrl(url);
  };

  return (
    <div style={{ padding: 20 }}>
      <h3>🎙️ Podcast Mode</h3>
      <audio ref={audioRef} controls muted />
      <div style={{ marginTop: 20 }}>
        {!recording ? (
          <button onClick={startRecording}>Start Recording</button>
        ) : (
          <button onClick={stopRecording}>Stop Recording</button>
        )}
      </div>
      {url && (
        <div style={{ marginTop: 10 }}>
          ✅ Recording saved: <a href={url} target="_blank">Play</a>
        </div>
      )}
    </div>
  );
}