import React from 'react';
import { CetakTab, IdentitasSekolahGuru, DataMasterItem, DataSoalItem, KartuSoalValidation } from '../types';
import { NaskahSoalCetakView } from './NaskahSoalCetakView';
import { KartuSoalView } from './KartuSoalView';
import { KisiKisiView } from './KisiKisiView';
import { LampiranKisiKisiView } from './LampiranKisiKisiView';

interface CetakViewProps {
  tab: CetakTab;
  onChangeTab: (t: CetakTab) => void;
  identitas: IdentitasSekolahGuru;
  masterList: DataMasterItem[];
  soalList: DataSoalItem[];
  currentSoalNo: number;
  onSelectSoalNo: (no: number) => void;
  validationData: KartuSoalValidation;
  onUpdateValidation: (no: number, val: Partial<KartuSoalValidation[number]>) => void;
}

const TABS: { id: CetakTab; label: string }[] = [
  { id: 'naskah', label: 'Naskah Soal' },
  { id: 'kartu', label: 'Kartu Soal' },
  { id: 'kisi', label: 'Kisi-Kisi' },
  { id: 'lampiran', label: 'Lampiran' },
];

export const CetakView: React.FC<CetakViewProps> = ({
  tab,
  onChangeTab,
  identitas,
  masterList,
  soalList,
  currentSoalNo,
  onSelectSoalNo,
  validationData,
  onUpdateValidation,
}) => {
  return (
    <div className="space-y-4">
      <div className="print:hidden">
        <h1 className="text-lg font-black text-slate-900">Cetak</h1>
        <p className="text-sm text-slate-600 mb-3">Pilih dokumen, periksa tampilannya, lalu tekan tombol Cetak.</p>
        <div role="tablist" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-200/70 p-1.5 rounded-xl">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => onChangeTab(t.id)}
              className={`py-2.5 rounded-lg text-sm font-bold transition-colors min-h-11 ${
                tab === t.id ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:bg-white/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'naskah' && <NaskahSoalCetakView identitas={identitas} soalList={soalList} />}
      {tab === 'kartu' && (
        <KartuSoalView
          identitas={identitas}
          masterList={masterList}
          soalList={soalList}
          currentSoalNo={currentSoalNo}
          onSelectSoalNo={onSelectSoalNo}
          validationData={validationData}
          onUpdateValidation={onUpdateValidation}
        />
      )}
      {tab === 'kisi' && <KisiKisiView identitas={identitas} masterList={masterList} soalList={soalList} />}
      {tab === 'lampiran' && <LampiranKisiKisiView identitas={identitas} soalList={soalList} />}
    </div>
  );
};
