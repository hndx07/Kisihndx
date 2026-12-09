import { CONTOH_SOAL, PETUNJUK_ISIAN } from './soalFormat';

/** Membaca teks polos dari file Word (.docx). Hasilnya dibaca oleh parseSoalTeks. */
export async function bacaTeksWord(file: File): Promise<string> {
  const modul: any = await import('mammoth/mammoth.browser.js');
  const mammoth = modul.extractRawText ? modul : modul.default;
  const arrayBuffer = await file.arrayBuffer();
  const hasil = await mammoth.extractRawText({ arrayBuffer });
  return String(hasil.value || '');
}

/** Membuat file template Word (petunjuk + 3 contoh soal) dan mengunduhnya. */
export async function unduhTemplateWord(namaFile = 'TEMPLATE_SOAL_KISI_KARTU.docx'): Promise<void> {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx');

  const teks = (t: string, opsi: { bold?: boolean; italics?: boolean; color?: string } = {}) =>
    new TextRun({ text: t, font: 'Calibri', size: 22, ...opsi });
  const para = (anak: InstanceType<typeof TextRun>[], spacingAfter = 80) => new Paragraph({ children: anak, spacing: { after: spacingAfter } });

  const anak: InstanceType<typeof Paragraph>[] = [];

  anak.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: 'Template Soal untuk Aplikasi Kisi-Kisi & Kartu Soal', font: 'Calibri', bold: true, size: 36 })] }));
  anak.push(para([teks('Cara memakai: ganti isi contoh di bawah dengan soal Anda. Tambah soal dengan menyalin satu blok (dari judul "Soal 1" sampai Pembahasan), lalu ubah nomornya. Simpan sebagai .docx dan unggah lewat tombol Tambah Soal > Impor.', { italics: true })], 160));

  anak.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: 'Petunjuk pengisian', font: 'Calibri', bold: true })] }));
  PETUNJUK_ISIAN.forEach((p) => {
    // Ditulis dengan tanda "→" (bukan titik dua) agar tidak terbaca sebagai isian soal
    anak.push(para([teks(`${p.isian} → `, { bold: true }), teks(p.aturan)]));
  });
  anak.push(para([teks('Jangan memakai tabel atau kotak teks. Ketik biasa, satu baris untuk satu isian. Gambar ditambahkan lewat tombol Edit di aplikasi.', { italics: true })], 200));
  anak.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: 'Mulai soal di bawah ini', font: 'Calibri', bold: true })] }));

  CONTOH_SOAL.forEach((s, i) => {
    const tipe = s.tipeSoal === 'PGK_MCMA' ? 'MCMA' : s.tipeSoal === 'PGK_KATEGORI' ? 'KATEGORI' : 'PG';
    anak.push(new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 240, after: 80 }, children: [new TextRun({ text: `Soal ${i + 1}`, font: 'Calibri', bold: true })] }));
    const baris: [string, string][] = [
      ['Tipe', tipe],
      ['Kunci', s.kunci],
      ['Skor', String(s.skor)],
    ];
    if (s.tipeSoal === 'PGK_KATEGORI') baris.push(['Label', `${s.kategoriLabel1 || 'Benar'} / ${s.kategoriLabel2 || 'Salah'}`]);
    baris.push(['Soal', s.rumusanSoal]);
    baris.forEach(([k, v]) => anak.push(para([teks(`${k}: `, { bold: true }), teks(v)])));
    (
      [
        ['A', s.pilihanA],
        ['B', s.pilihanB],
        ['C', s.pilihanC],
        ['D', s.pilihanD],
        ['E', s.pilihanE],
      ] as const
    ).forEach(([h, t]) => {
      if (t && t !== '-') anak.push(para([teks(`${h}. ${t}`)]));
    });
    if (s.pembahasan) anak.push(para([teks('Pembahasan: ', { bold: true }), teks(s.pembahasan)]));
  });

  const doc = new Document({
    creator: 'Kisi-Kisi & Kartu Soal',
    title: 'Template Soal',
    sections: [{ properties: {}, children: anak }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(url);
}
