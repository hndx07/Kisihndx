import React, { useState, useEffect, useRef } from 'react';
import { ActiveTab, CetakTab, IdentitasSekolahGuru, DataMasterItem, DataSoalItem, KartuSoalValidation } from './types';
import { defaultIdentitas, defaultMasterList, defaultSoalList } from './data/defaultData';
import { BerandaView } from './components/BerandaView';
import { IdentitasGuruView } from './components/IdentitasGuruView';
import { DataMasterView } from './components/DataMasterView';
import { DataSoalView } from './components/DataSoalView';
import { CetakView } from './components/CetakView';
import { IntegratedUploadModal } from './components/IntegratedUploadModal';
import { DeepLearningAnalyzerModal } from './components/DeepLearningAnalyzerModal';
import { DonasiView } from './components/DonasiView';
import { AppFooter } from './components/AppFooter';
import { AppLogo } from './components/Logos';
import { FileSpreadsheet, Sparkles, Home, UserCheck, Database, HelpCircle, Printer, Check } from 'lucide-react';

const NAV: { id: ActiveTab; label: string; step?: number; icon: React.ElementType }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'identitas', label: 'Identitas', step: 1, icon: UserCheck },
  { id: 'master', label: 'Data Master', step: 2, icon: Database },
  { id: 'soal', label: 'Data Soal', step: 3, icon: HelpCircle },
  { id: 'cetak', label: 'Cetak', step: 4, icon: Printer },
];

function muatLokal<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

// Pengguna lama mungkin menyimpan identitas bawaan versi lama (SMK Muhammadiyah Bawang) tanpa pernah mengubahnya.
// Data itu dikosongkan; data yang sudah diubah/diisi sendiri oleh guru tidak disentuh.
const identitasBawaanLamaUtuh = (i: Partial<IdentitasSekolahGuru>) =>
  i.namaSekolah === 'SMK MUHAMMADIYAH BAWANG' &&
  i.kepalaSekolah === 'Imam Pamungkas, S.Pd., M.Si.' &&
  i.penyusun === 'Hendra Setiawan, S.Pd.' &&
  i.mataPelajaran === 'Bahasa Inggris';

function muatIdentitas(): IdentitasSekolahGuru {
  const saved = muatLokal<IdentitasSekolahGuru>('kumer_identitas', defaultIdentitas);
  return identitasBawaanLamaUtuh(saved) ? defaultIdentitas : { ...defaultIdentitas, ...saved };
}

export function App() {
  const [identitas, setIdentitas] = useState<IdentitasSekolahGuru>(muatIdentitas);
  const [masterList, setMasterList] = useState<DataMasterItem[]>(() => muatLokal('kumer_masterList', defaultMasterList));
  const [soalList, setSoalList] = useState<DataSoalItem[]>(() => muatLokal('kumer_soalList', defaultSoalList));
  const [validationData, setValidationData] = useState<KartuSoalValidation>(() => muatLokal('kumer_validationData', {}));

  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    typeof window !== 'undefined' && window.location.hash === '#donasi' ? 'donasi' : 'beranda'
  );
  const [cetakTab, setCetakTab] = useState<CetakTab>('naskah');
  const [currentSoalNo, setCurrentSoalNo] = useState<number>(1);
  const [isImporOpen, setIsImporOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const showNotification = (msg: string) => {
    setNotification(msg);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setNotification(null), 3000);
  };

  // Simpan otomatis ke browser (aman bila penyimpanan penuh, mis. banyak gambar)
  const simpanLokal = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showNotification('Penyimpanan browser penuh. Hapus gambar yang tidak perlu atau perkecil ukurannya.');
    }
  };
  useEffect(() => { simpanLokal('kumer_identitas', identitas); }, [identitas]);
  useEffect(() => { simpanLokal('kumer_masterList', masterList); }, [masterList]);
  useEffect(() => { simpanLokal('kumer_soalList', soalList); }, [soalList]);
  useEffect(() => { simpanLokal('kumer_validationData', validationData); }, [validationData]);

  // Pindah halaman selalu mulai dari atas
  const pindah = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', tab === 'donasi' ? '#donasi' : window.location.pathname + window.location.search);
    window.scrollTo({ top: 0 });
  };

  // Tautan langsung ke halaman donasi (#donasi) tetap berfungsi saat hash berubah
  useEffect(() => {
    const onHash = () => setActiveTab((prev) => (window.location.hash === '#donasi' ? 'donasi' : prev === 'donasi' ? 'beranda' : prev));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handleDataLoaded = (data: {
    identitas?: Partial<IdentitasSekolahGuru>;
    masterList?: DataMasterItem[];
    soalList?: DataSoalItem[];
  }) => {
    if (data.identitas) setIdentitas((prev) => ({ ...prev, ...data.identitas }));
    if (data.masterList && data.masterList.length > 0) setMasterList(data.masterList);
    if (data.soalList && data.soalList.length > 0) setSoalList(data.soalList);
    showNotification('Data berhasil diimpor dan diterapkan.');
  };

  const handleUpdateMasterList = (list: DataMasterItem[]) => {
    setMasterList(list);
    showNotification('Data Master tersimpan.');
  };

  const handleUpdateSoalList = (list: DataSoalItem[]) => {
    setSoalList(list);
    showNotification('Data Soal tersimpan.');
  };

  const handleUpdateValidation = (no: number, val: Partial<KartuSoalValidation[number]>) => {
    setValidationData((prev) => ({ ...prev, [no]: { ...(prev[no] || {}), ...val } }));
  };

  const handleReset = () => {
    if (window.confirm('Kosongkan identitas dan kembalikan Data Master & Data Soal ke contoh (50 soal)? Data yang Anda isi akan hilang.')) {
      setIdentitas(defaultIdentitas);
      setMasterList(defaultMasterList);
      setSoalList(defaultSoalList);
      setValidationData({});
      showNotification('Identitas dikosongkan, soal dikembalikan ke contoh.');
    }
  };

  const handleAddGeneratedQuestion = (newMaster: DataMasterItem, newSoal: DataSoalItem) => {
    setMasterList((prev) => [...prev, newMaster]);
    setSoalList((prev) => [...prev, newSoal]);
    showNotification(`Soal No. ${newSoal.no} ditambahkan.`);
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col text-slate-900 font-sans antialiased">
      {/* Header: satu baris judul + dua aksi global, lalu navigasi (desktop) */}
      <header className="print:hidden bg-obsidian text-white sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <button onClick={() => pindah('beranda')} className="text-left min-w-0 flex items-center gap-2.5" aria-label="Ke Beranda">
            <AppLogo size={36} className="shrink-0" />
            <span className="min-w-0">
              <span className="block font-black text-sm sm:text-base leading-tight truncate">Kisi-Kisi & Kartu Soal</span>
              <span className="block text-[11px] sm:text-xs text-slate-400 truncate font-mono">
                Untuk guru SD · SMP · SMA/SMK/MA
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsImporOpen(true)}
              className="bg-sky hover:bg-sky-300 text-obsidian font-bold text-xs sm:text-sm px-3 py-2 rounded-lg flex items-center gap-1.5 min-h-10"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Impor/Ekspor</span>
            </button>
            <button
              onClick={() => setIsAiOpen(true)}
              className="border border-white/30 hover:bg-white/10 text-white font-bold text-xs sm:text-sm px-3 py-2 rounded-lg flex items-center gap-1.5 min-h-10"
            >
              <Sparkles className="w-4 h-4 text-sky" />
              <span>Asisten AI</span>
            </button>
          </div>
        </div>

        {/* Navigasi desktop/tablet */}
        <nav aria-label="Menu utama" className="hidden md:block bg-obsidian-panel border-t border-white/10">
          <div className="max-w-5xl mx-auto px-4 flex items-center gap-1 py-1.5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const aktif = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => pindah(item.id)}
                  aria-current={aktif ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    aktif ? 'bg-sky text-obsidian font-black' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {item.step ? (
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${
                        aktif ? 'bg-obsidian text-sky' : 'bg-white/15 text-white'
                      }`}
                    >
                      {item.step}
                    </span>
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Notifikasi */}
      {notification && (
        <div
          role="status"
          className="print:hidden fixed z-50 left-3 right-3 bottom-20 md:bottom-5 md:left-auto md:right-5 md:max-w-sm bg-obsidian text-white px-4 py-3 rounded-xl shadow-xl border border-white/10 text-sm flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-sky shrink-0" />
          <span className="font-semibold">{notification}</span>
        </div>
      )}

      {/* Konten */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-3 sm:p-5 pb-28 md:pb-8 print:p-0 print:pb-0">
        {activeTab === 'beranda' && (
          <BerandaView
            identitas={identitas}
            masterList={masterList}
            soalList={soalList}
            onNavigate={pindah}
            onOpenImpor={() => setIsImporOpen(true)}
            onReset={handleReset}
          />
        )}
        {activeTab === 'identitas' && (
          <IdentitasGuruView
            identitas={identitas}
            onUpdateIdentitas={(u) => setIdentitas((prev) => ({ ...prev, ...u }))}
          />
        )}
        {activeTab === 'master' && (
          <DataMasterView masterList={masterList} onUpdateMasterList={handleUpdateMasterList} />
        )}
        {activeTab === 'soal' && (
          <DataSoalView
            soalList={soalList}
            onUpdateSoalList={handleUpdateSoalList}
            mapel={identitas.mataPelajaran}
            kelas={identitas.kelas}
            jenjang={identitas.jenjangSekolah}
          />
        )}
        {activeTab === 'donasi' && <DonasiView onBack={() => pindah('beranda')} />}
        {activeTab === 'cetak' && (
          <CetakView
            tab={cetakTab}
            onChangeTab={setCetakTab}
            identitas={identitas}
            masterList={masterList}
            soalList={soalList}
            currentSoalNo={currentSoalNo}
            onSelectSoalNo={setCurrentSoalNo}
            validationData={validationData}
            onUpdateValidation={handleUpdateValidation}
          />
        )}
      </main>

      <AppFooter onOpenDonasi={() => pindah('donasi')} />

      {/* Navigasi bawah (ponsel) */}
      <nav
        aria-label="Menu utama"
        className="print:hidden md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-line shadow-[0_-2px_8px_rgba(0,0,0,0.06)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="grid grid-cols-5">
          {NAV.map((item) => {
            const Icon = item.icon;
            const aktif = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => pindah(item.id)}
                aria-current={aktif ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 min-h-16 text-[11px] font-bold ${
                  aktif ? 'text-blue-600 bg-blue-50 border-t-2 border-blue-600' : 'text-slate-600 border-t-2 border-transparent'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="leading-tight">{item.step ? `${item.step}. ${item.label}` : item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <IntegratedUploadModal
        isOpen={isImporOpen}
        onClose={() => setIsImporOpen(false)}
        identitas={identitas}
        masterList={masterList}
        soalList={soalList}
        onDataLoaded={handleDataLoaded}
      />

      <DeepLearningAnalyzerModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        masterList={masterList}
        soalList={soalList}
        mataPelajaran={identitas.mataPelajaran}
        kelas={identitas.kelas}
        jenjangSekolah={identitas.jenjangSekolah}
        onAddGeneratedQuestion={handleAddGeneratedQuestion}
      />
    </div>
  );
}

export default App;
