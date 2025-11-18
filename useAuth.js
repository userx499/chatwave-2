import { useEffect, useState } from 'react';
import { onAuthStateChanged, getAuth } from 'firebase/auth';

export function useAuth() {
  const [user, setUser] = useState(null);
  const auth = getAuth();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, [auth]);

  return { user };
}