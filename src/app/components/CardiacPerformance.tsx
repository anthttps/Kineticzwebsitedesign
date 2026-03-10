import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Activity, TrendingUp, Info, Plus, History, Brain, ChevronRight, Save, Trash2 } from 'lucide-react';
import { Navigation } from './Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { toast } from 'sonner';

interface PerformanceEntry {
  id: string;
  date: string;
  heartRate: number;
  kilometers: number;
  advice: string;
  timestamp: number;
}

export function CardiacPerformance() {
  const [heartRate, setHeartRate] = useState<string>('');
  const [kilometers, setKilometers] = useState<string>('');
  const [entries, setEntries] = useState<PerformanceEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const savedEntries = localStorage.getItem('kineticz_cardiac_entries');
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  const saveEntries = (newEntries: PerformanceEntry[]) => {
    setEntries(newEntries);
    localStorage.setItem('kineticz_cardiac_entries', JSON.stringify(newEntries));
  };

  const generateAdvice = (hr: number, km: number) => {
    const intensity = hr / km;
    
    if (hr > 180) {
      return "Critical: Your heart rate is exceptionally high. Focus on active recovery and ensure you're staying hydrated. Consider a lower intensity session tomorrow.";
    }
    
    if (km > 10 && hr < 140) {
      return "Excellent efficiency! Your cardiovascular system is handling high volume with ease. You're ready to increase your pace in the next session.";
    }
    
    if (intensity > 25) {
      return "High strain detected. Your heart rate is high relative to the distance. Work on your aerobic base with longer, slower runs (Zone 2).";
    }
    
    if (intensity < 15) {
      return "Optimal performance. You've maintained a steady rhythm. Try incorporating 400m intervals to challenge your peak cardiac output.";
    }
    
    return "Solid session. Consistency is key. Your recovery metrics suggest you're adapting well to the current load.";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heartRate || !kilometers) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);

    // Simulate AI processing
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

      const updatedEntries = [newEntry, ...entries].slice(0, 20); // Keep last 20
      saveEntries(updatedEntries);
      
      setHeartRate('');
      setKilometers('');
      setIsSubmitting(false);
      toast.success('Performance data logged successfully');
    }, 800);
  };

  const deleteEntry = (id: string) => {
    const updatedEntries = entries.filter(e => e.id !== id);
    saveEntries(updatedEntries);
    toast.info('Entry removed');
  };

  const chartData = [...entries].reverse().map((e, index) => ({
    name: `${e.date} #${index + 1}`,
    displayDate: e.date,
    hr: e.heartRate,
    km: e.kilometers,
    efficiency: (e.kilometers / e.heartRate * 100).toFixed(1)
  }));

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 bg-indigo-600/30 rounded-2xl flex items-center justify-center border border-indigo-500/40 shadow-lg shadow-indigo-500/20">
              <Heart className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white">Cardiac Performance</h1>
              <p className="text-indigo-300/70 font-medium">Precision AI analysis for elite cardiovascular conditioning</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Entry Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <Card className="bg-zinc-900/50 border-white/10 backdrop-blur-xl shadow-2xl ring-1 ring-white/5">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-white">
                  <Plus className="w-5 h-5 text-indigo-400" />
                  Data Entry
                </CardTitle>
                <CardDescription className="text-zinc-400">Input your session metrics below</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-zinc-300 block">Average Heart Rate (BPM)</label>
                    <div className="relative group">
                      <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-500 transition-colors group-focus-within:text-indigo-400" />
                      <input
                        type="number"
                        value={heartRate}
                        onChange={(e) => setHeartRate(e.target.value)}
                        placeholder="e.g. 155"
                        className="w-full bg-zinc-800/80 border border-zinc-700 rounded-xl py-4 pl-12 pr-4 text-white text-lg font-bold placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all shadow-inner"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-zinc-300 block">Distance Covered (Kilometers)</label>
                    <div className="relative group">
                      <Activity className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-500 transition-colors group-focus-within:text-cyan-400" />
                      <input
                        type="number"
                        step="0.1"
                        value={kilometers}
                        onChange={(e) => setKilometers(e.target.value)}
                        placeholder="e.g. 5.2"
                        className="w-full bg-zinc-800/80 border border-zinc-700 rounded-xl py-4 pl-12 pr-4 text-white text-lg font-bold placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 transition-all shadow-inner"
                        required
                      />
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                    className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-xl ${
                      isSubmitting 
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-white hover:shadow-indigo-500/30'
                    }`}
                  >
                    {isSubmitting ? (
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Run AI Analysis
                      </>
                    )}
                  </motion.button>
                </form>
              </CardContent>
            </Card>

            {/* AI Insights Summary */}
            <Card className="mt-8 bg-gradient-to-br from-indigo-900/40 to-black border-indigo-500/30 overflow-hidden relative shadow-2xl">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Brain className="w-32 h-32 text-indigo-400" />
              </div>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-indigo-300">
                  <Brain className="w-5 h-5" />
                  Performance Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="p-5 bg-black/50 rounded-xl border border-white/5 backdrop-blur-md">
                  <p className="text-zinc-200 italic text-sm leading-relaxed font-medium">
                    {entries.length > 0 
                      ? entries[0].advice 
                      : "Welcome to Kineticz AI. Log your first session to receive personalized cardiac optimization strategies and efficiency metrics."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Visualization and History */}
          <div className="lg:col-span-2 space-y-8">
            {/* Charts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-zinc-900/50 border-white/10 backdrop-blur-xl shadow-2xl">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-xl text-white">Performance Analytics</CardTitle>
                    <CardDescription className="text-zinc-400">Cardiovascular output over time</CardDescription>
                  </div>
                  <div className="hidden sm:flex gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500" />
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">Heart Rate</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-cyan-500 shadow-sm shadow-cyan-500" />
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">Distance</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[350px] w-full mt-4">
                    {entries.length > 1 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorKm" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            stroke="#52525b" 
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#71717a' }}
                          />
                          <YAxis 
                            stroke="#52525b" 
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#71717a' }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#18181b', 
                              border: '1px solid #ffffff10',
                              borderRadius: '12px',
                              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                            }}
                            itemStyle={{ fontWeight: 'bold' }}
                            labelFormatter={(label, payload) => {
                              if (payload && payload.length > 0) {
                                return payload[0].payload.displayDate;
                              }
                              return label;
                            }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="hr" 
                            stroke="#6366f1" 
                            strokeWidth={4}
                            fillOpacity={1} 
                            fill="url(#colorHr)" 
                            animationDuration={1500}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="km" 
                            stroke="#06b6d4" 
                            strokeWidth={4}
                            fillOpacity={1} 
                            fill="url(#colorKm)" 
                            animationDuration={1500}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-zinc-600 bg-black/40 rounded-2xl border-2 border-dashed border-white/5 transition-all">
                        <TrendingUp className="w-16 h-16 mb-4 opacity-10 animate-pulse" />
                        <p className="font-semibold text-lg">Input more sessions to unlock analytics</p>
                        <p className="text-sm opacity-60">At least 2 entries required</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* History List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold flex items-center gap-3 text-white">
                  <History className="w-6 h-6 text-indigo-400" />
                  Session History
                </h3>
                <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-xs font-bold border border-indigo-500/20">
                  {entries.length} RECORDS
                </span>
              </div>
              
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {entries.length > 0 ? (
                    entries.map((entry) => (
                      <motion.div
                        key={entry.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-zinc-900/40 border border-white/5 p-6 rounded-2xl hover:border-indigo-500/30 hover:bg-zinc-900/60 transition-all group relative overflow-hidden shadow-lg"
                      >
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.4)]" />
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                            <div className="space-y-1">
                              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Date</p>
                              <p className="font-bold text-zinc-100">{entry.date}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] text-indigo-500 uppercase font-black tracking-widest">Heart Rate</p>
                              <p className="font-black text-white text-xl flex items-baseline gap-1">
                                {entry.heartRate} 
                                <span className="text-[10px] font-bold text-zinc-500">BPM</span>
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] text-cyan-500 uppercase font-black tracking-widest">Distance</p>
                              <p className="font-black text-white text-xl flex items-baseline gap-1">
                                {entry.kilometers} 
                                <span className="text-[10px] font-bold text-zinc-500">KM</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex-1 md:px-6 md:border-l md:border-white/10">
                            <div className="flex items-start gap-2">
                              <Brain className="w-4 h-4 text-indigo-400 mt-1 shrink-0" />
                              <p className="text-sm text-zinc-300 leading-relaxed font-medium">
                                <span className="text-indigo-400 font-bold uppercase text-[10px] mr-2">Analysis:</span>
                                {entry.advice}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteEntry(entry.id)}
                            className="p-3 bg-red-500/5 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 absolute top-4 right-4 md:static"
                            aria-label="Delete entry"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-20 bg-zinc-900/20 border-2 border-dashed border-white/5 rounded-3xl">
                      <p className="text-zinc-500 font-bold text-lg">No sessions analyzed yet</p>
                      <p className="text-zinc-600 text-sm">Start your training and log the metrics</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
