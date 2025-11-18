import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState('');
  const [interests, setInterests] = useState([]);

  const slides = [
    {
      title: 'Welcome to ChatWave 🌊',
      description: 'Connect, share, and vibe with your community. ChatWave is your space to be real.',
      image: 'https://cdn-icons-png.flaticon.com/512/4712/4712107.png',
    },
    {
      title: 'Express Yourself',
      description: 'Post updates, photos, emojis, and more. Your feed is your vibe.',
      image: 'https://cdn-icons-png.flaticon.com/512/4712/4712130.png',
    },
    {
      title: 'Discover Your People',
      description: 'Follow friends, explore trending posts, and join the wave.',
      image: 'https://cdn-icons-png.flaticon.com/512/4712/4712123.png',
    },
  ];

  const interestOptions = ['🎮 Gaming', '🎧 Music', '📸 Photography', '🤖 AI', '🎨 Art'];

  const toggleInterest = (interest) => {
    setInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleNext = async () => {
    if (step < slides.length) {
      setStep(step + 1);
    } else {
      const uid = auth.currentUser?.uid;
      if (uid) {
        await updateDoc(doc(db, 'users', uid), {
          username,
          interests,
          isOnboarded: true,
        });
      }
      navigate('/feed');
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <AnimatePresence mode="wait">
          {step < slides.length ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
            >
              <img src={slides[step].image} alt="Slide" style={imageStyle} />
              <h2 style={titleStyle}>{slides[step].title}</h2>
              <p style={descStyle}>{slides[step].description}</p>
              <button onClick={handleNext} style={buttonStyle}>
                Next
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="final"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
            >
              <h2 style={titleStyle}>Let’s personalize your vibe</h2>
              <input
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={inputStyle}
              />
              <p style={descStyle}>Select your interests:</p>
              <div style={chipContainer}>
                {interestOptions.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    style={{
                      ...chipStyle,
                      backgroundColor: interests.includes(interest) ? '#4CAF50' : '#eee',
                      color: interests.includes(interest) ? '#fff' : '#333',
                    }}
                  >
                    {interest}
                  </button>
                ))}
              </div>
              <button onClick={handleNext} style={buttonStyle}>
                Get Started
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Styles
const pageStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  background: '#f5f6fa',
  minHeight: '100vh',
  padding: '20px',
};

const cardStyle = {
  background: '#fff',
  padding: '30px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  maxWidth: '400px',
  width: '100%',
  textAlign: 'center',
};

const imageStyle = {
  width: '120px',
  marginBottom: '20px',
};

const titleStyle = {
  fontSize: '22px',
  fontWeight: '600',
  marginBottom: '10px',
  color: '#333',
};

const descStyle = {
  fontSize: '16px',
  color: '#666',
  marginBottom: '20px',
};

const buttonStyle = {
  padding: '12px 20px',
  fontSize: '16px',
  fontWeight: '600',
  backgroundColor: '#4CAF50',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  marginTop: '20px',
};

const inputStyle = {
  padding: '10px',
  width: '100%',
  marginBottom: '20px',
  borderRadius: '6px',
  border: '1px solid #ccc',
};

const chipContainer = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px',
  justifyContent: 'center',
  marginBottom: '20px',
};

const chipStyle = {
  padding: '8px 12px',
  borderRadius: '20px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
};
