export function normalizeInstagram(rawValue) {
  return rawValue.trim().replace(/^@+/, '');
}

export function validateRegistrationForm(values) {
  const errors = {};

  const nama = values.nama.trim();
  if (!nama) {
    errors.nama = 'Nama lengkap wajib diisi.';
  } else if (nama.length < 2) {
    errors.nama = 'Nama minimal terdiri dari 2 karakter.';
  } else if (nama.length > 100) {
    errors.nama = 'Nama maksimal 100 karakter.';
  }

  const umurStr = String(values.umur ?? '').trim();
  const umurNum = Number(umurStr);
  if (!umurStr) {
    errors.umur = 'Umur wajib diisi.';
  } else if (!Number.isInteger(umurNum)) {
    errors.umur = 'Umur harus berupa bilangan bulat.';
  } else if (umurNum < 5 || umurNum > 100) {
    errors.umur = 'Umur harus antara 5 sampai 100 tahun.';
  }

  if (
    values.jenisKelamin !== 'Laki-laki' &&
    values.jenisKelamin !== 'Perempuan'
  ) {
    errors.jenisKelamin = 'Silakan pilih jenis kelamin.';
  }

  const ig = normalizeInstagram(values.instagram);
  if (!ig) {
    errors.instagram = 'Nama Instagram wajib diisi.';
  } else if (/\s/.test(ig)) {
    errors.instagram = 'Nama Instagram tidak boleh mengandung spasi.';
  } else if (!/^[a-zA-Z0-9._]{1,30}$/.test(ig)) {
    errors.instagram =
      'Username Instagram hanya boleh huruf, angka, titik, dan garis bawah (maks. 30 karakter).';
  }

  const komunitas = (values.komunitas || '').trim();
  if (komunitas.length > 100) {
    errors.komunitas = 'Nama komunitas maksimal 100 karakter.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      nama,
      umur: umurNum,
      jenisKelamin: values.jenisKelamin,
      instagram: ig,
      komunitas,
    },
  };
}

export function formatWibDateTime(timestamp) {
  if (!timestamp) return '-';
  const date =
    typeof timestamp.toDate === 'function'
      ? timestamp.toDate()
      : new Date(timestamp);

  return (
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date) + ' WIB'
  );
}

export function isTodayWib(timestamp) {
  if (!timestamp) return false;
  const date =
    typeof timestamp.toDate === 'function'
      ? timestamp.toDate()
      : new Date(timestamp);

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return formatter.format(date) === formatter.format(new Date());
}
