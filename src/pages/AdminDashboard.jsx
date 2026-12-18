import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  deleteDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import * as XLSX from 'xlsx';
import {
  LogOut,
  Users,
  UserCheck,
  Building2,
  CalendarCheck,
  Search,
  Download,
  Pencil,
  Trash2,
  ShieldAlert,
  Loader2,
  Lock,
  Unlock,
  ExternalLink,
  ArrowLeft,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { auth, db } from '../config/firebase';
import { ADMIN_EMAILS } from '../config/constants';
import { formatWibDateTime, isTodayWib } from '../utils/validation';
import EditParticipantModal from '../components/EditParticipantModal';

function getAuthErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi salah.';
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Tunggu beberapa saat lalu coba lagi.';
    case 'auth/operation-not-allowed':
      return 'Login Email/Password belum diaktifkan di Firebase Console.';
    case 'auth/api-key-not-valid':
    case 'auth/invalid-api-key':
      return 'API Key Firebase tidak valid. Cek ulang VITE_FIREBASE_API_KEY di Vercel.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Silakan coba lagi.';
    default:
      return `Gagal masuk (${code || 'unknown'}). Silakan coba lagi.`;
  }
}

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [participants, setParticipants] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('Semua');
  const [communityFilter, setCommunityFilter] = useState('Semua');
  const [sortBy, setSortBy] = useState('newest');

  const [editingParticipant, setEditingParticipant] = useState(null);
  const [deletingParticipant, setDeletingParticipant] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isAuthorizedAdmin = useMemo(() => {
    if (!user?.email) return false;
    return ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthorizedAdmin) return;

    setDataLoading(true);
    setDataError('');
    const q = query(
      collection(db, 'registrations'),
      orderBy('createdAt', 'desc')
    );

    const unsubRegistrations = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setParticipants(rows);
        setDataLoading(false);
      },
      (err) => {
        console.error('Firestore read error:', err);
        setDataError(
          err?.code === 'permission-denied'
            ? 'Akses database ditolak. Pastikan firestore.rules terbaru (tanpa syarat email_verified) sudah di-Publish di Firebase Console.'
            : 'Gagal memuat data pendaftar dari database.'
        );
        setDataLoading(false);
      }
    );

    const statusRef = doc(db, 'settings', 'registration');
    const unsubStatus = onSnapshot(statusRef, (snapshot) => {
      if (snapshot.exists()) {
        setIsRegistrationOpen(snapshot.data().isOpen !== false);
      } else {
        setIsRegistrationOpen(true);
      }
    });

    return () => {
      unsubRegistrations();
      unsubStatus();
    };
  }, [isAuthorizedAdmin]);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (loggingIn) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setLoginError('Email dan kata sandi wajib diisi.');
      return;
    }

    setLoggingIn(true);
    setLoginError('');
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      setPassword('');
    } catch (err) {
      console.error('Login error:', err);
      setLoginError(getAuthErrorMessage(err?.code));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleToggleRegistration = async () => {
    if (togglingStatus) return;
    setTogglingStatus(true);
    setDataError('');
    try {
      await setDoc(
        doc(db, 'settings', 'registration'),
        {
          isOpen: !isRegistrationOpen,
          updatedAt: serverTimestamp(),
          updatedBy: user.email,
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Toggle status error:', err);
      setDataError('Gagal mengubah status pendaftaran. Cek firestore.rules.');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleSaveEdit = async (id, updatedFields) => {
    await updateDoc(doc(db, 'registrations', id), updatedFields);
  };

  const handleConfirmDelete = async () => {
    if (!deletingParticipant || deleting) return;
    setDeleting(true);
    setDataError('');
    try {
      await deleteDoc(doc(db, 'registrations', deletingParticipant.id));
      setDeletingParticipant(null);
    } catch (err) {
      console.error('Delete error:', err);
      setDataError('Gagal menghapus data peserta.');
      setDeletingParticipant(null);
    } finally {
      setDeleting(false);
    }
  };

  const uniqueCommunities = useMemo(() => {
    const map = new Map();
    participants.forEach((p) => {
      const cleaned = (p.komunitas || '').trim();
      if (cleaned) {
        const key = cleaned.toLowerCase();
        if (!map.has(key)) {
          map.set(key, cleaned);
        }
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'id'));
  }, [participants]);

  const stats = useMemo(() => {
    const total = participants.length;
    const male = participants.filter((p) => p.jenisKelamin === 'Laki-laki').length;
    const female = participants.filter((p) => p.jenisKelamin === 'Perempuan').length;
    const communities = uniqueCommunities.length;
    const today = participants.filter((p) => isTodayWib(p.createdAt)).length;
    return { total, male, female, communities, today };
  }, [participants, uniqueCommunities]);

  const filteredParticipants = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const filtered = participants.filter((p) => {
      const matchesSearch =
        !term ||
        (p.nama || '').toLowerCase().includes(term) ||
        (p.instagram || '').toLowerCase().includes(term) ||
        (p.komunitas || '').toLowerCase().includes(term);

      const matchesGender =
        genderFilter === 'Semua' || p.jenisKelamin === genderFilter;

      const comm = (p.komunitas || '').trim();
      const matchesCommunity =
        communityFilter === 'Semua'
          ? true
          : communityFilter === '__NONE__'
            ? comm === ''
            : comm.toLowerCase() === communityFilter.toLowerCase();

      return matchesSearch && matchesGender && matchesCommunity;
    });

    return [...filtered].sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;

      switch (sortBy) {
        case 'oldest':
          return timeA - timeB;
        case 'name_asc':
          return (a.nama || '').localeCompare(b.nama || '', 'id');
        case 'name_desc':
          return (b.nama || '').localeCompare(a.nama || '', 'id');
        case 'age_asc':
          return (a.umur || 0) - (b.umur || 0);
        case 'age_desc':
          return (b.umur || 0) - (a.umur || 0);
        case 'newest':
        default:
          return timeB - timeA;
      }
    });
  }, [participants, searchTerm, genderFilter, communityFilter, sortBy]);

  const handleExportExcel = () => {
    const rows = filteredParticipants.map((p, idx) => ({
      No: idx + 1,
      Nama: p.nama,
      Umur: p.umur,
      'Jenis Kelamin': p.jenisKelamin,
      Instagram: `@${p.instagram}`,
      Komunitas: p.komunitas || '-',
      'Waktu Daftar (WIB)': formatWibDateTime(p.createdAt),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 5 },
      { wch: 28 },
      { wch: 8 },
      { wch: 15 },
      { wch: 22 },
      { wch: 24 },
      { wch: 24 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Pendaftar Test Rute');

    const dateStamp = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
    }).format(new Date());
    XLSX.writeFile(workbook, `pendaftar-test-rute-unda-${dateStamp}.xlsx`);
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-royal" />
      </div>
    );
  }

  // Belum login
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-royal/20 bg-white p-7 shadow-lg">
          <div className="text-center">
            <div className="mx-auto mb-4 inline-flex rounded-full bg-royal/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-royal">
              Admin Panel
            </div>
            <h1 className="font-display text-2xl font-extrabold text-navy">
              Dashboard Panitia
            </h1>
            <p className="mt-1 text-sm text-navy/70">
              Test Rute UNDA RUNiversity #CampusRoadRace7K 2027
            </p>
          </div>

          {loginError && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-pinred/25 bg-red-50 p-3 text-xs font-medium text-pinred">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Email Admin
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loggingIn}
                  className="w-full rounded-xl border border-royal/30 py-3 pl-10 pr-3.5 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loggingIn}
                  className="w-full rounded-xl border border-royal/30 py-3 pl-10 pr-10 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-royal px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loggingIn ? 'Memproses...' : 'Masuk Dashboard'}</span>
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Halaman Pendaftaran</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Email bukan admin
  if (!isAuthorizedAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-pinred/25 bg-white p-7 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-pinred">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            Akses ditolak
          </h1>
          <p className="mt-2 text-sm text-navy/75">
            Email <span className="font-semibold text-navy">{user.email}</span>{' '}
            tidak terdaftar sebagai admin panitia.
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pinred px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-royal/15 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <h1 className="font-display text-lg font-extrabold text-navy sm:text-xl">
              Dashboard Admin{' '}
              <span className="text-royal">UNDA RUNiversity</span>
            </h1>
            <p className="text-xs text-slate-500">
              Login sebagai: <span className="font-semibold">{user.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleRegistration}
              disabled={togglingStatus}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition sm:text-sm ${
                isRegistrationOpen
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-pinred hover:bg-red-700'
              }`}
            >
              {togglingStatus ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isRegistrationOpen ? (
                <Unlock className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>
                {isRegistrationOpen
                  ? 'Pendaftaran Dibuka (Klik untuk Tutup)'
                  : 'Pendaftaran Ditutup (Klik untuk Buka)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy transition hover:bg-slate-100 sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {dataError && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-pinred/30 bg-red-50 p-3.5 text-sm text-pinred">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{dataError}</span>
          </div>
        )}

        {/* Ringkasan Statistik */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            icon={<Users className="h-5 w-5 text-royal" />}
            label="Total Pendaftar"
            value={stats.total}
            accentClass="border-l-royal"
          />
          <StatCard
            icon={<UserCheck className="h-5 w-5 text-blue-600" />}
            label="Laki-laki"
            value={stats.male}
            accentClass="border-l-blue-500"
          />
          <StatCard
            icon={<UserCheck className="h-5 w-5 text-accent" />}
            label="Perempuan"
            value={stats.female}
            accentClass="border-l-accent"
          />
          <StatCard
            icon={<Building2 className="h-5 w-5 text-amber-600" />}
            label="Jumlah Komunitas"
            value={stats.communities}
            accentClass="border-l-highlight"
          />
          <StatCard
            icon={<CalendarCheck className="h-5 w-5 text-emerald-600" />}
            label="Pendaftar Hari Ini"
            value={stats.today}
            accentClass="border-l-emerald-500"
          />
        </section>

        {/* Toolbar Filter, Search, Sort & Export */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama, Instagram, komunitas..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm text-navy outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>

            {/* Filter Jenis Kelamin */}
            <div className="md:col-span-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-accent"
              >
                <option value="Semua">Semua Gender</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            {/* Filter Komunitas */}
            <div className="md:col-span-2">
              <select
                value={communityFilter}
                onChange={(e) => setCommunityFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-accent"
              >
                <option value="Semua">Semua Komunitas</option>
                <option value="__NONE__">Tanpa Komunitas</option>
                {uniqueCommunities.map((comm) => (
                  <option key={comm} value={comm}>
                    {comm}
                  </option>
                ))}
              </select>
            </div>

            {/* Sorting */}
            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-accent"
              >
                <option value="newest">Terbaru Daftar</option>
                <option value="oldest">Terlama Daftar</option>
                <option value="name_asc">Nama A - Z</option>
                <option value="name_desc">Nama Z - A</option>
                <option value="age_asc">Umur Termuda</option>
                <option value="age_desc">Umur Tertua</option>
              </select>
            </div>

            {/* Export Excel */}
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={filteredParticipants.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                <span>Export .xlsx</span>
              </button>
            </div>
          </div>
        </section>

        {/* Tabel Data Pendaftar */}
        <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-xs text-slate-600 sm:px-5">
            <span>
              Menampilkan{' '}
              <strong className="text-navy">
                {filteredParticipants.length}
              </strong>{' '}
              dari <strong className="text-navy">{participants.length}</strong>{' '}
              pendaftar (Realtime)
            </span>
          </div>

          {dataLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-royal" />
            </div>
          ) : filteredParticipants.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Belum ada data pendaftar yang sesuai filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-royal text-xs font-bold uppercase tracking-wider text-white">
                  <tr>
                    <th className="px-4 py-3.5">No</th>
                    <th className="px-4 py-3.5">Nama</th>
                    <th className="px-4 py-3.5">Umur</th>
                    <th className="px-4 py-3.5">Jenis Kelamin</th>
                    <th className="px-4 py-3.5">Instagram</th>
                    <th className="px-4 py-3.5">Komunitas</th>
                    <th className="px-4 py-3.5">Waktu Daftar (WIB)</th>
                    <th className="px-4 py-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredParticipants.map((row, idx) => (
                    <tr key={row.id} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy">
                        {row.nama}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-navy">
                        {row.umur} thn
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            row.jenisKelamin === 'Laki-laki'
                              ? 'bg-blue-100 text-royal'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {row.jenisKelamin}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <a
                          href={`https://instagram.com/${row.instagram}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-royal hover:underline"
                        >
                          <span>@{row.instagram}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-navy/85">
                        {row.komunitas ? (
                          row.komunitas
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {formatWibDateTime(row.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingParticipant(row)}
                            title="Edit data"
                            className="rounded-lg p-1.5 text-royal transition hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingParticipant(row)}
                            title="Hapus data"
                            className="rounded-lg p-1.5 text-pinred transition hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Modal Edit */}
      <EditParticipantModal
        participant={editingParticipant}
        onClose={() => setEditingParticipant(null)}
        onSave={handleSaveEdit}
      />

      {/* Dialog Konfirmasi Hapus */}
      {deletingParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-extrabold text-navy">
              Hapus Data Peserta?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Apakah Anda yakin ingin menghapus pendaftaran atas nama{' '}
              <strong className="text-navy">{deletingParticipant.nama}</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingParticipant(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-pinred px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, accentClass }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 border-l-4 ${accentClass} bg-white p-4 shadow-sm`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        {icon}
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold text-navy">
        {value}
      </p>
    </div>
  );
}
