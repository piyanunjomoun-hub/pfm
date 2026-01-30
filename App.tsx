
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  LayoutDashboard, 
  BookOpen, 
  Settings, 
  Search, 
  Maximize2, 
  TrendingUp, 
  TrendingDown, 
  ExternalLink, 
  Heart, 
  Bookmark, 
  Share2, 
  Eye, 
  MessageCircle, 
  Camera, 
  User, 
  ChevronDown, 
  ChevronUp, 
  CloudUpload, 
  CheckCircle2, 
  Loader2, 
  Trash2, 
  Plus, 
  ClipboardPaste, 
  X, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Video,
  Layers,
  Calendar,
  Clock
} from 'lucide-react';
import { 
  PRODUCTS as INITIAL_PRODUCTS, 
  INITIAL_KPI_STATS 
} from './constants';
import { extractProductFromImage } from './geminiService';
import { Product } from './types';

// --- Helper for GMT+7 ---
/**
 * Returns a standard ISO string for the current time.
 */
const getUploadTimestamp = () => {
  return new Date().toISOString();
};

/**
 * Formats a UTC ISO string to a human-readable GMT+7 string.
 */
const formatGMT7 = (isoString: string) => {
  try {
    return new Date(isoString).toLocaleString('en-US', {
      timeZone: 'Asia/Bangkok',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch (e) {
    return isoString;
  }
};

/**
 * Gets the month index (0-11) for a date in GMT+7.
 */
const getMonthGMT7 = (isoString: string) => {
  try {
    const date = new Date(isoString);
    const monthStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Bangkok',
      month: 'numeric'
    }).format(date);
    return parseInt(monthStr) - 1;
  } catch (e) {
    return new Date(isoString).getMonth();
  }
};

// --- Sub-components ---

const Sidebar = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => (
  <div className="w-16 bg-[#1a1c20] border-r border-gray-800 flex flex-col items-center py-6 gap-8 fixed h-full z-20">
    <div className="w-8 h-8 bg-cyan-500 rounded-md mb-4 flex items-center justify-center">
      <div className="w-4 h-4 bg-white rounded-full"></div>
    </div>
    <div className="flex flex-col gap-6">
      <div 
        onClick={() => onTabChange('dashboard')}
        className={`p-2 rounded-lg cursor-pointer transition-all ${activeTab === 'dashboard' ? 'bg-cyan-900/40 text-cyan-400' : 'text-gray-500 hover:text-white'}`}
      >
        <LayoutDashboard size={20} />
      </div>
      <div 
        onClick={() => onTabChange('upload')}
        className={`p-2 rounded-lg cursor-pointer transition-all ${activeTab === 'upload' ? 'bg-cyan-900/40 text-cyan-400' : 'text-gray-500 hover:text-white'}`}
      >
        <CloudUpload size={20} />
      </div>
      <div className="p-2 text-gray-500 hover:text-white cursor-pointer transition-colors">
        <BookOpen size={20} />
      </div>
    </div>
    <div className="mt-auto mb-4">
      <div className="p-2 text-gray-500 hover:text-white cursor-pointer transition-colors">
        <Settings size={20} />
      </div>
    </div>
  </div>
);

const TopBar = ({ title }: { title: string }) => (
  <div className="h-14 bg-[#0d0f12] border-b border-gray-800 flex items-center justify-between px-6 sticky top-0 z-10 ml-16">
    <div className="flex items-center gap-4">
      <span className="text-gray-400 text-sm font-medium">{title}</span>
      <div className="flex items-center gap-2 bg-gray-800/50 px-3 py-1 rounded-full text-xs font-semibold">
        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        <span>Active Session</span>
      </div>
    </div>
    <div className="flex items-center gap-4">
      <div className="bg-gray-800/50 p-2 rounded-md text-gray-400 hover:text-white cursor-pointer">
        <Maximize2 size={18} />
      </div>
    </div>
  </div>
);

const MainKPICard = () => {
  const metrics = [
    { label: 'View', icon: Eye, data: INITIAL_KPI_STATS.engagement.view },
    { label: 'Like', icon: Heart, data: INITIAL_KPI_STATS.engagement.like },
    { label: 'Bookmark', icon: Bookmark, data: INITIAL_KPI_STATS.engagement.bookmark },
    { label: 'Comment', icon: MessageCircle, data: INITIAL_KPI_STATS.engagement.comment },
    { label: 'Shared', icon: Share2, data: INITIAL_KPI_STATS.engagement.shared },
  ];

  return (
    <div 
      className="rounded-2xl p-8 relative overflow-hidden flex flex-col gap-8 h-full"
      style={{ 
        background: 'linear-gradient(-40deg, #f4259f, #0f7ce2)',
        boxShadow: '0 0 30px 2px rgba(0, 252, 255, 0.15)'
      }}
    >
      <div className="absolute top-0 right-0 p-4">
        <div className="bg-white/10 hover:bg-white/20 p-2 rounded-lg cursor-pointer transition-colors backdrop-blur-md border border-white/20 text-white">
          <ExternalLink size={18} />
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 mt-4">
        <span className="text-white/70 text-[10px] font-black uppercase tracking-[0.2em]">Total View</span>
        <h1 className="text-8xl font-black tracking-tighter text-white drop-shadow-xl tabular-nums">
          {INITIAL_KPI_STATS.totalViews}
        </h1>
      </div>

      <div className="w-full h-px bg-white/10 mt-4"></div>

      <div className="grid grid-cols-5 gap-4">
        {metrics.map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-white/10 transition-all group">
            <div className="flex items-center gap-2 text-white/60 group-hover:text-white transition-colors">
              <item.icon size={12} className="opacity-70" />
              <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-2xl font-black text-white">{item.data.value}</span>
              <div className={`flex items-center text-[10px] font-black ${item.data.isPositive ? 'text-green-300' : 'text-red-300'}`}>
                {item.data.isPositive ? <TrendingUp size={10} className="mr-1" /> : <TrendingDown size={10} className="mr-1" />}
                {item.data.trend}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfileCard = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-[#1a1c20] rounded-[2rem] p-4 flex flex-col h-[400px] border border-gray-800/40 shadow-2xl relative group overflow-hidden">
      <div 
        onClick={handleImageClick}
        className="relative flex-1 rounded-[1.5rem] bg-gray-900 border border-white/5 overflow-hidden cursor-pointer"
      >
        {profileImage ? (
          <img src={profileImage} alt="Profile Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 p-8 text-center bg-gradient-to-b from-[#1a1c20] to-black">
             <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-cyan-500/10 transition-colors">
               <User size={28} className="group-hover:text-cyan-400 transition-colors" />
             </div>
             <span className="text-xs font-black uppercase tracking-widest">Upload Profile</span>
          </div>
        )}
        
        <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]"></div>
          <span className="text-[10px] font-black text-white uppercase tracking-widest">Profile</span>
        </div>

        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Camera size={20} className="text-white" />
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleImageChange} 
        />
      </div>
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-4/5 h-20 bg-cyan-500/20 blur-[60px] pointer-events-none opacity-50"></div>
    </div>
  );
};

const PFMChart = ({ products, onDeleteProduct }: { products: Product[], onDeleteProduct: (id: number) => void }) => {
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});
  const [mainProductFilter, setMainProductFilter] = useState<string | null>(null);
  const [isMainFilterOpen, setIsMainFilterOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [isMonthFilterOpen, setIsMonthFilterOpen] = useState(false);
  
  const mainFilterRef = useRef<HTMLDivElement>(null);
  const monthFilterRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const filteredAndSortedProducts = useMemo(() => {
    const filtered = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMainProductFilter = !mainProductFilter || p.mainProduct === mainProductFilter;
      const productMonthGMT7 = getMonthGMT7(p.date);
      const matchesMonthFilter = selectedMonth === null || productMonthGMT7 === selectedMonth;
      return matchesSearch && matchesMainProductFilter && matchesMonthFilter;
    });

    return [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [products, searchQuery, mainProductFilter, selectedMonth]);

  const toggleRow = (id: number) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mainFilterRef.current && !mainFilterRef.current.contains(event.target as Node)) {
        setIsMainFilterOpen(false);
      }
      if (monthFilterRef.current && !monthFilterRef.current.contains(event.target as Node)) {
        setIsMonthFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="bg-[#1a1c20]/40 rounded-2xl flex flex-col overflow-hidden border border-gray-800/30 shadow-xl min-h-[500px]">
      <div className="p-6 flex justify-between items-center border-b border-gray-800 bg-[#16181b]/50">
        <div className="flex items-center gap-3">
          <BarChart3 size={18} className="text-cyan-400" />
          <h3 className="text-base font-black text-gray-100 uppercase tracking-[0.15em]">PFM Chart</h3>
          {(mainProductFilter || selectedMonth !== null) && (
            <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full text-[10px] text-cyan-400 font-bold uppercase tracking-widest">
              Active Filter
              <button onClick={() => { setMainProductFilter(null); setSelectedMonth(null); }} className="hover:text-white">
                <X size={12} />
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="relative" ref={monthFilterRef}>
            <button 
              onClick={() => setIsMonthFilterOpen(!isMonthFilterOpen)}
              className={`flex items-center gap-2 bg-gray-800/50 text-xs font-bold py-2 px-4 rounded-xl border transition-all ${selectedMonth !== null ? 'border-indigo-500 text-indigo-400' : 'border-gray-700 text-gray-400'}`}
            >
              <Calendar size={14} />
              {selectedMonth !== null ? months[selectedMonth] : 'Sort by Date'}
              <ChevronDown size={14} className={`transition-transform duration-200 ${isMonthFilterOpen ? 'rotate-180' : ''}`} />
            </button>
            {isMonthFilterOpen && (
              <div className="absolute top-full right-0 mt-2 w-56 bg-[#1a1c20] border border-gray-800 rounded-xl shadow-2xl py-2 z-50 backdrop-blur-xl h-72 overflow-y-auto">
                <div className="px-4 py-2 border-b border-gray-800/50 mb-1">
                  <span className="text-[9px] font-black uppercase text-gray-500 tracking-widest block">Upload Month (GMT+7)</span>
                </div>
                <div 
                  onClick={() => { setSelectedMonth(null); setIsMonthFilterOpen(false); }}
                  className={`px-4 py-2 text-xs font-bold cursor-pointer hover:bg-white/5 ${selectedMonth === null ? 'text-indigo-400' : 'text-gray-400'}`}
                >
                  All Months
                </div>
                {months.map((month, idx) => (
                  <div 
                    key={month}
                    onClick={() => { setSelectedMonth(idx); setIsMonthFilterOpen(false); }}
                    className={`px-4 py-2 text-xs font-bold cursor-pointer hover:bg-white/5 ${selectedMonth === idx ? 'text-indigo-400' : 'text-gray-400'}`}
                  >
                    {month}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={mainFilterRef}>
            <button 
              onClick={() => setIsMainFilterOpen(!isMainFilterOpen)}
              className={`flex items-center gap-2 bg-gray-800/50 text-xs font-bold py-2 px-4 rounded-xl border transition-all ${mainProductFilter ? 'border-cyan-500 text-cyan-400' : 'border-gray-700 text-gray-400'}`}
            >
              <Layers size={14} />
              {mainProductFilter || 'Main Product'}
              <ChevronDown size={14} className={`transition-transform duration-200 ${isMainFilterOpen ? 'rotate-180' : ''}`} />
            </button>
            {isMainFilterOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-[#1a1c20] border border-gray-800 rounded-xl shadow-2xl py-2 z-50 backdrop-blur-xl">
                <div 
                  onClick={() => { setMainProductFilter(null); setIsMainFilterOpen(false); }}
                  className={`px-4 py-2 text-xs font-bold cursor-pointer hover:bg-white/5 ${!mainProductFilter ? 'text-cyan-400' : 'text-gray-400'}`}
                >
                  All Categories
                </div>
                {['JDENT', 'Jarvit', 'Julaherb'].map((cat) => (
                  <div 
                    key={cat}
                    onClick={() => { setMainProductFilter(cat as any); setIsMainFilterOpen(false); }}
                    className={`px-4 py-2 text-xs font-bold cursor-pointer hover:bg-white/5 ${mainProductFilter === cat ? 'text-cyan-400' : 'text-gray-400'}`}
                  >
                    {cat}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-800/50 text-xs py-2 pl-10 pr-4 rounded-xl border border-gray-700 focus:outline-none focus:border-cyan-500 w-64 transition-all text-white"
            />
          </div>
        </div>
      </div>
      <div className="overflow-visible flex-1">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#16181b] text-[10px] text-gray-500 uppercase tracking-[0.2em] z-10 shadow-lg">
            <tr>
              <th className="px-4 py-4 font-bold w-12 text-center italic opacity-60">No.</th>
              <th className="px-6 py-4 font-bold">Content</th>
              <th className="px-4 py-4 font-bold text-center">DU.</th>
              <th className="px-4 py-4 font-bold text-center">AVG.W</th>
              <th className="px-4 py-4 font-bold text-center">RE.</th>
              <th className="px-4 py-4 font-bold text-center">VW.</th>
              <th className="px-4 py-4 font-bold text-center">LK.</th>
              <th className="px-4 py-4 font-bold text-center">BM.</th>
              <th className="px-4 py-4 font-bold text-center">CM.</th>
              <th className="px-4 py-4 font-bold text-center">SH.</th>
              <th className="px-4 py-4 font-bold text-center">PFM.</th>
            </tr>
          </thead>
          <tbody className="text-xs text-gray-400">
            {filteredAndSortedProducts.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-20 text-center text-gray-600 font-bold uppercase tracking-widest">
                  No products found
                </td>
              </tr>
            ) : (
              filteredAndSortedProducts.map((p, i) => (
                <React.Fragment key={p.id}>
                  <tr 
                    onClick={() => toggleRow(p.id)}
                    className="border-t border-gray-800/30 hover:bg-cyan-500/[0.02] transition-colors group cursor-pointer"
                  >
                    <td className="px-4 py-4 text-center font-bold text-gray-600">
                      {i + 1}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative w-10 h-14 shrink-0">
                          <img src={p.thumbnail} alt="" className="w-full h-full object-cover rounded-lg shadow-md group-hover:scale-105 transition-transform" />
                          <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-lg"></div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-200 group-hover:text-white transition-colors text-sm">{p.name}</span>
                            {p.mainProduct && (
                              <span className="bg-cyan-500/10 text-cyan-500 px-1.5 py-0.5 rounded text-[8px] font-black tracking-widest border border-cyan-500/20">{p.mainProduct}</span>
                            )}
                            {expandedRows[p.id] ? <ChevronUp size={12} className="text-cyan-400" /> : <ChevronDown size={12} className="text-gray-600" />}
                          </div>
                          <div className="flex items-center gap-1.5 text-[9px] text-gray-600 font-medium">
                             <Clock size={10} className="text-gray-700" />
                             <span className="text-gray-400">{formatGMT7(p.date)} (GMT+7)</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums text-gray-300">{p.du}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums text-gray-300">{p.avgW}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums text-gray-300">{p.re}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums">{p.vw}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums">{p.lk}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums">{p.bm}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums">{p.cm}</td>
                    <td className="px-4 py-4 text-center font-medium tabular-nums">{p.sh}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="bg-cyan-500/10 text-cyan-400 px-2 py-1 rounded font-black text-[10px] border border-cyan-500/20">
                        {parseFloat(p.pfm.replace('%', '')).toFixed(2)}
                      </span>
                    </td>
                  </tr>
                  {expandedRows[p.id] && (
                    <tr className="bg-cyan-500/[0.03] border-t border-cyan-500/10">
                      <td colSpan={11} className="px-6 py-3">
                        <div className="flex items-center gap-8 pl-14">
                          <div className="flex items-center gap-2 text-cyan-400 font-bold bg-cyan-900/20 px-4 py-2 rounded-lg border border-cyan-500/10">
                            <span className="text-[10px] uppercase text-gray-500">CPM:</span>
                            <span className="text-sm">{p.cpm}</span>
                          </div>
                          <div className="flex items-center gap-2 text-emerald-400 font-bold bg-emerald-900/20 px-4 py-2 rounded-lg border border-emerald-500/10">
                            <TrendingUp size={14} />
                            <span className="text-[10px] uppercase text-gray-500">CPE:</span>
                            <span className="text-sm">{p.cpe}</span>
                          </div>
                          {p.permalink && (
                             <a 
                               href={p.permalink.startsWith('http') ? p.permalink : `https://${p.permalink}`}
                               target="_blank"
                               rel="noopener noreferrer"
                               className="flex items-center gap-2 text-white font-bold bg-[#fe2c55]/10 px-4 py-2 rounded-lg border border-[#fe2c55]/20 hover:bg-[#fe2c55]/20 transition-all shadow-lg"
                               onClick={(e) => e.stopPropagation()}
                             >
                               <Video size={14} className="text-[#fe2c55]" />
                               <span className="text-xs">View Video</span>
                               <ExternalLink size={12} className="opacity-60" />
                             </a>
                          )}
                          <div className="ml-auto flex items-center gap-4">
                            <button 
                              onClick={(e) => { e.stopPropagation(); if(window.confirm('Delete this entry?')) onDeleteProduct(p.id); }}
                              className="p-1.5 text-gray-600 hover:text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const UploadView = ({ onAddProduct }: { onAddProduct: (p: Product) => void }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [extractedData, setExtractedData] = useState<Partial<Product> & { tiktokId?: string } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [croppedThumbnail, setCroppedThumbnail] = useState<string | null>(null);
  const [customThumbnail, setCustomThumbnail] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const customThumbInputRef = useRef<HTMLInputElement>(null);

  const extractThumbnail = (imgSrc: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const cropWidth = img.width * 0.15;
      const cropHeight = img.height;
      canvas.width = cropWidth;
      canvas.height = cropHeight;
      ctx.drawImage(img, 0, 0, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
      setCroppedThumbnail(canvas.toDataURL('image/png'));
    };
    img.src = imgSrc;
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = reader.result as string;
              if (extractedData) {
                setCustomThumbnail(res);
              } else {
                setImagePreview(res);
                extractThumbnail(res);
              }
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [extractedData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = reader.result as string;
        setImagePreview(res);
        extractThumbnail(res);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!imagePreview) return;
    setIsUploading(true);
    try {
      const data = await extractProductFromImage(imagePreview);
      if (data.tiktokId) {
        data.permalink = `https://www.tiktok.com/@julaherbthailand/video/${data.tiktokId}`;
      }
      if (data.pfm) data.pfm = data.pfm.replace('%', '');
      data.mainProduct = 'Julaherb';
      setExtractedData(data);
    } catch (err) {
      alert("Extraction failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const confirmAdd = () => {
    if (extractedData) {
      const newProduct: Product = {
        ...extractedData as Product,
        id: Date.now(),
        thumbnail: customThumbnail || croppedThumbnail || imagePreview || '',
        status: 'unpinned',
        date: getUploadTimestamp()
      };
      onAddProduct(newProduct);
      setExtractedData(null);
      setImagePreview(null);
      setCustomThumbnail(null);
      alert("Added successfully!");
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10">
      <div className="bg-[#1a1c20]/40 rounded-3xl border border-gray-800 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400 mb-4">
            <CloudUpload size={32} />
          </div>
          <h2 className="text-2xl font-black text-white uppercase">Data Extraction</h2>
          <p className="text-gray-500 text-sm mt-2">Upload or Paste Screenshot</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <div 
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className={`aspect-[4/3] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all relative overflow-hidden ${imagePreview ? 'border-cyan-500/50' : 'border-gray-800 hover:border-gray-700'}`}
            >
              {imagePreview ? (
                <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <span className="text-gray-400 font-bold text-xs uppercase">Click or Paste Screenshot</span>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>
            
            {imagePreview && !isUploading && (
              <button onClick={() => { setImagePreview(null); setExtractedData(null); }} className="py-2 text-red-400 text-xs font-bold uppercase">Reset</button>
            )}
          </div>

          <div className="flex flex-col gap-6">
            {!extractedData && !isUploading && (
              <button 
                disabled={!imagePreview}
                onClick={processImage}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-[#0d0f12] py-4 rounded-xl font-black uppercase tracking-widest text-xs disabled:opacity-30"
              >
                Start AI Extraction
              </button>
            )}

            {isUploading && (
              <div className="h-full flex flex-col items-center justify-center">
                <Loader2 size={48} className="text-cyan-400 animate-spin mb-4" />
                <p className="text-cyan-400 font-black uppercase tracking-widest text-xs">Analyzing...</p>
              </div>
            )}

            {extractedData && (
              <div className="flex flex-col gap-4 bg-cyan-500/5 rounded-2xl p-6 border border-cyan-500/10">
                <div className="grid grid-cols-2 gap-4">
                   <div className="col-span-2">
                      <span className="text-[10px] text-gray-500 block mb-1">Content Title</span>
                      <input 
                        className="bg-gray-800 border border-gray-700 rounded p-2 w-full text-white text-sm"
                        value={extractedData.name || ''} 
                        onChange={(e) => setExtractedData({...extractedData, name: e.target.value})}
                      />
                   </div>
                   <div className="col-span-2">
                      <span className="text-[10px] text-gray-500 block mb-1">Main Product</span>
                      <div className="flex gap-2">
                        {['JDENT', 'Jarvit', 'Julaherb'].map(brand => (
                          <button 
                            key={brand}
                            onClick={() => setExtractedData({...extractedData, mainProduct: brand as any})}
                            className={`flex-1 py-1 rounded border text-[10px] font-bold ${extractedData.mainProduct === brand ? 'bg-cyan-500 text-black border-cyan-500' : 'text-gray-400 border-gray-700'}`}
                          >
                            {brand}
                          </button>
                        ))}
                      </div>
                   </div>
                   <div>
                      <span className="text-[10px] text-gray-500 block mb-1">PFM</span>
                      <input className="bg-gray-800 border border-gray-700 rounded p-1 w-full text-white font-bold" value={extractedData.pfm || ''} onChange={(e) => setExtractedData({...extractedData, pfm: e.target.value})} />
                   </div>
                   <div>
                      <span className="text-[10px] text-gray-500 block mb-1">VW</span>
                      <input className="bg-gray-800 border border-gray-700 rounded p-1 w-full text-white font-bold" value={extractedData.vw || ''} onChange={(e) => setExtractedData({...extractedData, vw: e.target.value})} />
                   </div>
                </div>
                <button onClick={confirmAdd} className="w-full bg-cyan-500 text-black py-3 rounded-xl font-black uppercase text-xs mt-4">Confirm & Add</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  const addProduct = (p: Product) => {
    setProducts([p, ...products]);
    setActiveTab('dashboard');
  };

  const deleteProduct = (id: number) => {
    setProducts(products.filter(p => p.id !== id));
  };

  return (
    <div className="flex min-h-screen bg-[#0d0f12] text-slate-200">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <TopBar title={activeTab === 'dashboard' ? 'Analytics Dashboard' : 'Content Upload'} />
        <main className="ml-16 p-8 flex-1 overflow-y-auto">
          <div className="max-w-[1600px] mx-auto space-y-8">
            {activeTab === 'dashboard' ? (
              <>
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-12 lg:col-span-8">
                    <MainKPICard />
                  </div>
                  <div className="col-span-12 lg:col-span-4">
                    <ProfileCard />
                  </div>
                </div>
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-12">
                    <PFMChart products={products} onDeleteProduct={deleteProduct} />
                  </div>
                </div>
              </>
            ) : (
              <UploadView onAddProduct={addProduct} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
