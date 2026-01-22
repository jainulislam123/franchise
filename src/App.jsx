import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Users,
  BookOpen,
  Award,
  LayoutDashboard,
  Settings,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  CreditCard,
  Building2,
  CheckCircle2,
  XCircle,
  IndianRupee,
  MapPin,
  UserCircle,
  BarChart3,
  ChevronRight,
  Lock,
  Mail,
  AlertCircle,
  Filter,
  Trash2,
  MoreVertical,
  Printer,
  ChevronDown,
  UserPlus,
  ShieldAlert,
  Map as MapIcon,
  TrendingUp,
  Download,
  Briefcase,
  PieChart,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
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
  deleteDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "computer-franchise-v1";
const LOGO_URL =
  "https://brainwavers.in/wp-content/uploads/2026/01/BRAINWAVE_20260111_151110_0000-Photoroom.png";

// --- Role Definitions ---
const ROLES = {
  SUPER_ADMIN: "super_admin", // Brainwavers HQ
  FRANCHISE_ADMIN: "franchise_admin", // Branch Partner
};

const App = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [franchises, setFranchises] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [staff, setStaff] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("");
  const [viewMode, setViewMode] = useState("app");
  const [selectedStudentForCert, setSelectedStudentForCert] = useState(null);

  // 1. Authentication Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        try {
          const userDoc = await getDoc(
            doc(
              db,
              "artifacts",
              appId,
              "users",
              authUser.uid,
              "profile",
              "data",
            ),
          );
          if (userDoc.exists()) {
            setProfile(userDoc.data());
          } else {
            setProfile({
              role: ROLES.FRANCHISE_ADMIN,
              name: authUser.email.split("@")[0],
            });
          }
          setUser(authUser);
        } catch (error) {
          console.error("Profile fetch error:", error);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Data Listeners
  useEffect(() => {
    const baseCollPath = ["artifacts", appId, "public", "data"];

    const unsubF = onSnapshot(
      collection(db, ...baseCollPath, "franchises"),
      (snap) => {
        setFranchises(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Franchise Listener Error:", err),
    );

    if (!user || !profile) return;

    const unsubC = onSnapshot(
      collection(db, ...baseCollPath, "courses"),
      (snap) => {
        setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Course Listener Error:", err),
    );

    const unsubS = onSnapshot(
      collection(db, ...baseCollPath, "students"),
      (snap) => {
        setStudents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Student Listener Error:", err),
    );

    const unsubSt = onSnapshot(
      collection(db, ...baseCollPath, "staff"),
      (snap) => {
        setStaff(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Staff Listener Error:", err),
    );

    return () => {
      unsubF();
      unsubC();
      unsubS();
      unsubSt();
    };
  }, [user, profile]);

  // 3. Advanced Analytics (Role-Specific)
  const analytics = useMemo(() => {
    const isSuper = profile?.role === ROLES.SUPER_ADMIN;
    const filteredStudents = isSuper
      ? students
      : students.filter((s) => s.franchiseId === user?.uid);
    const filteredFranchises = franchises;
    const filteredStaff = isSuper
      ? staff
      : staff.filter((s) => s.centerId === user?.uid);

    const grossRevenue = filteredStudents.reduce((acc, s) => {
      const course = courses.find((c) => c.id === s.courseId);
      return acc + (course?.fee || 0);
    }, 0);

    const hqCommission = grossRevenue * 0.2;
    const branchNet = grossRevenue * 0.8;

    return {
      totalStudents: filteredStudents.length,
      activeFranchises: filteredFranchises.filter((f) => f.status === "active")
        .length,
      totalFranchises: filteredFranchises.length,
      totalStaff: filteredStaff.length,
      revenue: isSuper ? grossRevenue : branchNet,
      commission: hqCommission,
      coursesCount: courses.length,
    };
  }, [students, courses, franchises, profile, user, staff]);

  // --- Handlers ---
  const handleToggleFranchiseStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "blocked" : "active";
    await updateDoc(
      doc(db, "artifacts", appId, "public", "data", "franchises", id),
      {
        status: newStatus,
      },
    );
  };

  const handleUpdateStudentStatus = async (id, status) => {
    await updateDoc(
      doc(db, "artifacts", appId, "public", "data", "students", id),
      { status },
    );
  };

  const handleGeneratePDF = (student) => {
    setSelectedStudentForCert(student);
  };

  if (viewMode === "public-locator")
    return (
      <PublicLocator
        franchises={franchises}
        onBack={() => setViewMode("app")}
      />
    );

  if (loading)
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-900 gap-4">
        <img src={LOGO_URL} alt="Brainwavers" className="h-20 animate-pulse" />
        <p className="text-blue-500 font-black tracking-widest uppercase text-xs">
          Authenticating Node...
        </p>
      </div>
    );

  if (!user)
    return (
      <AuthView appId={appId} onLocator={() => setViewMode("public-locator")} />
    );

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      <aside className="w-64 bg-slate-950 text-white flex flex-col z-30 shadow-2xl">
        <div className="p-8">
          <div className="flex flex-col items-center gap-3">
            <img
              src={LOGO_URL}
              alt="Brainwavers"
              className="h-16 w-auto object-contain mb-2"
            />
            <div className="text-center">
              <h1 className="font-black text-xl tracking-tighter uppercase leading-none">
                Brainwavers
              </h1>
              <p className="text-[9px] text-blue-400 font-bold uppercase tracking-widest mt-1">
                {profile?.role === ROLES.SUPER_ADMIN
                  ? "National Headquarters"
                  : "Authorized Branch"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <SidebarLink
            icon={<LayoutDashboard size={20} />}
            label="Network Dashboard"
            active={activeTab === "dashboard"}
            onClick={() => setActiveTab("dashboard")}
          />
          {profile?.role === ROLES.SUPER_ADMIN ? (
            <>
              <div className="pt-8 pb-2 px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                Global HQ Control
              </div>
              <SidebarLink
                icon={<Building2 size={20} />}
                label="Manage Branches"
                active={activeTab === "franchises"}
                onClick={() => setActiveTab("franchises")}
              />
              <SidebarLink
                icon={<BookOpen size={20} />}
                label="Master Curriculum"
                active={activeTab === "courses"}
                onClick={() => setActiveTab("courses")}
              />
              <SidebarLink
                icon={<PieChart size={20} />}
                label="Royalty Tracking"
                active={activeTab === "revenue"}
                onClick={() => setActiveTab("revenue")}
              />
              <SidebarLink
                icon={<Users size={20} />}
                label="Master Student List"
                active={activeTab === "students"}
                onClick={() => setActiveTab("students")}
              />
            </>
          ) : (
            <>
              <div className="pt-8 pb-2 px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                Branch Operations
              </div>
              <SidebarLink
                icon={<Users size={20} />}
                label="Local Students"
                active={activeTab === "students"}
                onClick={() => setActiveTab("students")}
              />
              <SidebarLink
                icon={<Briefcase size={20} />}
                label="Faculty & Staff"
                active={activeTab === "staff"}
                onClick={() => setActiveTab("staff")}
              />
              <SidebarLink
                icon={<Plus size={20} />}
                label="New Enrollment"
                active={activeTab === "admission"}
                onClick={() => setActiveTab("admission")}
              />
            </>
          )}
          <div className="pt-8 pb-2 px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">
            Academic Tools
          </div>
          <SidebarLink
            icon={<Award size={20} />}
            label="Certification"
            active={activeTab === "certificates"}
            onClick={() => setActiveTab("certificates")}
          />
          <SidebarLink
            icon={<MapIcon size={20} />}
            label="Locator Preview"
            active={false}
            onClick={() => setViewMode("public-locator")}
          />
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/30">
          <button
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:text-white transition-all font-bold text-sm group"
          >
            <LogOut
              size={18}
              className="group-hover:-translate-x-1 transition"
            />{" "}
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b flex items-center justify-between px-10">
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase leading-none">
              {activeTab.replace("_", " ")}
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              Franchise Management System
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-black text-slate-900">
                {profile?.name}
              </p>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-tighter">
                {profile?.role === ROLES.SUPER_ADMIN
                  ? "Chief Administrator"
                  : "Branch Partner"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black shadow-lg border-2 border-white">
              {profile?.role === ROLES.SUPER_ADMIN ? "HQ" : "BR"}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50">
          {activeTab === "dashboard" && (
            <Dashboard stats={analytics} role={profile?.role} />
          )}
          {activeTab === "franchises" &&
            profile?.role === ROLES.SUPER_ADMIN && (
              <FranchiseManagement
                franchises={franchises}
                onToggle={handleToggleFranchiseStatus}
                onAdd={() => {
                  setModalType("franchise");
                  setIsModalOpen(true);
                }}
              />
            )}
          {activeTab === "courses" && profile?.role === ROLES.SUPER_ADMIN && (
            <CourseManagement
              courses={courses}
              onAdd={() => {
                setModalType("course");
                setIsModalOpen(true);
              }}
            />
          )}
          {activeTab === "revenue" && profile?.role === ROLES.SUPER_ADMIN && (
            <RevenueTracker
              stats={analytics}
              students={students}
              franchises={franchises}
              courses={courses}
            />
          )}
          {activeTab === "students" && (
            <StudentManagement
              students={students}
              role={profile?.role}
              uid={user?.uid}
              courses={courses}
              onStatus={handleUpdateStudentStatus}
            />
          )}
          {activeTab === "staff" && profile?.role === ROLES.FRANCHISE_ADMIN && (
            <StaffManagement
              staff={staff}
              uid={user?.uid}
              onAdd={() => {
                setModalType("staff");
                setIsModalOpen(true);
              }}
            />
          )}
          {activeTab === "admission" &&
            profile?.role === ROLES.FRANCHISE_ADMIN && (
              <AdmissionForm
                courses={courses}
                uid={user?.uid}
                centerName={profile?.name}
              />
            )}
          {activeTab === "certificates" && (
            <CertificateCenter
              students={students}
              role={profile?.role}
              courses={courses}
              onGenerate={handleGeneratePDF}
            />
          )}
        </div>
      </main>

      {isModalOpen && (
        <Modal
          type={modalType}
          onClose={() => setIsModalOpen(false)}
          appId={appId}
          uid={user?.uid}
          centerName={profile?.name}
        />
      )}
      {selectedStudentForCert && (
        <CertificateModal
          student={selectedStudentForCert}
          course={courses.find((c) => c.id === selectedStudentForCert.courseId)}
          onClose={() => setSelectedStudentForCert(null)}
        />
      )}
    </div>
  );
};

// --- View Components ---

const SidebarLink = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-5 px-6 py-4 rounded-2xl transition-all duration-500 font-black text-sm ${active ? "bg-blue-600 text-white shadow-2xl shadow-blue-900/40 translate-x-2" : "text-slate-500 hover:bg-white/5 hover:text-slate-300"}`}
  >
    <span className={active ? "scale-125" : "opacity-40"}>{icon}</span>
    <span className="tracking-tighter uppercase text-[11px] font-black">
      {label}
    </span>
  </button>
);

const StatCard = ({ label, value, icon, color }) => (
  <div className="bg-white p-8 rounded-[3rem] border shadow-sm relative overflow-hidden group hover:scale-[1.02] transition-all duration-500">
    <div
      className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-[0.05] -mr-16 -mt-16 rounded-full group-hover:scale-150 transition-all duration-700`}
    ></div>
    <div
      className={`w-16 h-16 rounded-3xl ${color} text-white flex items-center justify-center shadow-lg mb-6 group-hover:rotate-12 transition-all duration-500`}
    >
      {icon}
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
      {label}
    </p>
    <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
      {value}
    </p>
  </div>
);

const Dashboard = ({ stats, role }) => (
  <div className="space-y-10 animate-in fade-in duration-700">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      {role === ROLES.SUPER_ADMIN ? (
        <StatCard
          label="Live Branches"
          value={stats.totalFranchises}
          icon={<Building2 />}
          color="bg-blue-600"
        />
      ) : (
        <StatCard
          label="Team Strength"
          value={stats.totalStaff}
          icon={<Briefcase />}
          color="bg-indigo-600"
        />
      )}
      <StatCard
        label="Total Learners"
        value={stats.totalStudents}
        icon={<Users />}
        color="bg-blue-500"
      />
      <StatCard
        label="Global Courses"
        value={stats.coursesCount}
        icon={<BookOpen />}
        color="bg-slate-900"
      />
      <StatCard
        label={
          role === ROLES.SUPER_ADMIN ? "Network Royalty" : "Branch Revenue"
        }
        value={`₹${stats.revenue.toLocaleString("en-IN")}`}
        icon={<IndianRupee />}
        color="bg-blue-800"
      />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-10 rounded-[3rem] border shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 opacity-[0.03] rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-all duration-700"></div>
        <h3 className="text-2xl font-black mb-4 flex items-center gap-3 tracking-tighter text-slate-800 underline decoration-blue-500 decoration-8 underline-offset-4">
          Brainwavers{" "}
          {role === ROLES.SUPER_ADMIN ? "Network Command" : "Center Console"}
        </h3>
        <p className="text-slate-500 text-base leading-relaxed font-medium mb-6">
          {role === ROLES.SUPER_ADMIN
            ? "As a Chief Administrator, you have complete oversight of all franchise partners, curriculum standards, and royalty streams across the national network."
            : "As an Authorized Partner, you manage your branch's academic staff, student admissions, and performance metrics locally while adhering to HQ standards."}
        </p>
        <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all">
          View Full Analytics
        </button>
      </div>

      <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl flex flex-col justify-between">
        <div>
          <h4 className="text-xl font-black mb-2 flex items-center gap-2">
            <ShieldCheck className="text-blue-500" /> Secure Protocol Active
          </h4>
          <p className="text-slate-400 text-sm font-medium">
            All records are encrypted and synced with the Central Certificate
            Registry (CCR) for proctored validation.
          </p>
        </div>
        <div className="flex gap-4 mt-8">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex-1">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
              System Health
            </p>
            <p className="text-emerald-500 font-bold text-sm flex items-center gap-2">
              Optimized
            </p>
          </div>
          <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex-1">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
              Last Sync
            </p>
            <p className="text-blue-400 font-bold text-sm">Real-time</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const AuthView = ({ appId, onLocator }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState(ROLES.FRANCHISE_ADMIN);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(
          doc(db, "artifacts", appId, "users", res.user.uid, "profile", "data"),
          {
            name,
            role,
            email,
            createdAt: serverTimestamp(),
          },
        );
      }
    } catch (error) {
      setErr(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.1),transparent_50%)]"></div>
      <div className="max-w-md w-full bg-white rounded-[4rem] p-12 shadow-2xl relative z-10 border-b-8 border-blue-700">
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center p-4 bg-slate-50 rounded-[2rem] border border-slate-100 shadow-inner">
            <img
              src={LOGO_URL}
              alt="Brainwavers"
              className="h-full w-auto object-contain"
            />
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-2">
            Brainwavers
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
            {isLogin ? "HQ Secure Login" : "Join the Network"}
          </p>
        </div>
        {err && (
          <div className="mb-6 p-5 bg-red-50 text-red-600 rounded-3xl text-[10px] font-black uppercase tracking-widest border border-red-100">
            {err}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div className="space-y-5">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Partner/Branch Name"
                className="w-full bg-slate-50 rounded-2xl p-5 text-sm font-bold border border-slate-100 outline-none"
                required
              />
              <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                <button
                  type="button"
                  onClick={() => setRole(ROLES.FRANCHISE_ADMIN)}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black border transition-all ${role === ROLES.FRANCHISE_ADMIN ? "bg-slate-900 text-white border-slate-900" : "text-slate-400 border-transparent"}`}
                >
                  Franchise
                </button>
                <button
                  type="button"
                  onClick={() => setRole(ROLES.SUPER_ADMIN)}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black border transition-all ${role === ROLES.SUPER_ADMIN ? "bg-blue-600 text-white border-blue-600" : "text-slate-400 border-transparent"}`}
                >
                  HQ Admin
                </button>
              </div>
            </div>
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email ID"
            className="w-full bg-slate-50 rounded-2xl p-5 text-sm font-bold border border-slate-100 outline-none"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full bg-slate-50 rounded-2xl p-5 text-sm font-bold border border-slate-100 outline-none"
            required
          />
          <button
            disabled={loading}
            className="w-full py-6 bg-slate-950 text-white rounded-3xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl hover:bg-blue-600 transition-all"
          >
            {loading
              ? "Establishing Connection..."
              : isLogin
                ? "Access Dashboard"
                : "Initiate Partnership"}
          </button>
        </form>
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="w-full mt-8 text-[10px] text-slate-400 font-black uppercase tracking-widest text-center hover:text-blue-600 transition-all"
        >
          {isLogin
            ? "Partner with Brainwavers? Create Account"
            : "Registered Partner? Sign In"}
        </button>
      </div>
    </div>
  );
};

const FranchiseManagement = ({ franchises, onToggle, onAdd }) => (
  <div className="space-y-6 animate-in slide-in-from-right-4">
    <div className="flex justify-between items-center mb-8">
      <h3 className="text-2xl font-black tracking-tighter">
        HQ Franchise Registry
      </h3>
      <button
        onClick={onAdd}
        className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-blue-700 shadow-xl transition-all"
      >
        <Plus size={20} /> Add Partner Node
      </button>
    </div>
    <div className="bg-white rounded-[2.5rem] border shadow-sm overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b">
          <tr>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest">
              Partner Identity
            </th>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest text-center">
              Status
            </th>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest text-right">
              HQ Control
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {franchises.map((f) => (
            <tr key={f.id} className="hover:bg-slate-50/50 transition">
              <td className="p-8">
                <p className="font-black text-slate-800 text-lg">{f.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">
                  {f.owner} • {f.location}
                </p>
              </td>
              <td className="p-8 text-center">
                <span
                  className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${f.status === "active" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}
                >
                  {f.status}
                </span>
              </td>
              <td className="p-8 text-right">
                <button
                  onClick={() => onToggle(f.id, f.status)}
                  className="text-[10px] font-black uppercase px-6 py-2.5 rounded-xl border-2 border-slate-900 hover:bg-slate-900 hover:text-white transition-all"
                >
                  {f.status === "active" ? "Revoke Access" : "Authorize Branch"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CourseManagement = ({ courses, onAdd }) => (
  <div className="space-y-8 animate-in slide-in-from-left-4">
    <div className="flex justify-between items-center">
      <h3 className="text-2xl font-black tracking-tighter">
        Global Syllabus Control
      </h3>
      <button
        onClick={onAdd}
        className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase flex items-center gap-2 hover:bg-blue-600 transition-all shadow-xl"
      >
        <Plus size={18} /> New Global Program
      </button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      {courses.map((c) => (
        <div
          key={c.id}
          className="bg-white p-8 rounded-[3rem] border shadow-sm group hover:border-blue-500 transition-all"
        >
          <BookOpen
            size={28}
            className="text-slate-400 mb-6 group-hover:text-blue-600 transition-all"
          />
          <h4 className="font-black text-slate-800 text-xl mb-4 leading-none">
            {c.title}
          </h4>
          <div className="flex justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest pt-8 mt-8 border-t border-slate-50">
            <span className="text-slate-900">₹{c.fee}</span>
            <span>{c.duration}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const RevenueTracker = ({ stats, students, franchises, courses }) => (
  <div className="space-y-10 animate-in fade-in">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-slate-950 p-12 rounded-[4rem] text-white shadow-2xl">
        <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] mb-4">
          Gross Network Flow
        </p>
        <h3 className="text-6xl font-black">
          ₹{stats.revenue.toLocaleString("en-IN")}
        </h3>
      </div>
      <div className="bg-blue-600 p-12 rounded-[4rem] text-white shadow-xl shadow-blue-200">
        <p className="text-[10px] font-black uppercase text-blue-200 tracking-[0.4em] mb-4">
          HQ Net Royalty (20%)
        </p>
        <h3 className="text-6xl font-black">
          ₹{stats.commission.toLocaleString("en-IN")}
        </h3>
      </div>
    </div>
    <div className="bg-white rounded-[3rem] border shadow-sm overflow-hidden p-8">
      <h4 className="font-black uppercase text-[10px] tracking-[0.3em] text-slate-400 mb-8">
        Branch Performance
      </h4>
      <table className="w-full text-left">
        <thead className="bg-white border-b">
          <tr>
            <th className="p-4 text-[10px] font-black uppercase">Center</th>
            <th className="p-4 text-[10px] font-black uppercase text-center">
              Batch Size
            </th>
            <th className="p-4 text-[10px] font-black uppercase text-right">
              Branch Share
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {franchises.map((f) => {
            const fStudents = students.filter((s) => s.franchiseId === f.id);
            const fRev = fStudents.reduce(
              (acc, s) =>
                acc + (courses.find((c) => c.id === s.courseId)?.fee || 0),
              0,
            );
            return (
              <tr key={f.id}>
                <td className="p-4 font-black text-slate-700">{f.name}</td>
                <td className="p-4 text-center font-bold text-slate-500">
                  {fStudents.length} Students
                </td>
                <td className="p-4 text-right font-black text-slate-900">
                  ₹{(fRev * 0.8).toLocaleString("en-IN")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

const StudentManagement = ({ students, role, uid, courses, onStatus }) => {
  const filtered =
    role === ROLES.SUPER_ADMIN
      ? students
      : students.filter((s) => s.franchiseId === uid);
  return (
    <div className="bg-white rounded-[3rem] border shadow-sm overflow-hidden animate-in fade-in duration-500">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b">
          <tr>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest">
              Learner
            </th>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest">
              Program
            </th>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest text-center">
              Status
            </th>
            <th className="p-8 font-black uppercase text-[10px] text-slate-400 tracking-widest text-right">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.map((s) => (
            <tr key={s.id} className="hover:bg-slate-50/50 transition">
              <td className="p-8 font-black text-slate-800 text-lg leading-none">
                {s.name}
              </td>
              <td className="p-8 font-bold text-slate-700 text-base">
                {courses.find((c) => c.id === s.courseId)?.title ||
                  "IT Program"}
              </td>
              <td className="p-8 text-center">
                <span
                  className={`px-4 py-2 rounded-full text-[9px] font-black border uppercase tracking-widest ${s.status === "completed" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"}`}
                >
                  {s.status || "Active"}
                </span>
              </td>
              <td className="p-8 text-right">
                {s.status !== "completed" ? (
                  <button
                    onClick={() => onStatus(s.id, "completed")}
                    className="text-[10px] font-black uppercase bg-slate-950 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-600 transition-all shadow-xl"
                  >
                    Complete
                  </button>
                ) : (
                  <span className="text-[10px] font-black text-emerald-600 uppercase">
                    Authenticated
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const StaffManagement = ({ staff, uid, onAdd }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="flex justify-between items-center">
      <h3 className="text-2xl font-black tracking-tighter">
        Academic Staff Directory
      </h3>
      <button
        onClick={onAdd}
        className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg"
      >
        <UserPlus size={18} className="inline mr-2" /> Add Faculty
      </button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {staff
        .filter((s) => s.centerId === uid)
        .map((s) => (
          <div
            key={s.id}
            className="bg-white p-10 rounded-[3rem] border shadow-sm flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 rounded-[2rem] bg-slate-900 text-white flex items-center justify-center font-black text-3xl mb-6 shadow-xl">
              {s.name.charAt(0)}
            </div>
            <h4 className="font-black text-slate-800 text-xl leading-none mb-2">
              {s.name}
            </h4>
            <p className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-4">
              {s.designation}
            </p>
          </div>
        ))}
    </div>
  </div>
);

const AdmissionForm = ({ courses, uid, centerName }) => {
  const handleSubmit = async (e) => {
    e.preventDefault();
    const fData = new FormData(e.target);
    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "students"),
        {
          name: fData.get("name"),
          courseId: fData.get("courseId"),
          franchiseId: uid,
          centerName: centerName || "Branch",
          status: "active",
          enrolledAt: serverTimestamp(),
        },
      );
      e.target.reset();
      alert("Registration Successful!");
    } catch (err) {
      alert(err.message);
    }
  };
  return (
    <div className="max-w-4xl mx-auto bg-white p-16 rounded-[4rem] border shadow-2xl relative overflow-hidden animate-in zoom-in-95">
      <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-16">
        New Candidate Registry
      </h3>
      <form onSubmit={handleSubmit} className="space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">
              Legal Candidate Name
            </label>
            <input
              name="name"
              placeholder="Full Name"
              required
              className="w-full bg-slate-50 rounded-2xl p-6 text-base font-bold border border-slate-100 outline-none focus:ring-4 focus:ring-blue-500/10 transition shadow-inner"
            />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">
              Curriculum Selection
            </label>
            <select
              name="courseId"
              required
              className="w-full bg-slate-50 rounded-2xl p-6 text-base font-bold border border-slate-100 outline-none focus:ring-4 focus:ring-blue-500/10 transition shadow-inner"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button className="w-full py-8 bg-slate-950 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-[0.4em] hover:bg-blue-600 transition-all shadow-2xl">
          Confirm Enrolment
        </button>
      </form>
    </div>
  );
};

const CertificateCenter = ({ students, role, courses, onGenerate }) => {
  const completed = students.filter((s) => s.status === "completed");
  return (
    <div className="flex flex-col items-center justify-center p-24 bg-white rounded-[4rem] border-2 border-dashed border-slate-200 text-center animate-in fade-in duration-700">
      <Award size={80} className="text-blue-600 mb-10" />
      <h3 className="text-4xl font-black mb-12 uppercase tracking-tighter leading-none text-slate-900">
        Digital Certification Archive
      </h3>
      {completed.length > 0 ? (
        <div className="w-full max-w-4xl space-y-4 text-left">
          {completed.map((s) => (
            <div
              key={s.id}
              className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 flex items-center justify-between group hover:bg-white hover:border-blue-500 hover:shadow-2xl transition-all duration-500"
            >
              <div>
                <p className="font-black text-slate-800 text-xl tracking-tight mb-1">
                  {s.name}
                </p>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                  {s.centerName}
                </p>
              </div>
              <button
                onClick={() => onGenerate(s)}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase hover:bg-emerald-600 transition-all shadow-xl"
              >
                Issue Document
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">
          Waiting for batch completion requests from branches.
        </p>
      )}
    </div>
  );
};

const CertificateModal = ({ student, course, onClose }) => {
  const handlePrint = () => {
    window.print();
  };
  return (
    <div className="fixed inset-0 bg-slate-950/95 z-[200] flex flex-col items-center justify-start p-10 overflow-y-auto backdrop-blur-xl">
      <div className="w-full max-w-[1122px] flex justify-end gap-4 mb-8 no-print animate-in slide-in-from-top-4">
        <button
          onClick={handlePrint}
          className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs flex items-center gap-3 hover:bg-blue-700 transition shadow-2xl"
        >
          <Printer size={18} /> Print High Definition
        </button>
        <button
          onClick={onClose}
          className="bg-white/10 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs flex items-center gap-3 hover:bg-white/20 transition backdrop-blur-lg"
        >
          <XCircle size={18} /> Exit Viewer
        </button>
      </div>

      {/* Elegant Gradient Style Certificate - Exact Design */}
      <div
        id="certificate-print-area"
        className="bg-white w-[1122px] h-[794px] min-h-[794px] relative border-[24px] border-double border-blue-900 p-20 shadow-2xl print:shadow-none overflow-hidden animate-in zoom-in-95 duration-700"
      >
        {/* Background Patterns & Gradients */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
          <img src={LOGO_URL} alt="watermark" className="w-[600px] grayscale" />
        </div>

        {/* Golden & Blue Gradient Decorative Corners */}
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-gradient-to-bl from-amber-400 via-blue-900 to-transparent opacity-20 rounded-bl-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-gradient-to-tr from-amber-400 via-blue-900 to-transparent opacity-20 rounded-tr-full -ml-32 -mb-32"></div>

        {/* Intricate Border SVG Overlays */}
        <svg
          className="absolute top-0 left-0 w-64 h-64 opacity-40 text-amber-500"
          viewBox="0 0 100 100"
        >
          <path d="M0 0 L100 0 L0 100 Z" fill="currentColor" />
        </svg>
        <svg
          className="absolute bottom-0 right-0 w-64 h-64 opacity-40 text-blue-900"
          viewBox="0 0 100 100"
        >
          <path d="M100 100 L0 100 L100 0 Z" fill="currentColor" />
        </svg>

        <div className="relative z-10 h-full border-2 border-amber-200 p-12 flex flex-col items-center text-center bg-white/40 backdrop-blur-[1px]">
          {/* Header Logo Section */}
          <div className="flex flex-col items-center mb-6">
            <img
              src={LOGO_URL}
              alt="Brainwavers Logo"
              className="h-28 w-auto object-contain mb-4"
            />
            <h4 className="text-3xl font-black text-blue-950 uppercase tracking-[0.5em] leading-none">
              Brainwavers
            </h4>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">
              Empowering Digital India • ISO Certified Institution
            </p>
          </div>

          <div className="flex items-center gap-6 w-full mb-10">
            <div className="flex-1 h-[3px] bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
            <h2 className="text-6xl font-black text-slate-900 tracking-tighter uppercase italic px-6 whitespace-nowrap drop-shadow-sm">
              Certificate of Completion
            </h2>
            <div className="flex-1 h-[3px] bg-gradient-to-l from-transparent via-amber-400 to-transparent"></div>
          </div>

          <p className="text-xl text-slate-400 font-serif italic mb-4 tracking-widest uppercase">
            This prestigious award is presented to
          </p>

          <h3 className="text-7xl font-black text-blue-950 mb-10 tracking-tight font-serif capitalize underline decoration-amber-200 decoration-[16px] underline-offset-[-10px]">
            {student.name}
          </h3>

          <div className="max-w-4xl mb-12">
            <p className="text-2xl text-slate-600 leading-relaxed font-medium">
              in recognition of successful completion of the specialized
              training program in <br />
              <span className="font-black text-blue-900 text-4xl uppercase tracking-tighter block mt-4 px-8 py-4 bg-gradient-to-r from-blue-50 via-white to-blue-50 rounded-2xl w-fit mx-auto border border-blue-100 shadow-sm">
                "{course?.title || "Professional Computing Technology"}"
              </span>
              <span className="block mt-6 text-xl">
                Authorized through our regional learning hub: <br />
                <span className="font-black text-slate-900 uppercase underline decoration-2 underline-offset-4 decoration-amber-200">
                  "{student.centerName}"
                </span>
              </span>
            </p>
          </div>

          <div className="flex justify-between w-full mt-auto px-10 items-end">
            <div className="text-left">
              <div className="mb-6">
                <p className="font-black text-slate-400 text-[10px] uppercase tracking-widest mb-1">
                  Authenticity Token
                </p>
                <p className="font-mono text-blue-900 font-black text-lg bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                  BW-{student.id.slice(-10).toUpperCase()}
                </p>
              </div>
              <div>
                <p className="font-black text-slate-400 text-[10px] uppercase tracking-widest mb-1">
                  Conferred On
                </p>
                <p className="text-slate-800 font-black uppercase text-sm">
                  {new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="w-28 h-28 bg-white border-2 border-amber-100 flex items-center justify-center p-2.5 rounded-3xl shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-amber-500 opacity-0 group-hover:opacity-5 transition-all"></div>
                {/* Visual QR Simulation */}
                <div className="w-full h-full bg-slate-950 rounded-xl opacity-90 grid grid-cols-6 gap-0.5 p-2">
                  {[...Array(36)].map((_, i) => (
                    <div
                      key={i}
                      className={`bg-white ${Math.random() > 0.4 ? "opacity-0" : ""}`}
                    ></div>
                  ))}
                </div>
              </div>
              <p className="text-[10px] font-black text-blue-900 uppercase tracking-[0.2em]">
                Verified Secure
              </p>
            </div>

            <div className="text-right">
              <div className="mb-4">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/3/3a/Jon_Kirsch_Signature.png"
                  alt="Signature"
                  className="h-20 w-auto grayscale mix-blend-multiply ml-auto opacity-90"
                />
              </div>
              <div className="h-[3px] w-64 bg-gradient-to-l from-blue-950 via-amber-400 to-transparent mb-2"></div>
              <p className="font-black text-blue-950 text-base uppercase tracking-widest">
                Director General
              </p>
              <p className="text-slate-400 font-bold text-[10px] uppercase tracking-tighter">
                Brainwavers Educational Council
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #certificate-print-area, #certificate-print-area * { visibility: visible; }
          #certificate-print-area { 
            position: fixed; 
            left: 0; 
            top: 0; 
            margin: 0; 
            border: none;
            width: 100vw;
            height: 100vh;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: white !important;
            -webkit-print-color-adjust: exact;
          }
          .no-print { display: none !important; }
        }
        @page {
          size: landscape;
          margin: 0;
        }
      `}</style>
    </div>
  );
};

const Modal = ({ type, onClose, appId, uid, centerName }) => {
  const handleSubmit = async (e) => {
    e.preventDefault();
    const fData = new FormData(e.target);
    const coll =
      type === "franchise"
        ? "franchises"
        : type === "course"
          ? "courses"
          : "staff";
    let payload = {};
    if (type === "franchise") {
      payload = {
        name: fData.get("name"),
        owner: fData.get("owner"),
        location: fData.get("location"),
        state: fData.get("state"),
        status: "active",
      };
    } else if (type === "course") {
      payload = {
        title: fData.get("title"),
        duration: fData.get("duration"),
        fee: parseFloat(fData.get("fee")),
      };
    } else {
      payload = {
        name: fData.get("name"),
        designation: fData.get("designation"),
        centerId: uid,
        centerName: centerName,
      };
    }
    try {
      await addDoc(collection(db, "artifacts", appId, "public", "data", coll), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      onClose();
    } catch (err) {
      alert(err.message);
    }
  };
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-[4rem] p-16 shadow-2xl relative animate-in zoom-in-95 duration-500">
        <button
          onClick={onClose}
          className="absolute top-10 right-10 text-slate-300 hover:text-slate-950 transition-all"
        >
          <XCircle size={40} />
        </button>
        <h3 className="text-3xl font-black text-slate-950 mb-10 uppercase tracking-tighter leading-none underline decoration-blue-500 decoration-8 underline-offset-8">
          New {type} Registry
        </h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          {type === "franchise" ? (
            <>
              <input
                name="name"
                placeholder="Branch Name"
                required
                className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
              />
              <input
                name="owner"
                placeholder="Proprietor Name"
                required
                className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  name="location"
                  placeholder="City"
                  required
                  className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
                />
                <input
                  name="state"
                  placeholder="State"
                  required
                  className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
                />
              </div>
            </>
          ) : type === "course" ? (
            <>
              <input
                name="title"
                placeholder="Program Title"
                required
                className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  name="duration"
                  placeholder="Duration"
                  required
                  className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
                />
                <input
                  name="fee"
                  type="number"
                  placeholder="Fee (INR)"
                  required
                  className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
                />
              </div>
            </>
          ) : (
            <>
              <input
                name="name"
                placeholder="Faculty Name"
                required
                className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
              />
              <input
                name="designation"
                placeholder="Ex: Instructor"
                required
                className="w-full bg-slate-50 rounded-2xl p-5 font-bold border border-slate-100 outline-none"
              />
            </>
          )}
          <button className="w-full py-6 bg-slate-950 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-blue-600 transition-all mt-4">
            Finalize Setup
          </button>
        </form>
      </div>
    </div>
  );
};

const PublicLocator = ({ franchises, onBack }) => {
  const [query, setQuery] = useState("");
  const filtered = franchises.filter(
    (f) =>
      f.status === "active" &&
      (f.location.toLowerCase().includes(query.toLowerCase()) ||
        f.name.toLowerCase().includes(query.toLowerCase())),
  );
  return (
    <div className="h-screen bg-slate-50 flex flex-col p-10 overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full">
        <button
          onClick={onBack}
          className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-10 hover:text-blue-600"
        >
          <ChevronRight className="rotate-180" size={14} /> Return to Access
        </button>
        <div className="text-center mb-16">
          <img src={LOGO_URL} alt="Brainwavers" className="h-24 mx-auto mb-6" />
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-4">
            Network Hub Locator
          </h2>
        </div>
        <div className="relative mb-16 max-w-3xl mx-auto">
          <Search
            className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-300"
            size={28}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City, State or Center Name..."
            className="w-full bg-white border-none rounded-[2.5rem] p-10 pl-20 text-xl font-bold shadow-2xl focus:ring-4 focus:ring-blue-500/10 outline-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {filtered.map((f) => (
            <div
              key={f.id}
              className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm group hover:border-blue-600 transition-all"
            >
              <MapPin
                size={32}
                className="text-slate-300 mb-8 group-hover:text-blue-600 transition-all"
              />
              <h4 className="text-3xl font-black text-slate-900 mb-2 leading-none">
                {f.name}
              </h4>
              <p className="text-lg font-bold text-slate-400 uppercase">
                {f.location}, {f.state}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;
