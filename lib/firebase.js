import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import admin from 'firebase-admin';

// --- Client-Side Firebase ---

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase for the client-side
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);


// --- Server-Side Firebase (Admin) ---

let adminDb;
let adminAuth;

// Only initialize admin SDK if running on the server and not already initialized
if (typeof window === 'undefined' && !admin.apps.length) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '{}');

    if (Object.keys(serviceAccount).length === 0) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON environment variable is empty or malformed.');
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });

    adminDb = admin.firestore();
    adminAuth = admin.auth();

  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    // Re-throw the error to prevent the application from starting with a broken Firebase Admin SDK
    throw new Error('Failed to initialize Firebase Admin SDK: ' + error.message);
  }
} else if (typeof window === 'undefined' && admin.apps.length) {
  // If already initialized (e.g., during hot reload), get the existing instances
  adminDb = admin.firestore();
  adminAuth = admin.auth();
}

// Export client-side and server-side instances
export { db, auth, adminDb, adminAuth };