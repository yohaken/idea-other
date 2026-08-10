import {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Chat, AppSettings } from "./types";

const CHATS_COLLECTION = "chats";
const SETTINGS_DOC = "settings";
const SETTINGS_KEY = "settings";

function userDoc(userId: string) {
  return doc(db, "users", userId);
}

function chatsCol(userId: string) {
  return collection(db, "users", userId, CHATS_COLLECTION);
}

function chatDoc(userId: string, chatId: string) {
  return doc(db, "users", userId, CHATS_COLLECTION, chatId);
}

function settingsDoc(userId: string) {
  return doc(db, "users", userId, SETTINGS_COLLECTION, SETTINGS_KEY);
}

const SETTINGS_COLLECTION = "settings_collection";

// Re-use the same pattern — store settings as a single doc inside a collection
function settingsDocRef(userId: string) {
  return doc(db, "users", userId, "settings_data", SETTINGS_KEY);
}

// ============ Save all chats ============
export async function saveAllChats(userId: string, chats: Chat[]): Promise<void> {
  const col = chatsCol(userId);

  // Get existing chat IDs to find orphans
  const existing = await getDocs(col);
  const existingIds = new Set(existing.docs.map((d) => d.id));
  const newIds = new Set(chats.map((c) => c.id));
  const toDelete = [...existingIds].filter((id) => !newIds.has(id));

  // Use batch for atomic writes
  const batch = writeBatch(db);

  // Set all current chats
  for (const chat of chats) {
    const ref = chatDoc(userId, chat.id);
    const { id, ...data } = chat;
    batch.set(ref, {
      ...data,
      config: data.config,
      updatedAt: Date.now(),
    });
  }

  // Delete removed chats
  for (const id of toDelete) {
    batch.delete(chatDoc(userId, id));
  }

  await batch.commit();
}

// ============ Load all chats ============
export async function loadAllChats(userId: string): Promise<Chat[]> {
  const col = chatsCol(userId);
  const snapshot = await getDocs(col);
  const chats: Chat[] = [];
  snapshot.forEach((d) => {
    const data = d.data();
    chats.push({
      id: d.id,
      title: data.title || "แชทใหม่",
      messages: data.messages || [],
      config: data.config || { sources: ["cn"], responseLanguage: "auto", name: "", webSearch: false, model: "" },
      apiConfigured: data.apiConfigured ?? true,
      createdAt: data.createdAt || Date.now(),
    });
  });
  // Sort newest first
  chats.sort((a, b) => b.createdAt - a.createdAt);
  return chats;
}

// ============ Save settings ============
export async function saveSettingsToFirestore(userId: string, settings: AppSettings): Promise<void> {
  const ref = settingsDocRef(userId);
  await setDoc(ref, { ...settings, updatedAt: Date.now() });
}

// ============ Load settings ============
export async function loadSettingsFromFirestore(userId: string): Promise<AppSettings | null> {
  const ref = settingsDocRef(userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as AppSettings;
}
