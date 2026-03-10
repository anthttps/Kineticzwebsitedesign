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
  Pill,
  Moon,
  Target,
  Zap,
  Clock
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
          { name: "Whey Protein", dosage: "20g", timing: "Post-Workout", purpose: "Amino acid support for muscle repair" },
          { name: "Fish Oil (Omega-3)", dosage: "2-3g EPA+DHA", timing: "With Meals", purpose: "Reduce inflammation and support joint health" },
          { name: "Vitamin D3", dosage: "2000-4000 IU", timing: "Morning with Breakfast", purpose: "Optimize testosterone and bone health" },
          { name: "Multivitamin", dosage: "1 serving", timing: "Morning with Breakfast", purpose: "Fill micronutrient gaps in diet" }
        ],
        recovery: { 
          sleepHours: "8-9 hours", 
          restDays: 2, 
          tips: [
            "Aim for consistent sleep schedule (10 PM - 6 AM ideal for hormone optimization)",
            "Stay hydrated: drink 3-4 liters of water daily", 
            "Incorporate foam rolling and mobility work on rest days",
            "Consider 20-minute power naps post-workout for enhanced recovery",
            "Manage stress through meditation or light yoga"
          ] 
        }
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
          { name: "Creatine Monohydrate", dosage: "5g", timing: "Post-Workout", purpose: "Muscle preservation during deficit" },
          { name: "Whey Protein", dosage: "20g", timing: "Post-Workout", purpose: "Meet elevated protein needs" },
          { name: "Fish Oil (Omega-3)", dosage: "3-4g EPA+DHA", timing: "With Meals", purpose: "Combat inflammation from training stress" },
          { name: "Caffeine (Pre-Workout)", dosage: "200mg", timing: "30 min before training", purpose: "Energy and performance during caloric deficit" },
          { name: "Multivitamin", dosage: "1 serving", timing: "Morning with Breakfast", purpose: "Prevent micronutrient deficiencies" }
        ],
        recovery: { 
          sleepHours: "7-9 hours", 
          restDays: 2, 
          tips: [
            "Prioritize sleep quality even more during a deficit - aim for 8 hours minimum",
            "Stay hydrated to support metabolic processes and appetite control", 
            "Monitor fatigue and reduce training volume if recovery is compromised",
            "Include light active recovery like walking or stretching on rest days",
            "Manage hunger with high-fiber vegetables and adequate protein at each meal"
          ] 
        }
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

        {/* Comprehensive Recommendations Section */}
        {analysis && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-12 space-y-8"
          >
            {/* Diet Plan Section */}
            <Card className="bg-zinc-900/50 border-emerald-500/20 backdrop-blur-xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-emerald-600 to-emerald-400" />
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
                    <Utensils className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-xl font-black uppercase tracking-tight">Nutrition Protocol</CardTitle>
                    <CardDescription className="text-emerald-300/60 font-medium">Optimized meal timing & macronutrient distribution</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Calories</div>
                    <div className="text-2xl font-black text-white">{analysis.diet.calories}</div>
                    <div className="text-xs text-zinc-500">kcal/day</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Protein</div>
                    <div className="text-2xl font-black text-emerald-400">{analysis.diet.protein}g</div>
                    <div className="text-xs text-zinc-500">daily</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Carbs</div>
                    <div className="text-2xl font-black text-blue-400">{analysis.diet.carbs}g</div>
                    <div className="text-xs text-zinc-500">daily</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Fats</div>
                    <div className="text-2xl font-black text-amber-400">{analysis.diet.fats}g</div>
                    <div className="text-xs text-zinc-500">daily</div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-3">Sample Meal Plan</h4>
                  <div className="space-y-2">
                    {analysis.diet.meals.map((meal, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-black/30 rounded-lg border border-white/5">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-black text-emerald-400">{idx + 1}</span>
                        </div>
                        <p className="text-sm text-zinc-300 leading-relaxed pt-1">{meal}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Gym Progress Section */}
            <Card className="bg-zinc-900/50 border-orange-500/20 backdrop-blur-xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-orange-600 to-orange-400" />
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-600/20 rounded-xl flex items-center justify-center border border-orange-500/30">
                    <Dumbbell className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-xl font-black uppercase tracking-tight">Training Blueprint</CardTitle>
                    <CardDescription className="text-orange-300/60 font-medium">Progressive overload & periodization strategy</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Training Frequency</div>
                    <div className="text-lg font-black text-white">{analysis.gym.frequency}</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Split Type</div>
                    <div className="text-lg font-black text-orange-400">{analysis.gym.split}</div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-3">Core Compound Lifts</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {analysis.gym.exercises.map((exercise, idx) => (
                      <div key={idx} className="p-3 bg-black/30 rounded-lg border border-white/5 text-center">
                        <Zap className="w-5 h-5 text-orange-400 mx-auto mb-2" />
                        <p className="text-sm font-black text-white">{exercise}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <Target className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-black text-orange-400 uppercase tracking-widest mb-1">Progression Protocol</h4>
                      <p className="text-sm text-zinc-300 leading-relaxed">{analysis.gym.progression}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Supplements Section */}
            <Card className="bg-zinc-900/50 border-purple-500/20 backdrop-blur-xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-purple-600 to-purple-400" />
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-500/30">
                    <Pill className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-xl font-black uppercase tracking-tight">Supplement Stack</CardTitle>
                    <CardDescription className="text-purple-300/60 font-medium">Evidence-based ergogenic aids & recovery support</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.supplements.map((supplement, idx) => (
                    <div key={idx} className="p-4 bg-black/30 rounded-xl border border-white/5">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-base font-black text-white">{supplement.name}</h4>
                        <span className="text-xs font-black text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/30">
                          {supplement.dosage}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-zinc-500 font-black uppercase tracking-widest">Timing:</span>
                          <p className="text-zinc-300 mt-1">{supplement.timing}</p>
                        </div>
                        <div>
                          <span className="text-zinc-500 font-black uppercase tracking-widest">Purpose:</span>
                          <p className="text-zinc-300 mt-1">{supplement.purpose}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recovery Section */}
            <Card className="bg-zinc-900/50 border-blue-500/20 backdrop-blur-xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-blue-600 to-blue-400" />
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-500/30">
                    <Moon className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-xl font-black uppercase tracking-tight">Recovery & Sleep Protocol</CardTitle>
                    <CardDescription className="text-blue-300/60 font-medium">Optimize adaptation & central nervous system recovery</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <Clock className="w-5 h-5 text-blue-400 mb-2" />
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Sleep Target</div>
                    <div className="text-xl font-black text-white">{analysis.recovery.sleepHours}</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                    <Calendar className="w-5 h-5 text-blue-400 mb-2" />
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Rest Days</div>
                    <div className="text-xl font-black text-white">{analysis.recovery.restDays} days/week</div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-3">Recovery Optimization Tips</h4>
                  <div className="space-y-2">
                    {analysis.recovery.tips.map((tip, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-black/30 rounded-lg border border-white/5">
                        <div className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <div className="w-2 h-2 rounded-full bg-blue-400" />
                        </div>
                        <p className="text-sm text-zinc-300 leading-relaxed pt-0.5">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}