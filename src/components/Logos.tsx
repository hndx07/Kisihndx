import React from 'react';

// Logo aplikasi "Kisi-Kisi & Kartu Soal": kartu soal bergrid kisi-kisi + tanda centang
export const AppLogo: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 40 }) => {
  const gid = React.useId().replace(/:/g, '');
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      role="img"
      aria-label="Logo Kisi-Kisi & Kartu Soal"
      className={`select-none ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id={`bg-${gid}`} x1="64" y1="32" x2="448" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#10141F" />
          <stop offset="1" stopColor="#0369A1" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#bg-${gid})`} />
      <rect x="150" y="92" width="232" height="290" rx="34" fill="#38BDF8" opacity=".38" transform="rotate(9 266 237)" />
      <g transform="rotate(-7 238 257)">
        <rect x="122" y="112" width="232" height="290" rx="34" fill="#FFFFFF" />
        <rect x="158" y="148" width="44" height="44" rx="10" fill="#E0F2FE" />
        <rect x="216" y="148" width="44" height="44" rx="10" fill="#38BDF8" />
        <rect x="274" y="148" width="44" height="44" rx="10" fill="#E0F2FE" />
        <rect x="158" y="206" width="44" height="44" rx="10" fill="#38BDF8" />
        <rect x="216" y="206" width="44" height="44" rx="10" fill="#E0F2FE" />
        <rect x="274" y="206" width="44" height="44" rx="10" fill="#E0F2FE" />
        <rect x="158" y="264" width="44" height="44" rx="10" fill="#E0F2FE" />
        <rect x="216" y="264" width="44" height="44" rx="10" fill="#E0F2FE" />
        <rect x="274" y="264" width="44" height="44" rx="10" fill="#0369A1" />
        <rect x="158" y="332" width="160" height="14" rx="7" fill="#CBD5E1" />
        <rect x="158" y="358" width="104" height="14" rx="7" fill="#CBD5E1" />
      </g>
      <circle cx="368" cy="376" r="64" fill="#FF6A3D" stroke="#0B1A2E" strokeWidth="10" />
      <path d="M338 378 L360 400 L400 354" stroke="#FFFFFF" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// Kurikulum Merdeka Official Logo
export const KurikulumMerdekaLogo: React.FC<{ className?: string; height?: number }> = ({ 
  className = "h-10", 
  height = 40 
}) => {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg width={height * 1.05} height={height} viewBox="0 0 100 95" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Head / Sun (Yellow) */}
        <circle cx="36" cy="18" r="10" fill="#FBBF24" />
        {/* Body Arc (Cyan / Teal) */}
        <path 
          d="M18 36 C18 36 28 32 44 40 C60 48 70 66 65 85 C61 74 54 62 42 54 C30 46 18 50 18 50 Z" 
          fill="#06B6D4" 
        />
        {/* Dynamic Wing / Arm (Dark Blue) */}
        <path 
          d="M32 35 C45 32 68 38 88 56 C75 56 62 50 48 48 C38 46 26 50 26 50 Z" 
          fill="#1E40AF" 
        />
        {/* Lower Swoosh (Deep Blue / Indigo) */}
        <path 
          d="M14 62 C26 62 42 70 54 86 C40 82 28 75 14 62 Z" 
          fill="#3B82F6" 
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-[#1E3A8A] font-extrabold text-[15px] tracking-tight">Kurikulum</span>
        <span className="text-[#0284C7] font-bold text-[13px] tracking-wide">Merdeka</span>
      </div>
    </div>
  );
};

// Deep Learning Kemendikdasmen Emblem
export const DeepLearningLogo: React.FC<{ className?: string; height?: number }> = ({ 
  className = "h-11", 
  height = 44 
}) => {
  return (
    <div className={`flex items-center gap-2.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white/90 shadow-xs ${className}`}>
      <div className="relative w-9 h-9 rounded-full bg-linear-to-tr from-amber-500 via-rose-500 to-sky-500 p-[1.5px] shrink-0">
        <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            <path d="m16 8 2 2 4-4" stroke="#10B981" strokeWidth="2.5"></path>
          </svg>
        </div>
      </div>
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-900 font-extrabold text-[13px] tracking-tight">Deep Learning</span>
          <span className="text-[9px] px-1 py-0.2 bg-indigo-50 text-indigo-700 font-semibold rounded">Kemendikdasmen</span>
        </div>
        <span className="text-[10px] text-slate-500 font-medium">Mindful · Meaningful · Joyful</span>
      </div>
    </div>
  );
};

// Hndx07 Application Badge (matches middle badge in screenshot)
export const AppCreatorBadge: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-linear-to-r from-amber-100 via-orange-50 to-teal-100 border border-amber-300 text-xs shadow-xs ${className}`}>
      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
      <div className="flex flex-col text-left leading-tight">
        <span className="font-bold text-slate-800 text-[11px]">Aplikasi KISI-KISI & KARTU SOAL</span>
        <span className="text-[10px] text-slate-600 font-mono">Integrated Edition by hndx07</span>
      </div>
    </div>
  );
};
