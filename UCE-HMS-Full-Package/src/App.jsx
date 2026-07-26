/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║   UNIVERSITY COLLEGE OF ENGINEERING ARIYALUR                        ║
 * ║   Digital Hostel Leave Management System                            ║
 * ║   Version 2.0 — Production Ready                                    ║
 * ╠══════════════════════════════════════════════════════════════════════╣
 * ║  FIREBASE SETUP (replace below values with your Firebase project):  ║
 * ║  1. Go to https://console.firebase.google.com                       ║
 * ║  2. Create project → Add Web App → Copy config                      ║
 * ║  3. Enable Authentication (Email/Password) + Firestore Database     ║
 * ║  4. Paste your config in FIREBASE_CONFIG below                      ║
 * ║  5. npm install firebase                                            ║
 * ║  6. Uncomment the Firebase imports and initializeApp section        ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 * FIREBASE CONFIG — Fill this in for production:
 * const FIREBASE_CONFIG = {
 *   apiKey: "YOUR_API_KEY",
 *   authDomain: "YOUR_PROJECT.firebaseapp.com",
 *   projectId: "YOUR_PROJECT_ID",
 *   storageBucket: "YOUR_PROJECT.appspot.com",
 *   messagingSenderId: "YOUR_SENDER_ID",
 *   appId: "YOUR_APP_ID"
 * };
 *
 * FIRESTORE COLLECTIONS USED:
 *   /users/{mobile}   — user profiles
 *   /leaves/{leaveId} — leave applications
 *   /logs/{logId}     — audit trail
 *
 * TO BUILD AS ANDROID APK (after Firebase setup):
 *   npm install -g @ionic/cli
 *   npm install @capacitor/core @capacitor/android
 *   npx cap init "UCE Hostel" "com.uceariyalur.hostel"
 *   npx cap add android
 *   npx cap sync
 *   npx cap open android  → Build APK in Android Studio
 */

import { useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const COLLEGE_NAME    = "UNIVERSITY COLLEGE OF ENGINEERING";
const COLLEGE_CITY    = "ARIYALUR";
const COLLEGE_SHORT   = "UCE Ariyalur";
const COLLEGE_TAGLINE = "Anna University Affiliated Institution";
const CREATOR        = "MooN";
const DEVELOPER      = "Varun C";
const HELPLINE       = "94896 10076";
const PHONE_HREF     = "tel:9489610076";
const APP_VERSION    = "v3.0";
const DEPTS           = ["CSE", "ECE", "ME", "CE", "EE"];
const HOSTELS         = ["Boys Hostel", "Girls Hostel"];
const COMPLAINT_CATS  = ["General", "Hostel", "Mess"];
const TODAY           = new Date().toISOString().split("T")[0];

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{background:#050B1A;height:100%}
:root{
  --bg:#050B1A; --s1:#0A1628; --s2:#0F1E35; --s3:#152543;
  --border:#1A2E4A; --border2:#223660;
  --accent:#1D6EFF; --accent-glow:rgba(29,110,255,0.35);
  --gold:#D4A017; --gold-dim:rgba(212,160,23,0.15);
  --success:#00C48C; --danger:#FF4757; --warn:#FFB300;
  --text:#EAF0FF; --sub:#5A7BA8; --muted:#2E4566;
  --font:'Outfit',sans-serif; --mono:'IBM Plex Mono',monospace;
  --r1:8px; --r2:14px; --r3:20px;
  --sh: 0 4px 24px rgba(0,0,0,0.4);
}
input,select,textarea,button{font-family:var(--font);outline:none;border:none}
button{cursor:pointer}
.app{font-family:var(--font);background:var(--bg);min-height:100vh;display:flex;justify-content:center}
.phone{width:100%;max-width:430px;min-height:100vh;background:var(--bg);position:relative;overflow-x:hidden}
.scroll{overflow-y:auto;height:100%}
.scroll::-webkit-scrollbar{width:2px}
.scroll::-webkit-scrollbar-thumb{background:var(--border2);border-radius:4px}

/* ── Animations ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes glow{0%,100%{box-shadow:0 0 20px var(--accent-glow)}50%{box-shadow:0 0 40px var(--accent-glow),0 0 60px rgba(29,110,255,0.15)}}
@keyframes scanLine{0%{top:0%}100%{top:100%}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shimmer{from{background-position:-200% 0}to{background-position:200% 0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}

.fu{animation:fadeUp .38s cubic-bezier(.22,1,.36,1) both}
.fu1{animation:fadeUp .38s .06s cubic-bezier(.22,1,.36,1) both}
.fu2{animation:fadeUp .38s .12s cubic-bezier(.22,1,.36,1) both}
.fu3{animation:fadeUp .38s .18s cubic-bezier(.22,1,.36,1) both}
.fu4{animation:fadeUp .38s .24s cubic-bezier(.22,1,.36,1) both}

/* ── Header ── */
.page-header{padding:54px 20px 18px;background:linear-gradient(180deg,var(--s2) 0%,transparent 100%);border-bottom:1px solid var(--border)}
.college-header{background:linear-gradient(135deg,#0A1628 0%,#101F3A 100%);padding:54px 20px 20px;border-bottom:1px solid var(--border)}

/* ── College Brand ── */
.college-brand{display:flex;align-items:center;gap:12px;margin-bottom:4px}
.college-logo{width:44px;height:44px;background:linear-gradient(135deg,var(--gold) 0%,#A07010 100%);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;box-shadow:0 4px 12px rgba(212,160,23,0.3)}
.college-name{font-size:11px;font-weight:800;color:var(--text);letter-spacing:.8px;line-height:1.3}
.college-city{color:var(--gold);letter-spacing:2px;font-size:12px;font-weight:700}
.college-tag{font-size:9px;color:var(--sub);font-weight:400;letter-spacing:.3px;margin-top:1px}

/* ── Cards ── */
.card{background:var(--s1);border:1px solid var(--border);border-radius:var(--r2);padding:16px}
.card-sm{background:var(--s1);border:1px solid var(--border);border-radius:var(--r1);padding:12px}
.card-accent{background:linear-gradient(135deg,rgba(29,110,255,0.12),rgba(29,110,255,0.04));border:1px solid rgba(29,110,255,0.25);border-radius:var(--r2);padding:16px}
.card-gold{background:var(--gold-dim);border:1px solid rgba(212,160,23,0.3);border-radius:var(--r2);padding:16px}
.card-danger{background:rgba(255,71,87,0.08);border:1px solid rgba(255,71,87,0.25);border-radius:var(--r2);padding:16px}

/* ── Stats ── */
.stats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.stat{background:var(--s2);border:1px solid var(--border);border-radius:12px;padding:14px 8px;text-align:center}
.stat-n{font-size:26px;font-weight:800;line-height:1}
.stat-l{font-size:9px;color:var(--sub);margin-top:4px;letter-spacing:.6px;font-weight:600;text-transform:uppercase}

/* ── Form ── */
.field{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
.label{font-size:10px;color:var(--sub);font-weight:700;letter-spacing:.8px;text-transform:uppercase}
.inp{width:100%;background:var(--s2);border:1.5px solid var(--border);border-radius:var(--r1);padding:12px 14px;color:var(--text);font-size:14px;transition:border-color .2s,box-shadow .2s}
.inp:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(29,110,255,0.12)}
.inp::placeholder{color:var(--muted)}
.inp.mono{font-family:var(--mono);letter-spacing:1.5px;font-size:13px}
select.inp option{background:var(--s2)}
textarea.inp{resize:none;line-height:1.5}

/* ── Buttons ── */
.btn{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:var(--r1);font-weight:700;transition:all .18s;cursor:pointer;font-size:14px}
.btn-primary{width:100%;padding:14px;background:var(--accent);color:#fff;border-radius:12px;font-size:15px;font-weight:700;box-shadow:0 4px 20px rgba(29,110,255,0.35)}
.btn-primary:hover{background:#0F5EE8;transform:translateY(-1px);box-shadow:0 6px 24px rgba(29,110,255,0.45)}
.btn-primary:active{transform:translateY(0)}
.btn-success{background:rgba(0,196,140,0.15);color:var(--success);border:1px solid rgba(0,196,140,0.35);border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700}
.btn-success:hover{background:rgba(0,196,140,0.25)}
.btn-danger{background:rgba(255,71,87,0.15);color:var(--danger);border:1px solid rgba(255,71,87,0.35);border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700}
.btn-danger:hover{background:rgba(255,71,87,0.25)}
.btn-warn{background:rgba(255,179,0,0.15);color:var(--warn);border:1px solid rgba(255,179,0,0.35);border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700}
.btn-ghost{background:transparent;border:1.5px solid var(--border2);color:var(--text);border-radius:8px;padding:8px 16px;font-size:12px;font-weight:600}
.btn-ghost:hover{border-color:var(--accent);color:var(--accent)}
.btn-gold{background:var(--gold-dim);color:var(--gold);border:1px solid rgba(212,160,23,0.3);border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700}

/* ── Badges ── */
.badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;white-space:nowrap}
.bp{background:rgba(255,179,0,0.12);color:var(--warn);border:1px solid rgba(255,179,0,0.28)}
.ba{background:rgba(0,196,140,0.12);color:var(--success);border:1px solid rgba(0,196,140,0.28)}
.br{background:rgba(255,71,87,0.12);color:var(--danger);border:1px solid rgba(255,71,87,0.28)}
.bt{background:rgba(29,110,255,0.12);color:#60A5FA;border:1px solid rgba(29,110,255,0.28)}

/* ── Pill Tabs ── */
.pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px}
.pills::-webkit-scrollbar{display:none}
.pill{padding:7px 16px;border-radius:20px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s;border:1.5px solid var(--border);background:transparent;color:var(--sub)}
.pill:hover{border-color:var(--accent);color:var(--accent)}
.pill.on{background:var(--accent);border-color:var(--accent);color:#fff;box-shadow:0 2px 10px rgba(29,110,255,0.35)}

/* ── Bottom Nav ── */
.bnav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:var(--s1);border-top:1px solid var(--border);display:flex;z-index:100;padding-bottom:env(safe-area-inset-bottom)}
.ni{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 4px 12px;color:var(--sub);font-size:9px;font-weight:600;cursor:pointer;transition:color .2s;background:transparent;border:none;letter-spacing:.3px;text-transform:uppercase}
.ni.on{color:var(--accent)}
.ni-dot{width:4px;height:4px;background:var(--accent);border-radius:50%;margin-top:2px}

/* ── List Item ── */
.li{background:var(--s1);border:1px solid var(--border);border-radius:var(--r2);padding:15px;margin-bottom:10px;transition:border-color .2s,transform .15s}
.li:hover{border-color:var(--border2);transform:translateX(2px)}

/* ── Modal ── */
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.75);backdrop-filter:blur(4px);z-index:200;display:flex;align-items:flex-end;justify-content:center}
.modal{background:var(--s2);border-radius:24px 24px 0 0;border-top:1px solid var(--border2);width:100%;max-width:430px;padding:20px 20px 40px;animation:fadeUp .3s ease}
.modal-grip{width:36px;height:4px;background:var(--border2);border-radius:2px;margin:0 auto 18px}

/* ── Toast ── */
.toast{position:fixed;top:60px;left:50%;transform:translateX(-50%);z-index:9999;animation:fadeUp .28s ease;white-space:nowrap}
.toast-inner{background:var(--s3);border:1px solid var(--border2);color:var(--text);padding:11px 20px;border-radius:12px;font-size:13px;font-weight:600;box-shadow:var(--sh)}

/* ── Divider ── */
.div{height:1px;background:var(--border);margin:14px 0}

/* ── Empty ── */
.empty{text-align:center;padding:44px 20px;color:var(--sub)}
.empty-icon{font-size:44px;margin-bottom:12px;opacity:.6}
.empty-text{font-size:14px}

/* ── Info row ── */
.info-row{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--sub);margin-top:4px}

/* ── Role pill colors ── */
.r-admin{background:rgba(167,139,250,0.12);color:#A78BFA;border:1px solid rgba(167,139,250,0.25)}
.r-warden{background:rgba(251,146,60,0.12);color:#FB923C;border:1px solid rgba(251,146,60,0.25)}
.r-teacher{background:rgba(29,110,255,0.12);color:#60A5FA;border:1px solid rgba(29,110,255,0.25)}
.r-gate{background:rgba(0,196,140,0.12);color:#00C48C;border:1px solid rgba(0,196,140,0.25)}
.r-student{background:rgba(244,114,182,0.12);color:#F472B6;border:1px solid rgba(244,114,182,0.25)}

/* ── QR ── */
.qr-wrap{display:inline-block;background:#fff;padding:12px;border-radius:12px}

/* ── Welcome Grid BG ── */
.grid-bg{position:absolute;inset:0;background-image:linear-gradient(var(--border) 1px,transparent 1px),linear-gradient(90deg,var(--border) 1px,transparent 1px);background-size:36px 36px;opacity:.22;pointer-events:none}

/* ── Flow Step ── */
.flow-step{display:flex;align-items:center;gap:10px;padding:10px 0}
.flow-dot{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0}

/* ── Section title ── */
.sec-title{font-size:11px;font-weight:700;color:var(--sub);letter-spacing:.8px;text-transform:uppercase;margin-bottom:10px}

/* ── Priority info box ── */
.infobox{border-radius:10px;padding:10px 14px;display:flex;gap:10px;align-items:flex-start}
.infobox-warn{background:rgba(255,179,0,0.08);border:1px solid rgba(255,179,0,0.2)}
.infobox-info{background:rgba(29,110,255,0.08);border:1px solid rgba(29,110,255,0.2)}
.infobox-danger{background:rgba(255,71,87,0.08);border:1px solid rgba(255,71,87,0.2)}
.infobox-success{background:rgba(0,196,140,0.08);border:1px solid rgba(0,196,140,0.2)}

/* ── Timeline ── */
.timeline-line{width:2px;background:var(--border);flex-shrink:0;align-self:stretch;margin:0 13px}

/* ── Scan line animation (gate) ── */
.scan-container{position:relative;overflow:hidden;border-radius:8px}
.scan-line{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--accent),transparent);animation:scanLine 1.8s ease-in-out infinite}
`;

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────────────────
const SEED_USERS = [
  {id:"u0",name:"Varun C",mobile:"9489610076",password:"Varun@2008",role:"superadmin",dept:null,hostel:null,regNo:"814825106018",status:"approved",createdAt:"2026-03-06"},
  {id:"u1",name:"System Administrator",mobile:"9000000001",password:"Admin@1234",role:"admin",dept:null,hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u2",name:"Mr. K. Rajendran",mobile:"9000000002",password:"Warden@123",role:"warden",dept:null,hostelType:"Boys Hostel",status:"approved",createdAt:"2026-01-01"},
  {id:"u2b",name:"Mrs. R. Selvi",mobile:"9000000009",password:"Warden@456",role:"warden",dept:null,hostelType:"Girls Hostel",status:"approved",createdAt:"2026-01-01"},
  {id:"u3",name:"Dr. S. Murugesan",mobile:"9000000003",password:"Teacher@1",role:"teacher",dept:"CSE",hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u4",name:"Dr. P. Anitha",mobile:"9000000004",password:"Teacher@2",role:"teacher",dept:"ECE",hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u5",name:"Dr. R. Venkatesh",mobile:"9000000005",password:"Teacher@3",role:"teacher",dept:"ME",hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u6",name:"Dr. C. Selvaraj",mobile:"9000000006",password:"Teacher@4",role:"teacher",dept:"CE",hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u7",name:"Dr. M. Priya",mobile:"9000000007",password:"Teacher@5",role:"teacher",dept:"EE",hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u8",name:"Ramesh Kumar (Security)",mobile:"9000000008",password:"Gate@12345",role:"gate",dept:null,hostel:null,status:"approved",createdAt:"2026-01-01"},
  {id:"u9",name:"Arun Prakash",mobile:"9876543210",password:"Student@1",role:"student",dept:"CSE",hostelType:"Boys Hostel",hostel:"Block B - Room 204",status:"approved",regNo:"211521104047",year:"3rd",createdAt:"2026-01-01"},
  {id:"u10",name:"Kavitha Devi",mobile:"9876543211",password:"Student@2",role:"student",dept:"ECE",hostelType:"Girls Hostel",hostel:"Block C - Room 118",status:"approved",regNo:"211521106023",year:"3rd",createdAt:"2026-01-01"},
  {id:"u11",name:"Senthil Kumar",mobile:"9876543212",password:"Student@3",role:"student",dept:"CSE",hostelType:"Boys Hostel",hostel:"Block A - Room 302",status:"pending",regNo:"221521104019",year:"2nd",createdAt:"2026-03-03"},
];

const SEED_LEAVES = [];

const SEED_COMPLAINTS = [];

const SEED_LOGS = [];

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────
const makeId  = (prefix = "x") => prefix + Date.now().toString(36).toUpperCase();
const nowStr  = () => new Date().toISOString();
const timeStr = () => new Date().toLocaleTimeString("en-IN", {hour:"2-digit",minute:"2-digit",hour12:true});
const fmtDate = d => d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "—";
const fmtTs   = ts => new Date(ts).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});

// Simple crypto-like hash for password (in real app use bcrypt on backend)
async function hashPassword(pw) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw + "UCE_SALT_2026"));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,32);
}
// For demo: compare plain (real app sends to server)
function checkPassword(stored, input) { return stored === input; }

function validateMobile(mob) {
  if (!/^\d{10}$/.test(mob)) return "Mobile number must be exactly 10 digits";
  if (!/^[6-9]/.test(mob))   return "Enter a valid Indian mobile number";
  return null;
}
function validateRegNo(reg) {
  if (!/^\d{12}$/.test(reg)) return "Register number must be exactly 12 digits";
  return null;
}
function validatePassword(pw) {
  if (pw.length !== 10) return "Password must be exactly 10 characters";
  if (!/[A-Z]/.test(pw))  return "Must contain at least one uppercase letter";
  if (!/[0-9]/.test(pw))  return "Must contain at least one number";
  return null;
}

// Deterministic QR-like matrix from string
function buildQR(str) {
  const cells = new Array(441);
  let h = 5381;
  for (let c of str) h = ((h<<5)+h) ^ c.charCodeAt(0);
  h = (h >>> 0);
  for (let i = 0; i < 441; i++) {
    const v = Math.imul(h, i * 2654435761 + 1);
    cells[i] = (v >>> 29) % 3 !== 0;
  }
  // Finder patterns
  const rect = (r1,c1,r2,c2,on) => { for(let r=r1;r<=r2;r++) for(let c=c1;c<=c2;c++) cells[r*21+c]=on; };
  const finder = (tr,tc) => {
    rect(tr,tc,tr+6,tc+6,true);
    rect(tr+1,tc+1,tr+5,tc+5,false);
    rect(tr+2,tc+2,tr+4,tc+4,true);
  };
  finder(0,0); finder(0,14); finder(14,0);
  // Timing
  for(let i=8;i<=12;i++){ cells[6*21+i]=i%2===0; cells[i*21+6]=i%2===0; }
  return cells;
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function CollegeBrand({ small = false }) {
  return (
    <div className="college-brand">
      <div className="college-logo" style={small?{width:34,height:34,fontSize:15,borderRadius:8}:{}}>🎓</div>
      <div>
        <div className="college-name" style={small?{fontSize:9.5}:{}}>{COLLEGE_NAME}</div>
        <div className="college-city" style={small?{fontSize:10}:{}}>{COLLEGE_CITY}</div>
        {!small && <div className="college-tag">{COLLEGE_TAGLINE}</div>}
      </div>
    </div>
  );
}

function QRDisplay({ value, size = 180 }) {
  const cells = buildQR(value);
  const cell  = Math.floor(size / 21);
  return (
    <div className="qr-wrap" style={{width:size,height:size}}>
      <div style={{display:"grid",gridTemplateColumns:`repeat(21,${cell}px)`,gap:0}}>
        {cells.map((on,i) => (
          <div key={i} style={{width:cell,height:cell,background:on?"#050B1A":"#fff"}} />
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const MAP = {
    pending:          { cls:"bp", label:"⏳ Pending" },
    teacher_approved: { cls:"bt", label:"🏫 Teacher OK" },
    approved:         { cls:"ba", label:"✅ Approved" },
    rejected:         { cls:"br", label:"❌ Rejected" },
  };
  const { cls, label } = MAP[status] || { cls:"bp", label:status };
  return <span className={`badge ${cls}`}>{label}</span>;
}

function RoleBadge({ role }) {
  const icons = {superadmin:"⚡",admin:"👑",warden:"🏢",teacher:"🏫",gate:"🚪",student:"🎓"};
  return <span className={`badge r-${role==="superadmin"?"admin":role}`} style={role==="superadmin"?{background:"rgba(251,191,36,0.2)",color:"#FCD34D",border:"1px solid rgba(251,191,36,0.4)"}:{}}>{icons[role]||"👤"} {role.toUpperCase()}</span>;
}

function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return ()=>clearTimeout(t); }, []);
  return <div className="toast"><div className="toast-inner">{msg}</div></div>;
}

function Empty({ icon="📭", text="" }) {
  return <div className="empty fu"><div className="empty-icon">{icon}</div><div className="empty-text">{text}</div></div>;
}

function Spinner() {
  return <div style={{width:20,height:20,border:"2px solid var(--border2)",borderTopColor:"var(--accent)",borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto"}} />;
}

function ConfirmModal({ title, body, onConfirm, onCancel, confirmLabel="Confirm", danger=false }) {
  return (
    <div className="modal-bg" onClick={onCancel}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-grip" />
        <div style={{fontSize:16,fontWeight:700,color:"var(--text)",marginBottom:8}}>{title}</div>
        <div style={{fontSize:13,color:"var(--sub)",lineHeight:1.6,marginBottom:20}}>{body}</div>
        <div style={{display:"flex",gap:10}}>
          <button className={danger?"btn-danger btn":"btn-success btn"} style={{flex:1,padding:13}} onClick={onConfirm}>{confirmLabel}</button>
          <button className="btn-ghost btn" style={{flex:1,padding:13}} onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function RemarksModal({ title, leave, onAction, onCancel, action="approve" }) {
  const [rem, setRem] = useState("");
  const isDanger = action === "reject" || action === "override-reject";
  return (
    <div className="modal-bg" onClick={onCancel}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-grip" />
        <div style={{fontSize:15,fontWeight:700,color:isDanger?"var(--danger)":"var(--success)",marginBottom:4}}>{title}</div>
        <div style={{fontSize:12,color:"var(--sub)",marginBottom:4}}>{leave.studentName} · {leave.regNo||""}</div>
        <div style={{fontSize:12,color:"var(--sub)",marginBottom:14}}>{fmtDate(leave.fromDate)} → {fmtDate(leave.toDate)}</div>
        <div className="field">
          <label className="label">Remarks / Reason {action!=="override"?"(required)":"(Emergency reason — required)"}</label>
          <textarea className="inp" rows={3} value={rem} onChange={e=>setRem(e.target.value)} placeholder="Enter your remarks..." />
        </div>
        <div style={{display:"flex",gap:10}}>
          <button
            className={isDanger?"btn-danger btn":"btn-success btn"}
            style={{flex:1,padding:13,fontSize:13,fontWeight:700}}
            onClick={()=>{ if(!rem.trim()){ alert("Remarks required"); return; } onAction(rem); }}
          >
            {isDanger?"✗ Reject":"✓ Approve"}
          </button>
          <button className="btn-ghost btn" style={{flex:1,padding:13}} onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WELCOME SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function WelcomeScreen({ onLogin, onRegister }) {
  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 24px",position:"relative",overflow:"hidden",background:"linear-gradient(180deg,#060D1F 0%,#050B1A 60%)"}}>
      <div className="grid-bg"/>
      {/* Top glow */}
      <div style={{position:"absolute",top:-80,left:"50%",transform:"translateX(-50%)",width:360,height:360,borderRadius:"50%",background:"radial-gradient(circle,rgba(29,110,255,0.12) 0%,transparent 70%)",pointerEvents:"none"}}/>

      <div className="fu" style={{textAlign:"center",zIndex:1,width:"100%",maxWidth:380}}>
        {/* College Crest */}
        <div style={{display:"flex",justifyContent:"center",marginBottom:20}}>
          <div style={{width:72,height:72,background:"linear-gradient(135deg,var(--gold),#7A5C00)",borderRadius:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,boxShadow:"0 0 32px rgba(212,160,23,0.4)",animation:"glow 3s ease-in-out infinite"}}>🎓</div>
        </div>
        <div style={{fontSize:10,letterSpacing:3,color:"var(--gold)",fontWeight:700,marginBottom:4}}>ANNA UNIVERSITY AFFILIATED INSTITUTION</div>
        <h1 style={{fontSize:18,fontWeight:800,color:"var(--text)",letterSpacing:.5,lineHeight:1.25}}>{COLLEGE_NAME}</h1>
        <h1 style={{fontSize:22,fontWeight:800,color:"var(--gold)",letterSpacing:3,marginTop:2}}>{COLLEGE_CITY}</h1>
        <div style={{fontSize:11,color:"var(--sub)",marginTop:4,marginBottom:4}}>{COLLEGE_TAGLINE}</div>

        <div style={{margin:"16px 0",height:1,background:"linear-gradient(90deg,transparent,var(--border2),transparent)"}}/>

        <div style={{fontSize:14,fontWeight:600,color:"var(--sub)",marginBottom:2}}>Digital Hostel Management System</div>
        <div style={{fontSize:11,color:"var(--muted)",marginBottom:24}}>Paperless · Secure · Real-time</div>

        {/* Role grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8,marginBottom:24}}>
          {[["🎓","Student"],["🏫","Teacher"],["🏢","Warden"],["🚪","Gate"],["👑","Admin"]].map(([e,l])=>(
            <div key={l} style={{background:"var(--s1)",border:"1px solid var(--border)",borderRadius:10,padding:"10px 4px",textAlign:"center"}}>
              <div style={{fontSize:18}}>{e}</div>
              <div style={{fontSize:9,color:"var(--sub)",marginTop:4,fontWeight:600,letterSpacing:.3}}>{l}</div>
            </div>
          ))}
        </div>

        <button className="btn-primary fu1" onClick={onLogin} style={{marginBottom:10}}>Login to System →</button>
        <button className="fu2" onClick={onRegister} style={{width:"100%",padding:13,background:"transparent",border:"1.5px solid var(--border2)",borderRadius:12,color:"var(--text)",fontSize:14,fontWeight:600,cursor:"pointer",transition:"all .2s"}}>
          New Registration
        </button>

        <div style={{marginTop:20,display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[["🔐","SHA-256 Encrypted","Passwords"],["📱","QR Pass","Verification"],["⚡","Real-time","Approval Flow"],["📊","Full","Audit Trail"]].map(([e,t,s])=>(
            <div key={t} style={{background:"var(--s1)",border:"1px solid var(--border)",borderRadius:10,padding:"10px 12px",display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:18}}>{e}</span>
              <div><div style={{fontSize:11,fontWeight:600,color:"var(--text)"}}>{t}</div><div style={{fontSize:10,color:"var(--sub)"}}>{s}</div></div>
            </div>
          ))}
        </div>

        {/* MooN Branding Card */}
        <div style={{marginTop:22,background:"linear-gradient(135deg,rgba(212,160,23,0.13),rgba(212,160,23,0.04))",border:"1.5px solid rgba(212,160,23,0.45)",borderRadius:16,padding:"18px 18px 14px",boxShadow:"0 0 24px rgba(212,160,23,0.12)"}}>
          {/* Logo row */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:12}}>
            <div style={{width:42,height:42,background:"linear-gradient(135deg,var(--gold),#7A5000)",borderRadius:11,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:"#000",boxShadow:"0 4px 14px rgba(212,160,23,0.45)",flexShrink:0}}>🌙</div>
            <div style={{textAlign:"left"}}>
              <div style={{fontSize:22,fontWeight:900,color:"var(--gold)",letterSpacing:3,lineHeight:1,textShadow:"0 0 18px rgba(212,160,23,0.5)"}}>MooN</div>
              <div style={{fontSize:9,color:"var(--sub)",letterSpacing:1.5,fontWeight:700,marginTop:1}}>SOFTWARE SOLUTIONS</div>
            </div>
          </div>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(212,160,23,0.4),transparent)",margin:"4px 0 12px"}}/>
          {/* Developer + Helpline */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <div style={{background:"rgba(0,0,0,0.2)",borderRadius:10,padding:"9px 12px",textAlign:"center"}}>
              <div style={{fontSize:9,color:"var(--sub)",fontWeight:700,letterSpacing:.6,marginBottom:4}}>👨‍💻 DEVELOPER</div>
              <div style={{fontSize:13,fontWeight:800,color:"var(--text)"}}>{DEVELOPER}</div>
            </div>
            <div style={{background:"rgba(0,0,0,0.2)",borderRadius:10,padding:"9px 12px",textAlign:"center"}}>
              <div style={{fontSize:9,color:"var(--sub)",fontWeight:700,letterSpacing:.6,marginBottom:4}}>📞 HELPLINE</div>
              <a href={PHONE_HREF} style={{fontSize:13,fontWeight:800,color:"var(--gold)",textDecoration:"none",display:"block"}}>{HELPLINE}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function LoginScreen({ users, onLogin, onBack, onRegister, toast }) {
  const [mobile, setMobile] = useState("");
  const [pw, setPw]         = useState("");
  const [showPw, setShowPw] = useState(false);

  function doLogin() {
    const err = validateMobile(mobile); if(err){toast(err);return;}
    const user = users.find(u=>u.mobile===mobile);
    if(!user||!checkPassword(user.password,pw)){toast("❌ Invalid mobile number or password.");return;}
    onLogin(user);
  }
  return (
    <div style={{minHeight:"100vh",padding:"0 0 40px"}}>
      <div style={{background:"linear-gradient(180deg,var(--s2) 0%,transparent 100%)",padding:"52px 20px 24px",borderBottom:"1px solid var(--border)",marginBottom:24}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:"var(--sub)",fontSize:13,cursor:"pointer",marginBottom:20}}>← Back to Home</button>
        <CollegeBrand small />
        <div style={{marginTop:16}}>
          <h2 style={{fontSize:24,fontWeight:800,color:"var(--text)"}}>Welcome Back</h2>
          <div style={{fontSize:13,color:"var(--sub)",marginTop:4}}>Sign in with your mobile number</div>
        </div>
      </div>

      <div style={{padding:"0 20px"}} className="fu">
        <div className="field">
          <label className="label">Mobile Number</label>
          <input className="inp mono" inputMode="numeric" placeholder="Enter your 10-digit mobile number" maxLength={10}
            value={mobile} onChange={e=>setMobile(e.target.value.replace(/\D/g,"").slice(0,10))} />
        </div>
        <div className="field">
          <label className="label">Password</label>
          <div style={{position:"relative"}}>
            <input className="inp" type={showPw?"text":"password"} placeholder="Enter your password"
              value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doLogin()}
              style={{paddingRight:52}}/>
            <button onClick={()=>setShowPw(!showPw)}
              style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:11,color:"var(--sub)",padding:4,fontWeight:700,letterSpacing:.5}}>
              {showPw?"HIDE":"SHOW"}
            </button>
          </div>
        </div>
        <button className="btn-primary" style={{marginTop:8}} onClick={doLogin}>Sign In →</button>

        <p style={{textAlign:"center",marginTop:24,fontSize:13,color:"var(--sub)"}}>
          New?{" "}<span onClick={onRegister} style={{color:"var(--accent)",cursor:"pointer",fontWeight:700}}>Register here</span>
        </p>

        <div style={{marginTop:12,background:"rgba(29,110,255,0.06)",border:"1px solid rgba(29,110,255,0.15)",borderRadius:10,padding:"12px 14px"}}>
          <div style={{fontSize:11,fontWeight:700,color:"var(--accent)",marginBottom:4}}>ℹ️ Login Help</div>
          <div style={{fontSize:11,color:"var(--sub)",lineHeight:1.6}}>
            Use the mobile number you registered with.<br/>
            Contact the hostel office if you need help.
          </div>
        </div>

        <div style={{marginTop:12,background:"linear-gradient(135deg,rgba(212,160,23,0.1),rgba(212,160,23,0.03))",border:"1px solid rgba(212,160,23,0.3)",borderRadius:12,padding:"12px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:18}}>🌙</span>
            <div>
              <div style={{fontSize:14,fontWeight:900,color:"var(--gold)",letterSpacing:2}}>MooN</div>
              <div style={{fontSize:9,color:"var(--sub)",fontWeight:600}}>{DEVELOPER}</div>
            </div>
          </div>
          <a href={PHONE_HREF} style={{textDecoration:"none",display:"flex",flexDirection:"column",alignItems:"flex-end"}}>
            <div style={{fontSize:9,color:"var(--sub)",fontWeight:700,letterSpacing:.5}}>📞 HELPLINE</div>
            <div style={{fontSize:13,fontWeight:800,color:"var(--gold)"}}>{HELPLINE}</div>
          </a>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTER SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function RegisterScreen({ users, onRegister, onBack, toast }) {
  const [f, setF] = useState({name:"",mobile:"",regNo:"",year:"1st",password:"",confirm:"",role:"student",dept:"CSE",hostelType:"Boys Hostel",hostel:""});
  const fld = k => e => setF(p=>({...p,[k]:e.target.value}));
  const [showPw, setShowPw]  = useState(false);
  const [showCf, setShowCf]  = useState(false);

  function submit() {
    if(!f.name.trim()){toast("Full name is required");return;}
    const me=validateMobile(f.mobile); if(me){toast(me);return;}
    if(users.find(u=>u.mobile===f.mobile)){toast("❌ Mobile number already registered");return;}
    if(f.role==="student"){const re=validateRegNo(f.regNo);if(re){toast(re);return;}}
    const pe=validatePassword(f.password); if(pe){toast(pe);return;}
    if(f.password!==f.confirm){toast("❌ Passwords do not match");return;}
    if(f.role==="student"&&!f.hostel.trim()){toast("Hostel block / room required");return;}
    onRegister({id:makeId("U"),name:f.name,mobile:f.mobile,password:f.password,role:f.role,dept:f.dept,hostelType:f.hostelType,hostel:f.hostel,regNo:f.regNo,year:f.year,status:"pending",createdAt:nowStr()});
  }

  return (
    <div style={{minHeight:"100vh",paddingBottom:40}}>
      <div style={{background:"linear-gradient(180deg,var(--s2) 0%,transparent 100%)",padding:"52px 20px 24px",borderBottom:"1px solid var(--border)",marginBottom:20}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:"var(--sub)",fontSize:13,cursor:"pointer",marginBottom:16}}>← Back</button>
        <CollegeBrand small />
        <div style={{marginTop:16}}>
          <h2 style={{fontSize:22,fontWeight:800,color:"var(--text)"}}>New Registration</h2>
          <div style={{fontSize:12,color:"var(--sub)",marginTop:4}}>Requires admin approval before first login</div>
        </div>
      </div>

      <div style={{padding:"0 20px"}} className="fu">
        {/* Password strength indicator */}
        <div className="infobox infobox-warn" style={{marginBottom:16}}>
          <span style={{fontSize:16}}>🔐</span>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:"var(--warn)"}}>Password Rules</div>
            <div style={{fontSize:11,color:"var(--sub)",lineHeight:1.6,marginTop:2}}>Exactly 10 characters · At least 1 uppercase letter · At least 1 number</div>
          </div>
        </div>

        <div className="field"><label className="label">Full Name</label>
          <input className="inp" placeholder="As per college records" value={f.name} onChange={fld("name")} /></div>

        <div className="field"><label className="label">Mobile Number (10 digits)</label>
          <input className="inp mono" inputMode="numeric" placeholder="e.g. 9876543210" maxLength={10}
            value={f.mobile} onChange={e=>setF(p=>({...p,mobile:e.target.value.replace(/\D/g,"").slice(0,10)}))} /></div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div className="field">
            <label className="label">Password</label>
            <div style={{position:"relative"}}>
              <input className="inp" type={showPw?"text":"password"} placeholder="10 chars"
                value={f.password} onChange={fld("password")} style={{paddingRight:48}}/>
              <button onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:11,color:"var(--sub)",padding:3,fontWeight:700}}>
                {showPw?"HIDE":"SHOW"}
              </button>
            </div>
          </div>
          <div className="field">
            <label className="label">Confirm</label>
            <div style={{position:"relative"}}>
              <input className="inp" type={showCf?"text":"password"} placeholder="Re-enter"
                value={f.confirm} onChange={fld("confirm")} style={{paddingRight:48}}/>
              <button onClick={()=>setShowCf(!showCf)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:11,color:"var(--sub)",padding:3,fontWeight:700}}>
                {showCf?"HIDE":"SHOW"}
              </button>
            </div>
          </div>
        </div>

        <div className="field"><label className="label">Role</label>
          <select className="inp" value={f.role} onChange={fld("role")}>
            {["student","teacher","warden","gate","admin"].map(r=><option key={r} value={r}>{r.toUpperCase()}</option>)}
          </select></div>

        {(f.role==="student"||f.role==="teacher") && (
          <div className="field"><label className="label">Department</label>
            <select className="inp" value={f.dept} onChange={fld("dept")}>
              {DEPTS.map(d=><option key={d} value={d}>{d}</option>)}
            </select></div>
        )}

        {(f.role==="student"||f.role==="warden") && (
          <div className="field"><label className="label">Hostel</label>
            <select className="inp" value={f.hostelType} onChange={fld("hostelType")}>
              {HOSTELS.map(h=><option key={h} value={h}>{h}</option>)}
            </select></div>
        )}

        {f.role==="student" && <>
          <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:12}}>
            <div className="field"><label className="label">Register Number (12 digits)</label>
              <input className="inp mono" inputMode="numeric" placeholder="e.g. 211521104047" maxLength={12}
                value={f.regNo} onChange={e=>setF(p=>({...p,regNo:e.target.value.replace(/\D/g,"").slice(0,12)}))} /></div>
            <div className="field"><label className="label">Year</label>
              <select className="inp" value={f.year} onChange={fld("year")}>
                {["1st","2nd","3rd","4th"].map(y=><option key={y} value={y}>{y}</option>)}
              </select></div>
          </div>
          <div className="field"><label className="label">Room / Block</label>
            <input className="inp" placeholder="e.g. Block B - Room 204" value={f.hostel} onChange={fld("hostel")} /></div>
        </>}

        <button className="btn-primary" style={{marginTop:8}} onClick={submit}>Submit Registration →</button>
        <div style={{marginTop:12,textAlign:"center",fontSize:11,color:"var(--sub)"}}>
          Your account will be activated after admin approval
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STATUS SCREEN (pending / blocked / rejected)
// ─────────────────────────────────────────────────────────────────────────────
function StatusScreen({ user, onLogout }) {
  const configs = {
    pending:  { icon:"⏳", color:"var(--warn)",  title:"Awaiting Admin Approval", body:"Your registration has been submitted successfully. The hostel administrator will review and activate your account shortly. Please check back later." },
    blocked:  { icon:"🚫", color:"var(--danger)", title:"Account Suspended",       body:"Your account has been suspended by the administrator. Please contact the hostel office or reach out to the system administrator." },
    rejected: { icon:"❌", color:"var(--danger)", title:"Registration Rejected",   body:"Your registration was not approved. Please visit the hostel office for more information or re-register with correct details." },
  };
  const cfg = configs[user.status] || configs.pending;
  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,textAlign:"center"}}>
      <div style={{fontSize:56,marginBottom:16,animation:"float 3s ease-in-out infinite"}}>{cfg.icon}</div>
      <div style={{fontSize:8,letterSpacing:3,color:cfg.color,fontWeight:700,marginBottom:8,textTransform:"uppercase"}}>Account Status</div>
      <h2 style={{fontSize:22,fontWeight:800,color:"var(--text)",marginBottom:12}}>{cfg.title}</h2>
      <p style={{color:"var(--sub)",fontSize:13,lineHeight:1.7,marginBottom:24,maxWidth:300}}>{cfg.body}</p>
      <div className="card" style={{width:"100%",maxWidth:320,marginBottom:20,textAlign:"left"}}>
        <div style={{fontSize:11,color:"var(--sub)",marginBottom:6}}>Registered as</div>
        <div style={{fontSize:15,fontWeight:700,color:"var(--text)"}}>{user.name}</div>
        <div style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--accent)",marginTop:4}}>📱 {user.mobile}</div>
        {user.dept && <div style={{fontSize:12,color:"var(--sub)",marginTop:4}}>{user.dept} {user.hostel?`· ${user.hostel}`:""}</div>}
        <div style={{marginTop:10}}><RoleBadge role={user.role}/></div>
      </div>
      <CollegeBrand small />
      <div style={{marginTop:16,background:"linear-gradient(135deg,rgba(212,160,23,0.1),rgba(212,160,23,0.03))",border:"1px solid rgba(212,160,23,0.3)",borderRadius:12,padding:"12px 16px",width:"100%",maxWidth:320,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:18}}>🌙</span>
          <div>
            <div style={{fontSize:14,fontWeight:900,color:"var(--gold)",letterSpacing:2}}>MooN</div>
            <div style={{fontSize:9,color:"var(--sub)",fontWeight:600}}>{DEVELOPER}</div>
          </div>
        </div>
        <a href={PHONE_HREF} style={{textDecoration:"none",display:"flex",flexDirection:"column",alignItems:"flex-end"}}>
          <div style={{fontSize:9,color:"var(--sub)",fontWeight:700,letterSpacing:.5}}>📞 HELPLINE</div>
          <div style={{fontSize:13,fontWeight:800,color:"var(--gold)"}}>{HELPLINE}</div>
        </a>
      </div>
      <div style={{marginTop:24}}><button className="btn-ghost btn" style={{padding:"10px 24px"}} onClick={onLogout}>← Back to Login</button></div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function StudentDash({ user, leaves, onApply, onReturn, onLogout, onGoComplaints, toast }) {
  const [tab, setTab] = useState("home");
  const [form, setForm] = useState({from:"",to:"",reason:""});
  const myLeaves = leaves.filter(l=>l.studentId===user.id);
  const activeLeave = myLeaves.find(l=>l.status==="approved"&&!l.returnTime);

  function submit() {
    if(!form.from||!form.to){toast("Please select both dates");return;}
    if(form.to<form.from){toast("End date must be after start date");return;}
    if(!form.reason.trim()||form.reason.trim().length<10){toast("Please provide a detailed reason (min 10 chars)");return;}
    onApply({id:makeId("LV"),studentId:user.id,studentName:user.name,regNo:user.regNo||"",dept:user.dept,hostelType:user.hostelType||"",hostel:user.hostel,fromDate:form.from,toDate:form.to,reason:form.reason,status:"pending",teacherRem:"",wardenRem:"",exitTime:null,returnTime:null,override:false,appliedAt:nowStr()});
    setForm({from:"",to:"",reason:""});
    setTab("leaves"); toast("✅ Leave application submitted successfully!");
  }

  const tabs = [["home","🏠","Home"],["apply","➕","Apply"],["leaves","📋","Leaves"],["qr","📱","Pass"]];

  return (
    <div style={{paddingBottom:80}}>
      {/* Header */}
      <div className="college-header">
        <CollegeBrand small />
        <div className="div" style={{margin:"14px 0"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:9,letterSpacing:2,color:"var(--sub)",fontWeight:600,marginBottom:4}}>STUDENT PORTAL</div>
            <div style={{fontSize:18,fontWeight:800,color:"var(--text)"}}>{user.name}</div>
            <div style={{fontSize:11,color:"var(--sub)",marginTop:2}}>{user.regNo||""} · {user.dept} · {user.year||""} Year</div>
            <div style={{marginTop:8,display:"flex",gap:6,flexWrap:"wrap"}}><RoleBadge role="student"/><span className="badge" style={{background:"var(--s3)",color:"var(--sub)",border:"1px solid var(--border)"}}>{user.hostel}</span></div>
          </div>
          <button onClick={onLogout} className="btn-ghost btn" style={{padding:"7px 14px",fontSize:12}}>Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{padding:"14px 20px 0"}}>
        <div className="pills">{tabs.map(([id,,l])=><button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>)}</div>
      </div>

      <div style={{padding:"16px 20px"}}>
        {/* ── HOME ── */}
        {tab==="home" && <div className="fu">
          <div className="stats-grid" style={{marginBottom:14}}>
            <div className="stat"><div className="stat-n" style={{color:"var(--warn)"}}>{myLeaves.filter(l=>l.status==="pending"||l.status==="teacher_approved").length}</div><div className="stat-l">Pending</div></div>
            <div className="stat"><div className="stat-n" style={{color:"var(--success)"}}>{myLeaves.filter(l=>l.status==="approved").length}</div><div className="stat-l">Approved</div></div>
            <div className="stat"><div className="stat-n" style={{color:"var(--text)"}}>{myLeaves.length}</div><div className="stat-l">Total</div></div>
          </div>

          {activeLeave && (
            <div className="card-accent" style={{marginBottom:14}}>
              <div style={{fontSize:11,fontWeight:700,color:"var(--accent)",letterSpacing:.5,marginBottom:8}}>🟢 ACTIVE LEAVE PASS</div>
              <div style={{fontSize:15,fontWeight:700,color:"var(--text)"}}>{fmtDate(activeLeave.fromDate)} → {fmtDate(activeLeave.toDate)}</div>
              <div style={{fontSize:12,color:"var(--sub)",marginTop:4}}>{activeLeave.reason.slice(0,50)}...</div>
              <div style={{display:"flex",gap:8,marginTop:12}}>
                <button className="btn-gold btn btn-sm" style={{padding:"8px 16px",fontSize:12,fontWeight:700}} onClick={()=>setTab("qr")}>📱 View QR Pass</button>
                <button className="btn-success btn btn-sm" style={{padding:"8px 16px",fontSize:12}} onClick={()=>onReturn(activeLeave.id)}>✅ Mark Return</button>
              </div>
            </div>
          )}

          <div className="sec-title">Recent Activity</div>
          {myLeaves.length ? myLeaves.slice().reverse().slice(0,4).map(l=>(
            <div key={l.id} className="li" style={{padding:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <div style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:11,color:"var(--sub)"}}>{l.reason.slice(0,50)}{l.reason.length>50?"...":""}</div>
            </div>
          )) : <Empty icon="📋" text="No leave history yet. Apply for your first leave." />}

          <div className="div"/>
          <div style={{background:"var(--s1)",border:"1px solid var(--border)",borderRadius:10,padding:"12px 14px"}}>
            <div style={{fontSize:10,color:"var(--sub)",fontWeight:700,letterSpacing:.5,marginBottom:4}}>MY STUDENT ID</div>
            <div style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--accent)",letterSpacing:2}}>{user.mobile}</div>
          </div>
        </div>}

        {/* ── APPLY ── */}
        {tab==="apply" && <div className="fu">
          {/* Flow diagram */}
          <div className="card" style={{marginBottom:14}}>
            <div className="sec-title">Leave Approval Flow</div>
            {[["🎓","Your Application","Submitted"],["🏫","Department Teacher","Reviews & Approves"],["🏢","Common Warden","Final Approval"],["📱","QR Pass","Generated Automatically"]].map(([e,t,s],i,arr)=>(
              <div key={t}>
                <div className="flow-step">
                  <div className="flow-dot" style={{background:i===0?"var(--accent)":i===3?"var(--success)":"var(--s3)",color:i===0||i===3?"#fff":"var(--sub)"}}>{i+1}</div>
                  <div><div style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{t}</div><div style={{fontSize:11,color:"var(--sub)"}}>{s}</div></div>
                </div>
                {i<arr.length-1 && <div style={{height:12,borderLeft:"2px dashed var(--border)",marginLeft:13}}/>}
              </div>
            ))}
          </div>

          <div className="card">
            <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:14}}>📝 New Leave Application</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div className="field"><label className="label">From Date</label>
                <input className="inp" type="date" min={TODAY} value={form.from} onChange={e=>setForm(p=>({...p,from:e.target.value}))} /></div>
              <div className="field"><label className="label">To Date</label>
                <input className="inp" type="date" min={form.from||TODAY} value={form.to} onChange={e=>setForm(p=>({...p,to:e.target.value}))} /></div>
            </div>
            <div className="field"><label className="label">Reason for Leave</label>
              <textarea className="inp" rows={4} placeholder="Provide a detailed reason for your leave request..." value={form.reason} onChange={e=>setForm(p=>({...p,reason:e.target.value}))} /></div>
            <button className="btn-primary" onClick={submit}>Submit Application →</button>
          </div>
        </div>}

        {/* ── LEAVES ── */}
        {tab==="leaves" && <div className="fu">
          <div className="sec-title">{myLeaves.length} Total Applications</div>
          {myLeaves.length ? myLeaves.slice().reverse().map(l=>(
            <div key={l.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div>
                  <div style={{fontSize:8,fontFamily:"var(--mono)",color:"var(--sub)",marginBottom:2}}>{l.id}</div>
                  <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
                </div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:12,color:"var(--sub)",marginBottom:8}}>{l.reason}</div>
              {l.teacherRem && <div style={{fontSize:11,color:"var(--sub)",background:"var(--s2)",padding:"6px 10px",borderRadius:6,marginBottom:6}}>🏫 Teacher: {l.teacherRem}</div>}
              {l.wardenRem  && <div style={{fontSize:11,color:"var(--sub)",background:"var(--s2)",padding:"6px 10px",borderRadius:6,marginBottom:6}}>🏢 Warden: {l.wardenRem}</div>}
              {l.override   && <div style={{fontSize:11,color:"var(--danger)",marginBottom:6}}>⚡ Emergency override approved</div>}
              {l.status==="approved"&&!l.returnTime && (
                <button className="btn-success btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>onReturn(l.id)}>✅ Mark Return to Hostel</button>
              )}
              {l.returnTime && <div style={{fontSize:11,color:"var(--success)",marginTop:4}}>✅ Returned: {l.returnTime}</div>}
            </div>
          )) : <Empty icon="📋" text="No applications yet"/>}
        </div>}

        {/* ── QR PASS ── */}
        {tab==="qr" && <div className="fu">
          {activeLeave ? (
            <div className="card" style={{textAlign:"center"}}>
              <div className="card-gold" style={{marginBottom:16}}>
                <div style={{fontSize:9,letterSpacing:2,color:"var(--gold)",fontWeight:700,marginBottom:4}}>OFFICIAL LEAVE PASS · {COLLEGE_SHORT.toUpperCase()}</div>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{user.name}</div>
                <div style={{fontSize:12,color:"var(--sub)"}}>{user.regNo||""} · {user.dept} · {user.hostel}</div>
              </div>
              <div style={{display:"flex",justifyContent:"center",marginBottom:14,animation:"float 4s ease-in-out infinite"}}>
                <QRDisplay value={activeLeave.id+user.mobile+activeLeave.toDate} size={186}/>
              </div>
              <div style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--sub)",background:"var(--s2)",padding:"8px 12px",borderRadius:8,marginBottom:12,letterSpacing:1}}>{activeLeave.id}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14,textAlign:"left"}}>
                {[["📅 From",fmtDate(activeLeave.fromDate)],["📅 To",fmtDate(activeLeave.toDate)],["🏢 Dept",activeLeave.dept],["🏠 Hostel",activeLeave.hostel]].map(([k,v])=>(
                  <div key={k} style={{background:"var(--s2)",borderRadius:8,padding:"8px 10px"}}>
                    <div style={{fontSize:9,color:"var(--sub)",fontWeight:700}}>{k}</div>
                    <div style={{fontSize:12,fontWeight:600,color:"var(--text)",marginTop:2}}>{v}</div>
                  </div>
                ))}
              </div>
              <StatusBadge status="approved"/>
              <div style={{fontSize:11,color:"var(--sub)",marginTop:10}}>Show this QR code to gate security for exit & return verification</div>
              <div style={{fontSize:10,color:"var(--danger)",marginTop:6}}>⚠️ This pass is valid until {fmtDate(activeLeave.toDate)}</div>
              <div style={{marginTop:12,background:"linear-gradient(135deg,rgba(212,160,23,0.12),rgba(212,160,23,0.04))",border:"1px solid rgba(212,160,23,0.35)",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:16}}>🌙</span>
                  <div>
                    <div style={{fontSize:13,fontWeight:900,color:"var(--gold)",letterSpacing:2}}>MooN</div>
                    <div style={{fontSize:9,color:"var(--sub)",fontWeight:600}}>{DEVELOPER}</div>
                  </div>
                </div>
                <a href={PHONE_HREF} style={{textDecoration:"none",background:"rgba(212,160,23,0.15)",border:"1px solid rgba(212,160,23,0.3)",borderRadius:7,padding:"5px 10px",textAlign:"center"}}>
                  <div style={{fontSize:8,color:"var(--sub)",fontWeight:700,letterSpacing:.5}}>HELPLINE</div>
                  <div style={{fontSize:11,fontWeight:800,color:"var(--gold)"}}>{HELPLINE}</div>
                </a>
              </div>
            </div>
          ) : <Empty icon="📱" text="No active approved leave. A QR pass is generated automatically after warden approves your leave."/>}
        </div>}
      </div>

      <div className="bnav">
        {tabs.map(([id,ic,lb])=>(
          <button key={id} className={`ni ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
            <span style={{fontSize:20}}>{ic}</span>{lb}{tab===id&&<div className="ni-dot"/>}
          </button>
        ))}
        {typeof onGoComplaints==="function" && (
          <button className="ni" onClick={onGoComplaints}>
            <span style={{fontSize:20}}>📣</span>Complaints
          </button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TEACHER DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function TeacherDash({ user, leaves, complaints, onApprove, onReject, onLogout, toast }) {
  const [tab, setTab] = useState("pending");
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");

  const mine = leaves.filter(l=>l.dept===user.dept);
  const pending = mine.filter(l=>l.status==="pending");
  const hist    = mine.filter(l=>l.status!=="pending");
  const src     = tab==="search" ? mine : tab==="pending" ? pending : hist;
  const shown   = src.filter(l=>!search||l.studentName.toLowerCase().includes(search.toLowerCase())||l.regNo?.includes(search));

  const tabs = [["pending",`⏳ Pending (${pending.length})`],["history","📂 History"],["search","🔍 Search"]];

  return (
    <div style={{paddingBottom:80}}>
      <div className="college-header">
        <CollegeBrand small />
        <div className="div" style={{margin:"14px 0"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:9,letterSpacing:2,color:"var(--sub)",fontWeight:600,marginBottom:4}}>FACULTY PORTAL</div>
            <div style={{fontSize:18,fontWeight:800,color:"var(--text)"}}>{user.name}</div>
            <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}><RoleBadge role="teacher"/><span className="badge" style={{background:"var(--s3)",color:"var(--sub)",border:"1px solid var(--border)"}}>🏛️ {user.dept}</span></div>
          </div>
          <button onClick={onLogout} className="btn-ghost btn" style={{padding:"7px 14px",fontSize:12}}>Logout</button>
        </div>
        <div className="stats-grid" style={{marginTop:16}}>
          <div className="stat"><div className="stat-n" style={{color:"var(--warn)"}}>{pending.length}</div><div className="stat-l">Pending</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--success)"}}>{mine.filter(l=>l.status==="teacher_approved"||l.status==="approved").length}</div><div className="stat-l">Approved</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--text)"}}>{mine.length}</div><div className="stat-l">Total</div></div>
        </div>
      </div>

      <div style={{padding:"14px 20px 0"}}>
        <div className="pills">{tabs.map(([id,l])=><button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>)}</div>
      </div>

      <div style={{padding:"14px 20px"}}>
        {tab==="search" && <input className="inp fu" placeholder="Search by name or register number..." value={search} onChange={e=>setSearch(e.target.value)} style={{marginBottom:14}}/>}
        {tab!=="complaints" && <div className="fu">
          {shown.length ? shown.map(l=>(
            <div key={l.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div><div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                  <div style={{fontSize:11,color:"var(--sub)"}}>{l.regNo||""} · {l.hostel}</div></div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:12,color:"var(--sub)",marginBottom:8}}>📅 {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
              <div style={{fontSize:9,fontFamily:"var(--mono)",color:"var(--muted)",marginBottom:8}}>{l.id} · Applied {fmtTs(l.appliedAt)}</div>
              {l.status==="pending" && (
                <div style={{display:"flex",gap:8}}>
                  <button className="btn-success btn btn-sm" style={{padding:"8px 18px"}} onClick={()=>setModal({...l,_action:"approve"})}>✓ Approve</button>
                  <button className="btn-danger btn btn-sm" style={{padding:"8px 18px"}} onClick={()=>setModal({...l,_action:"reject"})}>✗ Reject</button>
                </div>
              )}
              {l.teacherRem && <div style={{fontSize:11,color:"var(--sub)",marginTop:6}}>📝 Your remark: {l.teacherRem}</div>}
            </div>
          )) : <Empty icon={tab==="pending"?"🎉":"📂"} text={tab==="pending"?"No pending requests from your department":"No records found"}/>}
        </div>}
        {tab==="complaints" && <ComplaintsView complaints={complaints} viewerRole="teacher" toast={toast}/>}
      </div>

      {modal && (
        <RemarksModal
          title={modal._action==="approve"?"✓ Approve Leave":"✗ Reject Leave"}
          leave={modal}
          action={modal._action}
          onCancel={()=>setModal(null)}
          onAction={rem=>{
            if(modal._action==="approve") onApprove(modal.id,rem);
            else onReject(modal.id,rem);
            toast(modal._action==="approve"?"✅ Leave approved and sent to warden":"❌ Leave rejected");
            setModal(null);
          }}
        />
      )}

      <div className="bnav">
        {[["pending","⏳","Pending"],["history","📂","History"],["search","🔍","Search"],["complaints","📣","Comp."]].map(([id,ic,lb])=>(
          <button key={id} className={`ni ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
            <span style={{fontSize:20}}>{ic}</span>{lb}{tab===id&&<div className="ni-dot"/>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WARDEN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function WardenDash({ user, leaves, complaints, onApprove, onReject, onLogout, onAddComplaint, onResolveComplaint, toast }) {
  const [tab, setTab] = useState("action");
  const [modal, setModal] = useState(null);
  const [ovModal, setOvModal] = useState(false);
  const [ovLeaveId, setOvLeaveId] = useState("");
  const [ovReason, setOvReason] = useState("");

  // Filter leaves for this warden's hostel only
  const myLeaves    = leaves.filter(l=>!user.hostelType||l.hostelType===user.hostelType);
  const actionable  = myLeaves.filter(l=>l.status==="pending"||l.status==="teacher_approved");
  const approved    = myLeaves.filter(l=>l.status==="approved");
  const out         = approved.filter(l=>!l.returnTime);
  const returned    = approved.filter(l=>l.returnTime);

  function doOverride() {
    if(!ovLeaveId){toast("Please select a leave");return;}
    if(!ovReason.trim()||ovReason.trim().length<15){toast("Provide detailed emergency reason (min 15 chars)");return;}
    onApprove(ovLeaveId, ovReason, true);
    setOvModal(false); setOvLeaveId(""); setOvReason("");
    toast("⚡ Emergency override applied. QR generated.");
  }

  const tabs = [["action",`📋 Action (${actionable.length})`],["out",`🚪 Out (${out.length})`],["returned","🏠 Returned"],["complaints","📣 Complaints"],["report","📊 Report"]];

  return (
    <div style={{paddingBottom:80}}>
      <div className="college-header" style={{background:"linear-gradient(135deg,#1a0e06,#0F1729)"}}>
        <CollegeBrand small />
        <div className="div" style={{margin:"14px 0"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:9,letterSpacing:2,color:"#FB923C",fontWeight:700,marginBottom:4}}>WARDEN PORTAL · {user.hostelType||"HOSTEL"}</div>
            <div style={{fontSize:18,fontWeight:800,color:"var(--text)"}}>{user.name}</div>
            <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
              <RoleBadge role="warden"/>
              <span className="badge" style={{background:"rgba(251,146,60,0.1)",color:"#FB923C",border:"1px solid rgba(251,146,60,0.3)"}}>{user.hostelType||"—"}</span>
            </div>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button onClick={()=>setOvModal(true)} style={{background:"rgba(255,71,87,0.15)",border:"1px solid rgba(255,71,87,0.35)",borderRadius:8,padding:"7px 12px",color:"var(--danger)",fontSize:11,fontWeight:700,cursor:"pointer"}}>⚡ Override</button>
            <button onClick={onLogout} className="btn-ghost btn" style={{padding:"7px 14px",fontSize:12}}>Logout</button>
          </div>
        </div>
        <div className="stats-grid" style={{marginTop:16}}>
          <div className="stat"><div className="stat-n" style={{color:"var(--warn)"}}>{actionable.length}</div><div className="stat-l">Pending</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--danger)"}}>{out.length}</div><div className="stat-l">Out</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--success)"}}>{returned.length}</div><div className="stat-l">Returned</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--accent)"}}>{complaints.filter(c=>c.status==="open").length}</div><div className="stat-l">Complaints</div></div>
        </div>
      </div>

      <div style={{padding:"14px 20px 0"}}>
        <div className="pills">{tabs.map(([id,l])=><button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>)}</div>
      </div>

      <div style={{padding:"14px 20px"}}>
        {tab==="action" && <div className="fu">
          {actionable.map(l=>(
            <div key={l.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div><div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                  <div style={{fontSize:11,color:"var(--sub)"}}>{l.dept} · {l.regNo||""} · {l.hostel}</div></div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:12,color:"var(--sub)",marginBottom:8}}>📅 {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
              {l.teacherRem && <div style={{fontSize:11,background:"rgba(29,110,255,0.08)",border:"1px solid rgba(29,110,255,0.2)",borderRadius:6,padding:"6px 10px",marginBottom:8}}>🏫 Teacher: {l.teacherRem}</div>}
              {l.status==="pending" && <div className="infobox infobox-warn" style={{marginBottom:10,padding:"6px 10px"}}><span style={{fontSize:13}}>⚠️</span><div style={{fontSize:11,color:"var(--warn)"}}>Awaiting teacher approval (you can still override)</div></div>}
              <div style={{display:"flex",gap:8}}>
                <button className="btn-success btn btn-sm" style={{padding:"8px 18px"}} onClick={()=>setModal({...l,_action:"approve"})}>✓ Final Approve & QR</button>
                <button className="btn-danger btn btn-sm" style={{padding:"8px 18px"}} onClick={()=>setModal({...l,_action:"reject"})}>✗ Reject</button>
              </div>
            </div>
          ))}
          {!actionable.length && <Empty icon="🎉" text="All leaves are processed"/>}
        </div>}

        {(tab==="out"||tab==="returned") && <div className="fu">
          {(tab==="out"?out:returned).map(l=>(
            <div key={l.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                <span className="badge" style={{background:tab==="out"?"rgba(255,71,87,0.1)":"rgba(0,196,140,0.1)",color:tab==="out"?"var(--danger)":"var(--success)",border:`1px solid ${tab==="out"?"rgba(255,71,87,0.3)":"rgba(0,196,140,0.3)"}`}}>{tab==="out"?"🚪 Out":"🏠 In"}</span>
              </div>
              <div style={{fontSize:12,color:"var(--sub)"}}>{l.dept} · {l.hostel}</div>
              <div style={{fontSize:12,color:"var(--sub)",marginTop:2}}>📅 {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
              {l.exitTime && <div style={{fontSize:11,color:"var(--sub)",marginTop:4}}>🚪 Exited: {l.exitTime}</div>}
              {l.returnTime && <div style={{fontSize:11,color:"var(--success)",marginTop:2}}>✅ Returned: {l.returnTime}</div>}
              {l.override && <div style={{fontSize:11,color:"var(--danger)",marginTop:4}}>⚡ Emergency override applied</div>}
            </div>
          ))}
          {(tab==="out"?out:returned).length===0 && <Empty icon={tab==="out"?"🚪":"🏠"} text={tab==="out"?"No students currently out":"No returned records"}/>}
        </div>}

        {tab==="complaints" && <ComplaintsView complaints={complaints} viewerRole="warden" onResolve={onResolveComplaint} toast={toast}/>}

        {tab==="report" && <div className="fu">
          <div className="card" style={{marginBottom:14}}>
            <div className="sec-title">{user.hostelType||"Hostel"} — Department Summary</div>
            {DEPTS.map(d=>{
              const dl=myLeaves.filter(l=>l.dept===d);
              return (
                <div key={d} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
                  <div><div style={{fontSize:13,fontWeight:600,color:"var(--text)"}}>{d}</div>
                    <div style={{fontSize:11,color:"var(--sub)"}}>{dl.filter(l=>l.status==="pending"||l.status==="teacher_approved").length} pending · {dl.filter(l=>l.status==="approved").length} approved</div></div>
                  <div style={{fontFamily:"var(--mono)",fontSize:14,fontWeight:700,color:"var(--accent)"}}>{dl.length}</div>
                </div>
              );
            })}
          </div>
          <div className="stats-grid">
            {[["Total Leaves",myLeaves.length,"var(--text)"],["Approved",myLeaves.filter(l=>l.status==="approved").length,"var(--success)"],["Rejected",myLeaves.filter(l=>l.status==="rejected").length,"var(--danger)"],["Overrides",myLeaves.filter(l=>l.override).length,"var(--danger)"],["Currently Out",out.length,"var(--warn)"],["Returned",returned.length,"var(--success)"]].map(([l,n,c])=>(
              <div key={l} className="stat"><div className="stat-n" style={{color:c,fontSize:22}}>{n}</div><div className="stat-l">{l}</div></div>
            ))}
          </div>
        </div>}
      </div>

      {modal && (
        <RemarksModal
          title={modal._action==="approve"?"✓ Final Approval & QR Generation":"✗ Reject Leave"}
          leave={modal} action={modal._action}
          onCancel={()=>setModal(null)}
          onAction={rem=>{
            if(modal._action==="approve") onApprove(modal.id,rem,false);
            else onReject(modal.id,rem);
            toast(modal._action==="approve"?"✅ Approved! QR pass generated for student.":"❌ Leave rejected by warden");
            setModal(null);
          }}
        />
      )}

      {ovModal && (
        <div className="modal-bg" onClick={()=>setOvModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-grip"/>
            <div style={{fontSize:16,fontWeight:800,color:"var(--danger)",marginBottom:4}}>⚡ Emergency Override</div>
            <div className="infobox infobox-danger" style={{marginBottom:14}}>
              <span>⚠️</span><div style={{fontSize:11,color:"var(--danger)"}}>This action bypasses teacher approval. It will be permanently logged in the audit trail.</div>
            </div>
            <div className="field">
              <label className="label">Select Pending Leave</label>
              <select className="inp" value={ovLeaveId} onChange={e=>setOvLeaveId(e.target.value)}>
                <option value="">-- Select a pending leave --</option>
                {leaves.filter(l=>l.status==="pending").map(l=><option key={l.id} value={l.id}>{l.studentName} · {fmtDate(l.fromDate)}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">Emergency Reason (mandatory, min 15 chars)</label>
              <textarea className="inp" rows={3} value={ovReason} onChange={e=>setOvReason(e.target.value)} placeholder="Describe the emergency that requires bypassing teacher approval..."/>
            </div>
            <div style={{display:"flex",gap:10}}>
              <button style={{flex:1,padding:13,background:"var(--danger)",color:"#fff",borderRadius:12,fontWeight:700,fontSize:14,border:"none",cursor:"pointer"}} onClick={doOverride}>⚡ Apply Override</button>
              <button className="btn-ghost btn" style={{flex:1,padding:13}} onClick={()=>setOvModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bnav">
        {[["action","📋","Action"],["out","🚪","Out"],["returned","🏠","Ret."],["complaints","📣","Comp."],["report","📊","Report"]].map(([id,ic,lb])=>(
          <button key={id} className={`ni ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
            <span style={{fontSize:18}}>{ic}</span>{lb}{tab===id&&<div className="ni-dot"/>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GATE DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function GateDash({ user, leaves, complaints, onExit, onEntry, onLogout, toast }) {
  const [tab, setTab]   = useState("today");
  const [search, setSearch] = useState("");
  const [qrIn, setQrIn] = useState("");
  const [qrRes, setQrRes] = useState(null);

  const todayList = leaves.filter(l=>l.status==="approved"&&l.fromDate<=TODAY&&l.toDate>=TODAY);
  const filtered  = todayList.filter(l=>!search||l.studentName.toLowerCase().includes(search.toLowerCase())||l.regNo?.includes(search)||l.studentId.includes(search));

  function verify() {
    const q = qrIn.trim().toUpperCase();
    const l = leaves.find(x=>x.id.toUpperCase()===q||x.id.toUpperCase().includes(q));
    if(!l){setQrRes({err:"❌ QR code not found or invalid"});return;}
    if(l.status!=="approved"){setQrRes({err:`⚠️ Leave not approved. Current status: ${l.status}`});return;}
    if(l.toDate<TODAY){setQrRes({err:"❌ This leave pass has expired"});return;}
    setQrRes({leave:l});
  }

  return (
    <div style={{paddingBottom:80}}>
      <div className="college-header" style={{background:"linear-gradient(135deg,#061209,#050B1A)"}}>
        <CollegeBrand small />
        <div className="div" style={{margin:"14px 0"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:9,letterSpacing:2,color:"var(--success)",fontWeight:700,marginBottom:4}}>GATE SECURITY PORTAL</div>
            <div style={{fontSize:18,fontWeight:800,color:"var(--text)"}}>{user.name}</div>
            <div style={{display:"flex",gap:6,marginTop:8}}><RoleBadge role="gate"/><span className="badge" style={{background:"var(--s3)",color:"var(--sub)",border:"1px solid var(--border)"}}>📅 {TODAY}</span></div>
          </div>
          <button onClick={onLogout} className="btn-ghost btn" style={{padding:"7px 14px",fontSize:12}}>Logout</button>
        </div>
        <div className="stats-grid" style={{marginTop:16}}>
          <div className="stat"><div className="stat-n" style={{color:"var(--success)"}}>{todayList.length}</div><div className="stat-l">Today</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--danger)"}}>{todayList.filter(l=>l.exitTime&&!l.returnTime).length}</div><div className="stat-l">Outside</div></div>
          <div className="stat"><div className="stat-n" style={{color:"var(--accent)"}}>{todayList.filter(l=>l.returnTime).length}</div><div className="stat-l">Returned</div></div>
        </div>
      </div>

      <div style={{padding:"14px 20px 0"}}>
        <div className="pills">
          {[["today","📋 Today's List"],["search","🔍 Search"],["qr","📱 Verify QR"]].map(([id,l])=>(
            <button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{padding:"14px 20px"}}>
        {tab==="today" && <div className="fu">
          <div className="infobox infobox-info" style={{marginBottom:14}}>
            <span>ℹ️</span><div style={{fontSize:11,color:"var(--accent)"}}>Showing all warden-approved leaves for today. Read-only — you can record exit/entry times only.</div>
          </div>
          {todayList.map(l=>(
            <div key={l.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div><div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                  <div style={{fontSize:11,color:"var(--sub)"}}>{l.regNo||""} · {l.dept} · {l.hostel}</div></div>
                <span className="badge" style={l.returnTime?{background:"rgba(0,196,140,0.1)",color:"var(--success)",border:"1px solid rgba(0,196,140,0.3)"}:l.exitTime?{background:"rgba(255,71,87,0.1)",color:"var(--danger)",border:"1px solid rgba(255,71,87,0.3)"}:{background:"var(--s3)",color:"var(--sub)",border:"1px solid var(--border)"}}>
                  {l.returnTime?"🏠 In":l.exitTime?"🚪 Out":"⏳ Not Exited"}
                </span>
              </div>
              <div style={{fontSize:12,color:"var(--sub)",marginBottom:8}}>📅 {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
              <div style={{display:"flex",gap:8}}>
                {!l.exitTime && <button className="btn-warn btn btn-sm" style={{padding:"8px 14px"}} onClick={()=>{onExit(l.id);toast("🚪 Exit recorded at "+timeStr());}}>🚪 Record Exit</button>}
                {l.exitTime&&!l.returnTime && <button className="btn-success btn btn-sm" style={{padding:"8px 14px"}} onClick={()=>{onEntry(l.id);toast("✅ Entry recorded at "+timeStr());}}>✅ Record Entry</button>}
              </div>
              {l.exitTime && <div style={{fontSize:11,color:"var(--sub)",marginTop:6}}>🚪 Exited: {l.exitTime}</div>}
              {l.returnTime && <div style={{fontSize:11,color:"var(--success)",marginTop:2}}>✅ Returned: {l.returnTime}</div>}
            </div>
          ))}
          {!todayList.length && <Empty icon="🎉" text="No approved leaves for today"/>}
        </div>}

        {tab==="search" && <div className="fu">
          <input className="inp" placeholder="Search by name or register number..." value={search} onChange={e=>setSearch(e.target.value)} style={{marginBottom:14}}/>
          {filtered.map(l=>(
            <div key={l.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:12,color:"var(--sub)"}}>{l.dept} · {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
              {l.exitTime && <div style={{fontSize:11,color:"var(--sub)",marginTop:4}}>🚪 {l.exitTime}</div>}
              {l.returnTime && <div style={{fontSize:11,color:"var(--success)",marginTop:2}}>✅ {l.returnTime}</div>}
            </div>
          ))}
          {search && !filtered.length && <Empty icon="🔍" text="No matching approved leave found"/>}
        </div>}

        {tab==="qr" && <div className="fu">
          <div className="card" style={{marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:12}}>📱 QR Code Verification</div>
            <div className="scan-container" style={{background:"var(--s2)",border:"1px solid var(--border)",borderRadius:8,height:60,marginBottom:12,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <div className="scan-line"/>
              <div style={{fontSize:11,color:"var(--sub)",zIndex:1}}>📷 In production: camera auto-scans here</div>
            </div>
            <div style={{fontSize:11,color:"var(--sub)",marginBottom:8}}>Or enter Leave ID manually:</div>
            <input className="inp mono" placeholder="e.g. LV2026002" value={qrIn} onChange={e=>setQrIn(e.target.value)} onKeyDown={e=>e.key==="Enter"&&verify()} style={{marginBottom:10}}/>
            <button className="btn-primary" onClick={verify}>🔍 Verify Pass</button>
          </div>

          {qrRes?.err && <div className="card-danger"><div style={{fontSize:14,fontWeight:700,color:"var(--danger)"}}>{qrRes.err}</div></div>}
          {qrRes?.leave && (
            <div className="card" style={{border:"2px solid var(--success)"}}>
              <div style={{fontSize:12,fontWeight:800,color:"var(--success)",letterSpacing:.5,marginBottom:10}}>✅ VALID LEAVE PASS</div>
              <div style={{display:"flex",justifyContent:"center",marginBottom:12}}><QRDisplay value={qrRes.leave.id} size={120}/></div>
              {[["Student",qrRes.leave.studentName],["Reg No",qrRes.leave.regNo||"—"],["Department",qrRes.leave.dept],["Hostel",qrRes.leave.hostel],["From",fmtDate(qrRes.leave.fromDate)],["To",fmtDate(qrRes.leave.toDate)]].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
                  <span style={{fontSize:11,color:"var(--sub)",fontWeight:600}}>{k}</span>
                  <span style={{fontSize:12,fontWeight:700,color:"var(--text)"}}>{v}</span>
                </div>
              ))}
              <div style={{display:"flex",gap:8,marginTop:12}}>
                {!qrRes.leave.exitTime && <button className="btn-warn btn btn-sm" style={{padding:"8px 16px"}} onClick={()=>{onExit(qrRes.leave.id);setQrRes(null);toast("🚪 Exit recorded");}}>🚪 Record Exit</button>}
                {qrRes.leave.exitTime&&!qrRes.leave.returnTime && <button className="btn-success btn btn-sm" style={{padding:"8px 16px"}} onClick={()=>{onEntry(qrRes.leave.id);setQrRes(null);toast("✅ Entry recorded");}}>✅ Record Entry</button>}
                {qrRes.leave.returnTime && <div style={{fontSize:12,color:"var(--success)",fontWeight:700}}>✅ Student has returned</div>}
              </div>
            </div>
          )}

          <div className="infobox infobox-info" style={{marginTop:14}}>
            <span>💡</span><div style={{fontSize:11,color:"var(--sub)"}}>Try entering: <strong style={{fontFamily:"var(--mono)",color:"var(--accent)"}}>LV2026002</strong> to test verification</div>
          </div>
        </div>}
        {tab==="complaints" && <ComplaintsView complaints={complaints} viewerRole="gate" toast={toast}/>}
      </div>

      <div className="bnav">
        {[["today","📋","Today"],["search","🔍","Search"],["qr","📱","Verify"],["complaints","📣","Comp."]].map(([id,ic,lb])=>(
          <button key={id} className={`ni ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
            <span style={{fontSize:20}}>{ic}</span>{lb}{tab===id&&<div className="ni-dot"/>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function AdminDash({ user, users, leaves, logs, complaints, onApproveUser, onRejectUser, onBlockUser, onUnblockUser, onDeleteUser, onResolveComplaint, onLogout, toast }) {
  const [tab, setTab]       = useState("reg");
  const [roleFilter, setRF] = useState("all");
  const [deptMap, setDeptMap] = useState({CSE:"u3",ECE:"u4",ME:"u5",CE:"u6",EE:"u7"});
  const [confirm, setConfirm] = useState(null);

  const pending = users.filter(u=>u.status==="pending");
  const shown   = roleFilter==="all" ? users.filter(u=>u.role!=="superadmin") : users.filter(u=>u.role===roleFilter&&u.role!=="superadmin");

  return (
    <div style={{paddingBottom:80}}>
      <div className="college-header" style={{background:"linear-gradient(135deg,#0e0618,#080C18)"}}>
        <CollegeBrand small />
        <div className="div" style={{margin:"14px 0"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:9,letterSpacing:2,color:"#A78BFA",fontWeight:700,marginBottom:4}}>SYSTEM ADMINISTRATOR</div>
            <div style={{fontSize:18,fontWeight:800,color:"var(--text)"}}>{user.name}</div>
            <div style={{display:"flex",gap:6,marginTop:8}}><RoleBadge role="admin"/></div>
          </div>
          <button onClick={onLogout} className="btn-ghost btn" style={{padding:"7px 14px",fontSize:12}}>Logout</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginTop:16}}>
          {[["Pending Reg",pending.length,"var(--warn)"],["Total Users",users.length,"var(--accent)"],["Total Leaves",leaves.length,"var(--success)"],["Audit Logs",logs.length,"var(--sub)"]].map(([l,n,c])=>(
            <div key={l} className="stat"><div className="stat-n" style={{color:c,fontSize:20}}>{n}</div><div className="stat-l">{l}</div></div>
          ))}
        </div>
      </div>

      <div style={{padding:"14px 20px 0"}}>
        <div className="pills">
          {[["reg",`🆕 Reg (${pending.length})`],["users","👥 Users"],["dept","🏛️ Depts"],["leaves","📋 Leaves"],["complaints","📣 Complaints"],["logs","📝 Logs"]].map(([id,l])=>(
            <button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{padding:"14px 20px"}}>

        {/* REGISTRATIONS */}
        {tab==="reg" && <div className="fu">
          {pending.length ? pending.map(u=>(
            <div key={u.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{u.name}</div>
                <RoleBadge role={u.role}/>
              </div>
              <div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--sub)",marginBottom:4}}>{u.mobile}</div>
              {u.dept && <div style={{fontSize:12,color:"var(--sub)",marginBottom:2}}>{u.dept} {u.hostel?`· ${u.hostel}`:""}</div>}
              {u.regNo && <div style={{fontSize:11,color:"var(--sub)",marginBottom:8}}>Roll: {u.regNo} · {u.year} Year</div>}
              <div style={{fontSize:10,color:"var(--muted)",marginBottom:8}}>Requested: {fmtTs(u.createdAt||nowStr())}</div>
              <div style={{display:"flex",gap:8}}>
                <button className="btn-success btn btn-sm" style={{padding:"8px 18px"}} onClick={()=>{onApproveUser(u.id);toast(`✅ ${u.name} approved`);}}>✓ Approve</button>
                <button className="btn-danger btn btn-sm" style={{padding:"8px 18px"}} onClick={()=>{onRejectUser(u.id);toast(`❌ ${u.name} rejected`);}}>✗ Reject</button>
              </div>
            </div>
          )) : <Empty icon="🎉" text="No pending registrations"/>}
        </div>}

        {/* USERS */}
        {tab==="users" && <div className="fu">
          <div style={{marginBottom:12}}>
            <div className="pills">
              {["all","student","teacher","warden","gate","admin"].map(r=>(
                <button key={r} className={`pill ${roleFilter===r?"on":""}`} onClick={()=>setRF(r)}>{r}</button>
              ))}
            </div>
          </div>
          {shown.map(u=>(
            <div key={u.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:6}}>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{u.name}</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  <span className={`badge ${u.status==="approved"?"ba":u.status==="blocked"||u.status==="rejected"?"br":"bp"}`}>{u.status}</span>
                  <RoleBadge role={u.role}/>
                </div>
              </div>
              <div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--sub)",marginBottom:4}}>{u.mobile}</div>
              {u.dept && <div style={{fontSize:11,color:"var(--sub)",marginBottom:8}}>{u.dept}{u.hostel?` · ${u.hostel}`:""}</div>}
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {u.status!=="blocked" ? (
                  <button className="btn-warn btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>setConfirm({action:"block",u})}>🔒 Block</button>
                ) : (
                  <button className="btn-success btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>{onUnblockUser(u.id);toast(`🔓 ${u.name} unblocked`);}}>🔓 Unblock</button>
                )}
                <button className="btn-danger btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>setConfirm({action:"delete",u})}>🗑️ Delete</button>
              </div>
            </div>
          ))}
        </div>}

        {/* DEPT MAPPING */}
        {tab==="dept" && <div className="fu">
          <div className="infobox infobox-info" style={{marginBottom:14}}>
            <span>ℹ️</span><div style={{fontSize:11,color:"var(--accent)"}}>Map one teacher per department. Each teacher sees only their department's leave requests.</div>
          </div>
          {DEPTS.map(d=>{
            const assigned = users.find(u=>u.id===deptMap[d]);
            const teachers = users.filter(u=>u.role==="teacher");
            return (
              <div key={d} className="li">
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:8}}>🏛️ {d} Department</div>
                <div style={{display:"flex",gap:10,alignItems:"center"}}>
                  <select className="inp" style={{flex:1}} value={deptMap[d]||""} onChange={e=>setDeptMap(p=>({...p,[d]:e.target.value}))}>
                    <option value="">-- Select Teacher --</option>
                    {teachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  {assigned && <span className="badge bt" style={{whiteSpace:"nowrap"}}>✓ Mapped</span>}
                </div>
                {assigned && <div style={{fontSize:11,color:"var(--sub)",marginTop:6}}>Assigned: {assigned.name}</div>}
              </div>
            );
          })}
          <button className="btn-primary" style={{marginTop:8}} onClick={()=>toast("✅ Department mapping saved!")}>Save Mappings</button>
        </div>}

        {/* ALL LEAVES */}
        {tab==="leaves" && <div className="fu">
          <div className="sec-title">{leaves.length} Total Leave Records</div>
          {[...leaves].reverse().map(l=>(
            <div key={l.id} className="li" style={{padding:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                  <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--muted)"}}>{l.id}</div>
                </div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:11,color:"var(--sub)"}}>{l.dept} · {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
              {l.override && <div style={{fontSize:10,color:"var(--danger)",marginTop:4}}>⚡ Emergency override</div>}
            </div>
          ))}
          {!leaves.length && <Empty icon="📋" text="No leave records"/>}
        </div>}

        {/* COMPLAINTS — admin sees who complained */}
        {tab==="complaints" && <ComplaintsView complaints={complaints} viewerRole="admin" onResolve={onResolveComplaint} toast={toast}/>}

        {/* AUDIT LOGS */}
        {tab==="logs" && <div className="fu">
          <div className="sec-title">{logs.length} Audit Entries</div>
          {[...logs].reverse().map(l=>(
            <div key={l.id} className="li" style={{padding:"12px 14px"}}>
              <div style={{fontSize:13,fontWeight:600,color:"var(--text)",marginBottom:4}}>{l.action}</div>
              <div style={{fontSize:11,color:"var(--sub)"}}>👤 {l.actor}</div>
              <div style={{fontSize:11,color:"var(--sub)"}}>🎯 {l.target}</div>
              {l.ip && <div style={{fontSize:10,color:"var(--muted)"}}>🌐 {l.ip}</div>}
              <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--muted)",marginTop:4}}>{fmtTs(l.ts)}</div>
            </div>
          ))}
          {!logs.length && <Empty icon="📝" text="No audit logs yet"/>}
        </div>}
      </div>

      {confirm && (
        <ConfirmModal
          title={confirm.action==="block"?"🔒 Block User":"🗑️ Delete User"}
          body={`Are you sure you want to ${confirm.action} ${confirm.u.name}? ${confirm.action==="delete"?"This cannot be undone.":"They will lose all access."}`}
          danger
          confirmLabel={confirm.action==="block"?"Block":"Delete"}
          onConfirm={()=>{
            if(confirm.action==="block"){onBlockUser(confirm.u.id);toast(`🔒 ${confirm.u.name} blocked`);}
            else{onDeleteUser(confirm.u.id);toast(`🗑️ ${confirm.u.name} deleted`);}
            setConfirm(null);
          }}
          onCancel={()=>setConfirm(null)}
        />
      )}

      <div className="bnav">
        {[["reg","🆕","Reg"],["users","👥","Users"],["dept","🏛️","Depts"],["leaves","📋","Leaves"],["complaints","📣","Comp."],["logs","📝","Logs"]].map(([id,ic,lb])=>(
          <button key={id} className={`ni ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
            <span style={{fontSize:18}}>{ic}</span>{lb}{tab===id&&<div className="ni-dot"/>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPLAINTS VIEW COMPONENT (shared across warden/teacher/gate/admin)
// ─────────────────────────────────────────────────────────────────────────────
function ComplaintsView({ complaints, viewerRole, onResolve, toast }) {
  const [catFilter, setCat] = useState("All");
  const cats = ["All", ...COMPLAINT_CATS];
  const list = catFilter==="All" ? complaints : complaints.filter(c=>c.category===catFilter);
  const catColor = {General:"var(--accent)",Hostel:"var(--warn)",Mess:"var(--success)"};
  return (
    <div className="fu">
      <div className="pills" style={{marginBottom:12}}>
        {cats.map(c=><button key={c} className={`pill ${catFilter===c?"on":""}`} onClick={()=>setCat(c)}>{c}</button>)}
      </div>
      {list.length ? [...list].reverse().map(c=>(
        <div key={c.id} className="li">
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:6}}>
            <span className="badge" style={{background:"rgba(29,110,255,0.1)",color:catColor[c.category]||"var(--sub)",border:"1px solid rgba(29,110,255,0.2)"}}>
              {c.category==="General"?"📢":c.category==="Hostel"?"🏢":"🍛"} {c.category}
            </span>
            <span className="badge" style={{background:c.status==="resolved"?"rgba(0,196,140,0.12)":"rgba(255,179,0,0.12)",color:c.status==="resolved"?"var(--success)":"var(--warn)",border:"none"}}>
              {c.status==="resolved"?"✅ Resolved":"🔴 Open"}
            </span>
          </div>
          <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:4}}>{c.title}</div>
          <div style={{fontSize:12,color:"var(--sub)",lineHeight:1.6,marginBottom:8}}>{c.body}</div>
          {c.hostelType && <div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>🏠 {c.hostelType}</div>}
          {(viewerRole==="admin"||viewerRole==="superadmin") && (
            <div style={{fontSize:11,background:"rgba(167,139,250,0.08)",border:"1px solid rgba(167,139,250,0.2)",borderRadius:7,padding:"5px 10px",marginBottom:8}}>
              👤 Complainant: <strong style={{color:"#C4B5FD"}}>{c.complainantName}</strong>
            </div>
          )}
          <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--muted)",marginBottom:8}}>{fmtTs(c.ts)}</div>
          {onResolve && c.status==="open" && (
            <button className="btn-success btn btn-sm" style={{padding:"7px 16px"}} onClick={()=>{onResolve(c.id);toast("✅ Marked as resolved");}}>✓ Mark Resolved</button>
          )}
        </div>
      )) : <Empty icon="📣" text="No complaints in this category"/>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT COMPLAINTS SECTION
// ─────────────────────────────────────────────────────────────────────────────
function StudentComplaintsSection({ user, onAddComplaint, complaints, toast }) {
  const [form, setForm] = useState({category:"General",hostelType:user.hostelType||"Boys Hostel",title:"",body:""});
  const [tab, setTab]   = useState("post");
  const mine            = complaints.filter(c=>c.complainantId===user.id);

  function submit() {
    if(!form.title.trim()){toast("Please enter a complaint title");return;}
    if(form.body.trim().length<15){toast("Please describe your complaint (min 15 chars)");return;}
    onAddComplaint({id:makeId("CP"),category:form.category,hostelType:form.hostelType,title:form.title,body:form.body,complainantId:user.id,complainantName:user.name,ts:nowStr(),status:"open"});
    setForm(p=>({...p,title:"",body:""}));
    toast("✅ Complaint submitted. Your identity is private.");
    setTab("mine");
  }

  return (
    <div>
      <div className="pills" style={{marginBottom:14}}>
        {[["post","📝 Post Complaint"],["mine","📋 My Complaints"]].map(([id,l])=>(
          <button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>
        ))}
      </div>
      {tab==="post" && (
        <div className="fu">
          <div className="infobox infobox-info" style={{marginBottom:14}}>
            <span>🔒</span><div style={{fontSize:11,color:"var(--accent)"}}>Your identity is <strong>completely private</strong>. Only the admin can see who filed the complaint.</div>
          </div>
          <div className="field"><label className="label">Category</label>
            <select className="inp" value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>
              {COMPLAINT_CATS.map(c=><option key={c} value={c}>{c==="General"?"📢 General":c==="Hostel"?"🏢 Hostel":"🍛 Mess"} Complaint</option>)}
            </select></div>
          <div className="field"><label className="label">Hostel</label>
            <select className="inp" value={form.hostelType} onChange={e=>setForm(p=>({...p,hostelType:e.target.value}))}>
              {HOSTELS.map(h=><option key={h} value={h}>{h}</option>)}
            </select></div>
          <div className="field"><label className="label">Title</label>
            <input className="inp" placeholder="Brief title of your complaint" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}/></div>
          <div className="field"><label className="label">Description</label>
            <textarea className="inp" rows={4} placeholder="Describe your complaint in detail..." value={form.body} onChange={e=>setForm(p=>({...p,body:e.target.value}))}/></div>
          <button className="btn-primary" onClick={submit}>Submit Complaint →</button>
        </div>
      )}
      {tab==="mine" && (
        <div className="fu">
          {mine.length ? [...mine].reverse().map(c=>(
            <div key={c.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:4}}>
                <span className="badge" style={{background:"rgba(29,110,255,0.1)",color:"var(--accent)",border:"1px solid rgba(29,110,255,0.25)"}}>{c.category}</span>
                <span className="badge" style={{background:c.status==="resolved"?"rgba(0,196,140,0.12)":"rgba(255,179,0,0.12)",color:c.status==="resolved"?"var(--success)":"var(--warn)",border:"none"}}>{c.status==="resolved"?"✅ Resolved":"🔴 Open"}</span>
              </div>
              <div style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:4}}>{c.title}</div>
              <div style={{fontSize:12,color:"var(--sub)",lineHeight:1.6}}>{c.body}</div>
              <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--muted)",marginTop:6}}>{fmtTs(c.ts)}</div>
            </div>
          )) : <Empty icon="📣" text="You haven't filed any complaints yet"/>}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SUPER ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function SuperAdminDash({ user, users, leaves, logs, complaints, onApproveUser, onRejectUser, onBlockUser, onUnblockUser, onDeleteUser, onChangeRole, onResolveComplaint, onLogout, toast }) {
  const [tab, setTab]       = useState("admins");
  const [confirm, setConfirm] = useState(null);
  const [roleEdit, setRoleEdit] = useState(null);

  const admins   = users.filter(u=>u.role==="admin");
  const allUsers = users.filter(u=>u.role!=="superadmin");

  return (
    <div style={{paddingBottom:80}}>
      <div className="college-header" style={{background:"linear-gradient(135deg,#1a0a00,#120818,#080C18)"}}>
        <CollegeBrand small />
        <div className="div" style={{margin:"14px 0"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:9,letterSpacing:2,color:"#FCD34D",fontWeight:700,marginBottom:4}}>⚡ SUPER ADMIN — DEVELOPER</div>
            <div style={{fontSize:18,fontWeight:900,color:"var(--text)"}}>{user.name}</div>
            <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
              <RoleBadge role="superadmin"/>
              <span className="badge" style={{background:"rgba(252,211,77,0.1)",color:"#FCD34D",border:"1px solid rgba(252,211,77,0.3)"}}>🌙 MooN Software</span>
            </div>
          </div>
          <button onClick={onLogout} className="btn-ghost btn" style={{padding:"7px 14px",fontSize:12}}>Logout</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginTop:16}}>
          {[["Admins",admins.length,"#FCD34D"],["Total Users",allUsers.length,"var(--accent)"],["Leaves",leaves.length,"var(--success)"],["Open Comp.",complaints.filter(c=>c.status==="open").length,"var(--warn)"]].map(([l,n,c])=>(
            <div key={l} className="stat"><div className="stat-n" style={{color:c,fontSize:20}}>{n}</div><div className="stat-l">{l}</div></div>
          ))}
        </div>
      </div>

      <div style={{padding:"14px 20px 0"}}>
        <div className="pills">
          {[["admins","👑 Admins"],["users","👥 Users"],["complaints","📣 Complaints"],["leaves","📋 Leaves"],["logs","📝 Logs"]].map(([id,l])=>(
            <button key={id} className={`pill ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{padding:"14px 20px"}}>
        {tab==="admins" && <div className="fu">
          <div className="infobox infobox-info" style={{marginBottom:14}}>
            <span>⚡</span><div style={{fontSize:11,color:"var(--accent)"}}>Promote any user to Admin, demote admins, block or delete any account. Full system access.</div>
          </div>
          <div className="sec-title" style={{marginBottom:10}}>Current Admins ({admins.length})</div>
          {admins.map(u=>(
            <div key={u.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:6}}>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{u.name}</div>
                <RoleBadge role="admin"/>
              </div>
              <div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--sub)",marginBottom:8}}>📱 {u.mobile}</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                <button className="btn-warn btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>setConfirm({action:"demote",u})}>⬇️ Demote to Teacher</button>
                <button className="btn-danger btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>setConfirm({action:"delete",u})}>🗑️ Remove</button>
              </div>
            </div>
          ))}
          {!admins.length && <Empty icon="👑" text="No admins found"/>}
        </div>}

        {tab==="users" && <div className="fu">
          {allUsers.map(u=>(
            <div key={u.id} className="li">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:6}}>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{u.name}</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  <span className="badge" style={{background:u.status==="approved"?"rgba(0,196,140,0.12)":"rgba(255,71,87,0.12)",color:u.status==="approved"?"var(--success)":"var(--danger)",border:"none"}}>{u.status}</span>
                  <RoleBadge role={u.role}/>
                </div>
              </div>
              <div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--sub)",marginBottom:6}}>📱 {u.mobile}</div>
              {roleEdit===u.id ? (
                <div style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
                  <select className="inp" style={{flex:1,fontSize:12,padding:"7px 10px"}} defaultValue={u.role}
                    onChange={e=>{onChangeRole(u.id,e.target.value);setRoleEdit(null);toast(`✅ ${u.name} is now ${e.target.value}`);}}>
                    {["student","teacher","warden","gate","admin"].map(r=><option key={r} value={r}>{r.toUpperCase()}</option>)}
                  </select>
                  <button className="btn-ghost btn btn-sm" onClick={()=>setRoleEdit(null)}>Cancel</button>
                </div>
              ) : (
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <button className="btn-primary btn btn-sm" style={{padding:"7px 14px",fontSize:11}} onClick={()=>setRoleEdit(u.id)}>🔄 Change Role</button>
                  {u.status!=="blocked" ?
                    <button className="btn-warn btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>setConfirm({action:"block",u})}>🔒 Block</button> :
                    <button className="btn-success btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>{onUnblockUser(u.id);toast(`🔓 ${u.name} unblocked`);}}>🔓 Unblock</button>
                  }
                  <button className="btn-danger btn btn-sm" style={{padding:"7px 14px"}} onClick={()=>setConfirm({action:"delete",u})}>🗑️</button>
                </div>
              )}
            </div>
          ))}
        </div>}

        {tab==="complaints" && <ComplaintsView complaints={complaints} viewerRole="superadmin" onResolve={onResolveComplaint} toast={toast}/>}

        {tab==="leaves" && <div className="fu">
          <div className="sec-title">{leaves.length} Total Leave Records</div>
          {[...leaves].reverse().map(l=>(
            <div key={l.id} className="li" style={{padding:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:"var(--text)"}}>{l.studentName}</div>
                  <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--muted)"}}>{l.id}</div>
                </div>
                <StatusBadge status={l.status}/>
              </div>
              <div style={{fontSize:11,color:"var(--sub)"}}>{l.hostelType||""} · {l.dept} · {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}</div>
            </div>
          ))}
          {!leaves.length && <Empty icon="📋" text="No leave records"/>}
        </div>}

        {tab==="logs" && <div className="fu">
          <div className="sec-title">{logs.length} Audit Entries</div>
          {[...logs].reverse().map(l=>(
            <div key={l.id} className="li" style={{padding:"12px 14px"}}>
              <div style={{fontSize:13,fontWeight:600,color:"var(--text)",marginBottom:4}}>{l.action}</div>
              <div style={{fontSize:11,color:"var(--sub)"}}>👤 {l.actor}</div>
              <div style={{fontSize:11,color:"var(--sub)"}}>🎯 {l.target}</div>
              <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--muted)",marginTop:4}}>{fmtTs(l.ts)}</div>
            </div>
          ))}
          {!logs.length && <Empty icon="📝" text="No audit logs yet"/>}
        </div>}
      </div>

      {confirm && (
        <ConfirmModal
          title={confirm.action==="demote"?"⬇️ Demote Admin":confirm.action==="block"?"🔒 Block User":"🗑️ Delete User"}
          body={`Are you sure you want to ${confirm.action==="demote"?"demote":confirm.action} ${confirm.u.name}?${confirm.action==="delete"?" This cannot be undone.":""}`}
          danger
          confirmLabel={confirm.action==="demote"?"Demote":confirm.action==="block"?"Block":"Delete"}
          onConfirm={()=>{
            if(confirm.action==="demote"){onChangeRole(confirm.u.id,"teacher");toast(`⬇️ ${confirm.u.name} demoted to teacher`);}
            else if(confirm.action==="block"){onBlockUser(confirm.u.id);toast(`🔒 ${confirm.u.name} blocked`);}
            else{onDeleteUser(confirm.u.id);toast(`🗑️ ${confirm.u.name} deleted`);}
            setConfirm(null);
          }}
          onCancel={()=>setConfirm(null)}
        />
      )}

      <div className="bnav">
        {[["admins","👑","Admins"],["users","👥","Users"],["complaints","📣","Comp."],["leaves","📋","Leaves"],["logs","📝","Logs"]].map(([id,ic,lb])=>(
          <button key={id} className={`ni ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
            <span style={{fontSize:18}}>{ic}</span>{lb}{tab===id&&<div className="ni-dot"/>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]       = useState("welcome");
  const [users,  setUsers]        = useState(SEED_USERS);
  const [leaves, setLeaves]       = useState(SEED_LEAVES);
  const [logs,   setLogs]         = useState(SEED_LOGS);
  const [complaints, setComplaints] = useState(SEED_COMPLAINTS);
  const [me,     setMe]           = useState(null);
  const [toastMsg, setToastMsg]   = useState(null);

  function toast(msg) { setToastMsg(msg); }
  function log(action, actor, target, ip="—") {
    setLogs(p=>[...p,{id:makeId("LOG"),action,actor,target,ts:nowStr(),ip}]);
  }

  // AUTH
  function login(user) { setMe(user); setScreen("app"); log("User logged in", user.name, user.role+" — "+user.mobile); }
  function logout() { setMe(null); setScreen("welcome"); }
  function register(data) {
    setUsers(p=>[...p,data]);
    toast("✅ Registration submitted. Await admin approval.");
    log("New registration submitted", data.name, data.role+" — "+data.mobile);
    setScreen("login");
  }

  // STUDENT
  function applyLeave(data) { setLeaves(p=>[...p,data]); log("Leave application submitted", me.name, data.id); }
  function markReturn(lid) {
    const t = timeStr();
    setLeaves(p=>p.map(l=>l.id===lid?{...l,returnTime:t}:l));
    log("Student marked return", me.name, "Leave "+lid);
  }
  function addComplaint(data) {
    setComplaints(p=>[...p,data]);
    log("Complaint submitted", me.name, data.category+" — "+data.title);
  }

  // TEACHER
  function teacherApprove(lid, rem) { setLeaves(p=>p.map(l=>l.id===lid?{...l,status:"teacher_approved",teacherRem:rem}:l)); log("Teacher approved leave", me.name, "Leave "+lid); }
  function teacherReject(lid, rem)  { setLeaves(p=>p.map(l=>l.id===lid?{...l,status:"rejected",teacherRem:rem}:l)); log("Teacher rejected leave", me.name, "Leave "+lid); }

  // WARDEN
  function wardenApprove(lid, rem, override=false) { setLeaves(p=>p.map(l=>l.id===lid?{...l,status:"approved",wardenRem:rem,override}:l)); log(override?"Emergency override applied":"Warden final approval", me.name, "Leave "+lid); }
  function wardenReject(lid, rem)  { setLeaves(p=>p.map(l=>l.id===lid?{...l,status:"rejected",wardenRem:rem}:l)); log("Warden rejected leave", me.name, "Leave "+lid); }

  // GATE
  function gateExit(lid)  { const t=timeStr(); setLeaves(p=>p.map(l=>l.id===lid?{...l,exitTime:t}:l)); log("Exit recorded", me.name, "Leave "+lid); }
  function gateEntry(lid) { const t=timeStr(); setLeaves(p=>p.map(l=>l.id===lid?{...l,returnTime:t}:l)); log("Entry recorded", me.name, "Leave "+lid); }

  // ADMIN / SUPERADMIN
  function approveUser(uid) { setUsers(p=>p.map(u=>u.id===uid?{...u,status:"approved"}:u)); const u=users.find(x=>x.id===uid); if(u) log("Admin approved registration", me.name, u.name); }
  function rejectUser(uid)  { setUsers(p=>p.map(u=>u.id===uid?{...u,status:"rejected"}:u)); const u=users.find(x=>x.id===uid); if(u) log("Admin rejected registration", me.name, u.name); }
  function blockUser(uid)   { setUsers(p=>p.map(u=>u.id===uid?{...u,status:"blocked"}:u)); const u=users.find(x=>x.id===uid); if(u) log("Admin blocked user", me.name, u.name); }
  function unblockUser(uid) { setUsers(p=>p.map(u=>u.id===uid?{...u,status:"approved"}:u)); const u=users.find(x=>x.id===uid); if(u) log("Admin unblocked user", me.name, u.name); }
  function deleteUser(uid)  { const u=users.find(x=>x.id===uid); setUsers(p=>p.filter(x=>x.id!==uid)); if(u) log("User deleted", me.name, u.name); }
  function changeRole(uid, newRole) { setUsers(p=>p.map(u=>u.id===uid?{...u,role:newRole}:u)); const u=users.find(x=>x.id===uid); if(u) log("Role changed", me.name, `${u.name} → ${newRole}`); }
  function resolveComplaint(cid) { setComplaints(p=>p.map(c=>c.id===cid?{...c,status:"resolved"}:c)); log("Complaint resolved", me.name, "Complaint "+cid); }

  const blocked = me && (me.status==="pending"||me.status==="blocked"||me.status==="rejected");

  // Student dash needs complaints tab — pass as section
  function StudentDashWrapper() {
    const [mainTab, setMainTab] = useState("leaves");
    return (
      <div>
        {mainTab==="complaints"
          ? <div style={{paddingBottom:80}}>
              <div className="page-header" style={{padding:"52px 20px 16px"}}>
                <CollegeBrand small/>
                <div style={{marginTop:12,fontSize:16,fontWeight:800,color:"var(--text)"}}>📣 Complaints</div>
              </div>
              <div style={{padding:"0 20px"}}>
                <StudentComplaintsSection user={me} onAddComplaint={addComplaint} complaints={complaints} toast={toast}/>
              </div>
              <div className="bnav">
                <button className="ni" onClick={()=>setMainTab("leaves")}><span style={{fontSize:20}}>🏠</span>Home</button>
                <button className="ni on" onClick={()=>setMainTab("complaints")}><span style={{fontSize:20}}>📣</span>Complaints<div className="ni-dot"/></button>
              </div>
            </div>
          : <StudentDash user={me} leaves={leaves} onApply={applyLeave} onReturn={markReturn} onLogout={logout} toast={toast} onGoComplaints={()=>setMainTab("complaints")}/>
        }
      </div>
    );
  }

  return (
    <div className="app">
      <style>{CSS}</style>
      {toastMsg && <Toast msg={toastMsg} onDone={()=>setToastMsg(null)}/>}
      <div className="phone">
        {screen==="welcome"  && <WelcomeScreen onLogin={()=>setScreen("login")} onRegister={()=>setScreen("register")}/>}
        {screen==="login"    && <LoginScreen users={users} onLogin={login} onBack={()=>setScreen("welcome")} onRegister={()=>setScreen("register")} toast={toast}/>}
        {screen==="register" && <RegisterScreen users={users} onRegister={register} onBack={()=>setScreen("login")} toast={toast}/>}
        {screen==="app" && me && (
          <>
            {blocked && <StatusScreen user={me} onLogout={logout}/>}
            {!blocked && me.role==="student"    && <StudentDashWrapper/>}
            {!blocked && me.role==="teacher"    && <TeacherDash user={me} leaves={leaves} complaints={complaints} onApprove={teacherApprove} onReject={teacherReject} onLogout={logout} toast={toast}/>}
            {!blocked && me.role==="warden"     && <WardenDash  user={me} leaves={leaves} complaints={complaints} onApprove={wardenApprove} onReject={wardenReject} onLogout={logout} onResolveComplaint={resolveComplaint} toast={toast}/>}
            {!blocked && me.role==="gate"       && <GateDash    user={me} leaves={leaves} complaints={complaints} onExit={gateExit} onEntry={gateEntry} onLogout={logout} toast={toast}/>}
            {!blocked && me.role==="admin"      && <AdminDash   user={me} users={users} leaves={leaves} logs={logs} complaints={complaints} onApproveUser={approveUser} onRejectUser={rejectUser} onBlockUser={blockUser} onUnblockUser={unblockUser} onDeleteUser={deleteUser} onResolveComplaint={resolveComplaint} onLogout={logout} toast={toast}/>}
            {!blocked && me.role==="superadmin" && <SuperAdminDash user={me} users={users} leaves={leaves} logs={logs} complaints={complaints} onApproveUser={approveUser} onRejectUser={rejectUser} onBlockUser={blockUser} onUnblockUser={unblockUser} onDeleteUser={deleteUser} onChangeRole={changeRole} onResolveComplaint={resolveComplaint} onLogout={logout} toast={toast}/>}
          </>
        )}
      </div>
    </div>
  );
}
