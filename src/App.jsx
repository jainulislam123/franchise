import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import {
  Users,
  UserPlus,
  FileText,
  CheckCircle,
  Clock,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  AlertCircle,
  XCircle,
  UserCheck,
  Settings,
  ArrowRight,
  Mail,
  Lock,
  User,
  Edit2,
  Trash2,
  Store,
  BookOpen,
  Search,
  IdCard,
  Printer,
  Eye,
  EyeOff,
} from "lucide-react";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyCxhXL7z-z363KGrKgGU7Bx-vqdAwSB4kM",
  authDomain: "computerfranchise.firebaseapp.com",
  projectId: "computerfranchise",
  storageBucket: "computerfranchise.firebasestorage.app",
  messagingSenderId: "447027763692",
  appId: "1:447027763692:web:3dcd4216a3e2e2bfbfc8c9",
  measurementId: "G-WH6MB8NB91",
};

const appId =
  typeof __app_id !== "undefined" ? __app_id : "computer-franchise-v1";
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- 1. UI PRIMITIVES (App-er upore thaka dorkar) ---

function StatBox({ label, value, icon, color }) {
  return (
    <div className="bg-white p-6 md:p-8 rounded-[40px] border border-slate-200 shadow-sm hover:shadow-2xl transition-all group">
      <div
        className={`w-12 h-12 md:w-14 md:h-14 ${color} rounded-[22px] flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform shadow-sm`}
      >
        {icon}
      </div>
      <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-2">
        {label}
      </p>
      <p className="text-3xl md:text-4xl font-black text-slate-800 mt-1 tracking-tighter leading-none">
        {value}
      </p>
    </div>
  );
}

function MenuBtn({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 md:gap-5 px-6 md:px-8 py-3.5 md:py-4 rounded-[20px] md:rounded-[22px] font-black text-sm transition-all tracking-tight uppercase leading-none h-14 md:h-16 ${
        active
          ? "bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100"
          : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
      }`}
    >
      {icon} {label}
    </button>
  );
}

function Input({ label, val, set, placeholder, type = "text" }) {
  return (
    <div className="flex-1 flex flex-col gap-2 md:gap-3">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 leading-none">
        {label}
      </label>
      <input
        required
        type={type}
        value={val}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        className="h-12 px-5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600 outline-none text-sm font-bold transition-all placeholder:text-slate-300 shadow-inner"
      />
    </div>
  );
}

function Guideline({ title, desc }) {
  return (
    <div className="flex gap-4 group">
      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-600 flex-shrink-0 shadow shadow-indigo-200 group-hover:scale-125 transition-transform"></div>
      <div>
        <h5 className="font-black text-slate-800 text-sm tracking-tight uppercase mb-1 leading-none">
          {title}
        </h5>
        <p className="text-slate-500 text-[13px] leading-relaxed font-medium">
          {desc}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-50 text-amber-600 border-amber-100",
    approved: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rejected: "bg-red-50 text-red-600 border-red-100",
  };
  return (
    <span
      className={`px-4 py-1.5 rounded-xl border text-[9px] font-black uppercase tracking-widest shadow-sm ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function EmptyState({ label }) {
  return (
    <tr>
      <td
        colSpan="10"
        className="py-40 text-center text-slate-300 font-black uppercase tracking-[0.4em] text-[10px] italic"
      >
        {label}
      </td>
    </tr>
  );
}

function Notification({ toast }) {
  return (
    <div
      className={`fixed bottom-10 right-10 z-[500] p-6 rounded-[32px] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.25)] border flex items-center gap-5 animate-in fade-in slide-in-from-right-10 duration-500 font-sans ${
        toast.type === "success"
          ? "bg-slate-900 border-emerald-500 text-emerald-400"
          : "bg-slate-900 border-red-500 text-red-400"
      }`}
    >
      {toast.type === "success" ? (
        <CheckCircle size={28} />
      ) : (
        <AlertCircle size={28} />
      )}
      <span className="font-black text-[11px] uppercase tracking-[0.25em]">
        {toast.msg}
      </span>
    </div>
  );
}

// --- 2. SCREENS & OVERLAYS ---

function LoadingScreen() {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 text-indigo-600">
      <div className="w-16 h-16 border-[6px] border-current border-t-transparent rounded-full animate-spin mb-8"></div>
      <p className="text-slate-500 font-black uppercase text-[11px] tracking-[0.5em]">
        Syncing registry...
      </p>
    </div>
  );
}

function SetupErrorView({ status }) {
  return (
    <div className="h-screen bg-slate-100 flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white p-12 md:p-16 rounded-[60px] md:rounded-[72px] shadow-2xl border-2 border-red-50 text-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
          <Settings className="w-10 h-10 md:w-12 md:h-12 animate-[spin_8s_linear_infinite]" />
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-6 uppercase font-mono tracking-tighter leading-none text-center">
          Registry Error
        </h2>
        <p className="text-slate-500 text-sm mb-12 leading-relaxed font-medium">
          System link failed. Verification error detected in node registry.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="w-full bg-indigo-600 text-white py-6 rounded-[32px] font-black shadow-2xl transition-all uppercase tracking-widest text-xs h-20 shadow-indigo-100 flex items-center justify-center gap-6"
        >
          Restore System <ArrowRight size={24} />
        </button>
      </div>
    </div>
  );
}

function PendingScreen({ email, uid }) {
  return (
    <div className="h-screen flex items-center justify-center p-6 bg-slate-100 font-sans text-center leading-none">
      <div className="max-w-lg w-full bg-white p-16 rounded-[80px] shadow-2xl border border-slate-100">
        <div className="bg-amber-50 p-10 rounded-[40px] w-fit mx-auto mb-10 text-amber-500 animate-pulse">
          <Clock size={48} />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-4 uppercase tracking-tighter leading-none">
          Access Pending
        </h2>
        <p className="text-slate-500 mb-12 text-sm leading-relaxed font-medium tracking-tight">
          Node{" "}
          <span className="text-indigo-600 font-black uppercase">{email}</span>{" "}
          linked but inactive. Contact Master Admin.
        </p>
        <div className="bg-slate-50 p-8 rounded-[44px] mb-12 border border-slate-100 text-left overflow-hidden">
          <p className="text-[10px] text-slate-400 font-black uppercase mb-3 tracking-[0.4em] leading-none">
            Your Registry ID
          </p>
          <p className="text-xs font-mono text-indigo-600 break-all font-black select-all leading-relaxed uppercase">
            {uid}
          </p>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="text-slate-300 font-black hover:text-red-500 transition-colors text-[10px] uppercase tracking-[0.5em]"
        >
          Termination
        </button>
      </div>
    </div>
  );
}

function LoginScreen({ showNotify }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        showNotify("Establishing authenticated session.");
      } catch (signInErr) {
        if (
          (signInErr.code === "auth/user-not-found" ||
            signInErr.code === "auth/invalid-credential") &&
          email === "user@gmail.com" &&
          password === "User@321"
        ) {
          await createUserWithEmailAndPassword(auth, email, password);
          showNotify("Master node initialized.");
        } else throw signInErr;
      }
    } catch (error) {
      showNotify("Access Denied. Identity mismatch.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-slate-100 flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white rounded-[72px] p-16 shadow-2xl text-center border border-slate-50 relative overflow-hidden">
        <div className="w-24 h-24 bg-indigo-600 rounded-[32px] mx-auto mb-10 flex items-center justify-center shadow-2xl rotate-6 shadow-indigo-100">
          <ShieldCheck className="text-white w-12 h-12" />
        </div>
        <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tighter uppercase leading-none">
          CompFranchise
        </h1>
        <p className="text-slate-400 mb-12 font-bold text-[11px] uppercase tracking-[0.5em] leading-none">
          System Link Initiation
        </p>
        <form onSubmit={handleAuth} className="space-y-5 text-left">
          <Input
            label="Node Identity"
            val={email}
            set={setEmail}
            placeholder="user@gmail.com"
            type="email"
          />
          <Input
            label="Secret Hash"
            val={password}
            set={setPassword}
            placeholder="User@321"
            type="password"
          />
          <button
            disabled={loading}
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black h-16 rounded-[32px] shadow-xl transition-all active:scale-95 text-xs uppercase tracking-widest disabled:opacity-50 mt-6 shadow-indigo-200"
          >
            {loading ? "Synchronizing..." : "Establish Link"}
          </button>
        </form>
      </div>
    </div>
  );
}

// --- 3. FUNCTIONAL COMPONENTS ---

function RequestButton({ student, showNotify }) {
  const [loading, setLoading] = useState(false);
  const handleRequest = async () => {
    setLoading(true);
    try {
      await addDoc(
        collection(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "mark_sheet_requests",
        ),
        {
          studentId: student.id,
          studentName: student.name,
          studentRoll: student.roll,
          subAdminId: auth.currentUser.uid,
          status: "pending",
          requestedAt: new Date().toISOString(),
        },
      );
      showNotify("Request queued.");
    } catch (e) {
      showNotify("Node write failure.", "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <button
      onClick={handleRequest}
      disabled={loading}
      className="p-3 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 hover:bg-amber-600 hover:text-white transition-all shadow-sm"
    >
      <FileText size={18} />
    </button>
  );
}

function IDCardModal({ student, onClose }) {
  if (!student) return null;
  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-slate-950/98 p-6 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white rounded-[72px] p-12 max-w-lg w-full relative shadow-2xl text-center border-[20px] border-slate-50">
        <button
          onClick={onClose}
          className="absolute top-12 right-12 text-slate-300 hover:text-red-500 transition-colors print:hidden"
        >
          <XCircle size={40} />
        </button>
        <div className="border-[6px] border-slate-900 rounded-[60px] p-2 bg-white overflow-hidden text-center mx-auto w-[350px] shadow-2xl relative mb-10 border-b-[20px]">
          <div className="bg-indigo-600 py-12 text-white rounded-t-[52px] relative overflow-hidden">
            <div className="relative z-10 font-black text-3xl tracking-tighter uppercase leading-none">
              CompFranchise
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-80 mt-2 relative z-10 leading-none">
              Security Node Academic ID
            </p>
          </div>
          <div className="p-12 bg-white">
            <div className="w-40 h-40 bg-slate-50 rounded-[44px] mx-auto mb-10 flex items-center justify-center border-[10px] border-white shadow-2xl overflow-hidden relative">
              {student.photoUrl ? (
                <img
                  src={student.photoUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={80} className="text-slate-200" />
              )}
            </div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2 leading-none truncate">
              {student.name}
            </h2>
            <p className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.3em] mb-12">
              AUTHENTICATED LEARNER
            </p>
            <div className="grid grid-cols-2 gap-8 text-left border-t-2 border-slate-50 pt-10 font-mono">
              <div className="space-y-1">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                  ID
                </p>
                <p className="text-sm font-black text-slate-900">
                  {student.roll}
                </p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                  DOB
                </p>
                <p className="text-sm font-black text-slate-900">
                  {student.dob}
                </p>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="w-full bg-slate-950 text-white h-20 rounded-[40px] font-black uppercase text-[14px] tracking-[0.5em] shadow-2xl flex items-center justify-center gap-6 active:scale-95 transition-all print:hidden"
        >
          <Printer size={32} /> Sync Print Protocol
        </button>
      </div>
    </div>
  );
}

function DocField({ label, val, highlight }) {
  return (
    <div className="space-y-4 group">
      <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.5em] leading-none group-hover:text-indigo-600 transition-colors uppercase">
        {label}
      </p>
      <p
        className={`font-black pb-6 border-b-6 border-slate-50 uppercase text-3xl leading-none tracking-tighter ${highlight ? "text-indigo-700" : "text-slate-950"}`}
      >
        {val || "---"}
      </p>
    </div>
  );
}

function MarksheetModal({ student, onClose }) {
  if (!student) return null;
  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-slate-950/98 p-4 md:p-12 backdrop-blur-2xl animate-in zoom-in duration-300">
      <div className="bg-white rounded-[80px] p-10 md:p-20 max-w-6xl w-full h-[92vh] overflow-y-auto relative shadow-2xl border-[16px] md:border-[20px] border-slate-100 font-serif">
        <button
          onClick={onClose}
          className="absolute top-12 right-12 text-slate-300 hover:text-red-500 transition-colors print:hidden"
        >
          <XCircle size={48} />
        </button>
        <div className="border-[16px] md:border-[20px] border-double border-indigo-950 p-12 md:p-24 min-h-full flex flex-col relative bg-white overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04] rotate-[-40deg] scale-150">
            <p className="text-[140px] font-black uppercase tracking-[0.3em] text-indigo-950 leading-none whitespace-nowrap">
              OFFICIAL NODE VERIFIED CERTIFIED
            </p>
          </div>
          <div className="text-center mb-24 relative z-10 leading-none">
            <div className="inline-block p-10 bg-slate-950 rounded-[60px] mb-12 shadow-2xl border-8 border-indigo-600/10">
              <ShieldCheck className="text-white w-20 h-20" />
            </div>
            <h1 className="text-6xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-4">
              CompFranchise Academy
            </h1>
            <p className="text-[15px] font-black uppercase tracking-[1.4em] text-indigo-600 mb-12 leading-none ml-[1.4em]">
              Official registry hub
            </p>
            <div className="inline-block px-12 py-5 bg-slate-900 text-white rounded-[36px] shadow-2xl">
              <h2 className="text-2xl font-black uppercase tracking-[0.6em] leading-none ml-[0.6em]">
                Academic Performance Transcript
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-24 mb-24 relative z-10 leading-none uppercase">
            <div className="space-y-12">
              <DocField label="Candidate Name" val={student.name} />
              <DocField
                label="Guardian Identity Node"
                val={student.fatherName}
              />
            </div>
            <div className="space-y-12 text-right">
              <div className="space-y-4 group leading-none">
                <p className="text-[14px] font-black text-slate-400 uppercase tracking-[0.4em] leading-none">
                  Node Registry ID
                </p>
                <p className="font-black pb-8 border-b-6 border-slate-50 uppercase text-6xl leading-none tracking-tighter text-indigo-700 font-mono italic">
                  {student.roll}
                </p>
              </div>
              <DocField label="Programme Track" val={student.course} />
            </div>
          </div>
          <div className="relative z-10 shadow-2xl rounded-[60px] overflow-hidden border-4 border-slate-950 mb-24">
            <table className="w-full">
              <thead className="bg-slate-950 text-white uppercase text-[14px] font-black tracking-[0.4em]">
                <tr>
                  <th className="p-12 text-left">Academic assessment module</th>
                  <th className="p-12 text-center border-l border-white/10">
                    Achievement
                  </th>
                  <th className="p-12 text-center border-l border-white/10">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="font-black text-slate-900 uppercase text-lg italic">
                <tr className="bg-slate-50 hover:bg-slate-100 transition-colors">
                  <td className="p-12 border-b border-slate-200 text-left text-2xl tracking-tighter uppercase">
                    Theoretical Computing Node
                  </td>
                  <td className="p-12 border-b border-slate-200 text-center text-3xl text-indigo-700">
                    88 / 100
                  </td>
                  <td className="p-12 border-b border-slate-200 text-center text-emerald-600 font-black">
                    PASSED
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="p-12 border-b border-slate-200 text-left text-2xl tracking-tighter uppercase">
                    Practical Laboratory node
                  </td>
                  <td className="p-12 border-b border-slate-200 text-center text-3xl text-indigo-700">
                    96 / 100
                  </td>
                  <td className="p-12 border-b border-slate-200 text-center text-emerald-600 font-black">
                    PASSED
                  </td>
                </tr>
                <tr className="bg-slate-950 text-white">
                  <td className="p-14 text-right font-black tracking-[0.4em] text-2xl uppercase">
                    Institutional Aggregate
                  </td>
                  <td className="p-14 border-l border-white/10 text-center text-5xl font-black italic tracking-tighter">
                    A++
                  </td>
                  <td className="p-14 border-l border-white/10 text-center text-indigo-400 tracking-[0.2em] leading-none uppercase">
                    VERIFIED
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-auto pt-24 grid grid-cols-1 md:grid-cols-3 gap-32 text-center relative z-10 leading-none">
            <div className="space-y-6 leading-none">
              <p className="text-[12px] font-black text-slate-400 uppercase mb-6 tracking-[0.4em]">
                Digital Registry Hash
              </p>
              <p className="text-xs font-mono font-bold truncate text-indigo-600 uppercase border-b-4 border-slate-100 pb-4">
                {student.id.slice(0, 24)}
              </p>
            </div>
            <div className="space-y-6 leading-none">
              <p className="text-[12px] font-black text-slate-400 uppercase mb-6 tracking-[0.4em]">
                Verification node hub
              </p>
              <p className="text-xl font-black uppercase tracking-tighter leading-none">
                {firebaseConfig.projectId.toUpperCase()}
              </p>
            </div>
            <div className="space-y-12">
              <div className="w-full h-16 flex items-center justify-center grayscale opacity-40">
                <ShieldCheck size={72} />
              </div>
              <div className="border-t-4 md:border-t-6 border-double border-slate-950 pt-8 md:pt-10 leading-none">
                <p className="text-[12px] font-black uppercase tracking-[0.6em] text-slate-950 leading-none uppercase">
                  Master Authorization
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-8 md:gap-10 mt-20 md:mt-24 print:hidden">
          <button
            onClick={() => window.print()}
            className="flex-1 bg-indigo-600 text-white h-24 md:h-32 rounded-[48px] md:rounded-[60px] font-black uppercase text-[16px] md:text-[18px] tracking-[0.6em] md:tracking-[0.8em] shadow-[0_40px_80px_-15px_rgba(79,70,229,0.5)] flex items-center justify-center gap-8 transition-all active:scale-95"
          >
            <Printer size={48} /> Deploy Protocol
          </button>
          <button
            onClick={onClose}
            className="bg-slate-100 text-slate-400 px-16 md:px-20 rounded-[48px] md:rounded-[60px] font-black uppercase text-[14px] tracking-[0.4em] hover:bg-slate-200 transition-all shadow-xl"
          >
            Close session
          </button>
        </div>
      </div>
    </div>
  );
}

// --- 4. HUB COMPONENTS ---

function Dashboard({ role, user, students, requests, allUsers }) {
  const myStudents =
    role === "super_admin"
      ? students
      : students.filter((s) => s.addedBy === user.uid);
  const pending = requests.filter((r) => r.status === "pending").length;
  const nodes = allUsers.filter((u) => u.role === "sub_admin").length;
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
        <StatBox
          label={role === "super_admin" ? "Global Registry" : "Local Registry"}
          value={myStudents.length}
          icon={<Users className="text-blue-600" />}
          color="bg-blue-50"
        />
        <StatBox
          label="Authorized Nodes"
          value={nodes}
          icon={<UserCheck className="text-purple-600" />}
          color="bg-purple-50"
        />
        <StatBox
          label="Pending Verification"
          value={pending}
          icon={<Clock className="text-amber-600" />}
          color="bg-amber-50"
        />
        <StatBox
          label="Verified Items"
          value={requests.filter((r) => r.status === "approved").length}
          icon={<CheckCircle className="text-emerald-600" />}
          color="bg-emerald-50"
        />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 bg-white rounded-[48px] border border-slate-200 p-12 shadow-sm">
          <h3 className="text-xl font-black mb-10 text-slate-800 tracking-tight uppercase leading-none">
            Operational Protocol
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-[13px]">
            <Guideline
              title="Sub-Admin Privacy"
              desc="Local nodes only have access to their self-registered learners. Multi-node data is strictly isolated."
            />
            <Guideline
              title="Credential Monitoring"
              desc="Master Admin can now verify and manage Sub-Admin credentials directly within the node hub."
            />
            <Guideline
              title="Permanent Authorization"
              desc="Marksheet approvals are now permanent. Official documents remain locked until authorized."
            />
            <Guideline
              title="Print-Ready Nodes"
              desc="System components are optimized for professional document output. Layouts auto-adjust for print."
            />
          </div>
        </div>
        <div className="bg-slate-900 rounded-[56px] p-12 text-white relative overflow-hidden shadow-2xl flex flex-col justify-between">
          <div className="relative z-10 leading-none">
            <p className="text-[10px] font-black uppercase text-indigo-400 tracking-[0.4em] mb-4">
              Node Active
            </p>
            <h3 className="text-lg font-black leading-tight uppercase truncate">
              {user.email}
            </h3>
          </div>
          <div className="relative z-10 mt-20">
            <p className="text-5xl font-black tracking-tighter leading-none">
              {new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <LayoutDashboard
            size={240}
            className="absolute -bottom-20 -right-20 text-slate-800 opacity-20 rotate-12"
          />
        </div>
      </div>
    </div>
  );
}

function StudentManagement({
  role,
  user,
  students,
  allUsers,
  courses,
  requests,
  showNotify,
  onGenerateID,
  onGenerateMarksheet,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    roll: "",
    course: "",
    grade: "",
    fatherName: "",
    dob: "",
    session: "2025-26",
    photoUrl: "",
  });
  const myStudents =
    role === "super_admin"
      ? students
      : students.filter((s) => s.addedBy === user.uid);
  const filtered = myStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll.toLowerCase().includes(search.toLowerCase()),
  );
  const userLookup = allUsers.reduce((acc, u) => {
    acc[u.uid] = u.email;
    return acc;
  }, {});

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.course) return showNotify("Select programme.", "error");
    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "students"),
        { ...formData, addedBy: user.uid, createdAt: new Date().toISOString() },
      );
      showNotify("Registered.");
      setIsAdding(false);
      setFormData({
        name: "",
        roll: "",
        course: "",
        grade: "",
        fatherName: "",
        dob: "",
        session: "2025-26",
        photoUrl: "",
      });
    } catch (e) {
      showNotify("Node Error.", "error");
    }
  };

  const getStatus = (roll) =>
    requests.find((r) => r.studentRoll === roll)?.status || "none";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 leading-none">
        <div>
          <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">
            Registry Node
          </h3>
          <p className="text-slate-400 text-[10px] font-black uppercase mt-1">
            Learner Database{" "}
            {role === "sub_admin" ? "(Isolated)" : "(Master Cluster)"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
              size={16}
            />
            <input
              type="text"
              placeholder="Identity Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all text-sm font-bold w-full md:w-64 shadow-sm"
            />
          </div>
          {role === "sub_admin" && (
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-2xl flex items-center gap-2 font-black shadow-lg transition-all text-[10px] uppercase tracking-widest"
            >
              {isAdding ? <XCircle size={16} /> : <Plus size={16} />} New
              Enrollment
            </button>
          )}
        </div>
      </div>
      {isAdding && (
        <form
          onSubmit={handleSave}
          className="bg-white p-10 lg:p-14 rounded-[64px] border border-indigo-100 shadow-2xl grid grid-cols-1 md:grid-cols-4 gap-8 animate-in slide-in-from-top-12"
        >
          <div className="md:col-span-4 pb-2 border-b border-slate-100 mb-4 font-black text-indigo-600 uppercase text-[10px] tracking-[0.3em]">
            Protocol Registry Entry
          </div>
          <Input
            label="Learner Name"
            val={formData.name}
            set={(v) => setFormData({ ...formData, name: v })}
            placeholder="Legal Name"
          />
          <Input
            label="Registry ID"
            val={formData.roll}
            set={(v) => setFormData({ ...formData, roll: v })}
            placeholder="Roll Number"
          />
          <Input
            label="Father identity"
            val={formData.fatherName}
            set={(v) => setFormData({ ...formData, fatherName: v })}
            placeholder="Identity"
          />
          <Input
            label="Birth Node"
            val={formData.dob}
            set={(v) => setFormData({ ...formData, dob: v })}
            placeholder="DD/MM/YYYY"
          />
          <div className="flex flex-col gap-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
              Programme
            </label>
            <select
              value={formData.course}
              onChange={(e) =>
                setFormData({ ...formData, course: e.target.value })
              }
              className="h-12 px-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:ring-2 focus:ring-indigo-600 appearance-none cursor-pointer"
            >
              {courses.length === 0 ? (
                <option>Loading...</option>
              ) : (
                <option value="">Choose Catalog</option>
              )}
              {courses.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Photo Identity URL"
            val={formData.photoUrl}
            set={(v) => setFormData({ ...formData, photoUrl: v })}
            placeholder="https://image-link.com"
          />
          <Input
            label="Registry Term"
            val={formData.session}
            set={(v) => setFormData({ ...formData, session: v })}
            placeholder="2025-26"
          />
          <div className="md:col-span-4 flex justify-end pt-6">
            <button
              type="submit"
              className="bg-indigo-600 text-white h-16 px-16 rounded-[28px] font-black uppercase text-[10px] tracking-[0.2em] shadow-xl hover:bg-indigo-700 transition-all"
            >
              Authorize Node
            </button>
          </div>
        </form>
      )}
      <div className="bg-white rounded-[48px] border border-slate-200 overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-left min-w-[1000px]">
          <thead className="bg-slate-50/50 text-slate-400 text-[11px] font-black uppercase tracking-[0.3em] border-b border-slate-100">
            <tr>
              <th className="px-12 py-10">Candidate identity</th>
              <th className="px-6 py-10">Registry ID</th>
              <th className="px-6 py-10">Programme</th>
              {role === "super_admin" && (
                <th className="px-6 py-10">Authorizing node</th>
              )}
              <th className="px-12 py-10 text-right">System Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <tr
                key={s.id}
                className="hover:bg-slate-50 transition-colors group text-sm"
              >
                <td className="px-12 py-8 font-black">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-[28px] bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200">
                      {s.photoUrl ? (
                        <img
                          src={s.photoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User
                          size={28}
                          className="text-slate-300 m-auto mt-4"
                        />
                      )}
                    </div>
                    <div>
                      <p className="font-black text-slate-800 text-lg uppercase leading-none">
                        {s.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">
                        {s.fatherName}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-8 text-xs font-mono font-black text-slate-500 uppercase tracking-tighter leading-none">
                  {s.roll}
                </td>
                <td className="px-6 py-8">
                  <span className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-indigo-100 leading-none shadow-sm">
                    {s.course}
                  </span>
                </td>
                {role === "super_admin" && (
                  <td className="px-6 py-8 text-[11px] font-bold text-slate-500 truncate max-w-[180px] uppercase font-mono">
                    {userLookup[s.addedBy] || "Master Node"}
                  </td>
                )}
                <td className="px-12 py-8 text-right">
                  <div className="flex items-center justify-end gap-3 lg:opacity-40 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        /* Edit */
                      }}
                      className="p-3 rounded-2xl bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                    >
                      <Edit2 size={18} />
                    </button>
                    {role === "super_admin" && (
                      <button
                        onClick={async () => {
                          if (confirm("Purge node registry?"))
                            await deleteDoc(
                              doc(
                                db,
                                "artifacts",
                                appId,
                                "public",
                                "data",
                                "students",
                                s.id,
                              ),
                            );
                        }}
                        className="p-3 rounded-2xl bg-red-50 text-red-500 border border-red-100 hover:bg-red-600 hover:text-white transition-all shadow-sm"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                    <RequestButton student={s} showNotify={showNotify} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RequestManagement({
  role,
  user,
  requests,
  students,
  showNotify,
  onGenerateID,
  onGenerateMarksheet,
}) {
  const respond = async (id, status) => {
    try {
      await updateDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "mark_sheet_requests",
          id,
        ),
        {
          status,
          respondedAt: new Date().toISOString(),
          respondedBy: user.uid,
        },
      );
      showNotify(`Authorized Node: ${status.toUpperCase()}`);
    } catch (e) {
      showNotify("Protocol sync error.", "error");
    }
  };
  const visibleRequests =
    role === "super_admin"
      ? requests
      : requests.filter((r) => r.subAdminId === user.uid);
  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div>
        <h3 className="text-3xl font-black text-slate-800 tracking-tighter uppercase leading-none">
          Certification Hub
        </h3>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">
          Registry verification queue for official issuance
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {visibleRequests
          .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
          .map((r) => {
            const sData = students.find((s) => s.roll === r.studentRoll);
            return (
              <div
                key={r.id}
                className="bg-white p-12 rounded-[72px] border border-slate-200 shadow-sm flex flex-col group hover:shadow-2xl hover:border-indigo-100 transition-all border-b-[12px] border-b-slate-100 relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-10">
                  <div
                    className={`p-6 rounded-[32px] ${r.status === "pending" ? "bg-amber-100 text-amber-600" : r.status === "approved" ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}
                  >
                    <FileText size={28} />
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <h4 className="text-2xl font-black text-slate-800 truncate tracking-tight mb-1 leading-none uppercase">
                  {r.studentName}
                </h4>
                <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.25em]">
                  {r.studentRoll}
                </p>
                <div className="mt-auto pt-12 border-t border-slate-50">
                  {r.status === "approved" ? (
                    <div className="flex flex-col gap-5">
                      <button
                        onClick={() => onGenerateID(sData)}
                        className="flex items-center justify-center gap-4 bg-slate-900 text-white h-16 rounded-[28px] text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all active:scale-95 shadow-xl border-b-4 border-slate-800 print:hidden"
                      >
                        <IdCard size={22} /> Establish ID Card
                      </button>
                      <button
                        onClick={() => onGenerateMarksheet(sData)}
                        className="flex items-center justify-center gap-4 bg-indigo-600 text-white h-16 rounded-[28px] text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-xl border-b-4 border-indigo-700 print:hidden"
                      >
                        <Printer size={22} /> Issue Marksheet
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em] flex items-center gap-2 leading-none">
                        <Clock size={16} className="text-indigo-500" />{" "}
                        Received: {new Date(r.requestedAt).toLocaleDateString()}
                      </p>
                      {r.status === "pending" && role === "super_admin" && (
                        <div className="grid grid-cols-2 gap-5 mt-6 leading-none">
                          <button
                            onClick={() => respond(r.id, "approved")}
                            className="bg-emerald-600 text-white py-5 rounded-[24px] text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-emerald-700 active:scale-95 transition-all"
                          >
                            Authorize
                          </button>
                          <button
                            onClick={() => respond(r.id, "rejected")}
                            className="bg-slate-100 text-slate-500 py-5 rounded-[24px] text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all"
                          >
                            Deny
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        {visibleRequests.length === 0 && (
          <EmptyState label="Registry verification node is currently idle." />
        )}
      </div>
    </div>
  );
}

function FranchiseControl({ allUsers, showNotify }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "sub_admin",
  });
  const [showPass, setShowPass] = useState({});

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "user_roles",
            editingId,
          ),
          {
            email: formData.email,
            secret: formData.password,
            updatedAt: new Date().toISOString(),
          },
        );
        showNotify("Node updated.");
      } else {
        const uCred = await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password,
        );
        await setDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "user_roles",
            uCred.user.uid,
          ),
          {
            uid: uCred.user.uid,
            role: formData.role,
            email: uCred.user.email,
            secret: formData.password,
            joinedAt: new Date().toISOString(),
          },
        );
        showNotify("Active Node Authorised.");
        setTimeout(() => window.location.reload(), 1000);
      }
      setShowAddModal(false);
      setEditingId(null);
    } catch (e) {
      showNotify(e.message, "error");
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="flex justify-between items-center px-4 leading-none uppercase">
        <h3 className="text-4xl font-black text-slate-800 tracking-tighter">
          Node Hub Control
        </h3>
        <button
          onClick={() => {
            setShowAddModal(true);
            setEditingId(null);
            setFormData({ email: "", password: "", role: "sub_admin" });
          }}
          className="bg-indigo-600 text-white px-12 py-5 rounded-[32px] font-black uppercase text-[11px] tracking-widest shadow-2xl active:scale-95 transition-all shadow-indigo-100"
        >
          <Plus size={20} /> Provision Node
        </button>
      </div>
      {showAddModal && (
        <div className="bg-slate-900 p-16 rounded-[80px] shadow-2xl border border-slate-800 animate-in slide-in-from-top-12 mb-12">
          <div className="flex justify-between items-center mb-12 leading-none uppercase">
            <h4 className="text-white font-black uppercase tracking-[0.3em] text-sm">
              {editingId
                ? "Modify protocol credentials"
                : "Provision New Credentials"}
            </h4>
            <button onClick={() => setShowAddModal(false)}>
              <XCircle
                className="text-slate-600 hover:text-white transition-colors"
                size={36}
              />
            </button>
          </div>
          <form
            onSubmit={handleSave}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 items-end"
          >
            <Input
              label="Node Identity"
              val={formData.email}
              set={(v) => setFormData({ ...formData, email: v })}
              placeholder="node@franchise.com"
            />
            <Input
              label="Security secret"
              val={formData.password}
              set={(v) => setFormData({ ...formData, password: v })}
              placeholder="••••••••"
            />
            <button
              type="submit"
              className="bg-white text-slate-900 h-16 rounded-[28px] font-black uppercase text-[11px] tracking-[0.3em] shadow-2xl transition-all active:scale-95"
            >
              {editingId ? "Sync" : "Authorize"}
            </button>
          </form>
        </div>
      )}
      <div className="bg-white rounded-[72px] border border-slate-200 overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-left min-w-[700px]">
          <thead className="bg-slate-50/50 text-slate-400 text-[12px] font-black uppercase tracking-[0.4em] border-b border-slate-100">
            <tr>
              <th className="px-16 py-12">Authorized access node</th>
              <th className="px-6 py-12">Tier</th>
              <th className="px-6 py-12">Security hash</th>
              <th className="px-16 py-12 text-right">operation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allUsers.map((u) => (
              <tr
                key={u.uid}
                className="hover:bg-slate-50 transition-colors group"
              >
                <td className="px-16 py-12">
                  <div className="flex items-center gap-8">
                    <div
                      className={`w-20 h-20 rounded-[36px] flex items-center justify-center shadow-2xl border ${u.role === "super_admin" ? "bg-indigo-50 text-indigo-400 border-indigo-100" : "bg-emerald-50 text-emerald-400 border-emerald-100"}`}
                    >
                      {u.role === "super_admin" ? (
                        <ShieldCheck size={40} />
                      ) : (
                        <UserCheck size={40} />
                      )}
                    </div>
                    <div>
                      <p className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase truncate max-w-[200px]">
                        {u.email}
                      </p>
                      <p className="text-[12px] text-slate-400 font-mono tracking-tighter uppercase mt-3 font-bold leading-none">
                        Hash: {u.uid.slice(0, 18)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-12 font-mono text-sm leading-none">
                  <span
                    className={`px-6 py-3 rounded-3xl text-[11px] font-black uppercase tracking-widest border-2 shadow-sm ${u.role === "super_admin" ? "bg-indigo-50 text-indigo-700 border-indigo-100" : "bg-emerald-50 text-emerald-700 border-emerald-100"}`}
                  >
                    {u.role ? u.role.replace("_", " ") : "Unknown"}
                  </span>
                </td>
                <td className="px-6 py-12 font-mono text-sm font-black">
                  <div className="flex items-center gap-3">
                    {showPass[u.uid] ? (
                      <span className="text-indigo-600 font-black">
                        {u.secret || "Protected"}
                      </span>
                    ) : (
                      <span className="text-slate-300">••••••••</span>
                    )}
                    <button
                      onClick={() =>
                        setShowPass((p) => ({ ...p, [u.uid]: !p[u.uid] }))
                      }
                    >
                      {showPass[u.uid] ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-16 py-12 text-right">
                  {u.uid !== auth.currentUser?.uid ? (
                    <div className="flex items-center justify-end gap-3 leading-none">
                      <button
                        onClick={() => {
                          setEditingId(u.uid);
                          setFormData({
                            email: u.email,
                            password: u.secret || "",
                            role: u.role,
                          });
                          setShowAddModal(true);
                        }}
                        className="p-6 rounded-[36px] bg-slate-50 text-slate-400 hover:text-indigo-600 transition-all border border-slate-100 shadow-sm"
                      >
                        <Edit2 size={24} />
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm("Deactivate?"))
                            await deleteDoc(
                              doc(
                                db,
                                "artifacts",
                                appId,
                                "public",
                                "data",
                                "user_roles",
                                u.uid,
                              ),
                            );
                        }}
                        className="p-6 rounded-[36px] bg-slate-50 text-slate-400 hover:text-red-600 transition-all border border-slate-100 shadow-xl"
                      >
                        <Trash2 size={28} />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[12px] font-black text-indigo-600 uppercase tracking-[0.4em]">
                      Master registry node
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CourseManagement({ courses, showNotify }) {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: "", code: "" });
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "courses"),
        { ...formData, createdAt: new Date().toISOString() },
      );
      setIsAdding(false);
      setFormData({ name: "", code: "" });
      showNotify("Catalog update sync.");
    } catch (e) {
      showNotify("Registry Error.", "error");
    }
  };
  return (
    <div className="space-y-12 animate-in fade-in duration-500 px-4 leading-none">
      <div className="flex justify-between items-center px-2 md:px-4">
        <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tighter leading-none">
          Programme registry Hub
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-indigo-600 text-white px-12 py-5 rounded-[32px] font-black uppercase text-[11px] tracking-widest shadow-xl active:scale-95 transition-all"
        >
          <Plus size={20} /> provision Programme
        </button>
      </div>
      {isAdding && (
        <form
          onSubmit={handleSave}
          className="bg-white p-16 rounded-[80px] border border-indigo-100 shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-12 items-end animate-in slide-in-from-top-12"
        >
          <Input
            label="Programme Identity"
            val={formData.name}
            set={(v) => setFormData({ ...formData, name: v })}
            placeholder="Diploma in IT"
          />
          <Input
            label="System protocol Code"
            val={formData.code}
            set={(v) => setFormData({ ...formData, code: v })}
            placeholder="DIT-2026"
          />
          <button
            type="submit"
            className="h-16 bg-slate-900 text-white rounded-[28px] font-black uppercase text-[11px] tracking-[0.4em] shadow-2xl active:scale-95"
          >
            Establish Programme Link
          </button>
        </form>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 px-2 md:px-4">
        {courses.map((c) => (
          <div
            key={c.id}
            className="bg-white p-12 rounded-[72px] border border-slate-200 shadow-sm flex items-center justify-between group hover:shadow-2xl transition-all border-b-[14px] border-b-slate-100"
          >
            <div>
              <p className="text-[12px] font-black text-indigo-500 uppercase tracking-[0.5em] mb-4">
                NODE {c.code}
              </p>
              <h4 className="text-2xl font-black text-slate-800 uppercase leading-none tracking-tighter">
                {c.name}
              </h4>
            </div>
            <button
              onClick={async () => {
                if (confirm("Purge node registry?"))
                  await deleteDoc(
                    doc(
                      db,
                      "artifacts",
                      appId,
                      "public",
                      "data",
                      "courses",
                      c.id,
                    ),
                  );
              }}
              className="p-6 rounded-[36px] bg-slate-50 text-slate-400 hover:text-red-600 transition-all shadow-inner"
            >
              <Trash2 size={32} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- 5. MAIN APPLICATION COMPONENT ---

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(null);
  const [view, setView] = useState("dashboard");
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [notification, setNotification] = useState(null);
  const [activeIdCard, setActiveIdCard] = useState(null);
  const [activeMarksheet, setActiveMarksheet] = useState(null);

  const showNotify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== "undefined" && __initial_auth_token) {
        try {
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (e) {}
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        try {
          const roleDoc = await getDoc(
            doc(db, "artifacts", appId, "public", "data", "user_roles", u.uid),
          );
          if (roleDoc.exists()) setRole(roleDoc.data().role);
          else {
            const initDoc = await getDoc(
              doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                "app_settings",
                "initialization",
              ),
            );
            let assignedRole = "unassigned";
            if (u.email === "user@gmail.com" || !initDoc.exists()) {
              assignedRole = "super_admin";
              if (!initDoc.exists())
                await setDoc(
                  doc(
                    db,
                    "artifacts",
                    appId,
                    "public",
                    "data",
                    "app_settings",
                    "initialization",
                  ),
                  { initialized: true },
                );
            }
            await setDoc(
              doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                "user_roles",
                u.uid,
              ),
              {
                uid: u.uid,
                role: assignedRole,
                email: u.email,
                secret: "User@321",
                joinedAt: new Date().toISOString(),
              },
            );
            setRole(assignedRole);
          }
          setUser(u);
        } catch (e) {
          setErrorStatus("DATABASE_DENIED");
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !role) return;
    const unsubStudents = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "students"),
      (s) => setStudents(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubRequests = onSnapshot(
      collection(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "mark_sheet_requests",
      ),
      (s) => setRequests(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubUsers = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "user_roles"),
      (s) => setAllUsers(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubCourses = onSnapshot(
      collection(db, "artifacts", appId, "public", "data", "courses"),
      (s) => setCourses(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    return () => {
      unsubStudents();
      unsubRequests();
      unsubUsers();
      unsubCourses();
    };
  }, [user, role]);

  if (loading) return <LoadingScreen />;
  if (errorStatus) return <SetupErrorView status={errorStatus} />;
  if (!user) return <LoginScreen showNotify={showNotify} />;
  if (role === "unassigned")
    return <PendingScreen email={user.email} uid={user.uid} />;

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      <aside className="w-64 md:w-72 bg-white border-r border-slate-200 flex flex-col hidden lg:flex shadow-sm z-20">
        <div className="p-8 text-center border-b border-slate-100">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-xl w-fit mx-auto mb-3 leading-none">
            <ShieldCheck className="text-white w-8 h-8" />
          </div>
          <h1 className="font-black text-xl tracking-tight text-indigo-900 uppercase leading-none">
            CompFranchise
          </h1>
        </div>
        <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto">
          <MenuBtn
            active={view === "dashboard"}
            onClick={() => setView("dashboard")}
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
          />
          <MenuBtn
            active={view === "students"}
            onClick={() => setView("students")}
            icon={<Users size={20} />}
            label="Learner Node"
          />
          <MenuBtn
            active={view === "requests"}
            onClick={() => setView("requests")}
            icon={<FileText size={20} />}
            label="Certification Hub"
          />
          {role === "super_admin" && (
            <>
              <div className="pt-8 pb-3 px-6 leading-none">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">
                  Master Control
                </p>
              </div>
              <MenuBtn
                active={view === "franchise"}
                onClick={() => setView("franchise")}
                icon={<Store size={20} />}
                label="Franchise Hub"
              />
              <MenuBtn
                active={view === "courses"}
                onClick={() => setView("courses")}
                icon={<BookOpen size={20} />}
                label="Master Catalog"
              />
            </>
          )}
        </nav>
        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="bg-white border border-slate-100 rounded-[28px] p-5 mb-4 flex items-center gap-4 shadow-sm relative overflow-hidden">
            <div
              className={`w-3.5 h-3.5 rounded-full ${role === "super_admin" ? "bg-indigo-500 shadow-indigo-200 shadow-lg" : "bg-emerald-500 shadow-emerald-200 shadow-lg animate-pulse"}`}
            ></div>
            <div className="overflow-hidden leading-tight">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1 uppercase">
                Node Protocol
              </p>
              <p className="text-xs font-black text-slate-700 capitalize truncate leading-none uppercase">
                {role ? role.replace("_", " ") : "User"}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="flex items-center gap-3 text-slate-400 hover:text-red-500 font-black text-[10px] w-full transition-colors uppercase tracking-[0.3em] p-3 leading-none"
          >
            <LogOut size={16} /> Termination session
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-24 bg-white border-b border-slate-200 px-12 flex items-center justify-between z-10 shadow-sm leading-none">
          <h2 className="text-2xl font-black text-slate-800 capitalize tracking-tighter uppercase leading-none">
            {view.replace("_", " ")}
          </h2>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block leading-none">
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-none">
                {user.email}
              </p>
            </div>
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black shadow-xl border-2 border-white uppercase text-base leading-none">
              {role ? role[0] : "U"}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 md:p-12 relative bg-[#fcfdfe] font-sans">
          {notification && <Notification toast={notification} />}
          {view === "dashboard" && (
            <Dashboard
              role={role}
              user={user}
              students={students}
              requests={requests}
              allUsers={allUsers}
            />
          )}
          {view === "students" && (
            <StudentManagement
              role={role}
              user={user}
              students={students}
              allUsers={allUsers}
              courses={courses}
              requests={requests}
              showNotify={showNotify}
              onGenerateID={setActiveIdCard}
              onGenerateMarksheet={setActiveMarksheet}
            />
          )}
          {view === "requests" && (
            <RequestManagement
              role={role}
              user={user}
              requests={requests}
              students={students}
              showNotify={showNotify}
              onGenerateID={setActiveIdCard}
              onGenerateMarksheet={setActiveMarksheet}
            />
          )}
          {view === "franchise" && role === "super_admin" && (
            <FranchiseControl allUsers={allUsers} showNotify={showNotify} />
          )}
          {view === "courses" && role === "super_admin" && (
            <CourseManagement courses={courses} showNotify={showNotify} />
          )}
          {activeIdCard && (
            <IDCardModal
              student={activeIdCard}
              onClose={() => setActiveIdCard(null)}
            />
          )}
          {activeMarksheet && (
            <MarksheetModal
              student={activeMarksheet}
              onClose={() => setActiveMarksheet(null)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
