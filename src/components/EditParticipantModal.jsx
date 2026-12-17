import { useState, useEffect } from 'react';
import { X, Loader2, Save } from 'lucide-react';
import { validateRegistrationForm } from '../utils/validation';

export default function EditParticipantModal({
  participant,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    nama: '',
    umur: '',
    jenisKelamin: '',
    instagram: '',
    komunitas: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (participant) {
      setForm({
        nama: participant.nama || '',
        umur: String(participant.umur ?? ''),
        jenisKelamin: participant.jenisKelamin || '',
        instagram: participant.instagram || '',
        komunitas: participant.komunitas || '',
      });
      setErrors({});
      setSubmitError('');
    }
  }, [participant]);

  if (!participant) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const result = validateRegistrationForm(form);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setSaving(true);
    setSubmitError('');
    try {
      await onSave(participant.id, result.sanitized);
      onClose();
    } catch (err) {
      setSubmitError(
        'Gagal menyimpan perubahan. Pastikan koneksi internet stabil dan Anda memiliki akses admin.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-royal/20 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-display text-lg font-extrabold text-navy">
            Edit Data Peserta
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitError && (
          <div className="mb-4 rounded-xl border border-pinred/30 bg-red-50 px-3.5 py-2.5 text-sm text-pinred">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy">
              Nama Lengkap *
            </label>
            <input
              type="text"
              value={form.nama}
              onChange={(e) => handleChange('nama', e.target.value)}
              className="w-full rounded-xl border border-royal/30 px-3.5 py-2.5 text-sm text-navy outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
            />
            {errors.nama && (
              <p className="mt-1 text-xs text-pinred">{errors.nama}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold text-navy">
                Umur *
              </label>
              <input
                type="number"
                min={5}
                max={100}
                value={form.umur}
                onChange={(e) => handleChange('umur', e.target.value)}
                className="w-full rounded-xl border border-royal/30 px-3.5 py-2.5 text-sm text-navy outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
              />
              {errors.umur && (
                <p className="mt-1 text-xs text-pinred">{errors.umur}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-navy">
                Jenis Kelamin *
              </label>
              <select
                value={form.jenisKelamin}
                onChange={(e) => handleChange('jenisKelamin', e.target.value)}
                className="w-full rounded-xl border border-royal/30 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
              {errors.jenisKelamin && (
                <p className="mt-1 text-xs text-pinred">{errors.jenisKelamin}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-navy">
              Nama Instagram *
            </label>
            <div className="flex items-center overflow-hidden rounded-xl border border-royal/30 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
              <span className="bg-slate-100 px-3 py-2.5 text-sm font-semibold text-navy/70">
                @
              </span>
              <input
                type="text"
                value={form.instagram}
                onChange={(e) => handleChange('instagram', e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-navy outline-none"
              />
            </div>
            {errors.instagram && (
              <p className="mt-1 text-xs text-pinred">{errors.instagram}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-navy">
              Nama Komunitas
            </label>
            <input
              type="text"
              value={form.komunitas}
              placeholder="Kosongkan jika tidak ada"
              onChange={(e) => handleChange('komunitas', e.target.value)}
              className="w-full rounded-xl border border-royal/30 px-3.5 py-2.5 text-sm text-navy outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
            />
            {errors.komunitas && (
              <p className="mt-1 text-xs text-pinred">{errors.komunitas}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-royal px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
