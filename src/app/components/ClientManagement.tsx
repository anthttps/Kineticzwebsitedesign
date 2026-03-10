import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navigation } from '@/app/components/Navigation';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { kvGet, kvSet } from '../utils/api';
import {
  Users,
  Plus,
  Search,
  ChevronRight,
  User as UserIcon,
  Activity,
  X,
} from 'lucide-react';

interface Client {
  id: string;
  name: string;
  email: string;
  age: number;
  sport: string;
  joinDate: string;
  lastPerformance?: string;
}

export function ClientManagement() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', email: '', age: '', sport: '' });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    async function loadClients() {
      const email = user?.email || 'guest';
      const storedClients = await kvGet(`kineticz_clients_${email}`);
      if (storedClients) setClients(storedClients);
    }
    loadClients();
  }, [isAuthenticated, user, navigate]);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const client: Client = {
      id: Math.random().toString(36).substr(2, 9),
      name: newClient.name,
      email: newClient.email,
      age: parseInt(newClient.age),
      sport: newClient.sport,
      joinDate: new Date().toISOString().split('T')[0],
    };
    const updatedClients = [...clients, client];
    setClients(updatedClients);
    const success = await kvSet(`kineticz_clients_${user?.email || 'guest'}`, updatedClients);
    if (success) toast.success('Client added to cloud');
    setNewClient({ name: '', email: '', age: '', sport: '' });
    setShowAddModal(false);
  };

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.sport.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white flex items-center gap-3"><Users className="w-10 h-10 text-cyan-400" />Clients</h1>
          <button onClick={() => setShowAddModal(true)} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium shadow-lg shadow-cyan-500/50">Add Client</button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className="w-full bg-white/5 border border-cyan-500/20 rounded-xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-cyan-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((c) => (
            <motion.div key={c.id} onClick={() => navigate(`/client-performance/${c.id}`)} className="bg-white/5 border border-cyan-500/20 rounded-xl p-6 cursor-pointer hover:border-cyan-500/40 group">
              <div className="flex justify-between mb-4">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center"><UserIcon className="w-6 h-6 text-cyan-400" /></div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white">{c.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{c.email}</p>
              <div className="space-y-1 text-sm">
                <p className="text-cyan-400">{c.sport}</p>
                <p className="text-gray-400">{c.age} years</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#0a0a0a] border border-cyan-500/30 rounded-2xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-6">Add Client</h2>
              <form onSubmit={handleAddClient} className="space-y-4">
                <input type="text" value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })} placeholder="Name" className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white" required />
                <input type="email" value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })} placeholder="Email" className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white" required />
                <input type="number" value={newClient.age} onChange={(e) => setNewClient({ ...newClient, age: e.target.value })} placeholder="Age" className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white" required />
                <select value={newClient.sport} onChange={(e) => setNewClient({ ...newClient, sport: e.target.value })} className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-white" required>
                  <option value="">Select Sport</option>
                  <option value="Bodybuilding">Bodybuilding</option>
                  <option value="Running">Running</option>
                  <option value="Cycling">Cycling</option>
                  <option value="CrossFit">CrossFit</option>
                </select>
                <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-bold shadow-lg shadow-cyan-500/50">Add Client</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
