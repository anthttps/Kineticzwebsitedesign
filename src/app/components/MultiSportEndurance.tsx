import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bike, 
  Waves, 
  Timer, 
  MapPin, 
  Zap, 
  Brain, 
  Plus, 
  History, 
  Trash2, 
  Save,
  Activity
} from 'lucide-react';
import { Navigation } from './Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { kvGet, kvSet } from "../utils/api";

type SportType = 'cycling' | 'swimming';

interface EnduranceEntry {
  id: string;
  type: SportType;
  date: string;
  metric1: number; 
  metric2: number; 
  advice: string;
  timestamp: number;
}

export function MultiSportEndurance() {
  const auth = useAuth();
  const [activeTab, setActiveTab] = useState<SportType>('cycling');
  const [entries, setEntries] = useState<EnduranceEntry[]>([]);
  const [miles, setMiles] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [meters, setMeters] = useState<string>('');
  const [stamina, setStamina] = useState<string>('7');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadEntries() {
      const storageKey = auth.user ? `kineticz_multisport_entries_${auth.user.email}` : 'kineticz_multisport_entries_guest';
      const savedEntries = await kvGet(storageKey);
      if (savedEntries) {
        setEntries(savedEntries);
      }
    }
    loadEntries();
  }, [auth.user]);

  const saveEntries = async (newEntries: EnduranceEntry[]) => {
    setEntries(newEntries);
    const storageKey = auth.user ? `kineticz_multisport_entries_${auth.user.email}` : 'kineticz_multisport_entries_guest';
    const success = await kvSet(storageKey, newEntries);
    if (!success) {
      toast.error('Cloud synchronization failed');
    }
  };

  const generateAIAdvice = (type: SportType, m1: number, m2: number) => {
    if (type === 'cycling') {
      const avgSpeed = m1 / (m2 / 60);
      if (avgSpeed > 22) return "Pro-level speed! Your power output is exceptional. Focus on high-cadence intervals.";
      if (avgSpeed < 15) return "Good base building. To improve, incorporate 'sweet spot' training blocks.";
      return "Strong, consistent pace. Try a longer 'century' style ride this weekend.";
    } else {
      if (m1 > 2500 && m2 > 8) return "Exceptional volume and stamina. Shift focus to sprint-distance 100m repeats.";
      if (m2 < 5) return "Stamina bottleneck detected. Your technical form likely breaks down after the first 500m.";
      return "Solid swim session. Consider 'threshold sets'—200m repeats with only 15 seconds of rest.";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let m1 = 0;
    let m2 = 0;

    if (activeTab === 'cycling') {
      if (!miles || !time) {
        toast.error('Please fill in miles and time');
        return;
      }
      m1 = parseFloat(miles);
      m2 = parseFloat(time);
    } else {
      if (!meters || !stamina) {
        toast.error('Please fill in meters and stamina');
        return;
      }
      m1 = parseFloat(meters);
      m2 = parseFloat(stamina);
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newEntry: EnduranceEntry = {
        id: crypto.randomUUID(),
        type: activeTab,
        date: new Date().toLocaleDateString(),
        metric1: m1,
        metric2: m2,
        advice: generateAIAdvice(activeTab, m1, m2),
        timestamp: Date.now(),
      };

      const updatedEntries = [newEntry, ...entries];
      saveEntries(updatedEntries);
      
      setMiles('');
      setTime('');
      setMeters('');
      setStamina('7');
      setIsSubmitting(false);
      toast.success(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} session logged!`);
    }, 800);
  };

  const deleteEntry = (id: string) => {
    const updatedEntries = entries.filter(e => e.id !== id);
    saveEntries(updatedEntries);
    toast.info('Session removed');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 bg-cyan-600/30 rounded-2xl flex items-center justify-center border border-cyan-500/40 shadow-lg shadow-cyan-500/20">
              <Activity className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white uppercase italic tracking-tighter">Multi-Sport Endurance</h1>
              <p className="text-cyan-300/70 font-medium">Elite data capture for Cycling and Swimming</p>
            </div>
          </div>
        </motion.div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('cycling')}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold transition-all border ${
              activeTab === 'cycling' ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-zinc-900/50 border-white/5 text-zinc-500'
            }`}
          >
            <Bike className="w-6 h-6" />
            CYCLING
          </button>
          <button
            onClick={() => setActiveTab('swimming')}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold transition-all border ${
              activeTab === 'swimming' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-zinc-900/50 border-white/5 text-zinc-500'
            }`}
          >
            <Waves className="w-6 h-6" />
            SWIMMING
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div key={activeTab} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
            <Card className="bg-zinc-900/50 border-white/10 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-white">
                  <Plus className={`w-5 h-5 ${activeTab === 'cycling' ? 'text-cyan-400' : 'text-blue-400'}`} />
                  Log Session
                </CardTitle>
                <CardDescription className="text-zinc-400">Capture your {activeTab} vitals</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {activeTab === 'cycling' ? (
                    <>
                      <div className="space-y-3">
                        <label className="text-xs font-black text-zinc-500 uppercase tracking-widest block">Distance (Miles)</label>
                        <div className="relative group">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-500" />
                          <input
                            type="number" step="0.1" value={miles} onChange={(e) => setMiles(e.target.value)}
                            className="w-full bg-black/50 border border-zinc-800 rounded-xl py-4 pl-12 pr-4 text-white text-xl font-black"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-xs font-black text-zinc-500 uppercase tracking-widest block">Duration (Minutes)</label>
                        <div className="relative group">
                          <Timer className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-500" />
                          <input
                            type="number" value={time} onChange={(e) => setTime(e.target.value)}
                            className="w-full bg-black/50 border border-zinc-800 rounded-xl py-4 pl-12 pr-4 text-white text-xl font-black"
                            required
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-3">
                        <label className="text-xs font-black text-zinc-500 uppercase tracking-widest block">Distance (Meters)</label>
                        <div className="relative group">
                          <Waves className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500" />
                          <input
                            type="number" value={meters} onChange={(e) => setMeters(e.target.value)}
                            className="w-full bg-black/50 border border-zinc-800 rounded-xl py-4 pl-12 pr-4 text-white text-xl font-black"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-xs font-black text-zinc-500 uppercase tracking-widest block">Stamina Rating (1-10)</label>
                        <select
                          value={stamina} onChange={(e) => setStamina(e.target.value)}
                          className="w-full bg-black/50 border border-zinc-800 rounded-xl py-4 px-4 text-white text-xl font-black focus:outline-none"
                        >
                          {[...Array(10)].map((_, i) => (
                            <option key={i + 1} value={i + 1} className="bg-zinc-900">{i + 1}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                    className={`w-full py-5 rounded-xl font-black text-lg flex items-center justify-center gap-3 transition-all ${
                      isSubmitting 
                        ? 'bg-zinc-800 text-zinc-500' 
                        : activeTab === 'cycling' ? 'bg-cyan-600 text-white' : 'bg-blue-600 text-white'
                    }`}
                  >
                    {isSubmitting ? "ANALYZING..." : "ANALYZE DATA"}
                  </motion.button>
                </form>
              </CardContent>
            </Card>

            <Card className="mt-8 bg-black/40 border-white/5 overflow-hidden">
              <div className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-5 h-5 text-zinc-400" />
                  <span className="text-xs font-black text-zinc-500 uppercase tracking-widest">Active Insight</span>
                </div>
                <div className="p-4 bg-zinc-900/50 rounded-lg border border-white/5">
                  <p className="text-zinc-300 italic text-sm">
                    {entries.filter(e => e.type === activeTab).length > 0 
                      ? entries.filter(e => e.type === activeTab)[0].advice 
                      : `Log your first ${activeTab} session.`}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          <div className="lg:col-span-2 space-y-8">
            <h3 className="text-2xl font-black flex items-center gap-3 text-white italic uppercase tracking-tighter">History</h3>
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {entries.length > 0 ? (
                  entries.map((entry) => (
                    <motion.div
                      key={entry.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: 20 }}
                      className="bg-zinc-900/40 border border-white/5 p-6 rounded-2xl relative overflow-hidden group transition-all"
                    >
                      <div className={`absolute top-0 left-0 w-1 h-full ${entry.type === 'cycling' ? 'bg-cyan-500' : 'bg-blue-500'}`} />
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${entry.type === 'cycling' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-blue-500/10 text-blue-400'}`}>
                            {entry.type === 'cycling' ? <Bike className="w-6 h-6" /> : <Waves className="w-6 h-6" />}
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-1">{entry.date}</p>
                            <h4 className="text-xl font-black text-white uppercase italic">{entry.type}</h4>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8 flex-1 md:px-12 md:border-x md:border-white/10">
                          <div className="space-y-1">
                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">{entry.type === 'cycling' ? 'Dist' : 'Vol'}</p>
                            <p className="font-black text-white text-xl">{entry.metric1} <span className="text-xs text-zinc-500 uppercase">{entry.type === 'cycling' ? 'mi' : 'm'}</span></p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">{entry.type === 'cycling' ? 'Time' : 'Stamina'}</p>
                            <p className="font-black text-white text-xl">{entry.metric2} <span className="text-xs text-zinc-500 uppercase">{entry.type === 'cycling' ? 'min' : '/10'}</span></p>
                          </div>
                        </div>
                        <div className="md:max-w-xs flex-1">
                          <p className="text-xs text-zinc-400 italic line-clamp-2">"{entry.advice}"</p>
                        </div>
                        <button
                          onClick={() => deleteEntry(entry.id)}
                          className="p-3 bg-red-500/5 text-zinc-700 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-zinc-900/20 border-2 border-dashed border-white/5 rounded-3xl">
                    <p className="text-zinc-600 font-black text-xl uppercase italic">No data logged yet.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
