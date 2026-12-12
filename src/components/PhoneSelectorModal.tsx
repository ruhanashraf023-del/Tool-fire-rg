import React, { useMemo, useState } from 'react';
import { Check, Search, Smartphone, SlidersHorizontal, X } from 'lucide-react';
import {
  ALL_RAM_OPTIONS,
  ALL_STORAGE_OPTIONS,
  DeviceTier,
  PHONE_BRANDS,
  PHONE_DATABASE,
  PhoneBrand,
  PhoneSpec,
  formatStorageLabel,
} from '../data/phones';

interface PhoneSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPhone: PhoneSpec;
  onSelectPhone: (phone: PhoneSpec, ram?: number, storage?: number) => void;
}

export const PhoneSelectorModal: React.FC<PhoneSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedPhone,
  onSelectPhone,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBrand, setActiveBrand] = useState<PhoneBrand>('All');
  const [customMode, setCustomMode] = useState(false);

  const [customBrand, setCustomBrand] = useState('Custom');
  const [customModel, setCustomModel] = useState('');
  const [customOs, setCustomOs] = useState<'Android' | 'iOS'>('Android');
  const [customHz, setCustomHz] = useState<60 | 90 | 120 | 144 | 165>(120);
  const [customRam, setCustomRam] = useState<number>(8);
  const [customStorage, setCustomStorage] = useState<number>(128);
  const [customScreen, setCustomScreen] = useState<number>(6.67);

  const filteredPhones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PHONE_DATABASE.filter((phone) => {
      const matchesBrand = activeBrand === 'All' || phone.brand === activeBrand;
      const matchesQuery =
        !q ||
        phone.model.toLowerCase().includes(q) ||
        phone.brand.toLowerCase().includes(q) ||
        phone.chipset.toLowerCase().includes(q);
      return matchesBrand && matchesQuery;
    });
  }, [searchQuery, activeBrand]);

  if (!isOpen) return null;

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const modelName = customModel.trim() || 'My Gaming Phone';
    const tier: DeviceTier =
      customRam >= 12 || customHz >= 144
        ? 'Flagship'
        : customRam >= 6 || customHz >= 90
        ? 'Midrange'
        : 'Budget';

    const customPhone: PhoneSpec = {
      id: `custom-${Date.now()}`,
      brand: (customBrand.trim() || 'Custom') as PhoneSpec['brand'],
      model: modelName,
      chipset: customOs === 'iOS' ? 'Apple Silicon' : `${customRam}GB Gaming SoC`,
      refreshRate: customHz,
      touchSampling: customHz >= 120 ? 240 : 180,
      screenInches: customScreen,
      ramOptions: ALL_RAM_OPTIONS,
      storageOptions: ALL_STORAGE_OPTIONS,
      defaultRam: customRam,
      defaultStorage: customStorage,
      tier,
      os: customOs,
    };

    onSelectPhone(customPhone, customRam, customStorage);
    setCustomMode(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-selector-title"
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#121722] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800">
          <div>
            <h2 id="phone-selector-title" className="text-xl font-semibold text-white">
              Phone Select Karo
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Apna phone model chuno ya custom device specs daalein.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCustomMode((prev) => !prev)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 border ${
                customMode
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-[#182030] text-slate-200 border-slate-700 hover:border-slate-500'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{customMode ? 'Phone List Dekho' : 'Custom Phone'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close phone selector"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {customMode ? (
          <form onSubmit={handleSaveCustom} className="p-6 overflow-y-auto space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={customBrand}
                  onChange={(e) => setCustomBrand(e.target.value)}
                  placeholder="e.g. Tecno, Motorola, Nothing"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Phone Model
                </label>
                <input
                  type="text"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="e.g. Nothing Phone 2a / Moto Edge 50"
                  required
                  className="w-full h-11 px-3.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Operating System
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Android', 'iOS'] as const).map((os) => (
                    <button
                      key={os}
                      type="button"
                      onClick={() => setCustomOs(os)}
                      className={`h-11 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap ${
                        customOs === os
                          ? 'bg-amber-500 text-slate-950 border-amber-500'
                          : 'bg-[#0B0E14] text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {os}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Refresh Rate (Hz)
                </label>
                <select
                  value={customHz}
                  onChange={(e) => setCustomHz(Number(e.target.value) as typeof customHz)}
                  className="w-full h-11 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                >
                  <option value={60}>60 Hz</option>
                  <option value={90}>90 Hz</option>
                  <option value={120}>120 Hz</option>
                  <option value={144}>144 Hz</option>
                  <option value={165}>165 Hz</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Screen Size (Inches)
                </label>
                <select
                  value={customScreen}
                  onChange={(e) => setCustomScreen(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                >
                  <option value={6.1}>6.1&quot; (Compact)</option>
                  <option value={6.5}>6.5&quot; (Standard)</option>
                  <option value={6.67}>6.67&quot; (AMOLED Standard)</option>
                  <option value={6.78}>6.78&quot; (Large Gaming)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Phone RAM Chuno
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_RAM_OPTIONS.map((ram) => (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => setCustomRam(ram)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-mono-tabular border transition-colors whitespace-nowrap ${
                        customRam === ram
                          ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                          : 'bg-[#0B0E14] text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {ram} GB
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Phone Storage Chuno
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_STORAGE_OPTIONS.map((storage) => (
                    <button
                      key={storage}
                      type="button"
                      onClick={() => setCustomStorage(storage)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-mono-tabular border transition-colors whitespace-nowrap ${
                        customStorage === storage
                          ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                          : 'bg-[#0B0E14] text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {formatStorageLabel(storage)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="min-h-[44px] px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
              >
                Custom Phone Set Karo
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Search & Brand Filter */}
            <div className="px-6 pt-4 pb-3 border-b border-slate-800/80 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Phone search karo (jaise iQOO, iPhone 14, POCO X6, Redmi)..."
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {PHONE_BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setActiveBrand(brand)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeBrand === brand
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-[#0B0E14] text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            {/* Phone Grid */}
            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredPhones.length === 0 ? (
                <div className="col-span-full py-12 text-center space-y-3">
                  <Smartphone className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-slate-300 text-sm">
                    Is search ke liye koi preset phone nahi mila.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCustomMode(true)}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors"
                  >
                    Custom Phone Add Karo
                  </button>
                </div>
              ) : (
                filteredPhones.map((phone) => {
                  const isSelected = phone.id === selectedPhone.id;
                  return (
                    <button
                      key={phone.id}
                      type="button"
                      onClick={() => {
                        onSelectPhone(phone);
                        onClose();
                      }}
                      className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 text-white'
                          : 'bg-[#0B0E14] border-slate-800 hover:border-slate-600 text-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs text-slate-400">{phone.brand}</div>
                          <div className="text-base font-semibold text-white leading-snug">
                            {phone.model}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                        )}
                      </div>

                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono-tabular">
                        <span>{phone.chipset}</span>
                        <span aria-hidden="true">·</span>
                        <span>{phone.refreshRate}Hz</span>
                        <span aria-hidden="true">·</span>
                        <span>{phone.ramOptions.join('/')} GB RAM</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
