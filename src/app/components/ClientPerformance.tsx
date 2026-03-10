import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Navigation } from '@/app/components/Navigation';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  Heart,
  Weight,
  TrendingUp,
  Activity,
  Dumbbell,
  Clock,
  Zap,
  Save,
  Calendar,
} from 'lucide-react';

interface PerformanceData {
  id: string;
  clientId: string;
  date: string;
  // Cardiac Performance
  restingHeartRate: string;
  maxHeartRate: string;
  avgHeartRate: string;
  hrRecovery: string;
  // Body Composition
  weight: string;
  bodyFat: string;
  muscleMass: string;
  // Endurance
  vo2Max: string;
  lactateThreshold: string;
  enduranceScore: string;
  // Strength
  benchPress: string;
  squat: string;
  deadlift: string;
  // Performance
  workoutDuration: string;
  caloriesBurned: string;
  strainIndex: string;
  // Notes
  notes: string;
}

export function ClientPerformance() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { clientId } = useParams();
  const [client, setClient] = useState<any>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    id: Date.now().toString(),
    clientId: clientId || '',
    date: new Date().toISOString().split('T')[0],
    restingHeartRate: '',
    maxHeartRate: '',
    avgHeartRate: '',
    hrRecovery: '',
    weight: '',
    bodyFat: '',
    muscleMass: '',
    vo2Max: '',
    lactateThreshold: '',
    enduranceScore: '',
    benchPress: '',
    squat: '',
    deadlift: '',
    workoutDuration: '',
    caloriesBurned: '',
    strainIndex: '',
    notes: '',
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }

    // Load client data
    const storedClients = localStorage.getItem('kineticz_clients');
    if (storedClients) {
      const clients = JSON.parse(storedClients);
      const foundClient = clients.find((c: any) => c.id === clientId);
      if (foundClient) {
        setClient(foundClient);
      } else {
        navigate('/clients');
      }
    }
  }, [isAuthenticated, navigate, clientId]);

  const handleInputChange = (field: keyof PerformanceData, value: string) => {
    setPerformanceData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Save performance data
    const storedData = localStorage.getItem('kineticz_performance_data');
    const allData = storedData ? JSON.parse(storedData) : [];
    allData.push(performanceData);
    localStorage.setItem('kineticz_performance_data', JSON.stringify(allData));

    // Update client's last performance date
    const storedClients = localStorage.getItem('kineticz_clients');
    if (storedClients) {
      const clients = JSON.parse(storedClients);
      const updatedClients = clients.map((c: any) =>
        c.id === clientId ? { ...c, lastPerformance: performanceData.date } : c
      );
      localStorage.setItem('kineticz_clients', JSON.stringify(updatedClients));
    }

    // Show success message
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      navigate('/clients');
    }, 2000);
  };

  if (!isAuthenticated || !client) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />

      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate('/clients')}
            className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Clients
          </button>

          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {client.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">{client.name}</h1>
              <p className="text-gray-400">{client.sport} • Age {client.age}</p>
            </div>
          </div>
        </motion.div>

        {/* Performance Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <h2 className="text-xl font-bold text-white">Performance Date</h2>
              </div>
              <input
                type="date"
                value={performanceData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                required
              />
            </div>

            {/* Cardiac Performance */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-red-400" />
                <h2 className="text-xl font-bold text-white">Cardiac Performance</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Resting Heart Rate (BPM)
                  </label>
                  <input
                    type="number"
                    value={performanceData.restingHeartRate}
                    onChange={(e) => handleInputChange('restingHeartRate', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Max Heart Rate (BPM)
                  </label>
                  <input
                    type="number"
                    value={performanceData.maxHeartRate}
                    onChange={(e) => handleInputChange('maxHeartRate', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="180"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Average Heart Rate (BPM)
                  </label>
                  <input
                    type="number"
                    value={performanceData.avgHeartRate}
                    onChange={(e) => handleInputChange('avgHeartRate', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="145"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    HR Recovery (1 min)
                  </label>
                  <input
                    type="number"
                    value={performanceData.hrRecovery}
                    onChange={(e) => handleInputChange('hrRecovery', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="25"
                  />
                </div>
              </div>
            </div>

            {/* Body Composition */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Weight className="w-5 h-5 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Body Composition</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Weight (lbs)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={performanceData.weight}
                    onChange={(e) => handleInputChange('weight', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="180"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Body Fat (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={performanceData.bodyFat}
                    onChange={(e) => handleInputChange('bodyFat', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="12"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Muscle Mass (lbs)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={performanceData.muscleMass}
                    onChange={(e) => handleInputChange('muscleMass', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="155"
                  />
                </div>
              </div>
            </div>

            {/* Endurance Metrics */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-cyan-400" />
                <h2 className="text-xl font-bold text-white">Endurance Metrics</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    VO2 Max (ml/kg/min)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={performanceData.vo2Max}
                    onChange={(e) => handleInputChange('vo2Max', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="55"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Lactate Threshold (%)
                  </label>
                  <input
                    type="number"
                    value={performanceData.lactateThreshold}
                    onChange={(e) => handleInputChange('lactateThreshold', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="85"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Endurance Score (0-100)
                  </label>
                  <input
                    type="number"
                    value={performanceData.enduranceScore}
                    onChange={(e) => handleInputChange('enduranceScore', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="88"
                  />
                </div>
              </div>
            </div>

            {/* Strength Metrics */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Dumbbell className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Strength Metrics (1RM lbs)</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Bench Press
                  </label>
                  <input
                    type="number"
                    value={performanceData.benchPress}
                    onChange={(e) => handleInputChange('benchPress', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="225"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Squat
                  </label>
                  <input
                    type="number"
                    value={performanceData.squat}
                    onChange={(e) => handleInputChange('squat', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="315"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Deadlift
                  </label>
                  <input
                    type="number"
                    value={performanceData.deadlift}
                    onChange={(e) => handleInputChange('deadlift', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="405"
                  />
                </div>
              </div>
            </div>

            {/* Workout Session */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-green-400" />
                <h2 className="text-xl font-bold text-white">Workout Session</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={performanceData.workoutDuration}
                    onChange={(e) => handleInputChange('workoutDuration', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Calories Burned
                  </label>
                  <input
                    type="number"
                    value={performanceData.caloriesBurned}
                    onChange={(e) => handleInputChange('caloriesBurned', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="450"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Strain Index (%)
                  </label>
                  <input
                    type="number"
                    value={performanceData.strainIndex}
                    onChange={(e) => handleInputChange('strainIndex', e.target.value)}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    placeholder="75"
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                <h2 className="text-xl font-bold text-white">Performance Notes</h2>
              </div>
              <textarea
                value={performanceData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={4}
                className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all resize-none"
                placeholder="Add notes about today's performance, technique, energy levels, or any observations..."
              />
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold text-lg shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 transition-all"
            >
              <Save className="w-5 h-5" />
              Save Performance Data
            </motion.button>
          </form>
        </motion.div>
      </div>

      {/* Success Toast */}
      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-8 right-8 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3"
        >
          <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
            <span className="text-green-500 text-lg">✓</span>
          </div>
          <span className="font-medium">Performance data saved successfully!</span>
        </motion.div>
      )}
    </div>
  );
}