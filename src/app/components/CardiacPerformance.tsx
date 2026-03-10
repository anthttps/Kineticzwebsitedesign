import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Activity, Plus, History, Trash2 } from 'lucide-react';
import { Navigation } from './Navigation';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { kvGet, kvSet } from "../utils/api";

interface PerformanceEntry {
  id: string;
  date: string;
  heartRate: number;
  kilometers: number;
  advice: string;
  timestamp: number;
}

export function CardiacPerformance() {
  const { user } = useAuth();
  const [heartRate, setHeartRate] = useState<string>('');
  const [kilometers, setKilometers] = useState<string>('');
  const [entries, setEntries] = useState<PerformanceEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadEntries() {
      const storageKey = user ? `kineticz_cardiac_entries_${user.email}` : 'kineticz_cardiac_entries_guest';
      const savedEntries = await kvGet(storageKey);
      if (savedEntries) setEntries(savedEntries);
    }
    loadEntries();
  }, [user]);

  const saveEntries = async (newEntries: PerformanceEntry[]) => {
    setEntries(newEntries);
    const storageKey = user ? `kineticz_cardiac_entries_${user.email}` : 'kineticz_cardiac_entries_guest';
    await kvSet(storageKey, newEntries);
  };

  const generateAdvice = (hr: number, km: number) => {
    const intensity = hr / km;
    if (hr > 180) return "Critical: Your heart rate is exceptionally high. Focus on active recovery.";
    if (km > 10 && hr < 140) return "Excellent efficiency! Cardiovascular system is handling high volume.";
    if (intensity > 25) return "High strain detected. Work on your aerobic base with Zone 2 runs.";
    return "Solid session. Consistency is key.";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heartRate || !kilometers) return;
    setIsSubmitting(true);
    setTimeout(() => {
      const hrValue = parseFloat(heartRate);
      const kmValue = parseFloat(kilometers);
      const newEntry: PerformanceEntry = {
        id: crypto.randomUUID(),
        date: new Date().toLocaleDateString(),
        heartRate: hrValue,
        kilometers: kmValue,
        advice: generateAdvice(hrValue, kmValue),
        timestamp: Date.now(),
      };
      const updatedEntries = [newEntry, ...entries].slice(0, 20);
      saveEntries(updatedEntries);
      setHeartRate('');
      setKilometers('');
      setIsSubmitting(false);
      toast.success('Performance data logged');
    }, 800);
  };

  const deleteEntry = (id: string) => {
    const updatedEntries = entries.filter(e => e.id !== id);
    saveEntries(updatedEntries);
    toast.info('Entry removed');
  };

  const chartData = useMemo(() => [...entries].reverse().map((e, index) => ({
    name: `${e.date} #${index + 1}`,
    displayDate: e.date,
    hr: e.heartRate,
    km: e.kilometers,
  })), [entries]);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navigation />
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 bg-indigo-600/30 rounded-2xl flex items-center justify-center border border-indigo-500/40">
              <Heart className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white uppercase italic">Cardiac Performance</h1>
              <p className="text-indigo-300/70 font-medium">Precision AI analysis for cardiovascular conditioning</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
            <Card className="bg-zinc-900/50 border-white/10 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-white"><Plus className="w-5 h-5 text-indigo-400" />Data Entry</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <input type="number" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} placeholder="Avg Heart Rate (BPM)" className="w-full bg-zinc-800/80 border border-zinc-700 rounded-xl py-4 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40" required />
                  <input type="number" step="0.1" value={kilometers} onChange={(e) => setKilometers(e.target.value)} placeholder="Distance (KM)" className="w-full bg-zinc-800/80 border border-zinc-700 rounded-xl py-4 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500/40" required />
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={isSubmitting} className="w-full py-4 bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-xl font-bold">{isSubmitting ? "PROCESSING..." : "RUN AI ANALYSIS"}</motion.button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-zinc-900/50 border-white/10 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-xl text-white">Performance Analytics</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[350px] w-full">
                  {chartData.length > 1 ? (
                    <ResponsiveContainer width="100%" height="100%" id="cardiac-resp-container">
                      <AreaChart id="cardiac-area-chart-v2" data={chartData}>
                        <defs>
                          <linearGradient id="gradientHr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
                          <linearGradient id="gradientKm" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} /><stop offset="95%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient>
                        </defs>
                        <CartesianGrid key="cardiac-grid" strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis key="cardiac-xaxis" dataKey="name" stroke="#52525b" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis key="cardiac-yaxis" stroke="#52525b" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip key="cardiac-tooltip" contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '12px' }} />
                        <Area key="cardiac-area-hr" dataKey="hr" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#gradientHr)" />
                        <Area key="cardiac-area-km" dataKey="km" stroke="#06b6d4" strokeWidth={4} fillOpacity={1} fill="url(#gradientKm)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-zinc-600">Input more sessions to unlock analytics</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {entries.map((entry) => (
                  <motion.div key={`entry-${entry.id}`} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-zinc-900/40 border border-white/5 p-6 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600" />
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <p className="text-[10px] text-zinc-500 uppercase font-black">{entry.date}</p>
                        <p className="font-black text-white text-xl">{entry.heartRate} BPM • {entry.kilometers} KM</p>
                      </div>
                      <p className="flex-1 text-sm text-zinc-300 italic">"{entry.advice}"</p>
                      <button onClick={() => deleteEntry(entry.id)} className="p-3 text-zinc-700 hover:text-red-500 transition-all"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}