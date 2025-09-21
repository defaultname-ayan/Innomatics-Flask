// src/App.jsx - MAIN REACT APP
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import DarkVeil from './components/DarkVeil';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import EvaluatePage from './pages/EvaluatePage';
import HistoryPage from './pages/HistoryPage';
import StatisticsPage from './pages/StatisticsPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Animated Background */}
        <div className="fixed inset-0 z-0">
          <DarkVeil
            hueShift={220}
            noiseIntensity={0.1}
            scanlineIntensity={0.05}
            speed={0.3}
            scanlineFrequency={0.02}
            warpAmount={0.1}
            resolutionScale={0.8}
          />
        </div>
        
        {/* Main Content */}
        <div className="relative z-10 min-h-screen bg-black/20 backdrop-blur-sm">
          <Navbar />
          
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/evaluate" element={<EvaluatePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/statistics" element={<StatisticsPage />} />
            </Routes>
          </main>
        </div>
        
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(0, 0, 0, 0.8)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)'
            }
          }}
        />
      </div>
    </Router>
  );
}

export default App;
