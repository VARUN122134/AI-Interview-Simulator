/**
 * ╔══════════════════════════════════════════════════════╗
 * ║  UNIVERSITY COLLEGE OF ENGINEERING ARIYALUR          ║
 * ║  Firebase Configuration & Database Utilities         ║
 * ║  Version 3.0 — MooN Software by Varun C             ║
 * ╠══════════════════════════════════════════════════════╣
 * ║  HOW TO SET UP:                                      ║
 * ║  1. Go to console.firebase.google.com                ║
 * ║  2. Open project "ucea-hostel"                       ║
 * ║  3. Settings ⚙️ → General → Your Apps → </>          ║
 * ║  4. Copy firebaseConfig and paste below              ║
 * ╚══════════════════════════════════════════════════════╝
 */

import { initializeApp }       from "firebase/app";
import { getFirestore,
         collection, doc,
         getDoc, getDocs,
         setDoc, updateDoc,
         deleteDoc, addDoc,
         query, where, orderBy,
         onSnapshot,
         serverTimestamp }      from "firebase/firestore";
import { getAuth,
         createUserWithEmailAndPassword,
         signInWithEmailAndPassword,
         signOut,
         onAuthStateChanged }   from "firebase/auth";

// ─── PASTE YOUR CONFIG HERE ──────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// ─────────────────────────────────────────────────────────────────────────────

const app       = initializeApp(FIREBASE_CONFIG);
export const db   = getFirestore(app);
export const auth = getAuth(app);

// ─── COLLECTION NAMES ────────────────────────────────────────────────────────
const COL = {
  users:      "users",
  leaves:     "leaves",
  logs:       "logs",
  complaints: "complaints",
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────

/** Register — uses mobile@ucea-hostel.internal as internal email */
export async function registerUser(data) {
  const { mobile, password, name, role, dept, hostelType, hostel, regNo, year } = data;
  const email = `${mobile}@ucea-hostel.internal`;
  const cred  = await createUserWithEmailAndPassword(auth, email, password);
  const uid   = cred.user.uid;
  await setDoc(doc(db, COL.users, uid), {
    uid, mobile, name, role,
    dept:       dept       || null,
    hostelType: hostelType || null,
    hostel:     hostel     || null,
    regNo:      regNo      || null,
    year:       year       || null,
    status:     "pending",
    createdAt:  serverTimestamp(),
  });
  await signOut(auth);
  return uid;
}

/** Login with mobile number + password */
export async function loginUser(mobile, password) {
  const email = `${mobile}@ucea-hostel.internal`;
  const cred  = await signInWithEmailAndPassword(auth, email, password);
  const snap  = await getDoc(doc(db, COL.users, cred.user.uid));
  if (!snap.exists()) throw new Error("User profile not found");
  const profile = { id: snap.id, ...snap.data() };
  if (profile.status !== "approved") {
    await signOut(auth);
    return { blocked: true, status: profile.status, name: profile.name };
  }
  return { blocked: false, profile };
}

export async function logoutUser()  { await signOut(auth); }
export function onAuthChange(cb)    { return onAuthStateChanged(auth, cb); }

// ─── USERS ────────────────────────────────────────────────────────────────────

export function watchUsers(cb) {
  return onSnapshot(collection(db, COL.users), snap =>
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}
export async function updateUserStatus(uid, status) {
  await updateDoc(doc(db, COL.users, uid), { status });
}
export async function updateUserRole(uid, role) {
  await updateDoc(doc(db, COL.users, uid), { role });
}
export async function deleteUserDoc(uid) {
  await deleteDoc(doc(db, COL.users, uid));
}

// ─── LEAVES ───────────────────────────────────────────────────────────────────

export async function applyLeave(data) {
  const ref = await addDoc(collection(db, COL.leaves), {
    ...data,
    status: "pending", teacherRem: "", wardenRem: "",
    exitTime: null, returnTime: null, override: false,
    appliedAt: serverTimestamp(),
  });
  return ref.id;
}
export async function updateLeave(leaveId, updates) {
  await updateDoc(doc(db, COL.leaves, leaveId), { ...updates, updatedAt: serverTimestamp() });
}
export function watchLeaves(cb) {
  const q = query(collection(db, COL.leaves), orderBy("appliedAt", "desc"));
  return onSnapshot(q, snap => cb(snap.docs.map(d => {
    const data = d.data();
    return { id: d.id, ...data, appliedAt: data.appliedAt?.toDate?.()?.toISOString() || "" };
  })));
}
export function watchLeavesByDept(dept, cb) {
  const q = query(collection(db, COL.leaves), where("dept", "==", dept), orderBy("appliedAt", "desc"));
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}
export function watchLeavesByHostel(hostelType, cb) {
  const q = query(collection(db, COL.leaves), where("hostelType", "==", hostelType), orderBy("appliedAt", "desc"));
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}
export function watchLeavesByStudent(studentUid, cb) {
  const q = query(collection(db, COL.leaves), where("studentId", "==", studentUid), orderBy("appliedAt", "desc"));
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}

// ─── COMPLAINTS ───────────────────────────────────────────────────────────────

export async function addComplaint(data) {
  const ref = await addDoc(collection(db, COL.complaints), {
    ...data, status: "open", ts: serverTimestamp(),
  });
  return ref.id;
}
export async function resolveComplaint(id) {
  await updateDoc(doc(db, COL.complaints, id), { status: "resolved" });
}
export function watchComplaints(cb) {
  const q = query(collection(db, COL.complaints), orderBy("ts", "desc"));
  return onSnapshot(q, snap => cb(snap.docs.map(d => {
    const data = d.data();
    return { id: d.id, ...data, ts: data.ts?.toDate?.()?.toISOString() || "" };
  })));
}

// ─── AUDIT LOGS ───────────────────────────────────────────────────────────────

export async function writeLog(action, actorName, target, ip = "—") {
  await addDoc(collection(db, COL.logs), {
    action, actor: actorName, target, ip, ts: serverTimestamp(),
  });
}
export function watchLogs(cb) {
  const q = query(collection(db, COL.logs), orderBy("ts", "desc"));
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({
    id: d.id, ...d.data(), ts: d.data().ts?.toDate?.()?.toISOString() || "",
  }))));
}

// ─── FIRESTORE RULES (paste into Firebase Console → Firestore → Rules) ───────
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
*/
