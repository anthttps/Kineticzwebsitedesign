import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Scale, 
  Ruler, 
  Calendar, 
  Venus, 
  Mars, 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Save,
  Activity,
  Info,
  Utensils,
  Dumbbell,
  Pill
} from 'lucide-react';
import { Navigation } from './Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { kvGet, kvSet } from "../utils/api";

type Gender = 'male' | 'female' | 'other';
type Goal = 'gain' | 'loss';

interface BodyStats {
  weight: string;
  height: string;
  age: string;
  gender: Gender;
  goal: Goal;
  lastUpdated: string;
}

interface AIRecommendations {
  overview: string;
  diet: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    meals: string[];
  };
  gym: {
    frequency: string;
    split: string;
    exercises: string[];
    progression: string;
  };
  supplements: {
    name: string;
    dosage: string;
    timing: string;
    purpose: string;
  }[];
  recovery: {
    sleepHours: string;
    restDays: number;
    tips: string[];
  };
}

export function BodybuildingAnalytics() {
  const auth = useAuth();
  const [stats, setStats] = useState<BodyStats>({
    weight: '',
    height: '',
    age: '',
    gender: 'male',
    goal: 'gain',
    lastUpdated: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState<AIRecommendations | null>(null);

  useEffect(() => {
    async function loadStats() {
      const storageKey = auth.user ? `kineticz_body_stats_${auth.user.email}` : 'kineticz_body_stats_guest';
      const savedStats = await kvGet(storageKey);
      if (savedStats) {
        setStats(savedStats);
        setAnalysis(generateAIAnalysis(savedStats));
      }
    }
    loadStats();
  }, [auth.user]);

  const generateAIAnalysis = (data: BodyStats) => {
    const w = parseFloat(data.weight);
    const h = parseFloat(data.height);
    const a = parseInt(data.age);
    
    if (!w || !h || !a) return null;

    let bmr = 0;
    if (data.gender === 'male') {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    const tdee = Math.round(bmr * 1.55); 

    if (data.goal === 'gain') {
      const surplus = tdee + 300;
      const protein = Math.round(w * 2.2);
      return {
        overview: `Targeting Hypertrophy: Your estimated TDEE is ${tdee} kcal. To gain lean mass, aim for ${surplus} kcal/day with ${protein}g of protein. Focus on progressive overload in the 8-12 rep range for optimal sarcoplasmic hypertrophy. Ensure you get 8 hours of sleep for CNS recovery.`,
        diet: {
          calories: surplus,
          protein: protein,
          carbs: Math.round(surplus * 0.45 / 4),
          fats: Math.round(surplus * 0.30 / 9),
          meals: [
            "Breakfast: Oatmeal with protein powder, banana, and almond milk",
            "Mid-Morning Snack: Greek yogurt with berries",
            "Lunch: Grilled chicken breast, quinoa, and mixed vegetables",
            "Post-Workout Shake: Whey protein, water, and a handful of nuts",
            "Dinner: Salmon, sweet potato, and broccoli",
            "Evening Snack: Cottage cheese with pineapple"
          ]
        },
        gym: {
          frequency: "5 days per week",
          split: "Push-Pull-Legs",
          exercises: ["Squats", "Bench Press", "Deadlifts", "Pull-Ups", "Overhead Press", "Barbell Rows"],
          progression: "Increase weight by 2.5-5 lbs each week"
        },
        supplements: [
          { name: "Creatine Monohydrate", dosage: "5g", timing: "Post-Workout", purpose: "Enhance muscle strength and recovery" },
          { name: "Whey Protein", dosage: "20g", timing: "Post-Workout", purpose: "Amino acid support for muscle repair" }
        ],
        recovery: { sleepHours: "8 hours", restDays: 2, tips: ["Get adequate sleep", "Stay hydrated", "Incorporate foam rolling"] }
      };
    } else {
      const deficit = tdee - 500;
      const protein = Math.round(w * 2.5);
      return {
        overview: `Targeting Fat Loss: Your estimated TDEE is ${tdee} kcal. For sustainable fat loss, aim for ${deficit} kcal/day. Prioritize high protein intake (${protein}g) to preserve lean muscle tissue. Incorporate 3 sessions of LISS cardio weekly.`,
        diet: {
          calories: deficit,
          protein: protein,
          carbs: Math.round(deficit * 0.45 / 4),
          fats: Math.round(deficit * 0.30 / 9),
          meals: [
            "Breakfast: Scrambled eggs, spinach, and toast",
            "Mid-Morning Snack: Apple slices with almond butter",
            "Lunch: Grilled chicken salad",
            "Post-Workout Shake: Whey protein",
            "Dinner: Grilled salmon with greens",
            "Evening Snack: Cottage cheese"
          ]
        },
        gym: {
          frequency: "5 days per week",
          split: "Push-Pull-Legs",
          exercises: ["Squats", "Bench Press", "Deadlifts", "Pull-Ups", "Overhead Press", "Barbell Rows"],
          progression: "Maintain intensity but monitor recovery"
        },
        supplements: [
          { name: "Creatine Monohydrate", dosage: "5g", timing: "Post-Workout", purpose: "Muscle preservation" },
          { name: "Whey Protein", dosage: "20g", timing: "Post-Workout", purpose: "Recovery" }
        ],
        recovery: { sleepHours: "8 hours", restDays: 2, tips: ["Get adequate sleep", "Stay hydrated", "Monitor fatigue"] }
      };
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const updatedStats = {
      ...stats,
      lastUpdated: new Date().toLocaleDateString(),
    };
    
    const storageKey = auth.user ? `kineticz_body_stats_${auth.user.email}` : 'kineticz_body_stats_guest';
    const success = await kvSet(storageKey, updatedStats);
    
    if (success) {
      setAnalysis(generateAIAnalysis(updatedStats));
      toast.success('Bodybuilding analytics updated!');
    } else {
      toast.error('Sync failed.');
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 bg-orange-600/30 rounded-2xl flex items-center justify-center border border-orange-500/40">
              <User className="w-8 h-8 text-orange-400" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white uppercase italic">Bodybuilding Analytics</h1>
              <p className="text-orange-300/70 font-medium tracking-wide">Advanced anthropometric data & goal-based coaching</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <Card className="bg-zinc-900/50 border-white/10 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-white">
                  <Activity className="w-5 h-5 text-orange-400" />
                  Biometric Input
                </CardTitle>
                <CardDescription className="text-zinc-400">Update your current physical state</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Weight (kg)</label>
                      <div className="relative">
                        <Scale className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                        <input
                          type="number" step="0.1" value={stats.weight}
                          onChange={(e) => setStats({ ...stats, weight: e.target.value })}
                          className="w-full bg-black/50 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                          placeholder="0.0" required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Height (cm)</label>
                      <div className="relative">
                        <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                        <input
                          type="number" value={stats.height}
                          onChange={(e) => setStats({ ...stats, height: e.target.value })}
                          className="w-full bg-black/50 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                          placeholder="0" required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Age</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                        <input
                          type="number" value={stats.age}
                          onChange={(e) => setStats({ ...stats, age: e.target.value })}
                          className="w-full bg-black/50 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                          placeholder="0" required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Gender</label>
                      <div className="flex gap-2">
                        {(['male', 'female'] as const).map((g) => (
                          <button
                            key={g} type="button" onClick={() => setStats({ ...stats, gender: g })}
                            className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                              stats.gender === g 
                                ? 'bg-orange-500/20 border-orange-500 text-orange-400' 
                                : 'bg-black/50 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                            }`}
                          >
                            {g === 'male' ? <Mars className="w-4 h-4" /> : <Venus className="w-4 h-4" />}
                            <span className="text-xs font-bold uppercase tracking-tighter">{g}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Fitness Goal</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button" onClick={() => setStats({ ...stats, goal: 'gain' })}
                        className={`py-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                          stats.goal === 'gain' 
                            ? 'bg-green-500/10 border-green-500 text-green-400' 
                            : 'bg-black/50 border-zinc-800 text-zinc-500'
                        }`}
                      >
                        <TrendingUp className="w-6 h-6" />
                        <span className="text-xs font-black uppercase tracking-widest">Gain</span>
                      </button>
                      <button
                        type="button" onClick={() => setStats({ ...stats, goal: 'loss' })}
                        className={`py-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                          stats.goal === 'loss' 
                            ? 'bg-blue-500/10 border-blue-500 text-blue-400' 
                            : 'bg-black/50 border-zinc-800 text-zinc-500'
                        }`}
                      >
                        <TrendingDown className="w-6 h-6" />
                        <span className="text-xs font-black uppercase tracking-widest">Loss</span>
                      </button>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                    className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-black text-lg flex items-center justify-center gap-3 transition-all"
                  >
                    {isSubmitting ? "SYNCING..." : "EXECUTE ANALYSIS"}
                  </motion.button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {analysis ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                  <Card className="bg-orange-500/5 border-orange-500/20 backdrop-blur-xl">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-orange-400" />
                        <CardTitle className="text-white text-lg font-black uppercase tracking-tight">AI Coaching Directive</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="p-4 bg-black/40 border border-orange-500/20 rounded-xl">
                        <p className="text-zinc-200 italic leading-relaxed text-sm">"{analysis.overview}"</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-zinc-900/40 border-white/5">
                    <CardHeader>
                      <CardTitle className="text-zinc-400 text-xs font-black uppercase tracking-widest">Protocol Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-zinc-500 text-sm">Target Calories</span>
                          <span className="text-white font-black">{analysis.diet.calories} kcal</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500 text-sm">Target Protein</span>
                          <span className="text-white font-black">{analysis.diet.protein}g</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-zinc-900/20 border-2 border-dashed border-white/5 rounded-3xl">
                  <Brain className="w-16 h-16 text-zinc-800 mb-4 animate-pulse" />
                  <p className="text-zinc-600 font-black text-xl uppercase italic">Awaiting Bio-Data</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
