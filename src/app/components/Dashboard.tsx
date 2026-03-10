import React, { useState, useEffect } from 'react';
import { Navigation } from '@/app/components/Navigation';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { toast } from 'sonner';
import {
  Heart,
  Activity,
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
import { LineChart, Line, AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Progress } from '@/app/components/ui/progress';

export function Dashboard() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/signin');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  // Mock data for heart rate
  const heartRateData = [
    { id: 'hr-1', time: '00:00', bpm: 72 },
    { id: 'hr-2', time: '00:05', bpm: 75 },
    { id: 'hr-3', time: '00:10', bpm: 82 },
    { id: 'hr-4', time: '00:15', bpm: 95 },
    { id: 'hr-5', time: '00:20', bpm: 110 },
    { id: 'hr-6', time: '00:25', bpm: 125 },
    { id: 'hr-7', time: '00:30', bpm: 142 },
    { id: 'hr-8', time: '00:35', bpm: 155 },
    { id: 'hr-9', time: '00:40', bpm: 148 },
    { id: 'hr-10', time: '00:45', bpm: 138 },
    { id: 'hr-11', time: '00:50', bpm: 125 },
    { id: 'hr-12', time: '00:55', bpm: 110 },
    { id: 'hr-13', time: '01:00', bpm: 95 },
  ];

  // State for strength metrics
  const [strengthData, setStrengthData] = useState([
    { id: 'strength-1', exercise: 'Bench Press', current: 225, target: 250 },
    { id: 'strength-2', exercise: 'Squat', current: 315, target: 350 },
    { id: 'strength-3', exercise: 'Deadlift', current: 405, target: 450 },
    { id: 'strength-4', exercise: 'OHP', current: 155, target: 185 },
  ]);

  const [isEditingStrength, setIsEditingStrength] = useState(false);
  const [editValues, setEditValues] = useState<Record<string, { current: number; target: number }>>({});

  const [strengthAdvice, setStrengthAdvice] = useState<string>('Log your latest sets to receive coaching on your power-to-weight ratios and progression curve.');

  useEffect(() => {
    const saved = localStorage.getItem('kineticz_strength_data');
    const savedAdvice = localStorage.getItem('kineticz_strength_advice');
    if (saved) {
      setStrengthData(JSON.parse(saved));
    }
    if (savedAdvice) {
      setStrengthAdvice(savedAdvice);
    }
  }, []);

  const generateStrengthAdvice = (data: typeof strengthData) => {
    const totalProgress = data.reduce((acc, item) => acc + (item.current / item.target), 0) / data.length;
    const bench = data.find(d => d.exercise === 'Bench Press')?.current || 0;
    const squat = data.find(d => d.exercise === 'Squat')?.current || 0;
    const deadlift = data.find(d => d.exercise === 'Deadlift')?.current || 0;

    if (totalProgress >= 1) {
      return "Elite performance reached. You've hit your targets across all major lifts. It's time to transition into a realization phase or set new 12-week hypertrophy goals.";
    }

    if (squat < bench * 1.2 && squat > 0) {
      return "Imbalance detected: Your lower body output is trailing your pressing power. Prioritize heavy eccentric squats and Bulgarian split squats to stabilize your foundation.";
    }

    if (deadlift > squat * 1.5 && deadlift > 0) {
      return "Impressive posterior chain strength. However, ensure your quad development keeps pace to prevent lumbar compensation during high-volume blocks.";
    }

    if (totalProgress > 0.9) {
      return "You are within striking distance of your peak. Reduce accessory volume by 20% this week to allow for full CNS recovery before your final max-effort attempts.";
    }

    return "Solid foundation. Your current progression suggests a linear periodization model is still effective. Keep the intensity in the 75-85% 1RM range for the next 3 weeks.";
  };

  const handleSaveStrength = () => {
    const newData = strengthData.map(item => ({
      ...item,
      current: editValues[item.id]?.current ?? item.current,
      target: editValues[item.id]?.target ?? item.target,
    }));
    
    const advice = generateStrengthAdvice(newData);
    setStrengthAdvice(advice);
    setStrengthData(newData);
    
    localStorage.setItem('kineticz_strength_data', JSON.stringify(newData));
    localStorage.setItem('kineticz_strength_advice', advice);
    
    setIsEditingStrength(false);
    toast.success('Strength metrics updated');
  };

  const startEditing = () => {
    const values: Record<string, { current: number; target: number }> = {};
    strengthData.forEach(item => {
      values[item.id] = { current: item.current, target: item.target };
    });
    setEditValues(values);
    setIsEditingStrength(true);
  };

  // Mock data for endurance metrics
  const enduranceData = [
    { id: 'end-1', metric: 'Speed', value: 85 },
    { id: 'end-2', metric: 'Stamina', value: 92 },
    { id: 'end-3', metric: 'Recovery', value: 78 },
    { id: 'end-4', metric: 'VO2 Max', value: 88 },
    { id: 'end-5', metric: 'Lactate Threshold', value: 82 },
  ];

  const [splitTimes] = useState([
    { id: 'split-1', split: 'Mile 1', time: '5:42', pace: '5:42/mi', target: '5:45' },
    { id: 'split-2', split: 'Mile 2', time: '5:38', pace: '5:38/mi', target: '5:45' },
    { id: 'split-3', split: 'Mile 3', time: '5:45', pace: '5:45/mi', target: '5:45' },
    { id: 'split-4', split: 'Mile 4', time: '5:51', pace: '5:51/mi', target: '5:45' },
    { id: 'split-5', split: 'Mile 5', time: '5:48', pace: '5:48/mi', target: '5:45' },
  ]);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-400">Real-time performance analytics</p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Link to="/clients">
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-6 cursor-pointer hover:border-cyan-500/50 transition-all h-full"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                      <Users className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Manage Clients</h3>
                      <p className="text-gray-400 text-sm">Add clients and track their performance data</p>
                    </div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-cyan-400" />
                </div>
              </motion.div>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Link to="/cardiac">
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border border-indigo-500/30 rounded-xl p-6 cursor-pointer hover:border-indigo-500/50 transition-all h-full"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
                      <Heart className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Cardiac Performance</h3>
                      <p className="text-gray-400 text-sm">Log heart rate and distance for AI coaching</p>
                    </div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-indigo-400" />
                </div>
              </motion.div>
            </Link>
          </motion.div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {[
            { icon: Zap, label: 'Strain Index', value: '87%', change: '+5.1%', color: 'text-yellow-400' },
            { icon: TrendingUp, label: 'VO2 Max', value: '58.2', change: '+1.8%', color: 'text-cyan-400' },
            { icon: Target, label: 'Weekly Goal', value: '92%', change: '+12%', color: 'text-green-400' },
          ].map((stat, index) => (
            <motion.div
              key={`stat-${stat.label}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20 hover:border-cyan-500/40 transition-all">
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

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 mb-8">
          {/* Endurance Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" />
                  <CardTitle className="text-white">Endurance Metrics</CardTitle>
                </div>
                <CardDescription className="text-gray-400">Multi-dimensional performance analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={enduranceData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="metric" stroke="#94a3b8" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#94a3b8" />
                      <Radar
                        name="Performance"
                        dataKey="value"
                        stroke="#06b6d4"
                        fill="#06b6d4"
                        fillOpacity={0.3}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(0, 0, 0, 0.9)',
                          border: '1px solid rgba(6, 182, 212, 0.3)',
                          borderRadius: '8px',
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Strength Progress & Split Times */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Strength Progress */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-purple-400" />
                    <CardTitle className="text-white">Strength Progress</CardTitle>
                  </div>
                  <CardDescription className="text-gray-400">Track your lifting goals</CardDescription>
                </div>
                {!isEditingStrength ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startEditing}
                    className="p-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-all"
                    title="Edit Progress"
                  >
                    <Edit2 className="w-4 h-4" />
                  </motion.button>
                ) : (
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsEditingStrength(false)}
                      className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-all"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSaveStrength}
                      className="p-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg transition-all"
                    >
                      <Save className="w-4 h-4" />
                    </motion.button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {strengthData.map((item) => {
                    const progress = Math.min(Math.round((item.current / item.target) * 100), 100);
                    return (
                      <div key={item.id}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium">{item.exercise}</span>
                          {!isEditingStrength ? (
                            <span className="text-gray-400 text-sm font-bold">
                              {item.current}lbs / {item.target}lbs
                            </span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                value={editValues[item.id]?.current ?? item.current}
                                onChange={(e) => setEditValues({
                                  ...editValues,
                                  [item.id]: { ...editValues[item.id], current: parseInt(e.target.value) || 0 }
                                })}
                                className="w-16 bg-black/40 border border-purple-500/30 rounded px-1 text-white text-xs font-bold text-center"
                              />
                              <span className="text-zinc-600">/</span>
                              <input
                                type="number"
                                value={editValues[item.id]?.target ?? item.target}
                                onChange={(e) => setEditValues({
                                  ...editValues,
                                  [item.id]: { ...editValues[item.id], target: parseInt(e.target.value) || 0 }
                                })}
                                className="w-16 bg-black/40 border border-purple-500/30 rounded px-1 text-white text-xs font-bold text-center"
                              />
                            </div>
                          )}
                        </div>
                        <Progress value={progress} className="h-3 bg-white/10">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000"
                            style={{ width: `${progress}%` }}
                          />
                        </Progress>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-purple-400 text-[10px] font-black tracking-widest uppercase">Progress</span>
                          <span className="text-purple-400 text-xs font-bold">{progress}%</span>
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* AI Advice Sub-section */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 pt-6 border-t border-purple-500/10"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Brain className="w-4 h-4 text-purple-400" />
                      <span className="text-purple-300 font-bold text-xs uppercase tracking-tighter">Trainer Feedback</span>
                    </div>
                    <div className="bg-purple-900/10 border border-purple-500/20 p-4 rounded-xl">
                      <p className="text-zinc-300 italic text-sm leading-relaxed">
                        "{strengthAdvice}"
                      </p>
                    </div>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Split Times */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-white/5 backdrop-blur-sm border-cyan-500/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cyan-400" />
                  <CardTitle className="text-white">Split Times</CardTitle>
                </div>
                <CardDescription className="text-gray-400">Recent 5-mile run analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-cyan-500/20">
                        <th className="text-left py-3 px-2 text-gray-400 text-sm font-medium">Split</th>
                        <th className="text-left py-3 px-2 text-gray-400 text-sm font-medium">Time</th>
                        <th className="text-left py-3 px-2 text-gray-400 text-sm font-medium">Pace</th>
                        <th className="text-left py-3 px-2 text-gray-400 text-sm font-medium">Target</th>
                      </tr>
                    </thead>
                    <tbody>
                      {splitTimes.map((split, index) => (
                        <tr key={split.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-3 px-2 text-white font-medium">{split.split}</td>
                          <td className="py-3 px-2 text-cyan-400">{split.time}</td>
                          <td className="py-3 px-2 text-gray-300">{split.pace}</td>
                          <td className="py-3 px-2 text-gray-400">{split.target}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
