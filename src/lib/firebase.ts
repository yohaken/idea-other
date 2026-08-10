import { initializeApp, getApps } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAKtwDyA0w885nXTvmC1jVUC4-CQFexIiw",
  authDomain: "idea-other.firebaseapp.com",
  projectId: "idea-other",
  storageBucket: "idea-other.firebasestorage.app",
  messagingSenderId: "232677073816",
  appId: "1:232677073816:web:ac95cd086415dc85dc01ed",
  measurementId: "G-J6G3MNDKL4",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app);

// Enable offline persistence so it works even when network is flaky
if (typeof window !== "undefined") {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === "failed-precondition") {
      // Multiple tabs — only one can have persistence
      console.warn("Firestore persistence: multiple tabs open");
    } else if (err.code === "unimplemented") {
      // Browser doesn't support IndexedDB
      console.warn("Firestore persistence: not supported in this browser");
    }
  });
}
