/**
 * One-time fix (2026-12-04): restore torneo totals, add ping pong torneos, start global canjes.
 * Run from the project root:
 *   node tools/fix_torneos.mjs
 *
 * Requires: VITE_FIREBASE_* vars set in frontend/.env
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env from frontend/
const envPath = resolve(__dirname, '../frontend/.env');
const envVars = Object.fromEntries(
  readFileSync(envPath, 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => l.split('=').map((s) => s.trim()))
);

const firebaseConfig = {
  apiKey: envVars['VITE_FIREBASE_API_KEY'],
  authDomain: envVars['VITE_FIREBASE_AUTH_DOMAIN'],
  projectId: envVars['VITE_FIREBASE_PROJECT_ID'],
  storageBucket: envVars['VITE_FIREBASE_STORAGE_BUCKET'],
  messagingSenderId: envVars['VITE_FIREBASE_MESSAGING_SENDER_ID'],
  appId: envVars['VITE_FIREBASE_APP_ID'],
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function log(sport, action) {
  await addDoc(collection(db, 'scores', sport, 'history'), { action, author: 'sistema', timestamp: serverTimestamp() });
}

await setDoc(doc(db, 'scores', 'aoe'), { torneos: { nico: 2, alan: 1 } }, { merge: true });
await log('aoe', 'corrección: torneos Nico 2, Alan 1');

await setDoc(doc(db, 'scores', 'squash'), { torneos: { nico: 2, alan: 0 } }, { merge: true });
await log('squash', 'corrección: torneos Nico 2, Alan 0');

await setDoc(doc(db, 'scores', 'pingpong'), { torneos: { nico: 0, alan: 0 } }, { merge: true });
await log('pingpong', 'nuevo: 10 fechas = 1 torneo');

// Totals after fix: Nico 11, Alan 1. Available should be Nico 3, Alan 1.
await setDoc(doc(db, 'scores', 'canjes'), { nico: 8, alan: 0 });
await log('canjes', 'inicio: Nico 8 canjeados, Alan 0');

console.log('Done.');
process.exit(0);
