import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Navigation } from '@/app/components/Navigation';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { kvGet, kvSet } from '../utils/api';
import { ArrowLeft, Save, Calendar, Activity } from 'lucide-react';

interface PerformanceData {
  id: string;
  clientId: string;
  date: string;
  restingHeartRate: string;
  maxHeartRate: string;
  weight: string;
  notes: string;
}

export function ClientPerformance() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { clientId } = useParams();
  const [client, setClient] = useState<any>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    id: Math.random().toString(36).substr(2, 9),
    clientId: clientId || '',
    date: new Date().toISOString().split('T')[0],
    restingHeartRate: '',
    maxHeartRate: '',
    weight: '',
    notes: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    async function loadClient() {
      const email = user?.email || 'guest';
      const storedClients = await kvGet(`kineticz_clients_${email}`);
      if (storedClients) {
        const found = storedClients.find((c: any) => c.id === clientId);
        if (found) setClient(found);
        else navigate('/clients');
      }
    }
    loadClient();
  }, [isAuthenticated, user, navigate, clientId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = user?.email || 'guest';
    const storedData = await kvGet(`kineticz_performance_data_${email}`);
    const allData = storedData || [];
    allData.push(performanceData);
    await kvSet(`kineticz_performance_data_${email}`, allData);
    toast.success('Performance synced');
    navigate('/clients');
  };

  if (!isAuthenticated || !client) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <button onClick={() => navigate('/clients')} className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-8"><ArrowLeft className="w-5 h-5" />Back</button>
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center font-bold text-white text-2xl">{client.name.charAt(0)}</div>
          <div><h1 className="text-4xl font-bold text-white">{client.name}</h1><p className="text-gray-400">{client.sport}</p></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white/5 border border-cyan-500/20 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-cyan-400" />Date</h2>
            <input type="date" value={performanceData.date} onChange={(e) => setPerformanceData({ ...performanceData, date: e.target.value })} className="w-full bg-black/40 border border-cyan-500/30 rounded-lg py-3 px-4 text-white" required />
          </div>
          <div className="bg-white/5 border border-cyan-500/20 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-red-400" />Heart Rate</h2>
            <div className="grid grid-cols-2 gap-4">
              <input type="number" value={performanceData.restingHeartRate} onChange={(e) => setPerformanceData({ ...performanceData, restingHeartRate: e.target.value })} placeholder="Resting (BPM)" className="bg-black/40 border border-cyan-500/30 rounded-lg py-3 px-4 text-white" />
              <input type="number" value={performanceData.maxHeartRate} onChange={(e) => setPerformanceData({ ...performanceData, maxHeartRate: e.target.value })} placeholder="Max (BPM)" className="bg-black/40 border border-cyan-500/30 rounded-lg py-3 px-4 text-white" />
            </div>
          </div>
          <button type="submit" className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/50">Save Data</button>
        </form>
      </div>
    </div>
  );
}
