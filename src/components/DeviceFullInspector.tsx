import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Cpu,
  HardDrive,
  Headphones,
  MemoryStick,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Target,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  PHONE_BRANDS,
  PHONE_DATABASE,
  PhoneBrand,
  PhoneSpec,
  formatStorageLabel,
} from '../data/phones';
import { estimateDeviceHeadshotStats } from '../utils/sensitivityEngine';
import { parsePhoneDetailsText } from '../utils/phoneDetailParser';

interface DeviceFullInspectorProps {
  selectedPhone: PhoneSpec;
  onSelectDeviceAndScroll: (phone: PhoneSpec, ram?: number, storage?: number) => void;
}

interface BatteryManagerLike extends EventTarget {
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  level: number;
}

interface NavigatorWithTelemetry extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
  deviceMemory?: number;
  connection?: EventTarget & {
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    saveData?: boolean;
    type?: string;
  };
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

interface LiveTelemetryState {
  batterySupported: boolean;
  batteryPercent: number | null;
  batteryCharging: boolean | null;
  batteryTimeNote: string;
  ramTierGb: number | null;
  jsHeapUsedMb: number | null;
  jsHeapLimitMb: number | null;
  cpuCores: number | null;
  platformLabel: string;
  gpuRenderer: string;
  gpuVendor: string;
  maxTextureSize: number | null;
  webgl2Active: boolean;
  liveFps: number;
  frameTimeMs: number;
  online: boolean;
  netType: string;
  netDownlinkMbps: number | null;
  netRttMs: number | null;
  saveData: boolean;
  storageUsedMb: number | null;
  storageQuotaGb: number | null;
  touchPoints: number;
  screenInfo: string;
  audioSampleRate: number | null;
  gyroAvailable: boolean;
  lastUpdated: string;
}

function detectGpuTelemetry(): {
  renderer: string;
  vendor: string;
  maxTextureSize: number | null;
  webgl2Active: boolean;
} {
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    const gl = gl2 || canvas.getContext('webgl');
    if (!gl) {
      return {
        renderer: 'Unavailable in browser',
        vendor: 'Unknown',
        maxTextureSize: null,
        webgl2Active: false,
      };
    }
    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || gl.getParameter(gl.RENDERER))
      : String(gl.getParameter(gl.RENDERER) || 'WebGL Renderer');
    const vendor = ext
      ? String(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) || gl.getParameter(gl.VENDOR))
      : String(gl.getParameter(gl.VENDOR) || 'GPU');
    return {
      renderer,
      vendor,
      maxTextureSize,
      webgl2Active: Boolean(gl2),
    };
  } catch {
    return {
      renderer: 'Protected by browser',
      vendor: 'Unknown',
      maxTextureSize: null,
      webgl2Active: false,
    };
  }
}

export const DeviceFullInspector: React.FC<DeviceFullInspectorProps> = ({
  selectedPhone,
  onSelectDeviceAndScroll,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [brandFilter, setBrandFilter] = useState<PhoneBrand>('All');
  const [probePingMs, setProbePingMs] = useState<number | null>(null);
  const [probing, setProbing] = useState(false);

  const [telemetry, setTelemetry] = useState<LiveTelemetryState>(() => {
    const nav = navigator as NavigatorWithTelemetry;
    const perf = performance as PerformanceWithMemory;
    const gpu = detectGpuTelemetry();
    const conn = nav.connection;
    let audioRate: number | null = null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioRate = ctx.sampleRate;
        void ctx.close();
      }
    } catch {
      audioRate = null;
    }

    return {
      batterySupported: typeof nav.getBattery === 'function',
      batteryPercent: null,
      batteryCharging: null,
      batteryTimeNote: typeof nav.getBattery === 'function' ? 'Reading...' : 'Restricted on iOS/Browser',
      ramTierGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
      jsHeapUsedMb: perf.memory ? Math.round(perf.memory.usedJSHeapSize / (1024 * 1024)) : null,
      jsHeapLimitMb: perf.memory ? Math.round(perf.memory.jsHeapSizeLimit / (1024 * 1024)) : null,
      cpuCores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
      platformLabel: nav.platform || 'Unknown OS',
      gpuRenderer: gpu.renderer,
      gpuVendor: gpu.vendor,
      maxTextureSize: gpu.maxTextureSize,
      webgl2Active: gpu.webgl2Active,
      liveFps: 60,
      frameTimeMs: 16.7,
      online: nav.onLine,
      netType: conn?.effectiveType ? conn.effectiveType.toUpperCase() : conn?.type || 'Standard',
      netDownlinkMbps: typeof conn?.downlink === 'number' ? conn.downlink : null,
      netRttMs: typeof conn?.rtt === 'number' ? conn.rtt : null,
      saveData: Boolean(conn?.saveData),
      storageUsedMb: null,
      storageQuotaGb: null,
      touchPoints: nav.maxTouchPoints ?? 0,
      screenInfo: `${window.screen.width}×${window.screen.height} @ ${window.devicePixelRatio.toFixed(2)}x DPR`,
      audioSampleRate: audioRate,
      gyroAvailable: 'DeviceOrientationEvent' in window,
      lastUpdated: new Date().toLocaleTimeString(),
    };
  });

  const runLivePingProbe = async () => {
    setProbing(true);
    const t0 = performance.now();
    try {
      await fetch('/api/youtube-latest', { method: 'HEAD', cache: 'no-store' });
      setProbePingMs(Math.round(performance.now() - t0));
    } catch {
      setProbePingMs(null);
    } finally {
      setProbing(false);
    }
  };

  useEffect(() => {
    const nav = navigator as NavigatorWithTelemetry;
    const perf = performance as PerformanceWithMemory;
    let mounted = true;
    let batteryRef: BatteryManagerLike | null = null;

    const syncBattery = (b: BatteryManagerLike) => {
      if (!mounted) return;
      const pct = Math.round(b.level * 100);
      let timeNote = b.charging ? 'Charging active' : 'On battery';
      if (b.charging && Number.isFinite(b.chargingTime) && b.chargingTime > 0) {
        timeNote = `Full in ${Math.round(b.chargingTime / 60)} min`;
      } else if (!b.charging && Number.isFinite(b.dischargingTime) && b.dischargingTime > 0) {
        timeNote = `~${(b.dischargingTime / 3600).toFixed(1)}h left`;
      }
      setTelemetry((prev) => ({
        ...prev,
        batterySupported: true,
        batteryPercent: pct,
        batteryCharging: b.charging,
        batteryTimeNote: timeNote,
        lastUpdated: new Date().toLocaleTimeString(),
      }));
    };

    const syncNetwork = () => {
      if (!mounted) return;
      const conn = nav.connection;
      setTelemetry((prev) => ({
        ...prev,
        online: nav.onLine,
        netType: conn?.effectiveType ? conn.effectiveType.toUpperCase() : conn?.type || 'Standard',
        netDownlinkMbps: typeof conn?.downlink === 'number' ? conn.downlink : null,
        netRttMs: typeof conn?.rtt === 'number' ? conn.rtt : null,
        saveData: Boolean(conn?.saveData),
        jsHeapUsedMb: perf.memory ? Math.round(perf.memory.usedJSHeapSize / (1024 * 1024)) : prev.jsHeapUsedMb,
        lastUpdated: new Date().toLocaleTimeString(),
      }));
    };

    const onBatteryChange = () => {
      if (batteryRef) syncBattery(batteryRef);
    };

    if (typeof nav.getBattery === 'function') {
      nav
        .getBattery()
        .then((bat) => {
          batteryRef = bat;
          syncBattery(bat);
          bat.addEventListener('levelchange', onBatteryChange);
          bat.addEventListener('chargingchange', onBatteryChange);
        })
        .catch(() => {
          if (!mounted) return;
          setTelemetry((prev) => ({
            ...prev,
            batterySupported: false,
            batteryTimeNote: 'Blocked by browser policy',
          }));
        });
    }

    if (nav.storage?.estimate) {
      nav.storage
        .estimate()
        .then((est) => {
          if (!mounted) return;
          const usedMb = typeof est.usage === 'number' ? Math.round(est.usage / (1024 * 1024)) : null;
          const quotaGb =
            typeof est.quota === 'number'
              ? Number((est.quota / (1024 * 1024 * 1024)).toFixed(1))
              : null;
          setTelemetry((prev) => ({
            ...prev,
            storageUsedMb: usedMb,
            storageQuotaGb: quotaGb,
          }));
        })
        .catch(() => {
          // Ignore storage quota errors
        });
    }

    window.addEventListener('online', syncNetwork);
    window.addEventListener('offline', syncNetwork);
    nav.connection?.addEventListener?.('change', syncNetwork);

    // Real-time FPS & frame-time measurement via requestAnimationFrame
    let rafId = 0;
    let frames = 0;
    let lastWindowStart = performance.now();

    const measureFrame = (now: number) => {
      frames += 1;
      const elapsed = now - lastWindowStart;
      if (elapsed >= 800) {
        const fps = Math.round((frames * 1000) / elapsed);
        const frameMs = Number((elapsed / Math.max(1, frames)).toFixed(1));
        frames = 0;
        lastWindowStart = now;
        if (mounted) {
          setTelemetry((prev) => ({
            ...prev,
            liveFps: fps,
            frameTimeMs: frameMs,
            jsHeapUsedMb: perf.memory
              ? Math.round(perf.memory.usedJSHeapSize / (1024 * 1024))
              : prev.jsHeapUsedMb,
            lastUpdated: new Date().toLocaleTimeString(),
          }));
        }
      }
      rafId = window.requestAnimationFrame(measureFrame);
    };
    rafId = window.requestAnimationFrame(measureFrame);
    void runLivePingProbe();

    return () => {
      mounted = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('online', syncNetwork);
      window.removeEventListener('offline', syncNetwork);
      nav.connection?.removeEventListener?.('change', syncNetwork);
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', onBatteryChange);
        batteryRef.removeEventListener('chargingchange', onBatteryChange);
      }
    };
  }, []);

  const filteredDevices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return PHONE_DATABASE.filter((phone) => {
      const matchesBrand = brandFilter === 'All' || phone.brand === brandFilter;
      const matchesQuery =
        !q ||
        phone.model.toLowerCase().includes(q) ||
        phone.brand.toLowerCase().includes(q) ||
        phone.chipset.toLowerCase().includes(q);
      return matchesBrand && matchesQuery;
    });
  }, [searchTerm, brandFilter]);

  const customParsedDevice = useMemo(() => {
    if (filteredDevices.length > 0 || searchTerm.trim().length < 2) return null;
    return parsePhoneDetailsText(searchTerm);
  }, [filteredDevices.length, searchTerm]);

  const activeStats = useMemo(
    () => estimateDeviceHeadshotStats(selectedPhone, selectedPhone.defaultRam, 'cs-headshot'),
    [selectedPhone]
  );

  return (
    <section
      id="all-devices"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            Sabhi Global Devices Check & Full Detail Report
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Har ek brand aur phone ki poori hardware detail, aur Free Fire ke andar kitna Headshot / Headset & Recoil performance milega — sab ek jagah dekhein.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono-tabular shrink-0">
          {PHONE_DATABASE.length} Verified Models + Real-Time Device Telemetry
        </div>
      </div>

      {/* LIVE REAL-TIME DEVICE & COMPONENT STATUS */}
      <div className="bg-[#0B0E14] border border-emerald-500/35 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Activity className="w-4 h-4" />
              <span>Real-Time Hardware &amp; Component Status</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Aapke Current Device Ka Live Status
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Seedha browser hardware APIs se read kiya gaya live data (Updated: {telemetry.lastUpdated}).
            </p>
          </div>
          <button
            type="button"
            onClick={runLivePingProbe}
            disabled={probing}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#121722] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${probing ? 'animate-spin' : ''}`} />
            <span>{probing ? 'Testing Ping...' : 'Refresh Live Ping'}</span>
          </button>
        </div>

        {/* 6 Live Hardware Cards: Battery, RAM, CPU/Processor, GPU, Network, FPS/Display */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {/* 1. Battery Live */}
          <div className="p-3.5 rounded-xl bg-[#121722] border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
                <span>Battery Status</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-emerald-400">
                {telemetry.batteryCharging === true
                  ? 'Charging'
                  : telemetry.batteryCharging === false
                  ? 'Discharging'
                  : 'Browser API'}
              </span>
            </div>
            <div className="text-lg font-bold text-white font-mono-tabular">
              {telemetry.batteryPercent !== null ? `${telemetry.batteryPercent}%` : 'Not Exposed'}
            </div>
            <div className="text-[11px] text-slate-400">{telemetry.batteryTimeNote}</div>
          </div>

          {/* 2. RAM & Memory Live */}
          <div className="p-3.5 rounded-xl bg-[#121722] border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <MemoryStick className="w-4 h-4 text-amber-400" />
                <span>RAM &amp; JS Heap</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-slate-400">
                {telemetry.ramTierGb !== null ? 'System Tier' : 'Privacy Capped'}
              </span>
            </div>
            <div className="text-lg font-bold text-white font-mono-tabular">
              {telemetry.ramTierGb !== null ? `>= ${telemetry.ramTierGb} GB RAM` : `${selectedPhone.defaultRam} GB (Selected)`}
            </div>
            <div className="text-[11px] text-slate-400 font-mono-tabular">
              {telemetry.jsHeapUsedMb !== null && telemetry.jsHeapLimitMb !== null
                ? `App Heap: ${telemetry.jsHeapUsedMb} MB / ${telemetry.jsHeapLimitMb} MB`
                : 'Browser memory sandboxed'}
            </div>
          </div>

          {/* 3. CPU & Processor Live */}
          <div className="p-3.5 rounded-xl bg-[#121722] border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Cpu className="w-4 h-4 text-sky-400" />
                <span>CPU &amp; Processor</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-sky-400">
                {telemetry.platformLabel}
              </span>
            </div>
            <div className="text-lg font-bold text-white font-mono-tabular">
              {telemetry.cpuCores !== null ? `${telemetry.cpuCores} Logical Cores` : 'Multi-Core CPU'}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Selected SoC: {selectedPhone.chipset}
            </div>
          </div>

          {/* 4. GPU Renderer Live */}
          <div className="p-3.5 rounded-xl bg-[#121722] border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Monitor className="w-4 h-4 text-violet-400" />
                <span>GPU Graphics</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-violet-400">
                {telemetry.webgl2Active ? 'WebGL2 Active' : 'WebGL1'}
              </span>
            </div>
            <div className="text-sm font-bold text-white truncate" title={telemetry.gpuRenderer}>
              {telemetry.gpuRenderer}
            </div>
            <div className="text-[11px] text-slate-400 font-mono-tabular">
              {telemetry.screenInfo}
              {telemetry.maxTextureSize ? ` · MaxTex ${telemetry.maxTextureSize}` : ''}
            </div>
          </div>

          {/* 5. Real-Time FPS & Frame Time */}
          <div className="p-3.5 rounded-xl bg-[#121722] border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Live Render FPS</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-emerald-400">
                rAF Measured
              </span>
            </div>
            <div className="text-lg font-bold text-amber-400 font-mono-tabular">
              {telemetry.liveFps} FPS ({telemetry.frameTimeMs} ms)
            </div>
            <div className="text-[11px] text-slate-400">
              {telemetry.liveFps >= 85
                ? 'High-Refresh Smooth Output'
                : telemetry.liveFps >= 55
                ? 'Stable 60Hz Frame Timing'
                : 'Frame Drops Detected'}
            </div>
          </div>

          {/* 6. Network & Storage Component Status */}
          <div className="p-3.5 rounded-xl bg-[#121722] border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Wifi className="w-4 h-4 text-emerald-400" />
                <span>Network &amp; Storage</span>
              </span>
              <span
                className={`font-mono-tabular text-[11px] font-semibold ${
                  telemetry.online ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {telemetry.online ? `ONLINE (${telemetry.netType})` : 'OFFLINE'}
              </span>
            </div>
            <div className="text-sm font-bold text-white font-mono-tabular">
              {probePingMs !== null
                ? `Live Ping: ${probePingMs} ms`
                : telemetry.netRttMs !== null
                ? `Net RTT: ${telemetry.netRttMs} ms`
                : 'Link Connected'}
              {telemetry.netDownlinkMbps !== null ? ` · ${telemetry.netDownlinkMbps} Mbps` : ''}
            </div>
            <div className="text-[11px] text-slate-400 font-mono-tabular flex items-center gap-1.5">
              <HardDrive className="w-3 h-3 shrink-0" />
              <span>
                {telemetry.storageQuotaGb !== null
                  ? `Quota: ${telemetry.storageQuotaGb} GB (${telemetry.storageUsedMb ?? 0} MB used)`
                  : 'Storage Quota ready'}
              </span>
            </div>
          </div>
        </div>

        {/* Component Readiness Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono-tabular">
          <div className="px-3 py-2 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Touch Points</span>
            <span className="text-white font-semibold">
              {telemetry.touchPoints > 0 ? `${telemetry.touchPoints} Fingers` : 'Desktop Pointer'}
            </span>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Audio Engine</span>
            <span className="text-white font-semibold">
              {telemetry.audioSampleRate ? `${Math.round(telemetry.audioSampleRate / 1000)} kHz` : 'Ready'}
            </span>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Gyro Sensor API</span>
            <span className={telemetry.gyroAvailable ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
              {telemetry.gyroAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Data Saver</span>
            <span className={telemetry.saveData ? 'text-amber-400 font-semibold' : 'text-emerald-400 font-semibold'}>
              {telemetry.saveData ? 'ON' : 'OFF'}
            </span>
          </div>
        </div>
      </div>

      {/* Currently Selected Device Full Hardware + Free Fire Headshot/Headset Card */}
      <div className="bg-[#0B0E14] border border-amber-500/40 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <div>
            <div className="text-xs text-amber-400 font-medium">Active Device Full Report</div>
            <h3 className="text-xl font-bold text-white mt-0.5">
              {selectedPhone.brand} {selectedPhone.model}
            </h3>
          </div>
          <div className="text-xs text-slate-400 font-mono-tabular">
            {selectedPhone.os} · {selectedPhone.tier} Class
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
            <div className="text-slate-400">Processor / SoC</div>
            <div className="text-white font-semibold mt-1">{selectedPhone.chipset}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
            <div className="text-slate-400">GPU Graphics</div>
            <div className="text-white font-semibold mt-1">
              {selectedPhone.gpu ?? 'Gaming GPU'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
            <div className="text-slate-400">Display & Refresh</div>
            <div className="text-amber-400 font-semibold font-mono-tabular mt-1">
              {selectedPhone.screenInches}&quot; · {selectedPhone.refreshRate}Hz
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
            <div className="text-slate-400">Touch Sampling</div>
            <div className="text-white font-semibold font-mono-tabular mt-1">
              {selectedPhone.touchSampling}Hz Touch
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
            <div className="text-slate-400">RAM Variants</div>
            <div className="text-white font-semibold font-mono-tabular mt-1">
              {selectedPhone.ramOptions.join(' / ')} GB
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
            <div className="text-slate-400">Storage Variants</div>
            <div className="text-white font-semibold font-mono-tabular mt-1">
              {selectedPhone.storageOptions.map((s) => formatStorageLabel(s)).join(' / ')}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 flex items-start gap-3">
            <Target className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-400">Free Fire Headshot & Recoil</div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {activeStats.headshotPercent} · {activeStats.recoilControl}
              </div>
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 flex items-start gap-3">
            <Headphones className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-400">Free Fire Headset / Sound Setup</div>
              <div className="text-xs sm:text-sm text-slate-200 mt-0.5">
                {activeStats.headsetTip}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Brand Filter across all world devices */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Duniya ka koi bhi phone search karo (jaise iPhone 16, Tecno, RedMagic, Pixel, Moto)..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PHONE_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setBrandFilter(brand)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                brandFilter === brand
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Device Cards Grid or Instant Custom World Phone Detector */}
      {customParsedDevice ? (
        <div className="p-5 rounded-xl bg-[#0B0E14] border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              <span>Custom Device Detected</span>
            </div>
            <div className="text-base font-bold text-white">
              {customParsedDevice.phone.brand} {customParsedDevice.phone.model}
            </div>
            <div className="text-xs text-slate-400 font-mono-tabular">
              {customParsedDevice.detectedSummary} · {customParsedDevice.phone.chipset}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onSelectDeviceAndScroll(
                customParsedDevice.phone,
                customParsedDevice.ramGb,
                customParsedDevice.storageGb
              )
            }
            className="min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Zap className="w-4 h-4" />
            <span>Full Sensitivity Banao</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[540px] overflow-y-auto pr-1">
          {filteredDevices.map((phone) => {
            const stats = estimateDeviceHeadshotStats(phone, phone.defaultRam, 'cs-headshot');
            const isSelected = phone.id === selectedPhone.id;
            return (
              <div
                key={phone.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500'
                    : 'bg-[#0B0E14] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-slate-400">{phone.brand} · {phone.os}</div>
                      <div className="text-base font-semibold text-white">{phone.model}</div>
                    </div>
                    <Smartphone className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                  </div>

                  <div className="text-xs text-slate-400 font-mono-tabular">
                    {phone.chipset} · {phone.refreshRate}Hz · {phone.touchSampling}Hz Touch
                  </div>
                  <div className="text-xs text-slate-400 font-mono-tabular">
                    RAM: {phone.ramOptions.join('/')}GB · Storage: {phone.storageOptions.map((s) => formatStorageLabel(s)).join('/')}
                  </div>
                  <div className="text-xs text-amber-300 font-medium pt-0.5">
                    FF: {stats.headshotPercent}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDeviceAndScroll(phone)}
                  className="min-h-[38px] w-full px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-semibold transition-colors"
                >
                  {isSelected ? 'Selected — Sensitivity Dekho' : 'Select & Check Sensitivity'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
