import { useState, useEffect } from 'react';
import {
  collection,
  addDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Megaphone,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
} from 'lucide-react';
import { db } from '../config/firebase';
import { EVENT_INFO } from '../config/constants';
import { validateRegistrationForm } from '../utils/validation';
import CornerSpeedLines from '../components/CornerSpeedLines';
import HeaderLogos from '../components/HeaderLogos';
import Footer from '../components/Footer';

const INITIAL_FORM = {
  nama: '',
  umur: '',
  jenisKelamin: '',
  instagram: '',
  komunitas: '',
};

export default function RegistrationPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedParticipant, setSubmittedParticipant] = useState(null);

  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true);
  const [statusLoading, setStatusLoading] = useState(true);

  useEffect(() => {
    const statusRef = doc(db, 'settings', 'registration');
    const unsubscribe = onSnapshot(
      statusRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setIsRegistrationOpen(snapshot.data().isOpen !== false);
        } else {
          setIsRegistrationOpen(true);
        }
        setStatusLoading(false);
      },
      () => {
        setIsRegistrationOpen(true);
        setStatusLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !isRegistrationOpen) return;

    const validation = validateRegistrationForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await addDoc(collection(db, 'registrations'), {
        nama: validation.sanitized.nama,
        umur: validation.sanitized.umur,
        jenisKelamin: validation.sanitized.jenisKelamin,
        instagram: validation.sanitized.instagram,
        komunitas: validation.sanitized.komunitas,
        createdAt: serverTimestamp(),
      });

      setSubmittedParticipant(validation.sanitized);
      setForm(INITIAL_FORM);
      setErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err?.code === 'permission-denied') {
        setSubmitError(
          'Pendaftaran tidak dapat diproses karena pendaftaran sedang ditutup atau data tidak memenuhi ketentuan.'
        );
      } else {
        setSubmitError(
          'Terjadi kesalahan saat mengirim pendaftaran. Periksa koneksi internet Anda dan silakan coba lagi.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-white">
      <CornerSpeedLines />
      <HeaderLogos />

      <main className="relative z-10 mx-auto w-full max-w-2xl flex-1 px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
        {/* HERO SECTION */}
        <section className="animate-fade-in-up text-center">
          <p className="mb-3 text-xs font-semibold italic tracking-wide text-navy sm:text-sm">
            &ldquo;{EVENT_INFO.tagline}&rdquo;
          </p>

          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-royal px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-highlight" />
            <span>TEST RUTE</span>
          </div>

          <h1 className="mx-auto flex flex-col items-center leading-none">
            <span className="hero-title-unda rounded-full bg-gradient-to-r from-pinred via-accent to-highlight px-6 py-1 text-2xl tracking-wide sm:text-4xl">
              UNDA
            </span>
            <span className="hero-title-runiversity -mt-1 text-4xl tracking-tight sm:text-6xl">
              RUNiversity
            </span>
            <span className="hero-hashtag mt-1 text-lg tracking-wide sm:text-2xl">
              #CampusRoadRace7K
            </span>
          </h1>

          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-royal sm:text-sm">
            Pendaftaran Test Rute 2027
          </p>
        </section>

        {/* CARD INFO TEST RUTE */}
        <section className="animate-fade-in-up mt-7 rounded-2xl border-2 border-accent/40 bg-gradient-to-br from-highlight via-[#FFD666] to-[#FFB340] p-5 text-navy shadow-md sm:p-6">
          <h2 className="mb-4 text-center font-display text-base font-extrabold uppercase tracking-wide text-navy sm:text-lg">
            Info Test Rute
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-0">
            {/* Tanggal & Jam */}
            <div className="space-y-3 sm:border-r-2 sm:border-royal sm:pr-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-royal shadow-xs">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy/75">
                    Hari / Tanggal
                  </p>
                  <p className="text-sm font-bold text-navy sm:text-base">
                    {EVENT_INFO.date}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-royal shadow-xs">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy/75">
                    Mulai Lari
                  </p>
                  <p className="text-sm font-bold text-navy sm:text-base">
                    {EVENT_INFO.startTime}
                  </p>
                </div>
              </div>
            </div>

            {/* Divider Mobile */}
            <hr className="border-t-2 border-royal/80 sm:hidden" />

            {/* Titik Kumpul */}
            <div className="flex flex-col justify-between gap-3 sm:pl-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 text-pinred shadow-xs">
                  <MapPin className="h-5 w-5 fill-pinred/15" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy/75">
                    Titik Kumpul
                  </p>
                  <p className="text-sm font-bold leading-snug text-navy">
                    {EVENT_INFO.meetingPoint}
                  </p>
                </div>
              </div>

              <a
                href={EVENT_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-navy sm:text-sm"
              >
                <MapPin className="h-4 w-4 text-highlight" />
                <span>Buka di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-royal/20 bg-white/75 px-4 py-2.5 text-center text-xs font-semibold text-navy sm:text-sm">
            {EVENT_INFO.note}
          </div>
        </section>

        {/* FORM / SUKSES / DITUTUP */}
        <section className="animate-fade-in-up mt-7">
          {submittedParticipant ? (
            <div className="rounded-2xl border-2 border-royal/25 bg-white p-6 text-center shadow-lg sm:p-8">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-10 w-10" />
              </div>

              <h2 className="font-display text-2xl font-extrabold text-navy">
                Pendaftaran Berhasil!
              </h2>
              <p className="mt-1 text-sm text-navy/80">
                Terima kasih telah mendaftar Test Rute UNDA RUNiversity 2027.
              </p>

              <div className="mt-5 space-y-2.5 rounded-xl border border-royal/20 bg-slate-50 p-4 text-left text-sm text-navy">
                <div className="flex justify-between gap-2 border-b border-slate-200 pb-2">
                  <span className="text-navy/70">Nama Peserta</span>
                  <span className="text-right font-bold">
                    {submittedParticipant.nama}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-200 pb-2">
                  <span className="text-navy/70">Tanggal</span>
                  <span className="text-right font-bold">
                    {EVENT_INFO.date}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-200 pb-2">
                  <span className="text-navy/70">Jam Mulai</span>
                  <span className="text-right font-bold">
                    {EVENT_INFO.startTime}
                  </span>
                </div>
                <div className="flex flex-col gap-1 pt-0.5">
                  <span className="text-navy/70">Titik Kumpul</span>
                  <span className="font-bold">{EVENT_INFO.meetingPoint}</span>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-highlight/60 px-4 py-3 text-sm font-bold text-navy">
                Screenshot halaman ini sebagai pengingat. Sampai jumpa di garis
                start!
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <a
                  href={EVENT_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-royal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy"
                >
                  <MapPin className="h-4 w-4 text-highlight" />
                  <span>Lihat Titik Kumpul</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedParticipant(null)}
                  className="inline-flex items-center justify-center rounded-full border border-royal/30 px-5 py-2.5 text-sm font-semibold text-royal transition hover:bg-royal/5"
                >
                  Daftarkan Peserta Lain
                </button>
              </div>
            </div>
          ) : statusLoading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-royal/20 bg-white p-10 shadow-sm">
              <Loader2 className="h-8 w-8 animate-spin text-royal" />
              <p className="mt-3 text-sm font-medium text-navy/70">
                Memuat formulir pendaftaran...
              </p>
            </div>
          ) : !isRegistrationOpen ? (
            <div className="rounded-2xl border-2 border-royal/20 bg-white p-8 text-center shadow-md">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-pinred">
                <Lock className="h-7 w-7" />
              </div>
              <h2 className="font-display text-xl font-extrabold text-navy">
                Pendaftaran telah ditutup
              </h2>
              <p className="mt-2 text-sm text-navy/75">
                Terima kasih atas antusiasmenya. Pantau terus informasi terbaru
                melalui Instagram resmi kami di{' '}
                <a
                  href="https://instagram.com/undacup_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-royal underline"
                >
                  @undacup_
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-royal/25 bg-white p-5 shadow-md sm:p-7">
              <div className="mb-5 border-b border-royal/10 pb-3">
                <h2 className="font-display text-lg font-extrabold text-navy sm:text-xl">
                  Formulir Pendaftaran Peserta
                </h2>
                <p className="mt-0.5 text-xs text-navy/70 sm:text-sm">
                  Lengkapi data di bawah ini dengan benar. Tanda{' '}
                  <span className="font-bold text-pinred">*</span> wajib diisi.
                </p>
              </div>

              {submitError && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-pinred/30 bg-red-50 p-3.5 text-sm text-pinred">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Nama */}
                <div>
                  <label
                    htmlFor="nama"
                    className="mb-1.5 block text-sm font-semibold text-navy"
                  >
                    Nama <span className="text-pinred">*</span>
                  </label>
                  <input
                    id="nama"
                    type="text"
                    autoComplete="name"
                    placeholder="Masukkan nama lengkap Anda"
                    value={form.nama}
                    onChange={(e) => handleChange('nama', e.target.value)}
                    disabled={isSubmitting}
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/25 ${
                      errors.nama ? 'border-pinred bg-red-50/30' : 'border-royal/30'
                    }`}
                  />
                  {errors.nama && (
                    <p className="mt-1 text-xs font-medium text-pinred">
                      {errors.nama}
                    </p>
                  )}
                </div>

                {/* Umur */}
                <div>
                  <label
                    htmlFor="umur"
                    className="mb-1.5 block text-sm font-semibold text-navy"
                  >
                    Umur <span className="text-pinred">*</span>
                  </label>
                  <input
                    id="umur"
                    type="number"
                    inputMode="numeric"
                    min={5}
                    max={100}
                    placeholder="Contoh: 21"
                    value={form.umur}
                    onChange={(e) => handleChange('umur', e.target.value)}
                    disabled={isSubmitting}
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/25 ${
                      errors.umur ? 'border-pinred bg-red-50/30' : 'border-royal/30'
                    }`}
                  />
                  {errors.umur && (
                    <p className="mt-1 text-xs font-medium text-pinred">
                      {errors.umur}
                    </p>
                  )}
                </div>

                {/* Jenis Kelamin */}
                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-navy">
                    Jenis Kelamin <span className="text-pinred">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {['Laki-laki', 'Perempuan'].map((option) => {
                      const active = form.jenisKelamin === option;
                      return (
                        <label
                          key={option}
                          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            active
                              ? 'border-accent bg-accent/10 text-navy ring-2 ring-accent/25'
                              : errors.jenisKelamin
                                ? 'border-pinred bg-red-50/30 text-navy'
                                : 'border-royal/30 bg-white text-navy hover:border-royal'
                          }`}
                        >
                          <input
                            type="radio"
                            name="jenisKelamin"
                            value={option}
                            checked={active}
                            disabled={isSubmitting}
                            onChange={(e) =>
                              handleChange('jenisKelamin', e.target.value)
                            }
                            className="h-4 w-4 accent-accent"
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.jenisKelamin && (
                    <p className="mt-1 text-xs font-medium text-pinred">
                      {errors.jenisKelamin}
                    </p>
                  )}
                </div>

                {/* Nama Instagram */}
                <div>
                  <label
                    htmlFor="instagram"
                    className="mb-1.5 block text-sm font-semibold text-navy"
                  >
                    Nama Instagram <span className="text-pinred">*</span>
                  </label>
                  <div
                    className={`flex items-center overflow-hidden rounded-xl border transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 ${
                      errors.instagram
                        ? 'border-pinred bg-red-50/30'
                        : 'border-royal/30 bg-white'
                    }`}
                  >
                    <span className="select-none bg-slate-100 px-3.5 py-3 text-sm font-bold text-royal">
                      @
                    </span>
                    <input
                      id="instagram"
                      type="text"
                      placeholder="username_instagram"
                      value={form.instagram}
                      onChange={(e) => handleChange('instagram', e.target.value)}
                      disabled={isSubmitting}
                      className="w-full bg-transparent px-3 py-3 text-sm text-navy outline-none placeholder:text-slate-400"
                    />
                  </div>
                  {errors.instagram && (
                    <p className="mt-1 text-xs font-medium text-pinred">
                      {errors.instagram}
                    </p>
                  )}
                </div>

                {/* Nama Komunitas */}
                <div>
                  <label
                    htmlFor="komunitas"
                    className="mb-1.5 block text-sm font-semibold text-navy"
                  >
                    Nama Komunitas{' '}
                    <span className="text-xs font-normal text-navy/60">
                      (Opsional)
                    </span>
                  </label>
                  <input
                    id="komunitas"
                    type="text"
                    placeholder="Kosongkan jika tidak ada"
                    value={form.komunitas}
                    onChange={(e) => handleChange('komunitas', e.target.value)}
                    disabled={isSubmitting}
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/25 ${
                      errors.komunitas
                        ? 'border-pinred bg-red-50/30'
                        : 'border-royal/30'
                    }`}
                  />
                  {errors.komunitas && (
                    <p className="mt-1 text-xs font-medium text-pinred">
                      {errors.komunitas}
                    </p>
                  )}
                </div>

                {/* Tombol Submit */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#FF6A00] via-accent to-[#F4511E] px-6 py-3.5 font-display text-sm font-extrabold uppercase tracking-wider text-white shadow-lg shadow-accent/35 transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Mengirim Pendaftaran...</span>
                      </>
                    ) : (
                      <>
                        <Megaphone className="h-5 w-5 transition-transform group-hover:-rotate-12" />
                        <span>DAFTAR SEKARANG</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
