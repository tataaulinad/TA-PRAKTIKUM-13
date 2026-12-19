// Menghapus spasi di awal dan akhir teks
export const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

// Mengubah teks angka dari form-data menjadi angka; kosong dianggap tidak diisi
export const toNumber = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (typeof value === 'string') return value.trim() === '' ? undefined : Number(value);
  return value;
};

// Teks kosong pada field opsional dianggap null
export const emptyToNull = ({ value }) => (value === '' ? null : value);
