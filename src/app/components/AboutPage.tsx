import { Navigation } from '@/app/components/Navigation';
import { motion } from 'motion/react';
import { Target, Users, Zap, Award, TrendingUp, Brain } from 'lucide-react';

export function AboutPage() {
  const values = [
    {
      icon: Target,
      title: 'Precision',
      description: 'Accurate data collection and analysis for optimal performance insights',
    },
    {
      icon: Brain,
      title: 'Intelligence',
      description: 'AI-powered coaching that adapts to your unique athletic profile',
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'Cutting-edge technology to stay ahead in athletic performance',
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'Committed to helping athletes achieve their peak potential',
    },
  ];

  const team = [
    {
      name: 'Dr. Sarah Chen',
      role: 'Chief Scientific Officer',
      expertise: 'Sports Medicine & Biomechanics',
    },
    {
      name: 'Marcus Rodriguez',
      role: 'Head of AI Development',
      expertise: 'Machine Learning & Predictive Analytics',
    },
    {
      name: 'Emily Thompson',
      role: 'Performance Coach',
      expertise: 'Olympic Training & Endurance',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />

      <div className="pt-24 pb-12">
        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6">
              About <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Kineticz</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              We're revolutionizing athletic performance monitoring through advanced data analytics 
              and AI-driven insights, empowering athletes to achieve their peak potential.
            </p>
          </motion.div>
        </div>

        {/* Mission Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-3xl blur-3xl"></div>
            <div className="relative bg-gradient-to-r from-white/5 to-white/[0.02] backdrop-blur-sm border border-cyan-500/20 rounded-3xl p-12">
              <h2 className="text-3xl font-bold text-white mb-6">Our Mission</h2>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                Kineticz was founded with a singular vision: to provide athletes and fitness professionals 
                with the most comprehensive and intelligent performance monitoring platform available. We 
                believe that every athlete deserves access to elite-level analytics and coaching, regardless 
                of where they are in their fitness journey.
              </p>
              <p className="text-gray-300 text-lg leading-relaxed">
                By combining cutting-edge sensor technology, machine learning algorithms, and expert sports 
                science knowledge, we've created a platform that not only tracks your performance but 
                understands it, predicts it, and helps you optimize it.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Values Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Our Values</h2>
            <p className="text-gray-400 text-lg">The principles that drive everything we do</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-all"></div>
                <div className="relative bg-white/5 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-8 hover:border-cyan-500/40 transition-all">
                  <value.icon className="w-12 h-12 text-cyan-400 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">{value.title}</h3>
                  <p className="text-gray-400">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Expert Team</h2>
            <p className="text-gray-400 text-lg">Meet the minds behind Kineticz</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="relative bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm border border-cyan-500/20 rounded-xl p-8 hover:border-cyan-500/40 transition-all">
                  <div className="w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full mb-4 flex items-center justify-center">
                    <Users className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{member.name}</h3>
                  <p className="text-cyan-400 font-medium mb-2">{member.role}</p>
                  <p className="text-gray-400 text-sm">{member.expertise}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-3xl blur-3xl"></div>
            <div className="relative bg-gradient-to-r from-white/5 to-white/[0.02] backdrop-blur-sm border border-cyan-500/20 rounded-3xl p-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div>
                  <div className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
                    50K+
                  </div>
                  <p className="text-gray-400">Active Athletes</p>
                </div>
                <div>
                  <div className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
                    10M+
                  </div>
                  <p className="text-gray-400">Workouts Tracked</p>
                </div>
                <div>
                  <div className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
                    98%
                  </div>
                  <p className="text-gray-400">Satisfaction Rate</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
