import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Shield, Activity, Users, Globe, Bell, Sun, Moon, Volume2, VolumeX, Maximize, 
  ExternalLink, Download, Search, ChevronUp, ChevronDown, Check, X,
  Server, Cpu, Database, HardDrive, Keyboard, Clock, AlertTriangle, 
  Terminal, Zap, Filter, RefreshCcw, Lock, Eye, MousePointer2,
  Flame, Calendar, Trophy, Brain, Fingerprint, ArrowUp, ArrowRight, ArrowDown, Copy
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area
} from 'recharts';

// --- CONFIGURATION & CONSTANTS ---
const SERVER_POS = { x: 38, y: 48 };
const COLORS = {
  CRITICAL: '#ff2d55',
  HIGH: '#ff9500',
  MEDIUM: '#ffd60a',
  LOW: '#30d158',
  SSH: '#ff2d55',
  HTTP: '#ff9500',
  FTP: '#ffd60a',
  TELNET: '#30d158',
  SMTP: '#007aff',
  RDP: '#af52de',
  ACCENT: '#00ff64'
};

const COUNTRIES = [
  { name: 'Russia', code: 'RU', flag: '🇷🇺', x: 75, y: 15 },
  { name: 'China', code: 'CN', flag: '🇨🇳', x: 82, y: 30 },
  { name: 'United States', code: 'US', flag: '🇺🇸', x: 15, y: 25 },
  { name: 'Germany', code: 'DE', flag: '🇩🇪', x: 48, y: 18 },
  { name: 'Brazil', code: 'BR', flag: '🇧🇷', x: 28, y: 48 },
  { name: 'Ukraine', code: 'UA', flag: '🇺🇦', x: 53, y: 18 },
  { name: 'Iran', code: 'IR', flag: '🇮🇷', x: 60, y: 28 },
  { name: 'North Korea', code: 'KP', flag: '🇰🇵', x: 85, y: 25 },
  { name: 'India', code: 'IN', flag: '🇮🇳', x: 72, y: 35 },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧', x: 45, y: 15 },
  { name: 'Netherlands', code: 'NL', flag: '🇳🇱', x: 47, y: 16 },
  { name: 'Turkey', code: 'TR', flag: '🇹🇷', x: 55, y: 25 },
  { name: 'South Korea', code: 'KR', flag: '🇰🇷', x: 86, y: 28 },
  { name: 'Vietnam', code: 'VN', flag: '🇻🇳', x: 80, y: 40 },
  { name: 'France', code: 'FR', flag: '🇫🇷', x: 46, y: 20 }
];

const ATTACK_TYPES = [
  'SSH Brute Force', 'Port Scan', 'HTTP Exploit', 'FTP Probe', 
  'SQL Injection', 'XSS Attempt', 'Telnet Login', 'SMTP Relay',
  'RDP Connection', 'DDoS Flood', 'Malware Drop'
];

const PORTS = [22, 80, 21, 23, 25, 3389];

const CVES = [
  { id: 'CVE-2024-21413', desc: 'Microsoft Outlook Remote Code Execution Vulnerability', hits: 1420, sev: 'CRITICAL' },
  { id: 'CVE-2023-49103', desc: 'ownCloud Graph API Information Disclosure', hits: 850, sev: 'HIGH' },
  { id: 'CVE-2023-3519', desc: 'Citrix ADC and Gateway RCE', hits: 2100, sev: 'CRITICAL' },
  { id: 'CVE-2024-27198', desc: 'JetBrains TeamCity Auth Bypass', hits: 540, sev: 'HIGH' },
  { id: 'CVE-2023-22515', desc: 'Atlassian Confluence Privilege Escalation', hits: 1100, sev: 'CRITICAL' },
  { id: 'CVE-2024-21887', desc: 'Ivanti Connect Secure RCE', hits: 760, sev: 'HIGH' }
];

const HN1 = ['PHANTOM', 'IRON', 'SILENT', 'SHADOW', 'NEON', 'DARK', 'STEEL', 'VOID', 'CRIMSON', 'GHOST', 'BINARY', 'TOXIC', 'LASER', 'CHROME', 'SONIC'];
const HN2 = ['WOLF', 'GHOST', 'VIPER', 'BEAR', 'COBRA', 'FALCON', 'LYNX', 'HAWK', 'FOX', 'TIGER', 'RAVEN', 'SHARK'];

const getHackerNickname = (ip) => {
    let hash = 0;
    for (let i = 0; i < ip.length; i++) {
        hash = ip.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx1 = Math.abs(hash) % HN1.length;
    const idx2 = Math.abs(hash >> 8) % HN2.length;
    return `${HN1[idx1]} ${HN2[idx2]}`;
};

const getFingerprintId = (ip) => {
    let hash = 0;
    for (let i = 0; i < ip.length; i++) {
        hash = (hash << 5) - hash + ip.charCodeAt(i);
        hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
    return `FP-${hex.slice(0,4)}-${hex.slice(4,8)}`;
};

// --- UTILS ---
const formatIP = () => Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join('.');
const getSeverity = () => {
  const r = Math.random();
  if (r < 0.15) return 'CRITICAL';
  if (r < 0.40) return 'HIGH';
  if (r < 0.75) return 'MEDIUM';
  return 'LOW';
};

// --- IP Investigation Panel Component ---
const InvestigationPanel = ({ ip, history, isOpen, onClose, onBlock, attackerProfiles }) => {
  if (!isOpen || !ip) return null;

  const profile = attackerProfiles.find(p => p.ip === ip) || {
    attempts: history?.length || 0,
    country: history?.[0]?.country || { name: 'Unknown', flag: '🌐' },
    firstSeen: history?.[history.length - 1]?.timestamp,
    lastSeen: history?.[0]?.timestamp,
    blocked: false
  };

  const attempts = history?.length || 0;
  const threatScore = Math.min(100, attempts * 4);
  const scoreColor = threatScore > 70 ? '#ff2d55' : threatScore > 40 ? '#ff9500' : '#00ff64';

  const uniquePorts = Array.from(new Set(history?.map(h => h.port) || []));
  const uniqueTypes = Array.from(new Set(history?.map(h => h.type) || []));

  const portColors = {
    22: '#30d158',
    80: '#007aff',
    21: '#ff9500',
    23: '#ffd60a',
    3389: '#ff2d55'
  };

  const timelineData = [...(history || [])].reverse().slice(-10).map(h => ({
    time: h.timestamp,
    count: 1
  }));

  const typeCounts = (history || []).reduce((acc, h) => {
    acc[h.type] = (acc[h.type] || 0) + 1;
    return acc;
  }, {});
  const typeData = Object.entries(typeCounts).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

  // SVG Circle Progress
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (threatScore / 100) * circumference;

  return (
    <>
      <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 w-[380px] h-screen bg-[#050d1a] border-l border-[#00ff64]/30 z-[1000] flex flex-col shadow-2xl animate-slide-right-in overflow-hidden font-mono">
        {/* HEADER */}
        <div className="p-6 bg-[#0a1628] border-b border-white/5 relative">
          <button onClick={onClose} className="absolute top-4 right-4 p-1 hover:bg-white/10 rounded-full transition text-white/50 hover:text-white">
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-2xl font-black text-[#00ff64] mt-2">{ip}</h2>
          <div className="flex items-center gap-2 mt-1 opacity-70">
            <span>{profile.country.flag}</span>
            <span className="text-xs font-bold uppercase tracking-wider">{profile.country.name}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-6">
            <div className="bg-red-500/10 border border-red-500/20 p-2 rounded">
              <div className="text-xl font-black text-red-500">{attempts}</div>
              <div className="text-[8px] font-bold opacity-60 uppercase">Attempts</div>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/20 p-2 rounded">
              <div className="text-xl font-black text-orange-500">{uniquePorts.length}</div>
              <div className="text-[8px] font-bold opacity-60 uppercase">Ports</div>
            </div>
            <div className="bg-yellow-500/10 border border-yellow-500/20 p-2 rounded">
              <div className="text-xl font-black text-yellow-500">{uniqueTypes.length}</div>
              <div className="text-[8px] font-bold opacity-60 uppercase">Types</div>
            </div>
          </div>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* THREAT SCORE */}
          <section>
            <h3 className="section-title">Threat Intelligence Score</h3>
            <div className="flex items-center justify-center p-4">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle 
                    cx="64" cy="64" r={radius} 
                    fill="none" 
                    stroke={scoreColor} 
                    strokeWidth="8" 
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black" style={{ color: scoreColor }}>{threatScore}</span>
                  <span className="text-[8px] font-bold opacity-40 uppercase">THREAT</span>
                </div>
              </div>
            </div>
          </section>

          {/* TIMELINE */}
          <section>
            <h3 className="section-title">Attack Timeline</h3>
            <div className="h-[120px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timelineData}>
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#050d1a', border: '1px solid #1a2b45', fontSize: '9px' }}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="count" fill="#ff2d55" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* ALL ATTACKS */}
          <section>
            <h3 className="section-title">Historical Log Stream</h3>
            <div className="bg-black/20 border border-white/5 rounded max-h-[200px] overflow-y-auto custom-scrollbar">
              {(history || []).map((h, i) => (
                <div key={i} className="p-2 border-b border-white/5 flex items-center justify-between group" style={{ borderLeft: `3px solid ${COLORS[h.severity]}` }}>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-white/80">{h.type}</span>
                    <span className="text-[9px] opacity-40">{h.timestamp}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-black opacity-60">P:{h.port}</span>
                    <span className="text-[8px] font-bold px-1 rounded" style={{ backgroundColor: `${COLORS[h.severity]}20`, color: COLORS[h.severity] }}>{h.severity}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* PORTS */}
          <section>
            <h3 className="section-title">Targeted Infrastructure</h3>
            <div className="flex flex-wrap gap-2">
              {uniquePorts.map(p => (
                <span key={p} className="px-2 py-1 rounded text-[10px] font-black border" style={{ borderColor: `${portColors[p] || '#444'}40`, color: portColors[p] || '#888', backgroundColor: `${portColors[p] || '#444'}10` }}>
                  PORT {p}
                </span>
              ))}
            </div>
          </section>

          {/* ATTACK BREAKDOWN */}
          <section>
            <h3 className="section-title">Technique Analysis</h3>
            <div className="h-[100px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={80} style={{ fontSize: '8px', fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
                  <Bar dataKey="value" fill="#00ff64" radius={[0, 2, 2, 0]} barSize={8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* FIRST/LAST SEEN */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <h3 className="section-title !mb-1">First Contact</h3>
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded text-[10px]">
                <Clock className="w-3 h-3 text-[#00ff64]" />
                <span className="font-bold">{profile.firstSeen}</span>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="section-title !mb-1">Last Activity</h3>
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded text-[10px]">
                <Clock className="w-3 h-3 text-red-500" />
                <span className="font-bold">{profile.lastSeen || profile.timestamp}</span>
              </div>
            </div>
          </div>

          {/* RECOMMENDED ACTION */}
          <section>
            <h3 className="section-title">Deep Intel Recommendations</h3>
            {threatScore > 80 ? (
              <div className="p-3 bg-red-900/20 border border-red-500/30 rounded flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-1" />
                <div>
                  <div className="text-[10px] font-black text-red-500 uppercase tracking-widest">IMMEDIATE BLOCK RECOMMENDED</div>
                  <div className="text-[9px] opacity-60 leading-tight mt-1">Critical threat level detected. Automated malicious activity patterns confirmed.</div>
                </div>
              </div>
            ) : threatScore > 40 ? (
              <div className="p-3 bg-orange-900/20 border border-orange-500/30 rounded flex items-start gap-3">
                <Shield className="w-5 h-5 text-orange-500 mt-1" />
                <div>
                  <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest">MONITOR CLOSELY</div>
                  <div className="text-[9px] opacity-60 leading-tight mt-1">Suspicious behavior detected. Multiple reconnaissance attempts logged.</div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-green-900/20 border border-[#00ff64]/30 rounded flex items-start gap-3">
                <Check className="w-5 h-5 text-[#00ff64] mt-1" />
                <div>
                  <div className="text-[10px] font-black text-[#00ff64] uppercase tracking-widest">LOW PRIORITY</div>
                  <div className="text-[9px] opacity-60 leading-tight mt-1">Occasional traffic. No definitive malicious pattern identified yet.</div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* FOOTER BUTTON */}
        <div className="p-6 border-t border-white/5">
          <button 
            onClick={() => onBlock(ip)}
            className={`w-full py-3 rounded text-xs font-black transition-all active:scale-95 ${profile.blocked ? 'bg-gray-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white shadow-[0_0_15px_rgba(220,38,38,0.3)]'}`}
          >
            {profile.blocked ? 'UNBLOCK THIS IP' : 'BLOCK THIS IP'}
          </button>
        </div>
      </div>
    </>
  );
};

// --- COMPONENTS ---

// Internal icon for RDP (must be defined before use)
const Monitor = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="14" x="2" y="3" rx="2" ry="2"/>
    <line x1="8" x2="16" y1="21" y2="21"/>
    <line x1="12" x2="12" y1="17" y2="21"/>
  </svg>
)

const HoneypotCommandCenter = () => {
  // --- STATE ---
  const [time, setTime] = useState(new Date());
  const [totalAttacks, setTotalAttacks] = useState(1248032);
  const [uniqueIPs, setUniqueIPs] = useState(4291);
  const [blockedThreats, setBlockedThreats] = useState(98210);
  const [countriesCount, setCountriesCount] = useState(142);
  const [alerts, setAlerts] = useState([]);
  const [attacks, setAttacks] = useState([]);
  const [attackerProfiles, setAttackerProfiles] = useState([]);
  const [hourlyData, setHourlyData] = useState(Array.from({ length: 24 }, (_, i) => ({ time: `${i}:00`, attacks: Math.floor(Math.random() * 500) + 200 })));
  const [activeServices, setActiveServices] = useState({
    22: { hits: 42310, status: 'LISTENING', history: Array.from({length: 10}, () => Math.floor(Math.random() * 100)) },
    80: { hits: 12903, status: 'LISTENING', history: Array.from({length: 10}, () => Math.floor(Math.random() * 100)) },
    21: { hits: 5431, status: 'LISTENING', history: Array.from({length: 10}, () => Math.floor(Math.random() * 100)) },
    23: { hits: 8902, status: 'OFFLINE', history: Array.from({length: 10}, () => Math.floor(Math.random() * 100)) },
    25: { hits: 3211, status: 'LISTENING', history: Array.from({length: 10}, () => Math.floor(Math.random() * 100)) },
    3389: { hits: 7654, status: 'LISTENING', history: Array.from({length: 10}, () => Math.floor(Math.random() * 100)) }
  });
  
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [alertFilter, setAlertFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showExport, setShowExport] = useState(false);
  const [isAttackWave, setIsAttackWave] = useState(false);
  const [uptime, setUptime] = useState(0);
  const [sysStats, setSysStats] = useState({ cpu: 24, mem: 45, db: 1.2 });
  const [selectedIP, setSelectedIP] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  // FINGERPRINT STATE
  const [selectedFingerprintIP, setSelectedFingerprintIP] = useState(null);
  const [markedResolvedIPs, setMarkedResolvedIPs] = useState(new Set());
  const [watchlist, setWatchlist] = useState(new Set());

  // --- HEATMAP STATE ---
  // 7 rows (Mon-Sun) × 24 cols (hours). Pre-seeded with realistic values.
  const [heatmapData, setHeatmapData] = useState(() => {
    const weekdayWeight = [1.4, 1.4, 1.3, 1.3, 1.2, 0.6, 0.5]; // Mon–Sun
    const hourWeight = (h) => {
      if (h >= 0 && h < 6)  return 0.3;
      if (h >= 6 && h < 9)  return 0.7;
      if (h >= 9 && h < 17) return 1.0;
      if (h >= 17 && h < 22) return 1.5;
      return 0.6;
    };
    return Array.from({ length: 7 }, (_, d) =>
      Array.from({ length: 24 }, (_, h) => {
        const spike = Math.random() < 0.08 ? Math.floor(Math.random() * 80) + 40 : 0;
        return Math.floor((Math.random() * 30 + 5) * weekdayWeight[d] * hourWeight(h)) + spike;
      })
    );
  });
  const [heatmapTab, setHeatmapTab] = useState('heatmap');
  const [dnaAttacks, setDnaAttacks] = useState([]);
  const attackTimestampsRef = useRef([]); // for velocity calc

  // --- REFS ---
  const simulationRef = useRef();
  const idCounter = useRef(0);
  const attackHistoryRef = useRef({}); // { [ip]: Array<Attack> }

  // --- UTILS ---
  const getNextId = () => {
    idCounter.current += 1;
    return `${Date.now()}-${idCounter.current}`;
  };

  // --- EFFECTS ---
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    const uptimeTimer = setInterval(() => setUptime(u => u + 1), 1000);
    return () => { clearInterval(timer); clearInterval(uptimeTimer); };
  }, []);

  useEffect(() => {
    const sysTimer = setInterval(() => {
      setSysStats(prev => ({
        cpu: Math.max(10, Math.min(95, prev.cpu + (Math.random() * 10 - 5))),
        mem: Math.max(30, Math.min(90, prev.mem + (Math.random() * 2 - 1))),
        db: prev.db + 0.0001
      }));
    }, 2000);
    return () => clearInterval(sysTimer);
  }, []);

  // --- SIMULATION ENGINE ---
  const spawnAttack = (intensity = 1, isMainLoop = false) => {
    const numAttacks = intensity > 1 ? intensity : Math.floor(Math.random() * 3) + 1;
    const newAttacks = [];
    const newAlerts = [];
    const serviceUpdates = {};
    const timestamp = new Date().toLocaleTimeString();
    const hour = new Date().getHours();

    for(let i = 0; i < numAttacks; i++) {
      const country = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
      const type = ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)];
      const port = PORTS[Math.floor(Math.random() * PORTS.length)];
      const severity = getSeverity();
      const ip = formatIP();
      const id = getNextId();

      newAttacks.push({
        id, ip, country, type, port, severity, timestamp,
        line: { x1: country.x, y1: country.y, x2: SERVER_POS.x, y2: SERVER_POS.y }
      });

      if (severity === 'CRITICAL' || Math.random() < 0.1) {
        newAlerts.push({
          id: `alert-${id}`, type: severity,
          msg: `${type} detected from ${country.name} (${ip}) on port ${port}`,
          time: timestamp, read: false
        });
      }

      serviceUpdates[port] = (serviceUpdates[port] || 0) + 1;

      // Update IP History Ref
      if (!attackHistoryRef.current[ip]) {
        attackHistoryRef.current[ip] = [];
      }
      attackHistoryRef.current[ip].unshift({
        id, ip, country, type, port, severity, timestamp, date: new Date()
      });
      // Keep only last 100 attacks per IP for performance
      if (attackHistoryRef.current[ip].length > 100) {
        attackHistoryRef.current[ip].pop();
      }
    }

    // Batch State Updates
    setAttacks(prev => [...newAttacks, ...prev].slice(0, 60));
    setAlerts(prev => [...newAlerts, ...prev].slice(0, 40));
    setTotalAttacks(prev => prev + newAttacks.length);
    if(Math.random() < 0.1) setUniqueIPs(prev => prev + 1);

    // Update heatmap for current day/hour
    const now = new Date();
    const dayIdx = (now.getDay() + 6) % 7; // 0=Mon…6=Sun
    const hourIdx = now.getHours();
    setHeatmapData(prev => {
      const next = prev.map(r => [...r]);
      next[dayIdx][hourIdx] = (next[dayIdx][hourIdx] || 0) + newAttacks.length;
      return next;
    });

    // Track timestamps for velocity
    const nowMs = Date.now();
    attackTimestampsRef.current = [...attackTimestampsRef.current, ...newAttacks.map(() => nowMs)].slice(-200);

    // Push to DNA helix
    setDnaAttacks(prev => [...newAttacks.map(a => ({ ...a, dateMs: nowMs })), ...prev].slice(0, 30));

    setActiveServices(prev => {
      const next = { ...prev };
      Object.entries(serviceUpdates).forEach(([port, count]) => {
        if (next[port] && next[port].status === 'LISTENING') {
          next[port] = {
            ...next[port],
            hits: next[port].hits + count,
            history: [...next[port].history.slice(1), Math.floor(Math.random() * 50) + 50]
          };
        }
      });
      return next;
    });

    setAttackerProfiles(prev => {
      let next = [...prev];
      newAttacks.forEach(a => {
        const idx = next.findIndex(p => p.ip === a.ip);
        if (idx > -1) {
          next[idx] = { ...next[idx], attempts: next[idx].attempts + 1, lastSeen: timestamp };
        } else {
          next.push({
            ip: a.ip, country: a.country, type: a.type, 
            attempts: 1, firstSeen: timestamp, lastSeen: timestamp, 
            severity: a.severity, id: `profile-${a.id}`, blocked: false
          });
        }
      });
      return next.sort((a,b) => b.attempts - a.attempts).slice(0, 20);
    });

    setHourlyData(prev => {
      const next = [...prev];
      next[hour] = { ...next[hour], attacks: next[hour].attacks + newAttacks.length };
      return next;
    });

    if (isMainLoop) {
      const nextTick = Math.floor(Math.random() * 3000) + 2000;
      simulationRef.current = setTimeout(() => spawnAttack(1, true), nextTick);
    }
  };


  useEffect(() => {
    if (simulationRef.current) clearTimeout(simulationRef.current);
    spawnAttack(1, true);
    return () => clearTimeout(simulationRef.current);
  }, []);

  const handleAttackWave = () => {
    setIsAttackWave(true);
    let iterations = 0;
    const interval = setInterval(() => {
      spawnAttack(Math.floor(Math.random() * 12) + 8);
      iterations++;
      if(iterations >= 10) {
        clearInterval(interval);
        setTimeout(() => setIsAttackWave(false), 2000);
      }
    }, 400);
  };

  const toggleService = (port) => {
    setActiveServices(prev => ({
      ...prev,
      [port]: { ...prev[port], status: prev[port].status === 'LISTENING' ? 'OFFLINE' : 'LISTENING' }
    }));
  };

  const blockIP = (ip) => {
    setAttackerProfiles(prev => prev.map(p => p.ip === ip ? { ...p, blocked: !p.blocked } : p));
    setBlockedThreats(prev => prev + 1);
  };

  const markAlertRead = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const dismissAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const handleIPClick = (ip) => {
    setSelectedIP(ip);
    setIsPanelOpen(true);
  };

  // --- DERIVED DATA ---
  const typeDistribution = useMemo(() => {
    const counts = {};
    attacks.forEach(a => counts[a.type] = (counts[a.type] || 0) + 1);
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [attacks]);

  const topCountries = useMemo(() => {
    const counts = {};
    attackerProfiles.forEach(p => counts[p.country.name] = (counts[p.country.name] || 0) + p.attempts);
    return Object.keys(counts)
      .map(name => ({ name, count: counts[name], flag: COUNTRIES.find(c => c.name === name)?.flag }))
      .sort((a,b) => b.count - a.count);
  }, [attackerProfiles]);

  const filteredAlerts = alerts.filter(a => alertFilter === 'ALL' || a.type === alertFilter);
  const filteredProfiles = attackerProfiles.filter(p => p.ip.includes(searchTerm) || p.country.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  const formatUptime = (sec) => {
    const h = Math.floor(sec / 3600).toString().padStart(2, '0');
    const m = Math.floor((sec % 3600) / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const heatmapStats = useMemo(() => {
    let peak = { h: 0, val: -1 }, dead = { h: 0, val: Infinity }, busy = { d: 0, val: -1 };
    let dayTotals = [0,0,0,0,0,0,0];
    let hourTotals = new Array(24).fill(0);
    
    heatmapData.forEach((row, d) => {
      let dSum = 0;
      row.forEach((val, h) => {
        dSum += val;
        hourTotals[h] += val;
      });
      if (dSum > busy.val) { busy = { d, val: dSum }; }
      dayTotals[d] = dSum;
    });

    hourTotals.forEach((val, h) => {
      if (val > peak.val) peak = { h, val };
      if (val < dead.val) dead = { h, val };
    });

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    // Prediction logic (next 6 hours based on historical average of those hours)
    const currentHour = new Date().getHours();
    let probs = [];
    let predictedSpike = { h: -1, prob: -1 };
    
    for (let i = 1; i <= 6; i++) {
        let h = (currentHour + i) % 24;
        let pVal = peak.val || 1; 
        // relative to the peak to get 0-100%
        let prob = Math.floor((hourTotals[h] / pVal) * 100);
        // add some random jitter based on current pressure
        prob = Math.min(100, prob + Math.floor(Math.random() * 15));
        probs.push({ h, prob });
        if (prob > predictedSpike.prob) predictedSpike = { h, prob };
    }

    return {
       peakHour: `${peak.h.toString().padStart(2, '0')}:00`,
       deadzone: `${dead.h.toString().padStart(2, '0')}:00`,
       busiestDay: days[busy.d],
       predictedSpike: `${predictedSpike.h.toString().padStart(2, '0')}:00`,
       hourlyProbs: probs
    };
  }, [heatmapData]);

  const { attackVelocity, pattern, topType, topSeverity } = useMemo(() => {
     let typeCounts = {};
     let sevCounts = {};
     let recent = dnaAttacks.slice(0, 50);
     recent.forEach(a => {
         typeCounts[a.type] = (typeCounts[a.type] || 0) + 1;
         sevCounts[a.severity] = (sevCounts[a.severity] || 0) + 1;
     });
     
     let sortedTypes = Object.entries(typeCounts).sort((a,b) => b[1] - a[1]);
     let sortedSevs = Object.entries(sevCounts).sort((a,b) => b[1] - a[1]);
     
     let topT = sortedTypes[0] ? `${sortedTypes[0][0]} (${Math.round((sortedTypes[0][1] / (recent.length||1))*100)}%)` : 'N/A';
     let topS = sortedSevs[0] ? sortedSevs[0][0] : 'N/A';

     const now = Date.now();
     const oneMinAgo = now - 60000;
     const speed = attackTimestampsRef.current.filter(t => t > oneMinAgo).length;

     // Pattern check (last 10)
     const last10 = dnaAttacks.slice(0, 10);
     let detected = "RANDOM PROBING";
     if (last10.length === 10) {
        if (last10.every(a => a.type === last10[0].type)) detected = "BRUTE FORCE CAMPAIGN";
        else if (new Set(last10.map(a => a.type)).size === 10) detected = "RECONNAISSANCE SWEEP";
        else {
           // check if last 10 arrived in under 2 seconds
           if ((last10[0].dateMs - last10[9].dateMs) < 2000) detected = "COORDINATED WAVE";
        }
     }

     return { attackVelocity: speed, pattern: detected, topType: topT, topSeverity: topS };
  }, [dnaAttacks, attacks]);

  const typeColors = useMemo(() => {
     const tc = {};
     ATTACK_TYPES.forEach((t, i) => tc[t] = `hsl(${(i * 360) / ATTACK_TYPES.length}, 80%, 60%)`);
     return tc;
  }, []);

  const getHeatColor = (count) => {
     if (count === 0) return '#0a1628';
     if (count <= 10) return '#0d3320';
     if (count <= 30) return '#1a6640';
     if (count <= 60) return '#26994d';
     if (count <= 100) return '#33cc66';
     return '#00ff64';
  };

  const fingerprintQualifiers = useMemo(() => {
     const nowMs = Date.now();
     return attackerProfiles.filter(p => p.attempts >= 3).map(p => {
         const pAttacks = (attackHistoryRef.current[p.ip] || []);
         const isActive = pAttacks.length > 0 && (nowMs - pAttacks[0].date.getTime()) <= 30000;
         let severityColor = COLORS.LOW;
         if (p.severity === 'CRITICAL') severityColor = COLORS.CRITICAL;
         else if (p.severity === 'HIGH') severityColor = COLORS.HIGH;
         else if (p.severity === 'MEDIUM') severityColor = COLORS.MEDIUM;
         
         return { ...p, isActive, nickname: getHackerNickname(p.ip), severityColor };
     });
  }, [attackerProfiles, attacks]);

  const fingerprintData = useMemo(() => {
     if (!selectedFingerprintIP) return null;
     const profile = attackerProfiles.find(p => p.ip === selectedFingerprintIP);
     if (!profile) return null;
     
     const history = attackHistoryRef.current[selectedFingerprintIP] || [];
     
     // calculate behavior scores
     const durationMins = history.length > 1 ? Math.max(0.1, (history[0].date - history[history.length-1].date) / 60000) : 0.1;
     const apm = history.length / durationMins;
     const aggression = Math.min(100, Math.round(apm * 20));
     
     const uniquePorts = new Set(history.map(h => h.port)).size;
     const stealth = Math.min(100, Math.round(uniquePorts * 15));
     
     const persistence = Math.min(100, Math.round(durationMins));
     
     const uniqueTypes = new Set(history.map(h => h.type));
     const sophistication = Math.min(100, Math.round(uniqueTypes.size * 14));
     
     const danger = Math.round((aggression + stealth + persistence + sophistication) / 4);

     // Top attack types
     const typesMap = {};
     const portsMap = {};
     history.forEach(h => {
        typesMap[h.type] = (typesMap[h.type] || 0) + 1;
        portsMap[h.port] = (portsMap[h.port] || 0) + 1;
     });
     
     const topTypes = Object.entries(typesMap).sort((a,b) => b[1] - a[1]).slice(0,3);
     const topPorts = Object.entries(portsMap).sort((a,b) => b[1] - a[1]).slice(0,3);

     const mainType = topTypes[0] ? topTypes[0][0] : '';
     let signatureDesc = 'This attacker uses mixed techniques suggesting automated tooling.';
     if (mainType.includes('SSH')) signatureDesc = 'This attacker specializes in SSH Brute Force targeting authentication services.';
     else if (mainType.includes('SQL')) signatureDesc = 'This attacker focuses on database exploitation techniques.';
     else if (mainType.includes('Port Scan')) signatureDesc = 'This attacker conducts systematic reconnaissance sweeps.';

     let p1Desc = 'MAY ATTEMPT CREDENTIAL STUFFING';
     let p1Conf = 60;
     if (mainType.includes('SSH')) { p1Desc = 'WILL ESCALATE SSH BRUTE FORCE'; p1Conf = 75; }
     else if (mainType.includes('Port Scan')) { p1Desc = 'LIKELY TO PROBE NEW PORTS'; p1Conf = 70; }

     const trajSevs = history.slice(0, 5).map(h => {
         if(h.severity === 'CRITICAL') return 4;
         if(h.severity === 'HIGH') return 3;
         if(h.severity === 'MEDIUM') return 2;
         return 1;
     });
     let trajectory = 'STABLE';
     if (trajSevs.length >= 2) {
        if (trajSevs[0] > trajSevs[trajSevs.length-1]) trajectory = 'ESCALATING';
        else if (trajSevs[0] < trajSevs[trajSevs.length-1]) trajectory = 'DEESCALATING';
     }

     return {
        profile,
        history: history.slice(0, 10),
        stats: { aggression, stealth, persistence, sophistication, danger },
        signature: { topTypes, topPorts, desc: signatureDesc },
        prediction: { p1Desc, p1Conf, trajectory },
        fpId: getFingerprintId(profile.ip)
     }
  }, [selectedFingerprintIP, attackerProfiles, attacks]);

  const handleExportProfile = () => {
    if(!fingerprintData) return;
    const exportObj = {
        nickname: getHackerNickname(fingerprintData.profile.ip),
        ip: fingerprintData.profile.ip,
        country: fingerprintData.profile.country.name,
        fingerprintId: fingerprintData.fpId,
        behaviorScores: fingerprintData.stats,
        topAttackTypes: fingerprintData.signature.topTypes,
        totalAttempts: fingerprintData.profile.attempts
    };
    navigator.clipboard.writeText(JSON.stringify(exportObj, null, 2));
  };

  const toggleWatchlist = (ip) => {
    setWatchlist(prev => {
        const next = new Set(prev);
        if(next.has(ip)) next.delete(ip); else next.add(ip);
        return next;
    });
  };

  const markResolvedIP = (ip) => {
      setMarkedResolvedIPs(prev => {
          const next = new Set(prev);
          next.add(ip);
          return next;
      });
  };

  // --- RENDERING ---

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#050d1a] text-[#e0ffe8]' : 'bg-gray-100 text-gray-900'} font-mono overflow-x-hidden p-2 flex flex-col gap-3 selection:bg-[#00ff64] selection:text-black`}>
      {/* GLOBAL OVERLAYS */}
      {isAttackWave && (
        <div className="fixed inset-0 z-50 pointer-events-none bg-red-900/20 animate-pulse border-[20px] border-red-600/30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-red-500 text-6xl font-black tracking-widest uppercase">
            Attack Wave Detected
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="h-16 flex items-center justify-between px-4 bg-[#0a1628]/80 border border-[#00ff64]/20 rounded-lg glow-green backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[#00ff64]">
            <Shield className="w-8 h-8 fill-current/20" />
            <h1 className="text-xl font-black tracking-tighter">HONEYPOT COMMAND CENTER</h1>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-[#00ff64]/10 rounded border border-[#00ff64]/30">
            <span className="w-2 h-2 bg-[#00ff64] rounded-full animate-pulse"></span>
            <span className="text-[10px] text-[#00ff64] font-bold">SYSTEM ACTIVE</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm opacity-80">
            <Clock className="w-4 h-4" />
            <span>{time.toLocaleDateString()}</span>
            <span className="font-bold text-[#00ff64]">{time.toLocaleTimeString()}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end">
              <span className="text-[9px] uppercase font-bold text-red-500">Global Pressure</span>
              <span className="text-lg font-black text-red-500 tabular-nums">{totalAttacks.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative cursor-pointer group">
              <Bell className={`w-5 h-5 ${unreadAlertsCount > 0 ? 'animate-ring text-yellow-400' : 'opacity-50'}`} />
              {unreadAlertsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-black group-hover:scale-110 transition">
                  {unreadAlertsCount}
                </span>
              )}
            </div>
            
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-1.5 hover:bg-white/5 rounded">
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={() => setIsSoundEnabled(!isSoundEnabled)} className="p-1.5 hover:bg-white/5 rounded">
              {isSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button className="p-1.5 hover:bg-white/5 rounded">
              <Maximize className="w-4 h-4" />
            </button>
            
            <div className="h-8 w-px bg-[#00ff64]/20 mx-2"></div>
            
            <button 
              onClick={handleAttackWave}
              className="bg-red-600 hover:bg-red-700 text-white text-[11px] font-black px-4 py-2 rounded-md shadow-[0_0_15px_rgba(220,38,38,0.4)] active:scale-95 transition"
            >
              ATTACK WAVE
            </button>
            <button 
              onClick={() => setShowExport(true)}
              className="bg-[#00ff64] hover:bg-[#00cc50] text-black text-[11px] font-black px-4 py-2 rounded-md transition"
            >
              EXPORT
            </button>
          </div>
        </div>
      </nav>

      {/* STATS BAR */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Attacks Today', val: totalAttacks, icon: <Activity className="w-5 h-5" />, color: 'text-red-500', trend: '+12.4%', bg: 'rgba(255, 45, 85, 0.05)' },
          { label: 'Unique Attacker IPs', val: uniqueIPs, icon: <Users className="w-5 h-5" />, color: 'text-orange-500', trend: '+2.1%', bg: 'rgba(255, 149, 0, 0.05)' },
          { label: 'Blocked Threats', val: blockedThreats, icon: <Shield className="w-5 h-5" />, color: 'text-green-500', trend: '+8.7%', bg: 'rgba(0, 255, 100, 0.05)' },
          { label: 'Countries Detected', val: countriesCount, icon: <Globe className="w-5 h-5" />, color: 'text-blue-500', trend: '+0.5%', bg: 'rgba(0, 122, 255, 0.05)' }
        ].map((stat, i) => (
          <div key={i} className="bg-[#0a1628] border border-white/5 p-4 rounded-lg flex items-center justify-between group hover:border-[#00ff64]/30 transition overflow-hidden relative" style={{ backgroundColor: stat.bg }}>
            <div className="absolute -right-2 -bottom-2 opacity-5 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
               {React.cloneElement(stat.icon, { className: "w-24 h-24" })}
            </div>
            <div className="z-10">
              <p className="text-[10px] uppercase font-bold opacity-60 mb-1">{stat.label}</p>
              <h3 className={`text-2xl font-black ${stat.color} tabular-nums animate-pulse-slow`}>{stat.val.toLocaleString()}</h3>
              <div className="flex items-center gap-1 mt-1">
                <ChevronUp className="w-3 h-3 text-[#00ff64]" />
                <span className="text-[10px] text-[#00ff64] font-bold">{stat.trend}</span>
              </div>
            </div>
            <div className={`p-3 rounded-full bg-white/5 ${stat.color} z-10`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* TOP ROW: MAP + FEED */}
      <div className="grid grid-cols-12 gap-3 h-[420px]">
        {/* WORLD MAP */}
        <div className="col-span-8 bg-[#0a1628] border border-white/5 rounded-lg p-4 relative overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-4 z-10">
            <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#00ff64]" />
              Threat Origin Map
            </h2>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-[10px] font-bold opacity-60"><div className="w-2 h-2 rounded-full bg-red-600"></div> Attack Origin</span>
              <span className="flex items-center gap-1 text-[10px] font-bold opacity-60"><div className="w-2 h-2 rounded-full bg-[#00ff64]"></div> Target Server</span>
            </div>
          </div>
          
          <div className="flex-1 relative cyber-grid rounded border border-[#00ff64]/5">
            <svg viewBox="0 0 100 65" className="w-full h-full">
              {/* Simple Landmasses */}
              <path d="M5,20 L15,15 L25,20 L28,35 L20,45 L10,40 Z" fill="#1a2b45" /> {/* NA */}
              <path d="M25,45 L35,48 L32,60 L24,58 Z" fill="#1a2b45" /> {/* SA */}
              <path d="M40,15 L55,12 L58,25 L45,28 Z" fill="#1a2b45" /> {/* EU */}
              <path d="M45,30 L55,32 L58,55 L45,55 Z" fill="#1a2b45" /> {/* AF */}
              <path d="M60,10 L95,12 L90,40 L65,45 Z" fill="#1a2b45" /> {/* ASIA */}
              <path d="M80,50 L90,52 L88,60 L78,58 Z" fill="#1a2b45" /> {/* AU */}
              
              {/* Server */}
              <circle cx={SERVER_POS.x} cy={SERVER_POS.y} r="1" fill="#00ff64" className="animate-pulse shadow-[0_0_10px_#00ff64]" />
              <circle cx={SERVER_POS.x} cy={SERVER_POS.y} r="2.5" fill="none" stroke="#00ff64" strokeWidth="0.1" opacity="0.5" />

              {/* Attack Lines */}
              {attacks.slice(0, 10).map((a, i) => (
                <g key={a.id}>
                  <path 
                    d={`M${a.line.x1},${a.line.y1} Q${(a.line.x1+a.line.x2)/2},${Math.min(a.line.y1, a.line.y2)-5} ${a.line.x2},${a.line.y2}`} 
                    fill="none" 
                    stroke={COLORS[a.severity]} 
                    strokeWidth="0.2" 
                    strokeDasharray="1,1"
                    className="animate-[dash_2s_linear_infinite]"
                    style={{ '--dash-offset': 100 }}
                  />
                  <circle cx={a.line.x1} cy={a.line.y1} r="0.8" fill={COLORS[a.severity]}>
                    <animate attributeName="r" values="0.8;2;0.8" dur="1.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0;1" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                </g>
              ))}
            </svg>
            
            {/* Top Attacking Countries List overlay */}
            <div className="absolute left-4 bottom-4 bg-[#050d1a]/80 backdrop-blur-sm p-3 rounded border border-white/10 text-[10px] w-48 shadow-2xl">
              <h4 className="font-bold border-b border-white/10 pb-1 mb-2">TOP 5 ORIGINS</h4>
              <div className="flex flex-col gap-2">
                {topCountries.slice(0, 5).map((c, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="opacity-40 italic">#{i+1}</span>
                      <span>{c.flag}</span>
                      <span className="font-medium truncate w-20">{c.name}</span>
                    </div>
                    <span className="font-black text-red-500">{c.count.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* LIVE ATTACK FEED */}
        <div className="col-span-4 bg-[#0a1628] border border-white/5 rounded-lg flex flex-col overflow-hidden">
          <div className="p-3 border-b border-white/5 flex items-center justify-between bg-black/20">
            <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-blink"></div>
              Live Attack Feed
            </h2>
            <span className="text-[10px] font-bold opacity-40 uppercase">Last 60 Records</span>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1 custom-scrollbar">
            {attacks.map((a) => (
              <div 
                key={a.id} 
                className="bg-black/20 border border-white/5 rounded p-2 flex flex-col gap-1 relative overflow-hidden group animate-slide-in"
                style={{ borderLeft: `3px solid ${COLORS[a.severity]}`, backgroundColor: `${COLORS[a.severity]}05` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{a.country.flag}</span>
                    <span 
                      className="text-[11px] font-bold text-white/90 cursor-pointer hover:text-[#00ff64] transition-colors"
                      onClick={() => handleIPClick(a.ip)}
                    >
                      {a.ip}
                    </span>
                  </div>
                  <span className="text-[9px] font-black opacity-40">{a.timestamp}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium opacity-60">{a.type}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] px-1 bg-white/5 rounded text-white/50">PORT {a.port}</span>
                    <span 
                      className="text-[8px] font-bold px-1 rounded" 
                      style={{ backgroundColor: `${COLORS[a.severity]}20`, color: COLORS[a.severity] }}
                    >
                      {a.severity}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-3 gap-3 h-[250px]">
        {/* Line Chart */}
        <div className="bg-[#0a1628] border border-white/5 rounded-lg p-4 flex flex-col">
          <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 opacity-60">Attacks Over 24h</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="colorAttacks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ff64" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00ff64" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="time" hide />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#050d1a', border: '1px solid #1a2b45', fontSize: '10px' }}
                  itemStyle={{ color: '#00ff64' }}
                />
                <Area type="monotone" dataKey="attacks" stroke="#00ff64" fillOpacity={1} fill="url(#colorAttacks)" strokeWidth={2} isAnimationActive />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie/Donut Chart */}
        <div className="bg-[#0a1628] border border-white/5 rounded-lg p-4 flex flex-col">
          <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 opacity-60">Attack Distribution</h3>
          <div className="flex-1 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeDistribution.length ? typeDistribution : [{name: 'Waiting', value: 1}]}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {typeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#050d1a', border: '1px solid #1a2b45', fontSize: '10px' }}
                  itemStyle={{ color: '#00ff64' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '9px', opacity: 0.7 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-[#0a1628] border border-white/5 rounded-lg p-4 flex flex-col">
          <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 opacity-60">Top Countries</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={topCountries.slice(0, 8)}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} style={{ fontSize: '9px' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#ffffff05' }} contentStyle={{ backgroundColor: '#050d1a', border: '1px solid #1a2b45', fontSize: '10px' }} />
                <Bar dataKey="count" fill="#ff2d55" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ATTACKER HEATMAP TIMELINE PANEL */}
      <div className="bg-[#0a1628] border border-white/5 rounded-lg flex flex-col p-4 w-full relative">
         <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
            <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
               <Flame className="w-4 h-4 text-orange-500" />
               ATTACKER BEHAVIOR HEATMAP
               <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/10 rounded border border-red-500/20 text-[9px] text-red-500 ml-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-blink"></span> LIVE
               </span>
            </h2>
            <div className="flex items-center gap-2">
               <button 
                  onClick={() => setHeatmapTab('heatmap')}
                  className={`px-4 py-1.5 rounded text-[10px] font-bold transition flex items-center gap-2 ${heatmapTab === 'heatmap' ? 'bg-[#00ff64] text-black' : 'hover:bg-white/5'}`}
               >
                  HEATMAP VIEW
               </button>
               <button 
                  onClick={() => setHeatmapTab('dna')}
                  className={`px-4 py-1.5 rounded text-[10px] font-bold transition flex items-center gap-2 ${heatmapTab === 'dna' ? 'bg-[#00ff64] text-black' : 'hover:bg-white/5'}`}
               >
                  ATTACK DNA
               </button>
            </div>
         </div>

         <div className="flex-1 relative min-h-[300px]">
            {heatmapTab === 'heatmap' ? (
               <div className="flex flex-col h-full justify-between animate-fade-in">
                  <div className="flex">
                     {/* Y-Axis Labels (Days) */}
                     <div className="flex flex-col justify-between pr-4 pt-1 pb-6 w-12 text-[10px] font-bold opacity-50 uppercase text-right">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <span key={d}>{d}</span>)}
                     </div>
                     {/* Grid */}
                     <div className="flex-1 flex flex-col gap-[2px]">
                        {heatmapData.map((row, dIdx) => (
                           <div key={dIdx} className="flex gap-[2px]">
                              {row.map((val, hIdx) => {
                                 const isCurrent = dIdx === ((new Date().getDay() + 6) % 7) && hIdx === new Date().getHours();
                                 const color = getHeatColor(val);
                                 return (
                                    <div 
                                       key={hIdx} 
                                       className="w-[28px] h-[28px] rounded-sm relative group cursor-crosshair"
                                       style={{ 
                                          backgroundColor: color, 
                                          transition: 'background-color 0.3s ease',
                                          boxShadow: val > 100 ? '0 0 10px #00ff64' : 'none',
                                          border: isCurrent ? '1px solid white' : 'none',
                                          animation: `fadeIn 0.5s ease-out ${(dIdx * 24 + hIdx) * 5}ms backwards`
                                       }}
                                    >
                                       <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-black border border-[#00ff64]/50 px-2 py-1 rounded text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition z-10 pointer-events-none">
                                          <span className="text-[#00ff64] font-black">{val} hits</span><br/>
                                          <span className="opacity-60">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][dIdx]} {hIdx.toString().padStart(2,'0')}:00</span>
                                       </div>
                                    </div>
                                 );
                              })}
                           </div>
                        ))}
                     </div>
                  </div>
                  {/* X-Axis Labels (Hours) */}
                  <div className="flex pl-16 pt-2">
                     <div className="flex-1 flex gap-[2px]">
                        {Array.from({length: 24}).map((_, i) => (
                           <div key={i} className="w-[28px] text-[9px] font-bold opacity-50 text-center">
                              {i.toString().padStart(2,'0')}
                           </div>
                        ))}
                     </div>
                  </div>
                  {/* Legend & Stats */}
                  <div className="flex items-center justify-between mt-6 text-[10px] border-t border-white/5 pt-4">
                     <div className="flex items-center gap-4">
                        <span className="font-bold opacity-60">INTENSITY</span>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#0a1628]"></div> None</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#0d3320]"></div> Low</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#1a6640]"></div> Medium</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#26994d]"></div> High</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#33cc66]"></div> Very High</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#00ff64]"></div> Extreme</div>
                     </div>

                     <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded">
                           <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                           <span className="opacity-60 uppercase font-black">Peak Hour</span>
                           <span className="font-black text-yellow-500">{heatmapStats.peakHour}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded">
                           <Moon className="w-3.5 h-3.5 text-blue-500" />
                           <span className="opacity-60 uppercase font-black">Deadzone</span>
                           <span className="font-black text-blue-500">{heatmapStats.deadzone}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded">
                           <Calendar className="w-3.5 h-3.5 text-red-500" />
                           <span className="opacity-60 uppercase font-black">Busiest Day</span>
                           <span className="font-black text-red-500 uppercase">{heatmapStats.busiestDay}</span>
                        </div>
                     </div>
                  </div>
               </div>
            ) : (
               <div className="flex gap-6 h-[400px] animate-fade-in relative">
                  {/* Left Column: Sequence Analysis */}
                  <div className="w-64 flex flex-col gap-4">
                     <div className="bg-[#140a28]/60 border border-purple-500/20 p-4 rounded-lg">
                        <h3 className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-4">Sequence Analysis</h3>
                        <div className="space-y-4">
                           <div>
                              <div className="text-[9px] opacity-60 uppercase mb-1">Primary Vector</div>
                              <div className="text-xs font-black text-white">{topType}</div>
                           </div>
                           <div>
                              <div className="text-[9px] opacity-60 uppercase mb-1">Predominant Severity</div>
                              <div className="text-xs font-black" style={{ color: COLORS[topSeverity] || '#fff' }}>{topSeverity}</div>
                           </div>
                           <div>
                              <div className="text-[9px] opacity-60 uppercase mb-1">Attack Velocity</div>
                              <div className="text-xl font-black text-[#00ff64]">{attackVelocity}<span className="text-[10px] ml-1 opacity-60">req/min</span></div>
                           </div>
                           <div className="pt-2 border-t border-white/5 font-black uppercase text-[10px]">
                              Pattern Detected:<br/>
                              <span className="text-orange-500 mt-1 block">{pattern}</span>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Middle Column: DNA Helix SVG Visualization */}
                  <div className="flex-1 bg-[#140a28]/80 border border-purple-500/10 rounded-lg overflow-hidden relative flex justify-center items-center">
                     <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNxZTMxNDFhIiBmaWxsLW9wYWNpdHk9IjAuNSIvPjwvc3ZnPg==')] opacity-[0.03]"></div>
                     
                     <svg viewBox="0 0 200 400" className="w-[200px] h-full overflow-visible">
                        {/* the group that scrolls up */}
                        <g className="animate-helix-scroll">
                           {dnaAttacks.map((attack, i) => {
                              // We place the 30 attacks along the Y axis, spacing them nicely.
                              // The scroll animation (translateY) will move them upwards.
                              const idx = i; // 0 is bottom, highest is top
                              const y = 400 - (idx * 20); // space them by 20px
                              
                              // the angle for calculating X (helix curve)
                              const angle = (y / 40); 
                              const leftX = 60 + 20 * Math.sin(angle);
                              const rightX = 140 - 20 * Math.sin(angle);
                              
                              const sevColor = COLORS[attack.severity];
                              const typColor = typeColors[attack.type];

                              return (
                                 <g key={attack.id} className="group cursor-pointer">
                                    {/* Rung connection */}
                                    <line x1={leftX} y1={y} x2={rightX} y2={y} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                                    
                                    {/* Left Dot (Severity) */}
                                    <circle cx={leftX} cy={y} r="3" fill={sevColor}>
                                       <animate attributeName="r" values="3;4.5;3" dur={`${1.5 + (i%2)}s`} repeatCount="indefinite" />
                                    </circle>
                                    
                                    {/* Right Dot (Type) */}
                                    <circle cx={rightX} cy={y} r="3" fill={typColor}>
                                       <animate attributeName="r" values="3;4.5;3" dur={`${1.8 + (i%2)}s`} repeatCount="indefinite" />
                                    </circle>

                                    {/* Hover interaction area (invisible rect over the rung) */}
                                    <rect x="30" y={y-10} width="140" height="20" fill="transparent" />

                                    {/* Tooltip (rendered dynamically inside SVG for simplicity) */}
                                    <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                       <rect x="0" y={y-35} width="200" height="30" fill="#050d1a" stroke="#00ff64" strokeWidth="1" rx="4" />
                                       <text x="5" y={y-23} fill="#fff" fontSize="6px" fontWeight="bold" fontFamily="monospace">
                                          {attack.ip} [{attack.country.code}]
                                       </text>
                                       <text x="200" y={y-23} fill={sevColor} fontSize="6px" fontWeight="bold" fontFamily="monospace" textAnchor="end">
                                          {attack.severity}
                                       </text>
                                       <text x="5" y={y-13} fill="#00ff64" fontSize="6px" opacity="0.8" fontFamily="monospace">
                                          {attack.type} : PORT {attack.port} : {attack.timestamp}
                                       </text>
                                    </g>
                                 </g>
                              );
                           })}
                        </g>
                        
                        {/* Fog overlays top and bottom to make them fade in/out smoothly */}
                        <rect x="0" y="0" width="200" height="40" fill="url(#helixGradientTop)" />
                        <rect x="0" y="360" width="200" height="40" fill="url(#helixGradientBottom)" />
                        
                        <defs>
                           <linearGradient id="helixGradientTop" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#140a28" stopOpacity="1" />
                              <stop offset="100%" stopColor="#140a28" stopOpacity="0" />
                           </linearGradient>
                           <linearGradient id="helixGradientBottom" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#140a28" stopOpacity="0" />
                              <stop offset="100%" stopColor="#140a28" stopOpacity="1" />
                           </linearGradient>
                        </defs>
                     </svg>
                  </div>

                  {/* Right Column: Legend */}
                  <div className="w-48 bg-[#140a28]/60 border border-purple-500/20 p-4 rounded-lg flex flex-col gap-4 overflow-y-auto custom-scrollbar">
                     <div>
                        <h4 className="text-[9px] font-black uppercase text-purple-400 mb-2 border-b border-purple-500/20 pb-1">Left Strand: Severity</h4>
                        {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(sev => (
                           <div key={sev} className="flex items-center gap-2 mb-1">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[sev] }}></div>
                              <span className="text-[10px]">{sev}</span>
                           </div>
                        ))}
                     </div>
                     <div>
                        <h4 className="text-[9px] font-black uppercase text-purple-400 mb-2 border-b border-purple-500/20 pb-1">Right Strand: Vector</h4>
                        {ATTACK_TYPES.map(type => (
                           <div key={type} className="flex items-center gap-2 mb-1.5">
                              <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: typeColors[type], boxShadow: `0 0 5px ${typeColors[type]}80` }}></div>
                              <span className="text-[9px] whitespace-nowrap overflow-hidden text-ellipsis leading-none opacity-80">{type}</span>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            )}

            {/* ATTACKER SCHEDULE PREDICTION */}
            <div className="mt-4 pt-4 border-t border-white/5">
               <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-orange-500">Attacker Schedule Prediction</h3>
                  <div className="flex items-center gap-1 text-[9px] font-bold">
                     <span className="opacity-40">PREDICTED NEXT SPIKE AT:</span>
                     <span className={`px-2 py-0.5 rounded bg-red-500/20 text-red-500 border border-red-500/30 animate-pulse`}>{heatmapStats.predictedSpike}</span>
                  </div>
               </div>
               <div className="grid grid-cols-6 gap-2">
                  {heatmapStats.hourlyProbs.map((ph, i) => {
                     let barColor = ph.prob > 80 ? 'bg-red-500' : ph.prob > 60 ? 'bg-orange-500' : ph.prob > 30 ? 'bg-yellow-500' : 'bg-[#00ff64]';
                     let isPeak = `${ph.h.toString().padStart(2, '0')}:00` === heatmapStats.predictedSpike;
                     return (
                        <div key={i} className={`bg-black/20 p-2 rounded border ${isPeak ? 'border-red-500' : 'border-white/5'} flex flex-col gap-1 relative overflow-hidden group`}>
                           {isPeak && <div className="absolute inset-0 border border-red-500/50 animate-pulse rounded pointer-events-none"></div>}
                           <span className="text-[10px] font-black">{ph.h.toString().padStart(2, '0')}:00</span>
                           <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div className={`h-full ${barColor} transition-all duration-1000`} style={{ width: `${ph.prob}%` }}></div>
                           </div>
                           <span className="text-[9px] font-bold opacity-60 text-right">{ph.prob}% Threat Prob</span>
                        </div>
                     )
                  })}
               </div>
               <div className="text-[8px] opacity-30 mt-2 text-right italic font-bold">
                  * PREDICTION BASED ON HISTORICAL PATTERNS
               </div>
            </div>
         </div>
      </div>

      {/* SERVICES PANEL */}
      <div className="grid grid-cols-6 gap-3">
        {[
          { icon: <Lock />, name: 'SSH', port: 22, color: 'text-red-500' },
          { icon: <ExternalLink />, name: 'HTTP', port: 80, color: 'text-orange-500' },
          { icon: <Download />, name: 'FTP', port: 21, color: 'text-yellow-500' },
          { icon: <Terminal />, name: 'Telnet', port: 23, color: 'text-green-500' },
          { icon: <Bell />, name: 'SMTP', port: 25, color: 'text-blue-500' },
          { icon: <Monitor />, name: 'RDP', port: 3389, color: 'text-purple-500' },
        ].map((s, i) => {
          const service = activeServices[s.port];
          const isOff = service.status === 'OFFLINE';
          return (
            <div key={i} className={`bg-[#0a1628] border ${isOff ? 'border-white/5' : 'border-[#00ff64]/20'} p-3 rounded-lg flex flex-col gap-2 relative transition-all duration-500`}>
              <div className="flex items-center justify-between">
                <div className={`p-1.5 rounded ${s.color} bg-white/5`}>
                  {React.cloneElement(s.icon, { className: "w-4 h-4" })}
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[8px] font-black opacity-40">PORT {s.port}</span>
                  <span className={`text-[9px] font-black ${isOff ? 'text-red-500' : 'text-[#00ff64]'}`}>{service.status}</span>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-black">{s.name}</h4>
                <p className="text-lg font-black tabular-nums">{service.hits.toLocaleString()}</p>
              </div>
              <div className="h-8 w-full mt-1">
                 <svg className="w-full h-full" viewBox="0 0 100 20">
                    <path 
                        d={`M${service.history.map((h, idx) => `${idx*10},${20 - (h/100*18)}`).join(' L')}`} 
                        fill="none" 
                        stroke={isOff ? '#444' : s.color.replace('text-', '')} 
                        strokeWidth="1.5"
                    />
                 </svg>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[8px] opacity-40 uppercase tracking-tighter">Hits/24h</span>
                <button 
                  onClick={() => toggleService(s.port)}
                  className={`w-8 h-4 rounded-full relative transition-colors ${isOff ? 'bg-gray-700' : 'bg-[#00ff64]'}`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isOff ? 'left-0.5' : 'left-4.5'}`}></div>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ATTACKER FINGERPRINTING SYSTEM */}
      <div className="bg-[#0a1628] border border-white/5 rounded-lg flex flex-col w-full h-[500px]">
          <div className="flex items-center gap-2 p-4 border-b border-white/5">
             <Fingerprint className="w-5 h-5 text-[#00ff64] animate-pulse-slow" style={{ filter: 'drop-shadow(0 0 5px rgba(0,255,100,0.5))' }} />
             <h2 className="text-xs font-bold uppercase tracking-widest text-white" style={{ textShadow: '0 0 10px rgba(0, 255, 100, 0.5)' }}>
                ATTACKER FINGERPRINTING SYSTEM
             </h2>
          </div>
          
          <div className="flex flex-1 overflow-hidden">
              {/* LEFT COLUMN: LIST */}
              <div className="w-[280px] border-r border-white/5 flex flex-col overflow-y-auto custom-scrollbar">
                  {fingerprintQualifiers.map(p => {
                      const isSelected = selectedFingerprintIP === p.ip;
                      return (
                          <div 
                              key={p.ip} 
                              onClick={() => setSelectedFingerprintIP(p.ip)}
                              className={`p-3 border-b border-white/5 cursor-pointer transition flex items-center gap-3 relative
                                  ${isSelected ? 'bg-white/5 border-l-2 border-l-[#00ff64]' : 'hover:bg-black/20 border-l-2 border-l-transparent'}
                              `}
                          >
                              <div className="w-[44px] h-[44px] rounded-full bg-[#050d1a] flex items-center justify-center relative flex-shrink-0" style={{ border: `2px solid ${p.severityColor}` }}>
                                  <span className="text-[10px] font-bold text-white/80">{p.ip.split('.').slice(0,2).join('.')}</span>
                                  <div className="absolute -top-1 -right-1 bg-black/80 text-white text-[8px] font-black px-1 rounded-sm border border-white/10">
                                      {p.attempts}
                                  </div>
                              </div>
                              <div className="flex flex-col overflow-hidden">
                                  <div className="flex items-center gap-2">
                                      <span className="text-[11px] font-black truncate text-white">{p.nickname}</span>
                                      {p.isActive && <div className="px-1 py-0.5 bg-red-500/20 border border-red-500/40 rounded text-[7px] text-red-500 font-bold animate-blink">LIVE</div>}
                                  </div>
                                  <span className="text-[9px] text-[#00ff64] font-mono">{p.ip}</span>
                              </div>
                          </div>
                      );
                  })}
                  {!fingerprintQualifiers.length && (
                      <div className="p-8 text-center opacity-40 text-[10px] uppercase font-bold">
                          Awaiting sufficient data...<br/>(3+ attacks required)
                      </div>
                  )}
              </div>

              {/* RIGHT COLUMN: DETAILS */}
              <div className="flex-1 relative overflow-y-auto custom-scrollbar bg-black/20">
                  {!fingerprintData ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 gap-4">
                          <Fingerprint className="w-16 h-16 text-[#00ff64]" />
                          <span className="text-xs font-bold uppercase tracking-widest text-[#00ff64]">SELECT AN ATTACKER TO ANALYZE</span>
                      </div>
                  ) : (
                      <div className={`p-6 flex flex-col gap-6 transition duration-500 ${markedResolvedIPs.has(selectedFingerprintIP) ? 'opacity-50 grayscale pointer-events-none' : ''}`}>
                          {markedResolvedIPs.has(selectedFingerprintIP) && (
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 text-4xl font-black text-[#00ff64] uppercase tracking-[0.5em] border-4 border-[#00ff64] px-8 py-4 rotate-[-15deg] opacity-80" style={{ textShadow: '0 0 20px #00ff64', boxShadow: '0 0 50px rgba(0,255,100,0.2)' }}>
                                  RESOLVED
                              </div>
                          )}

                          {/* Identity Header */}
                          <div className="flex justify-between items-start border-b border-white/10 pb-4">
                              <div>
                                  <h1 className="text-[18px] font-bold text-[#00ff64]">{fingerprintData.profile.nickname}</h1>
                                  <div className="flex items-center gap-3 mt-1">
                                      <span className="text-xs font-mono font-bold">{fingerprintData.profile.ip}</span>
                                      <span className="text-[10px] flex items-center gap-1 opacity-70">
                                          <span>{fingerprintData.profile.country.flag}</span>
                                          {fingerprintData.profile.country.name}
                                      </span>
                                  </div>
                              </div>
                              <div className="flex flex-col items-end gap-1">
                                  <div className="text-[10px] font-mono opacity-60">{fingerprintData.fpId}</div>
                                  <div className="text-red-500 font-black text-sm">{fingerprintData.profile.attempts.toLocaleString()} Hits</div>
                              </div>
                          </div>

                          {/* Behavior Analysis & Prediction row */}
                          <div className="grid grid-cols-2 gap-6 border-b border-white/10 pb-6">
                              <div className="flex flex-col gap-3">
                                  <h3 className="text-[10px] font-bold tracking-[2px] text-[#4a7060] uppercase flex items-center gap-2">
                                      <Brain className="w-4 h-4" /> BEHAVIOR ANALYSIS
                                  </h3>
                                  {[
                                      { label: 'AGGRESSION', val: fingerprintData.stats.aggression },
                                      { label: 'STEALTH', val: fingerprintData.stats.stealth },
                                      { label: 'PERSISTENCE', val: fingerprintData.stats.persistence },
                                      { label: 'SOPHISTICATION', val: fingerprintData.stats.sophistication },
                                      { label: 'DANGER LEVEL', val: fingerprintData.stats.danger }
                                  ].map((bar, i) => {
                                      const color = bar.val > 70 ? 'bg-red-500' : bar.val >= 40 ? 'bg-yellow-500' : 'bg-[#00ff64]';
                                      return (
                                          <div key={i} className="flex items-center gap-3">
                                              <span className="text-[9px] w-24 font-bold opacity-70">{bar.label}</span>
                                              <div className="flex-1 h-[8px] bg-[#050d1a] rounded-[3px] overflow-hidden">
                                                  <div className={`h-full ${color} transition-all duration-[1000ms]`} style={{ width: `${bar.val}%` }}></div>
                                              </div>
                                              <span className="text-[9px] font-bold w-6 text-right">{bar.val}%</span>
                                          </div>
                                      );
                                  })}
                              </div>

                              <div className="flex flex-col gap-3">
                                  <h3 className="text-[10px] font-bold tracking-[2px] text-[#4a7060] uppercase flex items-center gap-2">
                                      <Zap className="w-4 h-4" /> NEXT MOVE PREDICTION
                                  </h3>
                                  <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[9px] font-bold opacity-60">THREAT TRAJECTORY:</span>
                                      <span className={`text-[9px] font-black flex items-center gap-1 ${fingerprintData.prediction.trajectory === 'ESCALATING' ? 'text-red-500' : fingerprintData.prediction.trajectory === 'DEESCALATING' ? 'text-[#00ff64]' : 'text-yellow-500'}`}>
                                          {fingerprintData.prediction.trajectory === 'ESCALATING' && <ArrowUp className="w-3 h-3" />}
                                          {fingerprintData.prediction.trajectory === 'STABLE' && <ArrowRight className="w-3 h-3" />}
                                          {fingerprintData.prediction.trajectory === 'DEESCALATING' && <ArrowDown className="w-3 h-3" />}
                                          {fingerprintData.prediction.trajectory}
                                      </span>
                                  </div>
                                  {[
                                      { label: fingerprintData.prediction.p1Desc, prob: fingerprintData.prediction.p1Conf },
                                      { label: 'LATERAL MOVEMENT ATTEMPT', prob: 45 },
                                      { label: 'WILL CHANGE SOURCE IP', prob: 30 }
                                  ].map((pred, i) => (
                                      <div key={i} className="flex flex-col gap-1">
                                          <div className="flex justify-between items-center text-[9px] font-bold">
                                              <span>{i+1}. {pred.label}</span>
                                              <span className="opacity-60">{pred.prob}%</span>
                                          </div>
                                          <div className="h-[4px] bg-[#050d1a] rounded-[2px] overflow-hidden">
                                              <div className={`h-full transition-all duration-1000 ${pred.prob > 70 ? 'bg-red-500' : pred.prob > 40 ? 'bg-yellow-500' : 'bg-[#00ff64]'}`} style={{ width: `${pred.prob}%` }}></div>
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {/* Attack Signature & Timeline row */}
                          <div className="flex flex-col gap-4 border-b border-white/10 pb-6">
                              <h3 className="text-[10px] font-bold tracking-[2px] text-[#4a7060] uppercase">ATTACK SIGNATURE</h3>
                              <div className="flex items-center gap-2 flex-wrap">
                                  {fingerprintData.signature.topTypes.map(([type, count]) => (
                                      <div key={type} className="px-3 py-1 bg-[#1a2b45] text-white text-[10px] font-bold rounded-full border border-white/10 flex items-center gap-2">
                                          {type} <span className="opacity-50 ml-1">{count}</span>
                                      </div>
                                  ))}
                                  {fingerprintData.signature.topPorts.map(([port, _]) => (
                                      <div key={port} className="px-2 py-1 bg-black/40 text-[9px] font-black opacity-60 rounded-full border border-white/5">
                                          PORT {port}
                                      </div>
                                  ))}
                              </div>
                              <p className="text-[10px] italic opacity-70 leading-relaxed border-l-2 border-[#4a7060] pl-3">
                                  "{fingerprintData.signature.desc}"
                              </p>
                          </div>

                          <div className="flex flex-col gap-4">
                              <h3 className="text-[10px] font-bold tracking-[2px] text-[#4a7060] uppercase flex items-center gap-2">
                                  <Clock className="w-4 h-4" /> ATTACK TIMELINE
                              </h3>
                              <div className="w-full h-[60px] relative overflow-x-auto custom-scrollbar flex items-center py-2 px-10">
                                  <svg width={Math.max(600, fingerprintData.history.length * 60)} height="40" className="overflow-visible">
                                      {/* Baseline */}
                                      <line x1="0" y1="20" x2="100%" y2="20" stroke="#0d3320" strokeWidth="2" />
                                      {/* Nodes */}
                                      {fingerprintData.history.slice().reverse().map((atk, i) => {
                                          const x = 20 + i * 50; 
                                          const color = COLORS[atk.severity] || COLORS.LOW;
                                          return (
                                              <g key={atk.id} className="group cursor-help">
                                                  <circle cx={x} cy="20" r="5" fill={color}>
                                                      <animate attributeName="r" values="5;7;5" dur="2s" repeatCount="indefinite" />
                                                  </circle>
                                                  <text x={x} y="35" textAnchor="middle" fill="#fff" fontSize="7px" opacity="0.5" fontWeight="bold">
                                                      {atk.type.substring(0,3).toUpperCase()}
                                                  </text>
                                                  {/* Tooltip */}
                                                  <g className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                      <rect x={x - 40} y="-15" width="80" height="25" fill="#050d1a" rx="3" stroke={color} />
                                                      <text x={x} y="-6" textAnchor="middle" fill="#fff" fontSize="6px" fontWeight="bold">
                                                          {atk.timestamp} | P:{atk.port}
                                                      </text>
                                                      <text x={x} y="4" textAnchor="middle" fill={color} fontSize="6px" fontWeight="bold">
                                                          {atk.severity}
                                                      </text>
                                                  </g>
                                              </g>
                                          );
                                      })}
                                  </svg>
                              </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-3 mt-auto pt-4 border-t border-white/5">
                              <button 
                                  onClick={() => blockIP(selectedFingerprintIP)}
                                  className={`px-4 py-2 rounded text-[10px] font-bold border transition ${fingerprintData.profile.blocked ? 'border-white/20 text-white/50 bg-white/5' : 'border-red-500 text-red-500 hover:bg-red-500/10'}`}
                              >
                                  {fingerprintData.profile.blocked ? 'UNBLOCK' : 'BLOCK IP'}
                              </button>
                              <button 
                                  onClick={() => toggleWatchlist(selectedFingerprintIP)}
                                  className={`px-4 py-2 rounded text-[10px] font-bold border transition flex items-center gap-2 ${watchlist.has(selectedFingerprintIP) ? 'bg-orange-500 text-black border-orange-500' : 'border-orange-500 text-orange-500 hover:bg-orange-500/10'}`}
                              >
                                  {watchlist.has(selectedFingerprintIP) && <Eye className="w-3 h-3" />}
                                  {watchlist.has(selectedFingerprintIP) ? 'ON WATCHLIST' : 'WATCHLIST'}
                              </button>
                              <button 
                                  onClick={handleExportProfile}
                                  className="px-4 py-2 rounded text-[10px] font-bold border border-blue-500 text-blue-500 hover:bg-blue-500/10 transition flex items-center gap-2"
                              >
                                  <Copy className="w-3 h-3" /> EXPORT PROFILE
                              </button>
                              <button 
                                  onClick={() => markResolvedIP(selectedFingerprintIP)}
                                  className="px-4 py-2 rounded text-[10px] font-bold border border-white/20 text-white/50 hover:border-[#00ff64] hover:text-[#00ff64] transition ml-auto"
                              >
                                  MARK RESOLVED
                              </button>
                          </div>
                      </div>
                  )}
              </div>
          </div>
      </div>

      {/* MIDDLE ROW: PROFILES + THREAT INTEL */}
      <div className="grid grid-cols-12 gap-3">
        {/* ATTACKER PROFILES TABLE */}
        <div className="col-span-8 bg-[#0a1628] border border-white/5 rounded-lg flex flex-col p-4">
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Users className="w-4 h-4 text-[#00ff64]" />
              Hostile Node Profiling
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-30" />
              <input 
                type="text" 
                placeholder="SEARCH IP / DOMAIN..." 
                className="bg-black/30 border border-white/10 rounded px-8 py-1.5 text-[10px] w-64 focus:border-[#00ff64]/50 focus:outline-none transition"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px]">
              <thead>
                <tr className="border-b border-white/10 opacity-40 font-black uppercase">
                  <th className="pb-2">Rk</th>
                  <th className="pb-2">IP Address</th>
                  <th className="pb-2">Region</th>
                  <th className="pb-2">Vectors</th>
                  <th className="pb-2">Attempts</th>
                  <th className="pb-2">Level</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProfiles.slice(0, 10).map((p, i) => (
                  <tr key={p.ip} className={`group hover:bg-white/5 transition duration-150 ${p.blocked ? 'opacity-40 grayscale' : ''}`}>
                    <td className="py-2.5 font-bold italic opacity-40">{i+1}</td>
                    <td 
                      className="py-2.5 font-black text-[#00ff64] cursor-pointer hover:text-[#00ff64] hover:underline"
                      onClick={() => handleIPClick(p.ip)}
                    >
                      {p.ip}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <span>{p.country.flag}</span>
                        <span>{p.country.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 opacity-70">{p.type}</td>
                    <td className="py-2.5 font-black tabular-nums">{p.attempts.toLocaleString()}</td>
                    <td className="py-2.5">
                       <span className={`px-2 py-0.5 rounded-full text-[8px] font-black`} style={{ backgroundColor: `${COLORS[p.severity]}20`, color: COLORS[p.severity] }}>
                         {p.severity}
                       </span>
                    </td>
                    <td className="py-2.5 text-right">
                       <button 
                        onClick={() => blockIP(p.ip)}
                        className={`px-3 py-1 rounded border text-[9px] font-bold transition flex items-center gap-1 ml-auto ${p.blocked ? 'bg-[#00ff64] border-[#00ff64] text-black' : 'border-white/10 hover:border-red-500'}`}
                       >
                         {p.blocked ? <Check className="w-3 h-3" /> : null}
                         {p.blocked ? 'BLOCKED' : 'BLOCK IP'}
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* THREAT INTELLIGENCE PANEL */}
        <div className="col-span-4 bg-[#0a1628] border border-white/5 rounded-lg p-4 flex flex-col gap-4">
           <div>
             <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-[#00ff64]" />
              Threat Intel (CVEs)
            </h2>
            <div className="flex flex-col gap-3">
              {CVES.map(cve => (
                <div key={cve.id} className="group cursor-help">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black text-blue-400">{cve.id}</span>
                    <span className={`text-[8px] font-bold px-1.5 rounded`} style={{ backgroundColor: `${COLORS[cve.sev]}20`, color: COLORS[cve.sev] }}>{cve.hits} Hits</span>
                  </div>
                  <p className="text-[9px] opacity-50 line-clamp-1 group-hover:opacity-100 transition">{cve.desc}</p>
                </div>
              ))}
            </div>
           </div>
           
           <div className="border-t border-white/5 pt-4">
              <h2 className="text-[10px] font-bold uppercase opacity-60 mb-3">Malware Signatures</h2>
              <div className="grid grid-cols-2 gap-2 text-[9px]">
                <div className="flex justify-between border-b border-white/5 pb-1"><span>Win.Trojan.Xor</span> <span className="text-red-500 font-bold">4.2K</span></div>
                <div className="flex justify-between border-b border-white/5 pb-1"><span>Linux.Mirai.Gen</span> <span className="text-orange-500 font-bold">9.1K</span></div>
                <div className="flex justify-between border-b border-white/5 pb-1"><span>Cisco.Exploit.IKE</span> <span className="text-yellow-500 font-bold">1.2K</span></div>
                <div className="flex justify-between border-b border-white/5 pb-1"><span>IoT.Bot.Reaper</span> <span className="text-red-500 font-bold">3.5K</span></div>
              </div>
           </div>

           <div className="flex-1 flex flex-col justify-end">
              <div className="bg-black/40 p-3 rounded border border-white/5 flex items-center justify-between">
                <div>
                  <h4 className="text-[10px] font-bold uppercase">Botnet Activity</h4>
                  <p className="text-[9px] opacity-40">N-Node Convergence</p>
                </div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${i % 2 === 0 ? 'bg-red-500 animate-pulse' : 'bg-white/10'}`}></div>
                  ))}
                </div>
              </div>
           </div>
        </div>
      </div>

      {/* ALERTS PANEL */}
      <div className="bg-[#0a1628] border border-white/5 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              Incidence Journal
            </h2>
            <div className="flex items-center gap-1">
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map(f => (
                <button 
                  key={f}
                  onClick={() => setAlertFilter(f)}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold transition ${alertFilter === f ? 'bg-white/10' : 'opacity-40 hover:opacity-100'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <span className="text-[10px] opacity-40">{filteredAlerts.length} Active Incidents</span>
        </div>

        <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto custom-scrollbar">
          {filteredAlerts.map(alert => (
            <div 
              key={alert.id} 
              className={`flex items-center justify-between p-2 rounded bg-black/30 border border-white/5 group animate-slide-in ${alert.read ? 'opacity-40' : 'glow-red'}`}
              style={{ borderLeft: `2px solid ${COLORS[alert.type]}` }}
            >
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black" style={{ color: COLORS[alert.type] }}>[{alert.type}]</span>
                  <span className="text-[9px] opacity-40 font-bold">{alert.time}</span>
                </div>
                <p className="text-[10px] font-medium leading-tight">{alert.msg}</p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                <button onClick={() => markAlertRead(alert.id)} className="p-1 hover:bg-[#00ff64]/20 rounded text-[#00ff64]">
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => dismissAlert(alert.id)} className="p-1 hover:bg-red-500/20 rounded text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {!filteredAlerts.length && (
            <div className="col-span-2 py-8 text-center opacity-30 italic text-xs">
              No active threats matching filter. Sector secure.
            </div>
          )}
        </div>
      </div>

      {/* SYSTEM HEALTH FOOTER */}
      <footer className="h-10 mt-auto flex items-center justify-between px-4 bg-black/40 border border-white/5 rounded-lg text-[10px] font-bold">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3 text-[#00ff64]" />
            <span className="opacity-40 uppercase">UPTIME:</span>
            <span className="text-[#00ff64] tabular-nums font-black">{formatUptime(uptime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCcw className="w-3 h-3 text-[#00ff64] animate-spin-slow" />
            <span className="opacity-40 uppercase">LOGS:</span>
            <span className="tabular-nums font-black text-[#00ff64]">{(totalAttacks * 1.5).toFixed(0).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-6 border-l border-white/10 pl-6">
             <div className="flex items-center gap-2 w-32">
                <Cpu className="w-3 h-3" />
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-1000 ${sysStats.cpu > 80 ? 'bg-red-500' : 'bg-[#00ff64]'}`} 
                    style={{ width: `${sysStats.cpu}%` }}
                   ></div>
                </div>
                <span className="w-6 text-right tabular-nums">{sysStats.cpu.toFixed(0)}%</span>
             </div>
             <div className="flex items-center gap-2 w-32">
                <Database className="w-3 h-3" />
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${sysStats.mem}%` }}></div>
                </div>
                <span className="w-6 text-right tabular-nums">{sysStats.mem.toFixed(0)}%</span>
             </div>
             <div className="flex items-center gap-2">
                <HardDrive className="w-3 h-3" />
                <span className="opacity-40 uppercase">DB SIZE:</span>
                <span className="font-black tabular-nums">{sysStats.db.toFixed(2)} MB</span>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 opacity-30 hover:opacity-100 transition">
              <Keyboard className="w-3.5 h-3.5" />
              <span>[ESC] CLOSE [F] EXPORT [W] WAVE</span>
           </div>
           <div className="h-4 w-px bg-white/10"></div>
           <span className="opacity-40">V4.2.0-STABLE</span>
        </div>
      </footer>

      {/* EXPORT MODAL */}
      {showExport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in p-10">
           <div className="bg-[#0a1628] border border-[#00ff64]/30 rounded-xl shadow-[0_0_50px_rgba(0,255,100,0.1)] w-full max-w-2xl flex flex-col max-h-[80vh]">
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-[#00ff64]">INTELLIGENCE EXPORT</h2>
                  <p className="text-[10px] opacity-40 uppercase font-black">Generated at {time.toISOString()}</p>
                </div>
                <button onClick={() => setShowExport(false)} className="p-2 hover:bg-white/5 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                <pre className="text-[11px] text-[#e0ffe8]/80 leading-relaxed font-mono">
                  {JSON.stringify({
                    report_id: `HP-${Date.now()}`,
                    timestamp: time.toISOString(),
                    global_stats: {
                      attacks: totalAttacks,
                      unique_ips: uniqueIPs,
                      blocked: blockedThreats
                    },
                    hostile_nodes: attackerProfiles.slice(0, 5).map(p => ({
                      ip: p.ip,
                      origin: p.country.name,
                      hits: p.attempts,
                      level: p.severity
                    })),
                    recent_incidents: alerts.slice(0, 10).map(a => ({
                      msg: a.msg,
                      severity: a.type,
                      time: a.time
                    }))
                  }, null, 2)}
                </pre>
              </div>
              <div className="p-6 border-t border-white/5 flex gap-4">
                 <button 
                  className="flex-1 bg-[#00ff64] text-black font-black py-3 rounded hover:bg-[#00cc50] active:scale-95 transition"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(attackerProfiles, null, 2));
                    alert('Data copied to clipboard');
                  }}
                 >
                   COPY TO CLIPBOARD
                 </button>
                 <button 
                  onClick={() => setShowExport(false)}
                  className="px-8 border border-white/10 font-black hover:bg-white/5 rounded transition"
                 >
                   CLOSE
                 </button>
              </div>
           </div>
        </div>
      )}


      {/* INVESTIGATION PANEL */}
      <InvestigationPanel 
        ip={selectedIP}
        history={selectedIP ? attackHistoryRef.current[selectedIP] : []}
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        onBlock={blockIP}
        attackerProfiles={attackerProfiles}
      />
    </div>
  );
};



export default HoneypotCommandCenter;
