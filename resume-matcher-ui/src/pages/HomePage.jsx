// src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Target, BarChart3, Clock } from 'lucide-react';
import { healthCheck } from '../api/resumeApi';

const HomePage = () => {
  const [apiStatus, setApiStatus] = useState('checking...');

  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await healthCheck();
        setApiStatus(response.gemini_ai === '✅ Connected' ? 'ready' : 'limited');
      } catch (error) {
        setApiStatus('error');
      }
    };

    checkAPI();
  }, []);

  const features = [
    {
      icon: Target,
      title: 'AI-Powered Matching',
      description: 'Advanced algorithms analyze resume compatibility with job requirements'
    },
    {
      icon: Zap,
      title: 'Instant Results',
      description: 'Get detailed feedback and scoring in seconds, not hours'
    },
    {
      icon: BarChart3,
      title: 'Detailed Analytics',
      description: 'Comprehensive breakdown of skills, experience, and missing requirements'
    },
    {
      icon: Clock,
      title: 'Batch Processing',
      description: 'Evaluate multiple resumes simultaneously for efficient screening'
    }
  ];

  const getStatusColor = () => {
    switch (apiStatus) {
      case 'ready': return 'text-green-400';
      case 'limited': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = () => {
    switch (apiStatus) {
      case 'ready': return 'AI Ready';
      case 'limited': return 'Limited Mode';
      case 'error': return 'Offline';
      default: return 'Checking...';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center space-x-2 mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl"
              >
                <Zap className="w-8 h-8 text-white" />
              </motion.div>
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
                ResumeMatch AI
              </h1>
            </div>
            
            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto">
              Revolutionary AI-powered resume analysis that matches candidates to jobs with 
              <span className="text-cyan-400 font-semibold"> unparalleled precision</span>
            </p>

            <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 mb-8 ${getStatusColor()}`}>
              <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">System Status: {getStatusText()}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Link to="/evaluate">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                <span>Start Evaluation</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
            
            <Link to="/statistics">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-8 py-4 bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded-xl font-semibold text-lg hover:bg-white/20 transition-all duration-300"
              >
                <BarChart3 className="w-5 h-5" />
                <span>View Analytics</span>
              </motion.button>
            </Link>
          </motion.div>

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-white/10 transition-all duration-300"
              >
                <feature.icon className="w-8 h-8 text-cyan-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-white/70 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
