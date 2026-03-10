import React, { useState, useEffect, useMemo } from 'react';
import { Navigation } from '@/app/components/Navigation';
import { motion } from 'motion/react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { toast } from 'sonner';
import { kvGet, kvSet } from '../utils/api';
import {
  Bike,
  Heart,
  Activity,
  User,
  TrendingUp,
  Zap,
  Target,
  Clock,
  Dumbbell,
  Brain,
  Users,
  ArrowRight,
  Edit2,
  Save,
  X,
} from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Progress } from '@/app/components/ui/progress';

export function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/signin');
    }
  }, [isAuthenticated, navigate]);

  const [strengthData, setStrengthData] = useState([
    { id: 'strength-1', exercise: 'Bench Press', current: 225, target: 250 },
    { id: 'strength-2', exercise: 'Squat', current: 315, target: 350 },
    { id: 'strength-3', exercise: 'Deadlift', current: 405, target: 450 },
    { id: 'strength-4', exercise: 'OHP', current: 155, target: 185 },
  ]);

  const [isEditingStrength, setIsEditingStrength] = useState(false);
  const [editValues, setEditValues] = useState<Record<string, { current: number; target: number }>>({});
  const [strengthAdvice, setStrengthAdvice] = useState<string>('Log your latest sets to receive coaching on your power-to-weight ratios and progression curve.');
  const [multisportStats, setMultisportStats] = useState({ cycling: 0, swimming: 0 });

  useEffect(() => {
    async function loadAllData() {
      if (!user) return;
      const email = user.email;
      const [strength, advice, multisport] = await Promise.all([
        kvGet(`kineticz_strength_data_${email}`),
        kvGet(`kineticz_strength_advice_${email}`),
        kvGet(`kineticz_multisport_entries_${email}`)
      ]);
      if (strength) setStrengthData(strength);
      if (advice) setStrengthAdvice(advice);
      if (multisport) {
        const cyclingTotal = multisport.filter((e: any) => e.type === 'cycling').reduce((acc: number, e: any) => acc + e.metric1, 0);
        const swimmingTotal = multisport.filter((e: any) => e.type === 'swimming').reduce((acc: number, e: any) => acc + e.metric1, 0);
        setMultisportStats({ cycling: cyclingTotal, swimming: swimmingTotal });
      }
    }
    loadAllData();
  }, [user]);

  const generateStrengthAdvice = (data: typeof strengthData) => {
    const totalProgress = data.reduce((acc, item) => acc + (item.current / item.target), 0) / data.length;
    const bench = data.find(d => d.exercise === 'Bench Press')?.current || 0;
    const squat = data.find(d => d.exercise === 'Squat')?.current || 0;
    if (totalProgress >= 1) return "Elite performance reached. It's time to set new 12-week hypertrophy goals.";
    if (squat < bench * 1.2 && squat > 0) return "Imbalance detected: Your lower body output is trailing your pressing power.";
    if (totalProgress > 0.9) return "You are within striking distance of your peak. Reduce accessory volume by 20% this week.";
    return "Solid foundation. Keep the intensity in the 75-85% 1RM range for the next 3 weeks.";
  };

  const handleSaveStrength = async () => {
    const newData = strengthData.map(item => ({
      ...item,
      current: editValues[item.id]?.current ?? item.current,
      target: editValues[item.id]?.target ?? item.target,
    }));
    const advice = generateStrengthAdvice(newData);
    setStrengthAdvice(advice);
    setStrengthData(newData);
    if (user) {
      const email = user.email;
      const successData = await kvSet(`kineticz_strength_data_${email}`, newData);
      const successAdvice = await kvSet(`kineticz_strength_advice_${email}`, advice);
      if (successData && successAdvice) {
        toast.success('Cloud sync complete: Strength metrics updated');
      } else {
        toast.error('Sync failed: Data saved locally but cloud update failed');
      }
    }
    setIsEditingStrength(false);
  };

  const startEditing = () => {
    const values: Record<string, { current: number; target: number }> = {};
    strengthData.forEach(item => {
      values[item.id] = { current: item.current, target: item.target };
    });
    setEditValues(values);
    setIsEditingStrength(true);
  };

  const enduranceData = useMemo(() => [
    { metric: 'Cycling', value: Math.min(multisportStats.cycling, 100) },
    { metric: 'Swimming', value: Math.min(multisportStats.swimming / 100, 100) },
    { metric: 'Stamina', value: 92 },
    { metric: 'Recovery', value: 78 },
    { metric: 'VO2 Max', value: 88 },
  ], [multisportStats]);

  const splitTimes = useMemo(() => [
    { id: 'split-1', split: 'Mile 1', time: '5:42', pace: '5:42/mi', target: '5:45' },
    { id: 'split-2', split: 'Mile 2', time: '5:38', pace: '5:38/mi', target: '5:45' },
    { id: 'split-3', split: 'Mile 3', time: '5:45', pace: '5:45/mi', target: '5:45' },
    { id: 'split-4', split: 'Mile 4', time: '5:51', pace: '5:51/mi', target: '5:45' },
    { id: 'split-5', split: 'Mile 5', time: '5:48', pace: '5:48/mi', target: '5:45' },
  ], []);

  const quickStats = useMemo(() => [
    { icon: Zap, label: 'Strain Index', value: '87%', change: '+5.1%', color: 'text-yellow-400' },
    { icon: TrendingUp, label: 'VO2 Max', value: '58.2', change: '+1.8%', color: 'text-cyan-400' },
    { icon: Target, label: 'Weekly Goal', value: '92%', change: '+12%', color: 'text-green-400' },
  ], []);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-gray-400">Real-time performance analytics</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link to="/clients">
            <motion.div whileHover={{ scale: 1.01 }} className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-6 h-full">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Users className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">Manage Clients</h3>
                    <p className="text-gray-400 text-sm">Add clients and track performance</p>
                  </div>
                </div>
                <ArrowRight className="w-6 h-6 text-cyan-400" />
              </div>
            </motion.div>
          </Link>

          <Link to="/multi-sport">
            <motion.div whileHover={{ scale: 1.01 }} className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-6 h-full">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-cyan-600 to-blue-700 rounded-xl flex items-center justify-center">
                    <Bike className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">Multi-Sport Endurance</h3>
                    <p className="text-gray-400 text-sm">Track cycling and swimming</p>
                  </div>
                </div>
                <ArrowRight className="w-6 h-6 text-cyan-400" />
              </div>
            </motion.div>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {quickStats.map((stat) => (
            <motion.div key={`stat-card-${stat.label}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <stat.icon className={`w-8 h-8 ${stat.color}`} />
                    <span className="text-green-400 text-sm font-medium">{stat.change}</span>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 mb-8">
          <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                <CardTitle className="text-white">Endurance Metrics</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%" id="endurance-container">
                  <RadarChart id="endurance-radar-chart" data={enduranceData}>
                    <PolarGrid key="polar-grid" stroke="#334155" />
                    <PolarAngleAxis key="polar-angle-axis" dataKey="metric" stroke="#94a3b8" />
                    <PolarRadiusAxis key="polar-radius-axis" angle={90} domain={[0, 100]} stroke="#94a3b8" />
                    <Radar key="radar-performance" name="Performance" dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                    <Tooltip key="radar-tooltip" contentStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.9)', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: '8px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <div className="flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-purple-400" />
                  <CardTitle className="text-white">Strength Progress</CardTitle>
                </div>
              </div>
              {!isEditingStrength ? (
                <button onClick={startEditing} className="p-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded-lg"><Edit2 className="w-4 h-4" /></button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setIsEditingStrength(false)} className="p-2 bg-red-500/10 text-red-400 rounded-lg"><X className="w-4 h-4" /></button>
                  <button onClick={handleSaveStrength} className="p-2 bg-green-500/10 text-green-400 rounded-lg"><Save className="w-4 h-4" /></button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {strengthData.map((item) => {
                  const progress = Math.min(Math.round((item.current / item.target) * 100), 100);
                  return (
                    <div key={`strength-row-${item.id}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">{item.exercise}</span>
                        {!isEditingStrength ? (
                          <span className="text-gray-400 text-sm font-bold">{item.current}lbs / {item.target}lbs</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <input type="number" value={editValues[item.id]?.current ?? item.current} onChange={(e) => setEditValues({ ...editValues, [item.id]: { ...editValues[item.id], current: parseInt(e.target.value) || 0 } })} className="w-16 bg-black/40 border border-purple-500/30 rounded px-1 text-white text-xs font-bold text-center" />
                            <span className="text-zinc-600">/</span>
                            <input type="number" value={editValues[item.id]?.target ?? item.target} onChange={(e) => setEditValues({ ...editValues, [item.id]: { ...editValues[item.id], target: parseInt(e.target.value) || 0 } })} className="w-16 bg-black/40 border border-purple-500/30 rounded px-1 text-white text-xs font-bold text-center" />
                          </div>
                        )}
                      </div>
                      <Progress value={progress} className="h-3 bg-white/10" />
                    </div>
                  );
                })}
                <div className="mt-8 pt-6 border-t border-purple-500/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-4 h-4 text-purple-400" />
                    <span className="text-purple-300 font-bold text-xs uppercase">Trainer Feedback</span>
                  </div>
                  <p className="text-zinc-300 italic text-sm">"{strengthAdvice}"</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                <CardTitle className="text-white">Split Times</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-cyan-500/20 text-left">
                      <th className="py-3 px-2 text-gray-400 text-sm font-medium">Split</th>
                      <th className="py-3 px-2 text-gray-400 text-sm font-medium">Time</th>
                      <th className="py-3 px-2 text-gray-400 text-sm font-medium">Pace</th>
                    </tr>
                  </thead>
                  <tbody>
                    {splitTimes.map((split) => (
                      <tr key={`split-row-${split.id}`} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-3 px-2 text-white font-medium">{split.split}</td>
                        <td className="py-3 px-2 text-cyan-400">{split.time}</td>
                        <td className="py-3 px-2 text-gray-300">{split.pace}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}