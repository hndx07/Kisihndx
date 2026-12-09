import { CONTOH_SOAL, soalToMarkdown } from './soalFormat';

export type FormatKeluaranAI = 'word' | 'excel' | 'markdown';

export interface OpsiPromptSoal {
  mapel: string;
  jenjang?: string;
  kelas: string;
  topik: string;
  jumlahPG: number;
  jumlahMcma: number;
  jumlahKategori: number;
  format: FormatKeluaranAI;
  denganTemplate: boolean;
}

const KOLOM_EXCEL = [
  'No. Soal',
  'Bentuk Soal',
  'Kunci Jawaban',
  'Rumusan Butir Soal',
  'Pilihan A / Pernyataan 1',
  'Pilihan B / Pernyataan 2',
  'Pilihan C / Pernyataan 3',
  'Pilihan D / Pernyataan 4',
  'Pilihan E / Pernyataan 5',
  'Kategori Respon (Kolom 1 / Kolom 2)',
  'Tipe Media (Gambar/Audio/Video/Embed)',
  'URL / Embed Code Media',
  'Keterangan Media (Caption)',
  'Skor',
  'Pembahasan / Dimensi',
];

/** Menyusun prompt siap salin untuk AI (disarankan: Claude AI) agar hasilnya bisa langsung diimpor aplikasi. */
export function buatPromptSoalAI(o: OpsiPromptSoal): string {
  const total = o.jumlahPG + o.jumlahMcma + o.jumlahKategori;
  const jenjangKelas = [o.jenjang, o.kelas ? `Kelas ${o.kelas}` : ''].filter(Boolean).join(' ') || '(isi jenjang dan kelas)';

  const komposisi: string[] = [];
  if (o.jumlahPG > 0) komposisi.push(`- ${o.jumlahPG} soal Pilihan Ganda (Tipe: PG): pilihan A sampai E, hanya 1 jawaban benar.`);
  if (o.jumlahMcma > 0) komposisi.push(`- ${o.jumlahMcma} soal Pilihan Ganda Kompleks (Tipe: MCMA): 5 pernyataan A sampai E, jawaban benar boleh lebih dari satu (minimal 2).`);
  if (o.jumlahKategori > 0) komposisi.push(`- ${o.jumlahKategori} soal Benar/Salah (Tipe: KATEGORI): 3 pernyataan A, B, C; setiap pernyataan dinilai Benar atau Salah.`);

  const bantuTemplate = o.denganTemplate
    ? 'Saya melampirkan file template. Ikuti struktur file template itu persis, lalu ganti isinya dengan soal baru (hapus 3 soal contoh).'
    : '';

  let format = '';
  if (o.format === 'markdown') {
    format = `Tulis SELURUH soal di dalam SATU blok kode Markdown (diawali \`\`\`markdown dan diakhiri \`\`\`) agar mudah disalin. Jangan menaruh penjelasan di dalam blok kode.

Struktur tiap soal (ikuti persis, satu soal dipisah baris kosong dan garis ---):`;
  } else if (o.format === 'word') {
    format = `Buat hasilnya sebagai FILE WORD (.docx) yang bisa saya unduh. ${bantuTemplate}
Gunakan teks biasa saja: tanpa tabel, tanpa kotak teks, tanpa gambar, tanpa tanda # atau **. Setiap soal diawali judul "Soal 1", "Soal 2", dan seterusnya, lalu satu baris untuk setiap isian.
Jika kamu tidak bisa membuat file, tuliskan hasilnya sebagai teks Markdown dengan struktur yang sama.

Struktur tiap soal (ikuti persis):`;
  } else {
    format = `Buat hasilnya sebagai FILE EXCEL (.xlsx) yang bisa saya unduh. ${bantuTemplate}
Gunakan satu sheet bernama "DATA SOAL". Baris pertama adalah judul kolom dan satu baris berikutnya adalah satu soal. Judul kolom harus persis seperti ini, berurutan:
${KOLOM_EXCEL.map((k, i) => `${i + 1}. ${k}`).join('\n')}

Isi kolom "Bentuk Soal" dengan teks persis salah satu dari:
- PG Sederhana (Option A-E)
- PG Kompleks MCMA (5 Pernyataan)
- PG Kompleks Kategori (3 Pernyataan)
Kolom "Kategori Respon" diisi "Benar / Salah" untuk soal kategori, selain itu tulis "-". Kolom media boleh dikosongkan. Pada soal kategori, kolom Pilihan D dan E dikosongkan.
Jika kamu tidak bisa membuat file, tuliskan hasilnya sebagai teks Markdown dengan struktur di bawah ini.

Struktur isi tiap soal (sebagai acuan isi kolom):`;
  }

  return `Kamu adalah guru ahli asesmen Kurikulum Merdeka yang berpengalaman menyusun soal.

TUGAS
Buatkan ${total} butir soal untuk murid ${jenjangKelas}.
Mata pelajaran: ${o.mapel || '(isi mata pelajaran)'}
Materi / topik: ${o.topik || '(isi materi atau topik)'}

Komposisi soal:
${komposisi.join('\n') || '- (tentukan jumlah soal)'}

ATURAN ISI SOAL
1. Sesuaikan bahasa, konteks, dan tingkat kesulitan dengan usia murid. Campurkan tingkat mudah, sedang, dan HOTS (kira-kira 30%, 50%, 20%).
2. Gunakan stimulus kontekstual (cerita singkat, dialog, data, kasus sehari-hari) bila cocok.
3. Pengecoh harus masuk akal. Jangan memakai pilihan "semua benar" atau "semua salah". Panjang tiap pilihan dibuat seimbang.
4. Sebarkan kunci jawaban PG agar tidak menumpuk di satu huruf.
5. Setiap soal wajib punya Pembahasan singkat.
6. Jangan membuat gambar, audio, atau video. Kosongkan isian media; saya akan menambahkannya sendiri di aplikasi.
7. Langsung kerjakan tanpa bertanya balik. Bila ada data yang kurang, buat asumsi yang wajar.

FORMAT KELUARAN (WAJIB, supaya bisa dibaca aplikasi saya)
${format}

${soalToMarkdown(CONTOH_SOAL)}

ATURAN ISIAN
- Tipe: tulis PG, MCMA, atau KATEGORI.
- Kunci: PG satu huruf (contoh B). MCMA beberapa huruf (contoh A, C, E). KATEGORI urut per pernyataan (contoh Benar, Salah, Benar).
- Skor: PG = 2, MCMA dan KATEGORI = 3.
- Soal KATEGORI: hanya pernyataan A, B, C dan tambahkan baris "Label: Benar / Salah".
- Nomor soal berurutan mulai dari 1.`;
}

export const URL_CLAUDE_AI = 'https://claude.ai/new';
