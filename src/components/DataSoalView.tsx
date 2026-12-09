import React, { useState, useEffect, useRef } from 'react';
import { DataSoalItem, TipePilihanGanda, MediaType } from '../types';
import { MediaStimulusRenderer } from './MediaStimulusRenderer';
import { Search, Plus, Trash2, Edit3, Check, Image as ImageIcon, Upload } from 'lucide-react';

interface DataSoalViewProps {
  soalList: DataSoalItem[];
  onUpdateSoalList: (newList: DataSoalItem[]) => void;
}

export const DataSoalView: React.FC<DataSoalViewProps> = ({ soalList, onUpdateSoalList }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterKunci, setFilterKunci] = useState<string>('ALL');
  const [editingNo, setEditingNo] = useState<number | null>(null);
  const [editBuffer, setEditBuffer] = useState<Partial<DataSoalItem>>({});
  const editorRef = useRef<HTMLDivElement | null>(null);

  // Saat Edit ditekan, layar langsung menuju formulir (tidak perlu menggulir sendiri)
  useEffect(() => {
    if (editingNo !== null) editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [editingNo]);

  const filteredSoal = soalList.filter(s => {
    const sType = s.tipeSoal || 'PG_SEDERHANA';
    const matchesType = filterType === 'ALL' || sType === filterType;

    const matchesSearch = 
      s.rumusanSoal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.pilihanA.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.pilihanB.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.pilihanC.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.pilihanD && s.pilihanD.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (s.pilihanE && s.pilihanE.toLowerCase().includes(searchTerm.toLowerCase())) ||
      s.no.toString() === searchTerm.trim() ||
      s.kunci.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesKunci = filterKunci === 'ALL' || s.kunci.includes(filterKunci);

    return matchesType && matchesSearch && matchesKunci;
  });

  const countSederhana = soalList.filter(s => (!s.tipeSoal || s.tipeSoal === 'PG_SEDERHANA')).length;
  const countMcma = soalList.filter(s => s.tipeSoal === 'PGK_MCMA').length;
  const countKategori = soalList.filter(s => s.tipeSoal === 'PGK_KATEGORI').length;

  const handleStartEdit = (item: DataSoalItem) => {
    setEditingNo(item.no);
    setEditBuffer({ 
      ...item,
      tipeSoal: item.tipeSoal || 'PG_SEDERHANA',
      kategoriLabel1: item.kategoriLabel1 || 'Benar',
      kategoriLabel2: item.kategoriLabel2 || 'Salah',
    });
  };

  const handleSaveEdit = (no: number) => {
    const updated = soalList.map(item => {
      if (item.no === no) {
        const tipeMedia = editBuffer.mediaType || 'none';
        return { 
          ...item, 
          ...editBuffer,
          tipeSoal: editBuffer.tipeSoal || item.tipeSoal || 'PG_SEDERHANA',
          mediaType: tipeMedia,
          mediaUrl: tipeMedia === 'none' ? undefined : editBuffer.mediaUrl?.trim() || undefined,
          embedCode: tipeMedia === 'none' ? undefined : editBuffer.embedCode?.trim() || undefined,
          mediaCaption: tipeMedia === 'none' ? undefined : editBuffer.mediaCaption?.trim() || undefined,
        } as DataSoalItem;
      }
      return item;
    });
    onUpdateSoalList(updated);
    setEditingNo(null);
    setEditBuffer({});
  };

  const handleAddQuestion = (type: TipePilihanGanda = 'PG_SEDERHANA') => {
    const nextNo = soalList.length > 0 ? Math.max(...soalList.map(s => s.no)) + 1 : 1;
    let newItem: DataSoalItem;

    if (type === 'PGK_MCMA') {
      newItem = {
        no: nextNo,
        tipeSoal: 'PGK_MCMA',
        kunci: 'A, C, D',
        rumusanSoal: 'Tuliskan stimulus & pertanyaan MCMA di sini... (Pilihlah jawaban yang benar! Jawaban dapat lebih dari satu dari lima pernyataan berikut):',
        pilihanA: 'Pernyataan 1 yang dapat dipilih murid',
        pilihanB: 'Pernyataan 2 yang dapat dipilih murid',
        pilihanC: 'Pernyataan 3 yang dapat dipilih murid',
        pilihanD: 'Pernyataan 4 yang dapat dipilih murid',
        pilihanE: 'Pernyataan 5 yang dapat dipilih murid',
        skor: 3,
        pembahasan: 'Pembahasan kunci kombinasi multi-jawaban benar.'
      };
    } else if (type === 'PGK_KATEGORI') {
      newItem = {
        no: nextNo,
        tipeSoal: 'PGK_KATEGORI',
        kunci: 'Benar, Salah, Benar',
        rumusanSoal: 'Tuliskan stimulus bacaan di sini...\nTentukan kategori Benar atau Salah untuk masing-masing pernyataan berikut berdasarkan informasi di atas:',
        pilihanA: 'Pernyataan 1 untuk dianalisis kategori kebenarannya',
        pilihanB: 'Pernyataan 2 untuk dianalisis kategori kebenarannya',
        pilihanC: 'Pernyataan 3 untuk dianalisis kategori kebenarannya',
        pilihanD: '-',
        pilihanE: '-',
        kategoriLabel1: 'Benar',
        kategoriLabel2: 'Salah',
        skor: 3,
        pembahasan: 'P1: Benar. P2: Salah. P3: Benar.'
      };
    } else {
      newItem = {
        no: nextNo,
        tipeSoal: 'PG_SEDERHANA',
        kunci: 'A',
        rumusanSoal: 'Tuliskan rumusan butir soal pilihan ganda sederhana di sini...',
        pilihanA: 'Pilihan jawaban A',
        pilihanB: 'Pilihan jawaban B',
        pilihanC: 'Pilihan jawaban C',
        pilihanD: 'Pilihan jawaban D',
        pilihanE: 'Pilihan jawaban E',
        skor: 2,
        pembahasan: 'Pembahasan dan argumen kunci jawaban.'
      };
    }

    setSearchTerm('');
    setFilterType('ALL');
    onUpdateSoalList([...soalList, newItem]);
    handleStartEdit(newItem);
  };

  const handleDeleteQuestion = (no: number) => {
    if (!window.confirm(`Hapus butir soal No. ${no}?`)) return;
    const updated = soalList.filter(s => s.no !== no).map((s, idx) => ({ ...s, no: idx + 1 }));
    onUpdateSoalList(updated);
  };

  // Helper for toggling MCMA option keys
  const toggleMcmaKey = (option: string) => {
    const currentKeys = (editBuffer.kunci || '')
      .split(',')
      .map(k => k.trim().toUpperCase())
      .filter(Boolean);
    
    let newKeys: string[];
    if (currentKeys.includes(option)) {
      newKeys = currentKeys.filter(k => k !== option);
    } else {
      newKeys = [...currentKeys, option].sort();
    }
    setEditBuffer({ ...editBuffer, kunci: newKeys.join(', ') || 'A' });
  };

  // Helper for updating Kategori statement key (index 0, 1, 2)
  const updateKategoriKey = (statementIndex: number, value: string) => {
    let parts = (editBuffer.kunci || 'Benar, Benar, Benar')
      .split(',')
      .map(p => p.trim());
    
    while (parts.length < 3) parts.push('Benar');
    parts[statementIndex] = value;
    setEditBuffer({ ...editBuffer, kunci: parts.join(', ') });
  };

  // Gambar dari perangkat: diperkecil lalu disimpan di browser sebagai data URL
  const handleUploadGambar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.alert('File harus berupa gambar (png, jpg, webp, svg, gif).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxSide = 1000;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const png = file.type === 'image/png' || file.type === 'image/svg+xml' || file.type === 'image/gif';
        if (!png) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setEditBuffer((prev) => ({
          ...prev,
          mediaType: 'image',
          embedCode: '',
          mediaUrl: canvas.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85),
          mediaCaption: prev.mediaCaption || `Gambar ${editingNo ?? ''}`.trim(),
        }));
      };
      img.onerror = () => window.alert('Gambar tidak bisa dibaca.');
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const editorPanel = (
    <div ref={editorRef} className="scroll-mt-32 bg-amber-50/80 border-2 border-amber-400 rounded-2xl p-3 sm:p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-amber-200">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-500 text-white font-black flex items-center justify-center text-sm">
                {editingNo}
              </span>
              <h3 className="font-black text-slate-900 text-sm">
                Edit Butir Soal No. {editingNo}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-600">Bentuk Soal:</span>
              <select
                value={editBuffer.tipeSoal || 'PG_SEDERHANA'}
                onChange={(e) => {
                  const newType = e.target.value as TipePilihanGanda;
                  let newKey = editBuffer.kunci || 'A';
                  if (newType === 'PGK_MCMA' && !newKey.includes(',')) {
                    newKey = 'A, C, D';
                  } else if (newType === 'PGK_KATEGORI' && !newKey.includes('Benar') && !newKey.includes('Salah')) {
                    newKey = 'Benar, Salah, Benar';
                  } else if (newType === 'PG_SEDERHANA' && newKey.length > 1) {
                    newKey = 'A';
                  }
                  setEditBuffer({ 
                    ...editBuffer, 
                    tipeSoal: newType, 
                    kunci: newKey,
                    skor: newType === 'PG_SEDERHANA' ? 2 : 3
                  });
                }}
                className="px-2.5 py-1 bg-white border-2 border-amber-400 rounded-lg font-black text-slate-800 text-sm"
              >
                <option value="PG_SEDERHANA">Pilihan Ganda Sederhana (Option A - E)</option>
                <option value="PGK_MCMA">Pilihan Ganda Kompleks MCMA (5 Pernyataan)</option>
                <option value="PGK_KATEGORI">Pilihan Ganda Kompleks Kategori (3 Pernyataan)</option>
              </select>
            </div>
          </div>

          {/* Form fields adapted by type */}
          <div className="space-y-3 text-sm">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Rumusan Butir Soal / Stimulus:
              </label>
              <textarea
                rows={3}
                value={editBuffer.rumusanSoal || ''}
                onChange={(e) => setEditBuffer({ ...editBuffer, rumusanSoal: e.target.value })}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-800"
                placeholder="Tuliskan teks stimulus bacaan dan rumusan pertanyaan..."
              />
            </div>

            {/* Type 1: PG Sederhana (A - E) */}
            {(!editBuffer.tipeSoal || editBuffer.tipeSoal === 'PG_SEDERHANA') && (
              <div className="space-y-2 p-3 bg-white rounded-lg border border-slate-200">
                <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-100">
                  <span className="font-bold text-slate-800">Pilihan Jawaban (A sampai E):</span>
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-500 font-semibold">Pilih Kunci:</span>
                    <div className="flex items-center gap-1">
                      {['A', 'B', 'C', 'D', 'E'].map(k => (
                        <button
                          type="button"
                          key={k}
                          onClick={() => setEditBuffer({ ...editBuffer, kunci: k })}
                          className={`w-10 h-10 rounded-lg font-black text-base transition-colors ${
                            editBuffer.kunci === k
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 font-black text-slate-700">A.</span>
                    <input
                      type="text"
                      value={editBuffer.pilihanA || ''}
                      onChange={(e) => setEditBuffer({ ...editBuffer, pilihanA: e.target.value })}
                      className="flex-1 p-2.5 border border-slate-300 rounded text-sm"
                      placeholder="Pilihan A"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 font-black text-slate-700">B.</span>
                    <input
                      type="text"
                      value={editBuffer.pilihanB || ''}
                      onChange={(e) => setEditBuffer({ ...editBuffer, pilihanB: e.target.value })}
                      className="flex-1 p-2.5 border border-slate-300 rounded text-sm"
                      placeholder="Pilihan B"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 font-black text-slate-700">C.</span>
                    <input
                      type="text"
                      value={editBuffer.pilihanC || ''}
                      onChange={(e) => setEditBuffer({ ...editBuffer, pilihanC: e.target.value })}
                      className="flex-1 p-2.5 border border-slate-300 rounded text-sm"
                      placeholder="Pilihan C"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 font-black text-slate-700">D.</span>
                    <input
                      type="text"
                      value={editBuffer.pilihanD || ''}
                      onChange={(e) => setEditBuffer({ ...editBuffer, pilihanD: e.target.value })}
                      className="flex-1 p-2.5 border border-slate-300 rounded text-sm"
                      placeholder="Pilihan D"
                    />
                  </div>
                  <div className="flex items-center gap-2 md:col-span-2">
                    <span className="w-5 font-black text-slate-700">E.</span>
                    <input
                      type="text"
                      value={editBuffer.pilihanE || ''}
                      onChange={(e) => setEditBuffer({ ...editBuffer, pilihanE: e.target.value })}
                      className="flex-1 p-2.5 border border-slate-300 rounded text-sm"
                      placeholder="Pilihan E"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Type 2: PGK MCMA (5 Pernyataan) */}
            {editBuffer.tipeSoal === 'PGK_MCMA' && (
              <div className="space-y-2 p-3 bg-purple-50/60 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between pb-1 mb-1 border-b border-purple-200">
                  <span className="font-bold text-purple-950">
                    Lima Pernyataan (Centang kotak sebagai kunci jawaban benar):
                  </span>
                  <span className="text-[11px] font-bold text-purple-700">
                    Kunci Aktif: <strong className="px-2 py-0.5 bg-purple-200 rounded">{editBuffer.kunci}</strong>
                  </span>
                </div>

                {[
                  { key: 'A', field: 'pilihanA', label: 'Pernyataan 1 (A)' },
                  { key: 'B', field: 'pilihanB', label: 'Pernyataan 2 (B)' },
                  { key: 'C', field: 'pilihanC', label: 'Pernyataan 3 (C)' },
                  { key: 'D', field: 'pilihanD', label: 'Pernyataan 4 (D)' },
                  { key: 'E', field: 'pilihanE', label: 'Pernyataan 5 (E)' },
                ].map(({ key, field, label }) => {
                  const isChecked = (editBuffer.kunci || '').toUpperCase().includes(key);
                  return (
                    <div key={key} className="flex items-center gap-2.5 bg-white p-2 rounded-lg border border-purple-100">
                      <button
                        type="button"
                        onClick={() => toggleMcmaKey(key)}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-base cursor-pointer transition-colors ${
                          isChecked 
                            ? 'bg-purple-600 text-white shadow-2xs' 
                            : 'bg-slate-100 border border-slate-300 text-slate-400 hover:bg-slate-200'
                        }`}
                       
                      >
                        {isChecked ? '✓' : ''}
                      </button>
                      <span className="font-bold text-slate-700 w-28 shrink-0">{label}:</span>
                      <input
                        type="text"
                        value={(editBuffer as any)[field] || ''}
                        onChange={(e) => setEditBuffer({ ...editBuffer, [field]: e.target.value })}
                        className="flex-1 p-1 bg-transparent border-b border-slate-300 focus:border-purple-600 text-sm"
                        placeholder={`Tuliskan teks ${label}...`}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Type 3: PGK Kategori (3 Pernyataan) */}
            {editBuffer.tipeSoal === 'PGK_KATEGORI' && (
              <div className="space-y-3 p-3 bg-emerald-50/60 rounded-lg border border-emerald-200">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-emerald-200">
                  <span className="font-bold text-emerald-950">
                    Tiga Pernyataan Kategori (Tentukan respon Benar/Salah):
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-600 font-medium">Label Kategori:</span>
                    <input
                      type="text"
                      value={editBuffer.kategoriLabel1 || 'Benar'}
                      onChange={(e) => setEditBuffer({ ...editBuffer, kategoriLabel1: e.target.value })}
                      className="w-16 p-1 text-center bg-white border border-emerald-300 rounded font-bold text-emerald-800"
                    />
                    <span>/</span>
                    <input
                      type="text"
                      value={editBuffer.kategoriLabel2 || 'Salah'}
                      onChange={(e) => setEditBuffer({ ...editBuffer, kategoriLabel2: e.target.value })}
                      className="w-16 p-1 text-center bg-white border border-emerald-300 rounded font-bold text-rose-800"
                    />
                  </div>
                </div>

                {[
                  { idx: 0, field: 'pilihanA', label: 'Pernyataan 1' },
                  { idx: 1, field: 'pilihanB', label: 'Pernyataan 2' },
                  { idx: 2, field: 'pilihanC', label: 'Pernyataan 3' },
                ].map(({ idx, field, label }) => {
                  const currentParts = (editBuffer.kunci || 'Benar, Benar, Benar').split(',').map(p => p.trim());
                  const currentVal = currentParts[idx] || editBuffer.kategoriLabel1 || 'Benar';
                  const label1 = editBuffer.kategoriLabel1 || 'Benar';
                  const label2 = editBuffer.kategoriLabel2 || 'Salah';

                  return (
                    <div key={idx} className="flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-lg border border-emerald-100">
                      <span className="font-bold text-slate-800 w-24 shrink-0">{label}:</span>
                      <input
                        type="text"
                        value={(editBuffer as any)[field] || ''}
                        onChange={(e) => setEditBuffer({ ...editBuffer, [field]: e.target.value })}
                        className="flex-1 min-w-[200px] p-1 border border-slate-300 rounded text-sm"
                        placeholder={`Tuliskan ${label}...`}
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateKategoriKey(idx, label1)}
                          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                            currentVal === label1 
                              ? 'bg-emerald-600 text-white shadow-2xs' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {label1}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateKategoriKey(idx, label2)}
                          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                            currentVal === label2 
                              ? 'bg-rose-600 text-white shadow-2xs' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {label2}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Media: satu tempat untuk gambar, audio, video, dan embed */}
            <div className="p-3.5 bg-sky-50/80 border border-sky-300 rounded-xl space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-sky-200">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                <span className="font-extrabold text-sm text-slate-900">Gambar / Audio / Video (opsional)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Jenis media:</label>
                  <select
                    value={editBuffer.mediaType || 'none'}
                    onChange={(e) => setEditBuffer({ ...editBuffer, mediaType: e.target.value as MediaType })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-bold text-sm"
                  >
                    <option value="none">Tanpa media</option>
                    <option value="image">Gambar</option>
                    <option value="audio">Audio (MP3)</option>
                    <option value="video">Video (YouTube / MP4)</option>
                    <option value="embed">Kode embed (lanjutan)</option>
                  </select>
                </div>
                {editBuffer.mediaType && editBuffer.mediaType !== 'none' && (
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Keterangan (opsional):</label>
                    <input
                      type="text"
                      value={editBuffer.mediaCaption || ''}
                      onChange={(e) => setEditBuffer({ ...editBuffer, mediaCaption: e.target.value })}
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm"
                      placeholder="Contoh: Gambar 1. Denah lokasi"
                    />
                  </div>
                )}
              </div>

              {editBuffer.mediaType === 'image' && (
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl cursor-pointer min-h-11">
                    <Upload className="w-4 h-4" />
                    <span>Pilih gambar dari perangkat</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadGambar} />
                  </label>
                  <p className="text-xs text-slate-600">Atau tempel alamat (URL) gambar di bawah.</p>
                </div>
              )}

              {(editBuffer.mediaType === 'image' || editBuffer.mediaType === 'audio' || editBuffer.mediaType === 'video') && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {editBuffer.mediaType === 'image' ? 'Alamat (URL) gambar:' : editBuffer.mediaType === 'audio' ? 'Alamat (URL) file audio:' : 'Link YouTube atau file video:'}
                  </label>
                  <input
                    type="text"
                    value={editBuffer.mediaUrl && editBuffer.mediaUrl.startsWith('data:') ? '(gambar dari perangkat)' : editBuffer.mediaUrl || ''}
                    readOnly={!!editBuffer.mediaUrl && editBuffer.mediaUrl.startsWith('data:')}
                    onChange={(e) => setEditBuffer({ ...editBuffer, mediaUrl: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm font-mono"
                    placeholder="https://..."
                  />
                  {editBuffer.mediaUrl && editBuffer.mediaUrl.startsWith('data:') && (
                    <button
                      type="button"
                      onClick={() => setEditBuffer({ ...editBuffer, mediaUrl: '' })}
                      className="mt-2 px-3 py-2 bg-white border border-rose-300 text-rose-700 font-bold text-sm rounded-lg min-h-10"
                    >
                      Hapus gambar ini
                    </button>
                  )}
                </div>
              )}

              {editBuffer.mediaType && editBuffer.mediaType !== 'none' && (editBuffer.mediaType === 'embed' || !!editBuffer.embedCode) && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kode embed (iframe, img, audio, video):</label>
                  <textarea
                    rows={4}
                    value={editBuffer.embedCode || ''}
                    onChange={(e) => setEditBuffer({ ...editBuffer, embedCode: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 text-sky-300 font-mono text-sm rounded-lg border border-slate-700"
                    placeholder="<iframe src=...></iframe>"
                  />
                </div>
              )}

              {(editBuffer.mediaUrl || editBuffer.embedCode) && editBuffer.mediaType && editBuffer.mediaType !== 'none' && (
                <div className="bg-white p-3 rounded-lg border border-sky-200">
                  <div className="text-sm font-extrabold text-slate-700 mb-1">Pratinjau:</div>
                  <MediaStimulusRenderer soal={{ ...(editBuffer as DataSoalItem), no: editingNo || 1 }} />
                </div>
              )}
            </div>

            {/* Bottom metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Skor Bobot Butir Soal:</label>
                <input
                  type="number"
                  value={editBuffer.skor ?? 2}
                  onChange={(e) => setEditBuffer({ ...editBuffer, skor: parseInt(e.target.value, 10) || 2 })}
                  className="w-28 p-2.5 bg-white border border-slate-300 rounded text-sm font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Pembahasan & Penjelasan Kunci:</label>
                <input
                  type="text"
                  value={editBuffer.pembahasan || ''}
                  onChange={(e) => setEditBuffer({ ...editBuffer, pembahasan: e.target.value })}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded text-sm"
                  placeholder="Keterangan pembahasan atau rujukan materi..."
                />
              </div>
            </div>

            <div className="sticky bottom-20 md:bottom-3 z-10 flex items-center justify-end gap-2 p-2 bg-amber-100/95 border border-amber-300 rounded-xl backdrop-blur-xs">
              <button
                type="button"
                onClick={() => {
                  setEditingNo(null);
                  setEditBuffer({});
                }}
                className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 font-bold text-sm rounded-xl min-h-11"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleSaveEdit(editingNo as number)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl flex items-center gap-1.5 min-h-11"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Soal</span>
              </button>
            </div>
          </div>
        </div>
  );

  return (
    <div className="space-y-4">
      {/* Judul + tombol tambah soal */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-black text-slate-900">3. Data Soal</h1>
          <p className="text-sm text-slate-600">
            {soalList.length} butir soal. Tekan <strong>Edit</strong> untuk mengubah soal, kunci, atau menambah gambar/audio/video.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-3">
        <p className="text-sm font-bold text-slate-700 mb-2">Tambah soal baru:</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onClick={() => handleAddQuestion('PG_SEDERHANA')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 min-h-11">
            <Plus className="w-4 h-4" />
            <span>Pilihan Ganda (A-E)</span>
          </button>
          <button onClick={() => handleAddQuestion('PGK_MCMA')} className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 min-h-11">
            <Plus className="w-4 h-4" />
            <span>PG Kompleks (MCMA)</span>
          </button>
          <button onClick={() => handleAddQuestion('PGK_KATEGORI')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 min-h-11">
            <Plus className="w-4 h-4" />
            <span>Benar / Salah</span>
          </button>
        </div>
      </div>

      {/* Cari & saring */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Cari soal, pilihan jawaban, atau nomor"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          aria-label="Filter bentuk soal"
          className="px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 sm:w-64"
        >
          <option value="ALL">Semua bentuk ({soalList.length})</option>
          <option value="PG_SEDERHANA">Pilihan Ganda A-E ({countSederhana})</option>
          <option value="PGK_MCMA">PG Kompleks MCMA ({countMcma})</option>
          <option value="PGK_KATEGORI">Benar / Salah ({countKategori})</option>
        </select>
      </div>

      {/* Daftar soal */}
      <p className="text-xs text-slate-500">Menampilkan {filteredSoal.length} dari {soalList.length} soal</p>
      <div className="space-y-3">
        {filteredSoal.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-sm text-slate-500">
            Tidak ada soal yang cocok.
          </div>
        )}
        {filteredSoal.map((item) => {
          if (editingNo === item.no) return <React.Fragment key={item.no}>{editorPanel}</React.Fragment>;

          const isMcma = item.tipeSoal === 'PGK_MCMA';
          const isKategori = item.tipeSoal === 'PGK_KATEGORI';
          const hasMedia = item.mediaType && item.mediaType !== 'none' && (item.mediaUrl || item.embedCode);
          const opsi = [
            ['A', item.pilihanA],
            ['B', item.pilihanB],
            ['C', item.pilihanC],
            ['D', item.pilihanD],
            ['E', item.pilihanE],
          ].filter(([, t]) => t && t !== '-') as [string, string][];
          const jenisMedia =
            item.mediaType === 'image' ? 'Gambar' : item.mediaType === 'audio' ? 'Audio' : item.mediaType === 'video' ? 'Video' : 'Embed';

          return (
            <article key={item.no} className="bg-white border border-line rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-lg bg-slate-100 text-slate-800 font-black flex items-center justify-center shrink-0">
                  {item.no}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold mb-1.5">
                    <span className={`px-2 py-0.5 rounded-full ${isMcma ? 'bg-purple-100 text-purple-800' : isKategori ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                      {isMcma ? 'PG Kompleks (MCMA)' : isKategori ? 'Benar / Salah' : 'Pilihan Ganda'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">Kunci: {item.kunci}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">Skor {item.skor}</span>
                    {hasMedia && <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">{jenisMedia}</span>}
                  </div>
                  <p className="text-sm text-slate-900 leading-relaxed line-clamp-3 whitespace-pre-line">{item.rumusanSoal}</p>
                  <ul className="mt-2 space-y-0.5 text-sm text-slate-600">
                    {opsi.map(([k, t]) => {
                      const benar = !isMcma && !isKategori ? item.kunci === k : isMcma ? item.kunci.toUpperCase().includes(k) : false;
                      return (
                        <li key={k} className={`line-clamp-1 ${benar ? 'font-bold text-emerald-800' : ''}`}>
                          {k}. {t}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-3 pt-3 border-t border-slate-100">
                <button onClick={() => handleStartEdit(item)} className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold text-sm rounded-lg flex items-center gap-1.5 min-h-10">
                  <Edit3 className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button onClick={() => handleDeleteQuestion(item.no)} className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-sm rounded-lg flex items-center gap-1.5 min-h-10">
                  <Trash2 className="w-4 h-4" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
