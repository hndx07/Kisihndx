import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  X,
  Upload,
  Download,
  Copy,
  Check,
  FileText,
  FileSpreadsheet,
  Sparkles,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { DataSoalItem, TipePilihanGanda } from '../types';
import { parseSoalTeks, HasilParseSoal, buatTemplateMarkdown, CONTOH_SOAL, soalToMarkdown, PETUNJUK_ISIAN } from '../utils/soalFormat';
import { bacaTeksWord, unduhTemplateWord } from '../utils/wordSoal';
import { parseExcelFile, downloadTemplateSoalExcel } from '../utils/excelHelper';
import { buatPromptSoalAI, FormatKeluaranAI, URL_CLAUDE_AI } from '../utils/promptSoalAI';

interface TambahSoalFloatingProps {
  jumlahSoal: number;
  /** Sembunyikan tombol saat formulir edit sedang terbuka agar tidak menutupi tombol Simpan */
  sembunyi?: boolean;
  mapel?: string;
  kelas?: string;
  jenjang?: string;
  onTambahManual: (tipe: TipePilihanGanda) => void;
  onImpor: (soal: DataSoalItem[], mode: 'tambah' | 'ganti') => void;
}

type TabId = 'ketik' | 'impor' | 'ai';

const salinTeks = async (teks: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = teks;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
};

const unduhTeks = (nama: string, isi: string, mime = 'text/markdown;charset=utf-8') => {
  const url = URL.createObjectURL(new Blob([isi], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  a.click();
  URL.revokeObjectURL(url);
};

const labelTipe = (t?: TipePilihanGanda) => (t === 'PGK_MCMA' ? 'MCMA' : t === 'PGK_KATEGORI' ? 'B/S' : 'PG');

const Langkah: React.FC<{ n: number; judul: string; children: React.ReactNode }> = ({ n, judul, children }) => (
  <section className="flex gap-3">
    <span className="w-7 h-7 shrink-0 rounded-full bg-obsidian text-sky font-black text-sm flex items-center justify-center mt-0.5">{n}</span>
    <div className="min-w-0 flex-1 space-y-2">
      <h4 className="font-black text-sm text-slate-900">{judul}</h4>
      {children}
    </div>
  </section>
);

export const TambahSoalFloating: React.FC<TambahSoalFloatingProps> = ({
  jumlahSoal,
  sembunyi,
  mapel,
  kelas,
  jenjang,
  onTambahManual,
  onImpor,
}) => {
  const [buka, setBuka] = useState(false);
  const [tab, setTab] = useState<TabId>('ketik');

  // ---- Impor ----
  const [teksTempel, setTeksTempel] = useState('');
  const [hasil, setHasil] = useState<HasilParseSoal | null>(null);
  const [sumber, setSumber] = useState('');
  const [galat, setGalat] = useState('');
  const [memproses, setMemproses] = useState(false);
  const [salinContoh, setSalinContoh] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // ---- AI ----
  const [formatAI, setFormatAI] = useState<FormatKeluaranAI>('word');
  const [mapelEdit, setMapelEdit] = useState<string | null>(null);
  const [kelasEdit, setKelasEdit] = useState<string | null>(null);
  const [topik, setTopik] = useState('');
  const [nPG, setNPG] = useState(10);
  const [nMcma, setNMcma] = useState(2);
  const [nKat, setNKat] = useState(2);
  const [promptDisalin, setPromptDisalin] = useState(false);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setBuka(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buka]);

  const resetImpor = () => {
    setHasil(null);
    setSumber('');
    setGalat('');
    setTeksTempel('');
  };

  const tutup = () => setBuka(false);

  const prosesFile = async (file: File) => {
    setMemproses(true);
    setGalat('');
    setHasil(null);
    try {
      const nama = file.name.toLowerCase();
      let res: HasilParseSoal;
      if (nama.endsWith('.docx')) {
        res = parseSoalTeks(await bacaTeksWord(file));
      } else if (nama.endsWith('.xlsx') || nama.endsWith('.xls') || nama.endsWith('.csv')) {
        const p = await parseExcelFile(file);
        res = { soal: (p.soalList || []).map((s, i) => ({ ...s, no: i + 1 })), peringatan: [] };
      } else if (nama.endsWith('.md') || nama.endsWith('.markdown') || nama.endsWith('.txt')) {
        res = parseSoalTeks(await file.text());
      } else if (nama.endsWith('.doc')) {
        throw new Error('File .doc (Word lama) belum bisa dibaca. Buka di Word, lalu Simpan Sebagai .docx.');
      } else {
        throw new Error('Format file belum didukung. Pakai .docx, .xlsx, .md, atau .txt.');
      }
      if (res.soal.length === 0) {
        throw new Error(
          nama.endsWith('.xlsx') || nama.endsWith('.xls') || nama.endsWith('.csv')
            ? 'Tidak ada soal terbaca. Pastikan ada sheet bernama "DATA SOAL" dengan judul kolom seperti template.'
            : 'Tidak ada soal terbaca. Pastikan tiap soal diawali judul "Soal 1" dan memakai isian Tipe, Kunci, Soal, A. s/d E. (lihat petunjuk).'
        );
      }
      setHasil(res);
      setSumber(file.name);
    } catch (e: any) {
      setGalat(e?.message || 'File tidak bisa dibaca.');
    } finally {
      setMemproses(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const prosesTeks = () => {
    setGalat('');
    setHasil(null);
    if (!teksTempel.trim()) {
      setGalat('Tempel teks soal dulu.');
      return;
    }
    const res = parseSoalTeks(teksTempel);
    if (res.soal.length === 0) {
      setGalat('Tidak ada soal terbaca. Pastikan tiap soal diawali "Soal 1" dan memakai isian Tipe, Kunci, Soal, A. s/d E. (lihat petunjuk).');
      return;
    }
    setHasil(res);
    setSumber('teks yang ditempel');
  };

  const terapkan = (mode: 'tambah' | 'ganti') => {
    if (!hasil) return;
    if (mode === 'ganti' && !window.confirm(`Ganti SEMUA ${jumlahSoal} soal yang ada dengan ${hasil.soal.length} soal baru?`)) return;
    onImpor(hasil.soal, mode);
    resetImpor();
    tutup();
  };

  const hitung = (t: TipePilihanGanda) => (hasil ? hasil.soal.filter((s) => (s.tipeSoal || 'PG_SEDERHANA') === t).length : 0);

  const mapelAkhir = mapelEdit ?? mapel ?? '';
  const kelasAkhir = kelasEdit ?? kelas ?? '';
  const butuhTemplate = formatAI !== 'markdown';
  const promptAI = buatPromptSoalAI({
    mapel: mapelAkhir,
    jenjang,
    kelas: kelasAkhir,
    topik,
    jumlahPG: nPG,
    jumlahMcma: nMcma,
    jumlahKategori: nKat,
    format: formatAI,
    denganTemplate: butuhTemplate,
  });

  const unduhTemplate = (f: FormatKeluaranAI) => {
    if (f === 'word') void unduhTemplateWord();
    else if (f === 'excel') downloadTemplateSoalExcel();
    else unduhTeks('TEMPLATE_SOAL_KISI_KARTU.md', buatTemplateMarkdown());
  };

  const angka = (v: string) => Math.max(0, Math.min(50, parseInt(v, 10) || 0));

  const tabCls = (id: TabId) =>
    `py-2.5 px-2 text-sm font-bold border-b-2 transition-colors ${
      tab === id ? 'border-blue-600 text-blue-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
    }`;

  const tombolUnduh = 'flex items-center justify-center gap-1.5 px-3 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm rounded-xl min-h-11';

  return (
    <>
      {!buka && !sembunyi && (
        <button
          type="button"
          onClick={() => setBuka(true)}
          aria-label="Tambah soal"
          className="print:hidden fixed z-30 right-3 md:right-6 bottom-[calc(5rem_+_env(safe-area-inset-bottom,0px))] md:bottom-6 flex items-center gap-2 bg-obsidian hover:bg-obsidian-panel text-white font-black text-sm pl-4 pr-5 py-3 rounded-full shadow-xl border border-sky/50 min-h-12"
        >
          <Plus className="w-5 h-5 text-sky" />
          <span>Tambah Soal</span>
        </button>
      )}

      {buka && (
        <>
          <div className="print:hidden fixed inset-0 z-30 bg-slate-900/30" onClick={tutup} aria-hidden="true" />
          <div
            role="dialog"
            aria-label="Tambah soal"
            className="print:hidden fixed z-40 inset-x-3 bottom-[calc(5rem_+_env(safe-area-inset-bottom,0px))] md:inset-x-auto md:right-6 md:bottom-6 md:w-[30rem] max-h-[calc(100dvh-7.5rem)] md:max-h-[calc(100dvh-3rem)] flex flex-col bg-white border border-line rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 bg-obsidian text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-black text-base leading-tight">Tambah Soal</h3>
                <p className="text-xs text-slate-400">Sekarang ada {jumlahSoal} soal</p>
              </div>
              <button
                type="button"
                onClick={tutup}
                aria-label="Tutup"
                className="w-9 h-9 shrink-0 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 bg-slate-50 border-b border-slate-200">
              <button type="button" onClick={() => setTab('ketik')} className={tabCls('ketik')}>
                Ketik Sendiri
              </button>
              <button type="button" onClick={() => setTab('impor')} className={tabCls('impor')}>
                Impor File
              </button>
              <button type="button" onClick={() => setTab('ai')} className={tabCls('ai')}>
                Buat dengan AI
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4 flex-1">
              {/* ============ KETIK SENDIRI ============ */}
              {tab === 'ketik' && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">Pilih bentuk soal. Formulir isian langsung terbuka.</p>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onTambahManual('PG_SEDERHANA');
                        tutup();
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-4 py-3 rounded-xl flex items-center gap-2 min-h-12 text-left"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>
                        Pilihan Ganda (A-E)
                        <span className="block text-xs font-medium text-blue-100">Satu jawaban benar</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTambahManual('PGK_MCMA');
                        tutup();
                      }}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm px-4 py-3 rounded-xl flex items-center gap-2 min-h-12 text-left"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>
                        PG Kompleks (MCMA)
                        <span className="block text-xs font-medium text-purple-100">5 pernyataan, jawaban benar boleh lebih dari satu</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTambahManual('PGK_KATEGORI');
                        tutup();
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-4 py-3 rounded-xl flex items-center gap-2 min-h-12 text-left"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>
                        Benar / Salah
                        <span className="block text-xs font-medium text-emerald-100">3 pernyataan, tiap pernyataan Benar atau Salah</span>
                      </span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">
                    Punya banyak soal sekaligus? Pakai tab <strong>Impor File</strong>. Belum punya soal? Pakai tab <strong>Buat dengan AI</strong>.
                  </p>
                </div>
              )}

              {/* ============ IMPOR FILE ============ */}
              {tab === 'impor' && (
                <div className="space-y-4">
                  <label className="block border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/60 rounded-2xl p-5 text-center cursor-pointer">
                    <Upload className="w-7 h-7 mx-auto text-blue-600" />
                    <span className="block mt-2 font-bold text-sm text-slate-900">Pilih file soal</span>
                    <span className="block text-xs text-slate-600 mt-0.5">Word (.docx), Excel (.xlsx), atau Markdown (.md / .txt)</span>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".docx,.xlsx,.xls,.csv,.md,.markdown,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void prosesFile(f);
                      }}
                    />
                  </label>

                  <details className="group border border-slate-200 rounded-xl">
                    <summary className="px-3 py-2.5 text-sm font-bold text-slate-800 cursor-pointer min-h-11 flex items-center">
                      Atau tempel teks Markdown
                    </summary>
                    <div className="p-3 pt-0 space-y-2">
                      <textarea
                        value={teksTempel}
                        onChange={(e) => setTeksTempel(e.target.value)}
                        rows={6}
                        placeholder={'## Soal 1\nTipe: PG\nKunci: B\nSoal: ...\nA. ...\nB. ...'}
                        className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-sm bg-slate-50"
                      />
                      <button
                        type="button"
                        onClick={prosesTeks}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl min-h-11"
                      >
                        Baca Teks
                      </button>
                    </div>
                  </details>

                  {memproses && <p className="text-sm font-semibold text-blue-700">Membaca file...</p>}

                  {galat && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-900 flex gap-2">
                      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{galat}</span>
                    </div>
                  )}

                  {hasil && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 space-y-3">
                      <div className="flex gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-black text-emerald-900">
                            {hasil.soal.length} soal terbaca dari {sumber}
                          </p>
                          <p className="text-emerald-800">
                            PG {hitung('PG_SEDERHANA')} · MCMA {hitung('PGK_MCMA')} · Benar/Salah {hitung('PGK_KATEGORI')}
                          </p>
                        </div>
                      </div>

                      {hasil.peringatan.length > 0 && (
                        <details className="bg-amber-50 border border-amber-300 rounded-lg">
                          <summary className="px-3 py-2 text-sm font-bold text-amber-900 cursor-pointer min-h-10 flex items-center">
                            {hasil.peringatan.length} catatan perlu dicek
                          </summary>
                          <ul className="px-3 pb-2 space-y-1 text-xs text-amber-900 list-disc list-inside">
                            {hasil.peringatan.slice(0, 12).map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                            {hasil.peringatan.length > 12 && <li>dan {hasil.peringatan.length - 12} catatan lain.</li>}
                          </ul>
                        </details>
                      )}

                      <ol className="space-y-1 text-xs text-slate-700 bg-white rounded-lg border border-emerald-200 p-2.5">
                        {hasil.soal.slice(0, 3).map((s) => (
                          <li key={s.no} className="line-clamp-2">
                            <strong>{s.no}.</strong> [{labelTipe(s.tipeSoal)}, kunci {s.kunci}] {s.rumusanSoal}
                          </li>
                        ))}
                        {hasil.soal.length > 3 && <li className="text-slate-500">dan {hasil.soal.length - 3} soal lainnya</li>}
                      </ol>

                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => terapkan('tambah')}
                          className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl min-h-12"
                        >
                          Tambahkan {hasil.soal.length} soal ke daftar saya
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => terapkan('ganti')}
                            className="px-3 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm rounded-xl min-h-11"
                          >
                            Ganti semua soal
                          </button>
                          <button
                            type="button"
                            onClick={resetImpor}
                            className="px-3 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm rounded-xl min-h-11"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Template & petunjuk */}
                  <div className="space-y-2 pt-1">
                    <p className="text-sm font-black text-slate-900">Belum tahu formatnya? Unduh template</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button type="button" onClick={() => unduhTemplate('word')} className={tombolUnduh}>
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span>Word</span>
                      </button>
                      <button type="button" onClick={() => unduhTemplate('excel')} className={tombolUnduh}>
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                        <span>Excel</span>
                      </button>
                      <button type="button" onClick={() => unduhTemplate('markdown')} className={tombolUnduh}>
                        <Download className="w-4 h-4 text-slate-600" />
                        <span>Teks</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">Setiap template berisi petunjuk dan 3 contoh soal (PG, MCMA, Benar/Salah). Ganti isinya dengan soal Anda.</p>
                  </div>

                  <details className="border border-slate-200 rounded-xl">
                    <summary className="px-3 py-2.5 text-sm font-bold text-slate-800 cursor-pointer min-h-11 flex items-center">
                      Petunjuk format Markdown & Word
                    </summary>
                    <div className="p-3 pt-1 space-y-3">
                      <p className="text-xs text-slate-600">
                        Format Markdown dan Word sama: satu baris untuk satu isian. Di Word, ketik biasa tanpa tabel.
                      </p>
                      <dl className="space-y-1.5 text-xs">
                        {PETUNJUK_ISIAN.map((p) => (
                          <div key={p.isian} className="grid grid-cols-[6.5rem_1fr] gap-2">
                            <dt className="font-black text-slate-900">{p.isian}</dt>
                            <dd className="text-slate-700">{p.aturan}</dd>
                          </div>
                        ))}
                      </dl>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black text-slate-900">Contoh (3 bentuk soal)</span>
                          <button
                            type="button"
                            onClick={async () => {
                              if (await salinTeks(soalToMarkdown(CONTOH_SOAL))) {
                                setSalinContoh(true);
                                window.setTimeout(() => setSalinContoh(false), 2000);
                              }
                            }}
                            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1 min-h-9"
                          >
                            {salinContoh ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{salinContoh ? 'Tersalin' : 'Salin'}</span>
                          </button>
                        </div>
                        <pre className="max-h-56 overflow-auto p-2.5 bg-slate-900 text-sky-200 text-xs rounded-lg font-mono whitespace-pre-wrap">
                          {soalToMarkdown(CONTOH_SOAL)}
                        </pre>
                      </div>
                    </div>
                  </details>
                </div>
              )}

              {/* ============ BUAT DENGAN AI ============ */}
              {tab === 'ai' && (
                <div className="space-y-5">
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-slate-800 space-y-1">
                    <p className="font-black flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      Belum punya soal? Minta AI membuatkan.
                    </p>
                    <p>
                      Kami sarankan <strong>Claude AI</strong> (claude.ai) karena bisa membuat file Word dan Excel langsung. Ikuti 4 langkah di bawah, tidak perlu paham teknis.
                    </p>
                  </div>

                  <Langkah n={1} judul="Pilih bentuk hasil dari AI">
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          ['word', 'Word', 'Mudah dibaca dan diedit'],
                          ['excel', 'Excel', 'Berbentuk tabel'],
                          ['markdown', 'Teks', 'Tanpa file, tinggal salin'],
                        ] as [FormatKeluaranAI, string, string][]
                      ).map(([id, nama, ket]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setFormatAI(id)}
                          aria-pressed={formatAI === id}
                          className={`p-2.5 rounded-xl border-2 text-left min-h-16 ${
                            formatAI === id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <span className="block font-black text-sm text-slate-900">{nama}</span>
                          <span className="block text-[11px] leading-tight text-slate-600 mt-0.5">{ket}</span>
                        </button>
                      ))}
                    </div>
                  </Langkah>

                  <Langkah n={2} judul="Isi kebutuhan soal">
                    <div className="grid grid-cols-[1fr_5.5rem] gap-2">
                      <label className="text-xs font-bold text-slate-700">
                        Mata pelajaran
                        <input
                          type="text"
                          value={mapelAkhir}
                          onChange={(e) => setMapelEdit(e.target.value)}
                          placeholder="mis. Bahasa Inggris"
                          className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg text-sm font-normal"
                        />
                      </label>
                      <label className="text-xs font-bold text-slate-700">
                        Kelas
                        <input
                          type="text"
                          value={kelasAkhir}
                          onChange={(e) => setKelasEdit(e.target.value)}
                          placeholder="XI"
                          className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg text-sm font-normal"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-bold text-slate-700">
                      Materi / topik soal
                      <textarea
                        value={topik}
                        onChange={(e) => setTopik(e.target.value)}
                        rows={2}
                        placeholder="mis. Analytical Exposition: struktur teks dan ciri kebahasaan"
                        className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg text-sm font-normal"
                      />
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="text-xs font-bold text-slate-700">
                        Pilihan Ganda
                        <input
                          type="number"
                          min={0}
                          max={50}
                          inputMode="numeric"
                          value={nPG}
                          onChange={(e) => setNPG(angka(e.target.value))}
                          className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg text-sm font-bold"
                        />
                      </label>
                      <label className="text-xs font-bold text-slate-700">
                        PG Kompleks
                        <input
                          type="number"
                          min={0}
                          max={50}
                          inputMode="numeric"
                          value={nMcma}
                          onChange={(e) => setNMcma(angka(e.target.value))}
                          className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg text-sm font-bold"
                        />
                      </label>
                      <label className="text-xs font-bold text-slate-700">
                        Benar/Salah
                        <input
                          type="number"
                          min={0}
                          max={50}
                          inputMode="numeric"
                          value={nKat}
                          onChange={(e) => setNKat(angka(e.target.value))}
                          className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg text-sm font-bold"
                        />
                      </label>
                    </div>
                    <p className="text-xs text-slate-500">Total {nPG + nMcma + nKat} soal. Prompt di langkah 3 otomatis menyesuaikan isian ini.</p>
                  </Langkah>

                  <Langkah n={3} judul="Salin prompt, lalu buka Claude AI">
                    {butuhTemplate && (
                      <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-slate-800 space-y-2">
                        <p>
                          <strong>Unduh template ini dulu</strong>, lalu lampirkan ke Claude (tombol <strong>+</strong> atau ikon klip di kolom chat) sebelum menekan kirim. Template menunjukkan format yang benar kepada AI.
                        </p>
                        <button type="button" onClick={() => unduhTemplate(formatAI)} className={tombolUnduh + ' w-full'}>
                          <Download className="w-4 h-4" />
                          <span>Unduh template {formatAI === 'word' ? 'Word (.docx)' : 'Excel (.xlsx)'}</span>
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          if (await salinTeks(promptAI)) {
                            setPromptDisalin(true);
                            window.setTimeout(() => setPromptDisalin(false), 2500);
                          }
                        }}
                        className="px-3 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm rounded-xl flex items-center justify-center gap-1.5 min-h-12"
                      >
                        {promptDisalin ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{promptDisalin ? 'Prompt tersalin' : 'Salin Prompt'}</span>
                      </button>
                      <a
                        href={URL_CLAUDE_AI}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-3 bg-obsidian hover:bg-obsidian-panel text-white font-black text-sm rounded-xl flex items-center justify-center gap-1.5 min-h-12"
                      >
                        <ExternalLink className="w-4 h-4 text-sky" />
                        <span>Buka Claude AI</span>
                      </a>
                    </div>
                    <p className="text-xs text-slate-600">
                      Di Claude: {butuhTemplate ? 'lampirkan template, ' : ''}tempel prompt di kolom chat (tekan lama, lalu Tempel), lalu kirim.
                    </p>
                    <details className="border border-slate-200 rounded-lg">
                      <summary className="px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer min-h-10 flex items-center">Lihat isi prompt</summary>
                      <textarea
                        readOnly
                        value={promptAI}
                        rows={10}
                        onFocus={(e) => e.currentTarget.select()}
                        className="w-full p-2.5 border-t border-slate-200 bg-slate-50 font-mono text-xs"
                      />
                    </details>
                  </Langkah>

                  <Langkah n={4} judul="Ambil hasilnya, masukkan ke aplikasi">
                    <ol className="text-sm text-slate-700 space-y-1 list-decimal list-inside">
                      {formatAI === 'markdown' ? (
                        <li>Setelah Claude selesai, tekan tombol salin pada blok hasil.</li>
                      ) : (
                        <li>Setelah Claude selesai, tekan file hasilnya lalu pilih Unduh (Download).</li>
                      )}
                      <li>
                        Kembali ke sini, buka tab <strong>Impor File</strong>
                        {formatAI === 'markdown' ? ' dan tempel teksnya.' : ' dan pilih file tadi.'}
                      </li>
                      <li>Cek ringkasan hasilnya, lalu tekan <strong>Tambahkan soal ke daftar saya</strong>.</li>
                      <li>Baca ulang soal dan kuncinya. AI bisa salah, gurulah yang memastikan.</li>
                    </ol>
                    <button
                      type="button"
                      onClick={() => setTab('impor')}
                      className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 font-bold text-sm rounded-xl min-h-11"
                    >
                      Ke tab Impor File
                    </button>
                  </Langkah>

                  <div className="p-3 rounded-xl bg-slate-100 text-xs text-slate-700 space-y-1">
                    <p className="font-black text-slate-900">Kalau Claude tidak mengeluarkan file</p>
                    <p>
                      Aktifkan fitur pembuatan file di pengaturan Claude, atau balik ke Langkah 1 dan pilih <strong>Teks</strong>. Hasilnya berupa tulisan yang bisa disalin dan ditempel di tab Impor File.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
};
