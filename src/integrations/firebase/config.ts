import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Dev-time sanity checks for common misconfigurations
if (import.meta.env.DEV) {
  const bucket = firebaseConfig.storageBucket as string | undefined;
  if (!bucket) {
    // eslint-disable-next-line no-console
    console.warn('[Firebase] VITE_FIREBASE_STORAGE_BUCKET is missing. Image uploads will fail.');
  } else if (bucket.includes('firebasestorage.app') || bucket.startsWith('http')) {
    // eslint-disable-next-line no-console
    console.error(
      '[Firebase] VITE_FIREBASE_STORAGE_BUCKET should be the bucket name like "<project-id>.appspot.com" — not a URL or domain like "...firebasestorage.app".'
    );
  }
}
export default app;
