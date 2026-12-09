// Bentuk tes menurut istilah asesmen Kurikulum Merdeka. Bentuk tes dapat dicampur dalam satu naskah.
export const OPSI_BENTUK_TES = [
  'Pilihan Ganda',
  'Pilihan Ganda Kompleks',
  'Menjodohkan',
  'Isian Singkat',
  'Uraian',
] as const;

const gabung = (a: string[]) =>
  a.length <= 1 ? a.join('') : a.length === 2 ? `${a[0]} dan ${a[1]}` : `${a.slice(0, -1).join(', ')}, dan ${a[a.length - 1]}`;

/** ['Pilihan Ganda','Uraian'] -> "Campuran (Pilihan Ganda dan Uraian)"; satu bentuk ditulis apa adanya. */
export const formatBentukTes = (dipilih: string[]): string => {
  const urut = OPSI_BENTUK_TES.filter((o) => dipilih.includes(o));
  if (urut.length === 0) return '';
  if (urut.length === 1) return urut[0];
  return `Campuran (${gabung(urut)})`;
};

/** Membaca teks tersimpan (termasuk data lama seperti "Uraian / Essay") menjadi daftar bentuk baku. */
export const parseBentukTes = (teks?: string): string[] => {
  if (!teks) return [];
  const isi = teks.replace(/^\s*campuran\s*\(/i, '').replace(/\)\s*$/, '');
  const hasil = new Set<string>();
  isi.split(/,|\sdan\s|\+|\/|&/i).forEach((t) => {
    const x = t.trim().toLowerCase();
    if (!x) return;
    if (x.includes('kompleks')) hasil.add('Pilihan Ganda Kompleks');
    else if (x.includes('pilihan ganda') || x === 'pg') hasil.add('Pilihan Ganda');
    else if (x.includes('jodoh')) hasil.add('Menjodohkan');
    else if (x.includes('isian')) hasil.add('Isian Singkat');
    else if (x.includes('uraian') || x.includes('essay') || x.includes('esai')) hasil.add('Uraian');
  });
  return OPSI_BENTUK_TES.filter((o) => hasil.has(o));
};
