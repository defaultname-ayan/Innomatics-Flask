// src/App.js - INTEGRATED ANALYTICS VERSION
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import DarkVeil from './components/DarkVeil';

// Enhanced Local Storage Hook
const usePersistedState = (key, defaultValue) => {
  const [state, setState] = useState(() => {
    try {
      const value = window.localStorage.getItem(key);
      if (value) {
        return JSON.parse(value);
      }
      return defaultValue;
    } catch (error) {
      console.warn(`Error loading ${key} from localStorage:`, error);
      return defaultValue;
    }
  });

  const setValue = (value) => {
    try {
      setState(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Error saving ${key} to localStorage:`, error);
    }
  };

  return [state, setValue];
};

// Navigation Component - Removed Analytics Tab
const Navbar = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/app', label: 'Resume Matcher' },
    { path: '/rankings', label: 'Rankings' }
  ];

  return (
    <nav className="glass-card" style={{ 
      borderRadius: 0, 
      borderLeft: 0, 
      borderRight: 0, 
      borderTop: 0, 
      position: 'relative', 
      zIndex: 100,
      borderBottom: '1px solid rgba(255, 255, 255, 0.15)'
    }}>
      <div className="container py-4">
        <div className="flex items-center justify-between">
          <Link to="/" style={{ textDecoration: 'none' }}>
            <h1 className="text-2xl font-bold text-white">ResumeMatch AI</h1>
          </Link>
          
          <div className="flex items-center space-x-1">
            {navItems.map(({ path, label }) => (
              <Link 
                key={path} 
                to={path} 
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  currentPath === path 
                    ? 'glass-card text-white' 
                    : 'text-white hover:glass-card'
                }`}
                style={{ 
                  textDecoration: 'none', 
                  opacity: currentPath === path ? 1 : 0.7,
                  backgroundColor: currentPath === path ? 'rgba(255,255,255,0.1)' : 'transparent'
                }}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Detailed Insights Modal
const InsightsModal = ({ fileData, onClose }) => {
  if (!fileData || !fileData.evaluation) return null;

  const eval_ = fileData.evaluation;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div className="glass-card" style={{
        maxWidth: '800px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '2rem',
        borderRadius: '1rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 className="text-2xl font-bold text-white">📊 Detailed Resume Analysis</h2>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '1.2rem'
            }}
          >
            ✕
          </button>
        </div>

        {/* File Info */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderRadius: '0.75rem' }}>
          <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>📄 File Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Filename</p>
              <p className="font-medium text-white">{fileData.name}</p>
            </div>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Overall Verdict</p>
              <p className={`font-medium ${
                eval_.overall_score >= 75 ? 'text-white' :
                eval_.overall_score >= 50 ? 'text-gray' : 'text-gray'
              }`}>
                {eval_.verdict} Match
              </p>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderRadius: '0.75rem' }}>
          <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>📈 Score Breakdown</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', textAlign: 'center' }}>
            <div>
              <div className="text-3xl font-bold text-white">
                {eval_.overall_score.toFixed(1)}%
              </div>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Overall Score</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">
                {eval_.hard_match_score.toFixed(1)}%
              </div>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Hard Skills</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">
                {eval_.semantic_score.toFixed(1)}%
              </div>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Semantic Match</p>
            </div>
          </div>
        </div>

        {/* Skills Analysis */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem' }}>
            <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>
              ✅ Matched Skills ({eval_.required_matches.length})
            </h3>
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {eval_.required_matches.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {eval_.required_matches.map((skill, index) => (
                    <div key={index} className="skill-tag skill-tag-success" style={{ margin: 0 }}>
                      {skill}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'rgba(255,255,255,0.6)', fontStyle: 'italic' }}>
                  No required skills matched
                </p>
              )}
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem' }}>
            <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>
              ❌ Missing Skills ({eval_.missing_required.length})
            </h3>
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {eval_.missing_required.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {eval_.missing_required.map((skill, index) => (
                    <div key={index} className="skill-tag skill-tag-error" style={{ margin: 0 }}>
                      {skill}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'rgba(255,255,255,0.6)', fontStyle: 'italic' }}>
                  All required skills are present
                </p>
              )}
            </div>
          </div>
        </div>

        {/* AI Insights */}
        {eval_.feedback && (
          <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem' }}>
            <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>🤖 AI Insights</h3>
            <div style={{ 
              padding: '1rem', 
              background: 'rgba(255,255,255,0.02)', 
              borderRadius: '0.5rem',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <p className="text-white" style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {eval_.feedback}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Home Page Component with Fixed Layout
const HomePage = () => {
  const [apiStatus, setApiStatus] = useState('checking...');

  useEffect(() => {
    fetch('http://localhost:5000/api/health')
      .then(res => res.json())
      .then(data => setApiStatus(data.gemini_available ? 'ready' : 'limited'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <>
      <DarkVeil
        hueShift={0}
        noiseIntensity={0.08}
        scanlineIntensity={0.02}
        speed={0.3}
        scanlineFrequency={0.01}
        warpAmount={0.08}
        resolutionScale={0.8}
      />

      <div style={{ 
        minHeight: '90vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        position: 'relative', 
        zIndex: 10 
      }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
          <div className="text-center">
            <div style={{ marginBottom: '4rem' }}>
              <div style={{ marginBottom: '3rem' }}>
                <div 
                  className="gradient-bg"
                  style={{ 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '20px',
                    margin: '0 auto 2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'float 6s ease-in-out infinite'
                  }}
                >
                  <span style={{ fontSize: '2rem' }}>⚡</span>
                </div>
              </div>

              <h1 className="text-6xl font-bold text-white" style={{ marginBottom: '3rem' }}>
                ResumeMatch AI
              </h1>
              
              <div style={{ marginBottom: '3rem' }}>
                <div className="glass-card" style={{ 
                  padding: '2rem', 
                  borderRadius: '1rem', 
                  marginBottom: '1rem', 
                  display: 'inline-block',
                  position: 'relative'
                }}>
                  <h2 className="text-3xl font-semibold text-white" style={{ marginBottom: '1rem' }}>
                    🏆 Hackathon Submission for <span style={{ color: '#ffffff', fontWeight: 'bold' }}>Innomatics</span>
                  </h2>
                  <p className="text-xl text-white" style={{ opacity: 0.9 }}>
                    Revolutionary AI-powered resume analysis and candidate ranking system
                  </p>
                  
                  <div className={`glass-card ${
                    apiStatus === 'ready' ? 'text-white' : 
                    apiStatus === 'limited' ? 'text-gray' : 'text-gray'
                  }`} style={{ 
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    padding: '0.5rem 1rem', 
                    borderRadius: '1.5rem',
                    background: 'rgba(0, 0, 0, 0.3)',
                    backdropFilter: 'blur(5px)'
                  }}>
                    <div style={{ 
                      width: '6px', 
                      height: '6px', 
                      borderRadius: '50%', 
                      backgroundColor: apiStatus === 'ready' ? '#ffffff' : '#999999',
                      animation: 'pulse 2s infinite'
                    }}></div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                      AI: {apiStatus === 'ready' ? 'Operational' :
                           apiStatus === 'limited' ? 'Limited' : 'Offline'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1rem', 
                alignItems: 'center', 
                marginBottom: '4rem' 
              }}>
                <Link to="/app" style={{ textDecoration: 'none' }}>
                  <button className="btn-primary" style={{ 
                    fontSize: '1.25rem', 
                    padding: '1rem 3rem',
                    boxShadow: '0 10px 30px rgba(255, 255, 255, 0.2)'
                  }}>
                    Launch Application →
                  </button>
                </Link>
                
                <Link to="/rankings" style={{ textDecoration: 'none' }}>
                  <button className="glass-card" style={{ 
                    padding: '1rem 2rem',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '1rem',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '0.75rem',
                    background: 'rgba(255,255,255,0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}>
                    View Rankings
                  </button>
                </Link>
              </div>
            </div>

            <div className="grid" style={{ 
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
              gap: '1.5rem' 
            }}>
              {[
                { title: 'AI Analysis', desc: 'Advanced machine learning algorithms analyze compatibility', emoji: '🤖' },
                { title: 'Smart Rankings', desc: 'Automatically rank resumes by relevance and scores', emoji: '📊' },
                { title: 'Advanced Filters', desc: 'Filter candidates by skills, experience, education', emoji: '🔍' },
                { title: 'Batch Processing', desc: 'Upload and evaluate multiple resumes simultaneously', emoji: '⚡' }
              ].map((feature, index) => (
                <div
                  key={feature.title}
                  className="glass-card"
                  style={{
                    padding: '2rem',
                    borderRadius: '0.75rem',
                    animation: `fadeInUp 0.8s ease-out ${index * 0.2}s both`,
                    transform: 'translateY(20px)'
                  }}
                >
                  <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                    {feature.emoji}
                  </div>
                  <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '0.5rem' }}>
                    {feature.title}
                  </h3>
                  <p className="text-white" style={{ opacity: 0.7, fontSize: '0.875rem' }}>
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Analytics Component - For use within the app
const AnalyticsSection = ({ uploadedFiles }) => {
  const completedFiles = uploadedFiles.filter(f => f.status === 'completed' && f.score);

  if (completedFiles.length === 0) {
    return null; // Don't show analytics if no completed files
  }

  const scores = completedFiles.map(f => f.score);
  const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const highCount = scores.filter(s => s >= 75).length;
  const mediumCount = scores.filter(s => s >= 50 && s < 75).length;
  const lowCount = scores.filter(s => s < 50).length;
  const bestScore = Math.max(...scores);

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h3 className="text-2xl font-bold text-white" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        📊 Analytics Dashboard
      </h3>
      
      {/* Key Metrics */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📄</div>
          <h3 className="text-2xl font-bold text-white">{completedFiles.length}</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>Evaluations</p>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📈</div>
          <h3 className="text-2xl font-bold text-white">{avgScore.toFixed(1)}%</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>Avg Score</p>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
          <h3 className="text-2xl font-bold text-white">{highCount}</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>High Performers</p>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⚡</div>
          <h3 className="text-2xl font-bold text-white">{bestScore.toFixed(1)}%</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>Best Score</p>
        </div>
      </div>

      {/* Score Distribution */}
      <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem' }}>
        <h4 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>
          📊 Score Distribution
        </h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-white">High (75-100%)</span>
              <span className="text-white font-semibold">{highCount} ({((highCount/completedFiles.length)*100).toFixed(0)}%)</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
              <div 
                style={{ 
                  width: `${(highCount / completedFiles.length) * 100}%`, 
                  height: '100%', 
                  backgroundColor: '#ffffff', 
                  borderRadius: '4px',
                  transition: 'width 1s ease-out'
                }}
              ></div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-white">Medium (50-74%)</span>
              <span className="text-white font-semibold">{mediumCount} ({((mediumCount/completedFiles.length)*100).toFixed(0)}%)</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
              <div 
                style={{ 
                  width: `${(mediumCount / completedFiles.length) * 100}%`, 
                  height: '100%', 
                  backgroundColor: '#cccccc', 
                  borderRadius: '4px',
                  transition: 'width 1s ease-out'
                }}
              ></div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-white">Low (0-49%)</span>
              <span className="text-white font-semibold">{lowCount} ({((lowCount/completedFiles.length)*100).toFixed(0)}%)</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
              <div 
                style={{ 
                  width: `${(lowCount / completedFiles.length) * 100}%`, 
                  height: '100%', 
                  backgroundColor: '#666666', 
                  borderRadius: '4px',
                  transition: 'width 1s ease-out'
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced File Upload Component with Persistence
const FileUpload = ({ onFilesSelect, uploadedFiles }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = React.useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileSelection(files);
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    handleFileSelection(files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelection = (files) => {
    const validFiles = [];
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    
    files.forEach(file => {
      if (!validTypes.includes(file.type)) {
        toast.error(`${file.name}: Invalid file type`);
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name}: File too large (max 10MB)`);
        return;
      }
      
      const isDuplicate = uploadedFiles.some(existingFile => 
        existingFile.name === file.name && existingFile.size === file.size
      );
      
      if (isDuplicate) {
        toast.error(`${file.name}: File already uploaded`);
        return;
      }
      
      const fileData = {
        file, 
        id: `${Date.now()}-${Math.random()}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'pending',
        uploadedAt: Date.now()
      };
      
      validFiles.push(fileData);
    });

    if (validFiles.length > 0) {
      onFilesSelect([...uploadedFiles, ...validFiles]);
      toast.success(`${validFiles.length} file${validFiles.length > 1 ? 's' : ''} added successfully`);
    }
  };

  const removeFile = (fileId) => {
    onFilesSelect(uploadedFiles.filter(f => f.id !== fileId));
    toast.info('File removed');
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`file-upload-area ${isDragOver ? 'drag-over' : ''}`}
        style={{ minHeight: '180px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
      >
        <input
          ref={fileInputRef}
          type="file"
          id="file-upload"
          style={{ display: 'none' }}
          accept=".pdf,.docx,.txt"
          multiple
          onChange={handleFileInput}
        />
        
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          {isDragOver ? '📥' : '📁'}
        </div>
        
        <h3 className="text-lg font-semibold text-white" style={{ marginBottom: '0.5rem' }}>
          {isDragOver ? 'Drop files here...' : 'Upload Multiple Resumes'}
        </h3>
        
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', marginBottom: '1rem' }}>
          Drag & drop files or{' '}
          <label 
            htmlFor="file-upload" 
            style={{ 
              color: '#ffffff', 
              textDecoration: 'underline', 
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            browse files
          </label>
        </p>
        
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>
          PDF, DOCX, TXT • Max 10MB per file
        </p>
      </div>

      {uploadedFiles.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <h4 className="text-lg font-semibold text-white" style={{ marginBottom: '1rem' }}>
            📄 Uploaded Files ({uploadedFiles.length})
          </h4>
          
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {uploadedFiles.map((fileData) => (
              <div key={fileData.id} className="glass-card" style={{ 
                padding: '0.75rem', 
                marginBottom: '0.5rem', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                  <span style={{ fontSize: '1.2rem' }}>
                    {fileData.status === 'completed' ? '✅' : 
                     fileData.status === 'processing' ? '⏳' : 
                     fileData.status === 'error' ? '❌' : '📄'}
                  </span>
                  
                  <div style={{ flex: 1 }}>
                    <p className="text-sm font-medium text-white" style={{ marginBottom: '0.25rem' }}>
                      {fileData.name}
                    </p>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}>
                      {(fileData.size / 1024 / 1024).toFixed(2)} MB
                      {fileData.score && (
                        <span style={{ color: '#ffffff', marginLeft: '0.5rem' }}>
                          • Score: {fileData.score.toFixed(1)}%
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => removeFile(fileData.id)}
                  style={{ 
                    background: 'rgba(255,255,255,0.1)', 
                    border: 'none', 
                    color: 'rgba(255,255,255,0.8)', 
                    cursor: 'pointer',
                    fontSize: '1rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem'
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Resume Matcher App Component with Integrated Analytics
const ResumeMatcherApp = () => {
  const [uploadedFiles, setUploadedFiles] = usePersistedState('resumeFiles', []);
  const [jobDescription, setJobDescription] = usePersistedState('jobDescription', '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [sortBy, setSortBy] = useState('score');
  const [filterBy, setFilterBy] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFileForInsights, setSelectedFileForInsights] = useState(null);

  useEffect(() => {
    setUploadedFiles(prev => prev.map(file => ({
      ...file,
      file: undefined
    })));
  }, []);

  const handleBatchEvaluate = async () => {
    if (uploadedFiles.length === 0) {
      toast.error('Please upload at least one resume');
      return;
    }

    if (!jobDescription.trim() || jobDescription.length < 50) {
      toast.error('Please enter a detailed job description (min 50 characters)');
      return;
    }

    const filesToProcess = uploadedFiles.filter(f => f.status === 'pending' && f.file);
    if (filesToProcess.length === 0) {
      toast.error('No valid files to process. Please upload new files.');
      return;
    }

    setIsProcessing(true);

    try {
      setUploadedFiles(prev => prev.map(f => 
        f.status === 'pending' && f.file ? { ...f, status: 'processing' } : f
      ));

      for (let i = 0; i < filesToProcess.length; i++) {
        const fileData = filesToProcess[i];
        
        try {
          toast.loading(`Processing ${fileData.name}... (${i + 1}/${filesToProcess.length})`, { id: 'batch' });

          const formData = new FormData();
          formData.append('file', fileData.file);

          const uploadResponse = await fetch('http://localhost:5000/api/upload-resume', {
            method: 'POST',
            body: formData
          });

          const uploadData = await uploadResponse.json();
          if (!uploadData.success) throw new Error(uploadData.message);

          await new Promise(resolve => setTimeout(resolve, 500));

          const evaluateResponse = await fetch('http://localhost:5000/api/evaluate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              file_id: uploadData.file_id,
              job_description: jobDescription
            })
          });

          const evaluateData = await evaluateResponse.json();
          if (!evaluateData.success) throw new Error(evaluateData.message);

          setUploadedFiles(prev => prev.map(f => 
            f.id === fileData.id 
              ? { 
                  ...f, 
                  status: 'completed',
                  score: evaluateData.evaluation.overall_score,
                  evaluation: evaluateData.evaluation,
                  processedAt: Date.now()
                }
              : f
          ));

        } catch (error) {
          setUploadedFiles(prev => prev.map(f => 
            f.id === fileData.id ? { ...f, status: 'error', error: error.message } : f
          ));
        }
      }

      toast.dismiss('batch');
      toast.success('✅ Batch evaluation completed!');

    } catch (error) {
      toast.error('❌ Batch evaluation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredAndSortedFiles = uploadedFiles
    .filter(file => {
      if (filterBy === 'high') return file.score >= 75;
      if (filterBy === 'medium') return file.score >= 50 && file.score < 75;
      if (filterBy === 'low') return file.score < 50;
      if (filterBy === 'completed') return file.status === 'completed';
      if (filterBy === 'pending') return file.status === 'pending';
      if (filterBy === 'processing') return file.status === 'processing';
      return true;
    })
    .filter(file => file.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'score') return (b.score || 0) - (a.score || 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'size') return b.size - a.size;
      if (sortBy === 'date') return (b.uploadedAt || 0) - (a.uploadedAt || 0);
      return 0;
    });

  const statusCounts = {
    total: uploadedFiles.length,
    pending: uploadedFiles.filter(f => f.status === 'pending').length,
    completed: uploadedFiles.filter(f => f.status === 'completed').length,
    high: uploadedFiles.filter(f => f.score >= 75).length,
    medium: uploadedFiles.filter(f => f.score >= 50 && f.score < 75).length,
    low: uploadedFiles.filter(f => f.score < 50).length
  };

  return (
    <div style={{ background: '#000000', minHeight: '100vh' }}>
      <div className="container" style={{ 
        maxWidth: '1400px', 
        margin: '0 auto', 
        padding: '2rem', 
        position: 'relative', 
        zIndex: 10 
      }}>
        <div className="text-center" style={{ marginBottom: '3rem' }}>
          <h2 className="text-4xl font-bold text-white" style={{ marginBottom: '1rem' }}>
            Multi-Resume Analysis Platform
          </h2>
          <p className="text-xl text-white" style={{ opacity: 0.8 }}>
            Upload, analyze, and rank multiple resumes with advanced AI
          </p>
        </div>

        {/* Analytics Section - Shows when files are uploaded */}
        <AnalyticsSection uploadedFiles={uploadedFiles} />

        <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          {/* Left Column */}
          <div>
            <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', marginBottom: '1.5rem' }}>
              <h3 className="text-xl font-semibold text-white" style={{ marginBottom: '1rem' }}>
                📁 Upload Resumes
              </h3>
              <FileUpload 
                onFilesSelect={setUploadedFiles} 
                uploadedFiles={uploadedFiles}
              />
            </div>

            <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', marginBottom: '1.5rem' }}>
              <h3 className="text-xl font-semibold text-white" style={{ marginBottom: '1rem' }}>
                🎯 Job Description
              </h3>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the complete job description here..."
                className="textarea-custom"
                style={{ height: '200px' }}
              />
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                {jobDescription.length} characters (minimum 50 required)
              </p>
            </div>

            <button
              onClick={handleBatchEvaluate}
              disabled={isProcessing || statusCounts.pending === 0 || !jobDescription.trim()}
              className="btn-primary"
              style={{ width: '100%', padding: '1rem' }}
            >
              {isProcessing ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>🧠 Analyze {statusCounts.pending} Pending Resumes</>
              )}
            </button>
          </div>

          {/* Right Column */}
          <div>
            {statusCounts.total > 0 && (
              <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label className="text-sm text-white" style={{ display: 'block', marginBottom: '0.5rem', opacity: 0.8 }}>
                      🔍 Search Files
                    </label>
                    <input
                      type="text"
                      placeholder="Search by filename..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="textarea-custom"
                      style={{ height: 'auto', padding: '0.5rem 0.75rem' }}
                    />
                  </div>

                  <div>
                    <label className="text-sm text-white" style={{ display: 'block', marginBottom: '0.5rem', opacity: 0.8 }}>
                      📊 Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="filter-select"
                      style={{ width: '100%' }}
                    >
                      <option value="score">Score (High to Low)</option>
                      <option value="name">Name (A to Z)</option>
                      <option value="size">Size (Large to Small)</option>
                      <option value="date">Date Added</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-white" style={{ display: 'block', marginBottom: '0.5rem', opacity: 0.8 }}>
                      🔽 Filter By
                    </label>
                    <select
                      value={filterBy}
                      onChange={(e) => setFilterBy(e.target.value)}
                      className="filter-select"
                      style={{ width: '100%' }}
                    >
                      <option value="all">All Files ({statusCounts.total})</option>
                      <option value="completed">Completed ({statusCounts.completed})</option>
                      <option value="pending">Pending ({statusCounts.pending})</option>
                      <option value="high">High Score ({statusCounts.high})</option>
                      <option value="medium">Medium Score ({statusCounts.medium})</option>
                      <option value="low">Low Score ({statusCounts.low})</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {filteredAndSortedFiles.length > 0 ? (
              <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                {filteredAndSortedFiles.map((fileData, index) => (
                  <div key={fileData.id} className="glass-card" style={{ 
                    padding: '1.5rem', 
                    borderRadius: '0.75rem', 
                    marginBottom: '1rem',
                    cursor: fileData.evaluation ? 'pointer' : 'default'
                  }}
                  onClick={() => fileData.evaluation && setSelectedFileForInsights(fileData)}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
                      {fileData.status === 'completed' && sortBy === 'score' && filterBy === 'all' && (
                        <div style={{
                          minWidth: '2.5rem',
                          height: '2.5rem',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.1rem',
                          fontWeight: 'bold',
                          color: '#000000',
                          backgroundColor: index === 0 ? '#ffffff' : index === 1 ? '#cccccc' : index === 2 ? '#999999' : '#666666'
                        }}>
                          {index < 3 ? ['🥇', '🥈', '🥉'][index] : `#${index + 1}`}
                        </div>
                      )}

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <h4 className="font-semibold text-white" style={{ fontSize: '1.1rem' }}>
                            {fileData.name}
                            {fileData.evaluation && (
                              <span style={{ 
                                marginLeft: '0.5rem', 
                                fontSize: '0.8rem', 
                                opacity: 0.7,
                                cursor: 'pointer'
                              }}>
                                (Click for insights)
                              </span>
                            )}
                          </h4>
                          
                          {fileData.score ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span className={`px-3 py-1 rounded-full font-medium text-sm ${
                                fileData.score >= 75 ? 'skill-tag-success' :
                                fileData.score >= 50 ? 'skill-tag' : 'skill-tag-error'
                              }`}>
                                {fileData.score.toFixed(1)}%
                              </span>
                              <span className="text-white" style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                                {fileData.score >= 75 ? 'Excellent' :
                                 fileData.score >= 50 ? 'Good' : 'Needs Work'}
                              </span>
                            </div>
                          ) : (
                            <span className="skill-tag">
                              {fileData.status === 'pending' ? 'Ready' :
                               fileData.status === 'processing' ? 'Processing...' : 'Error'}
                            </span>
                          )}
                        </div>

                        {fileData.evaluation && (
                          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                            <div>
                              <p className="text-sm text-white" style={{ opacity: 0.8, marginBottom: '0.5rem' }}>
                                ✅ Matched Skills ({fileData.evaluation.required_matches.length}):
                              </p>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                                {fileData.evaluation.required_matches.slice(0, 4).map((skill, i) => (
                                  <span key={i} className="skill-tag skill-tag-success" style={{ fontSize: '0.75rem' }}>
                                    {skill}
                                  </span>
                                ))}
                                {fileData.evaluation.required_matches.length > 4 && (
                                  <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>
                                    +{fileData.evaluation.required_matches.length - 4} more
                                  </span>
                                )}
                              </div>
                            </div>

                            <div>
                              <p className="text-sm text-white" style={{ opacity: 0.8, marginBottom: '0.5rem' }}>
                                ❌ Missing Skills ({fileData.evaluation.missing_required.length}):
                              </p>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                                {fileData.evaluation.missing_required.slice(0, 3).map((skill, i) => (
                                  <span key={i} className="skill-tag skill-tag-error" style={{ fontSize: '0.75rem' }}>
                                    {skill}
                                  </span>
                                ))}
                                {fileData.evaluation.missing_required.length > 3 && (
                                  <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>
                                    +{fileData.evaluation.missing_required.length - 3} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '1rem', 
                          marginTop: '1rem', 
                          fontSize: '0.875rem', 
                          color: 'rgba(255,255,255,0.6)',
                          flexWrap: 'wrap'
                        }}>
                          <span>📄 {(fileData.size / 1024 / 1024).toFixed(2)} MB</span>
                          <span>📅 {new Date(fileData.uploadedAt || 0).toLocaleDateString()}</span>
                          
                          {fileData.evaluation && (
                            <>
                              <span>🎯 Hard: {fileData.evaluation.hard_match_score.toFixed(1)}%</span>
                              <span>🧠 Semantic: {fileData.evaluation.semantic_score.toFixed(1)}%</span>
                            </>
                          )}

                          {fileData.processedAt && (
                            <span>⏱️ Processed: {new Date(fileData.processedAt).toLocaleTimeString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card" style={{ padding: '3rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                <h3 className="text-xl font-semibold text-white" style={{ marginBottom: '0.5rem' }}>
                  No Resumes Uploaded
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>
                  Upload multiple resumes to start AI analysis
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Insights Modal */}
      {selectedFileForInsights && (
        <InsightsModal 
          fileData={selectedFileForInsights} 
          onClose={() => setSelectedFileForInsights(null)} 
        />
      )}
    </div>
  );
};

// Rankings Page Component (Keep this as is)
const RankingsPage = () => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/history?limit=100')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const sortedRankings = data.evaluations.sort((a, b) => b.overall_score - a.overall_score);
          setRankings(sortedRankings);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: '#000000', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem', position: 'relative', zIndex: 10 }}>
        <div className="text-center" style={{ marginBottom: '3rem' }}>
          <h2 className="text-4xl font-bold text-white" style={{ marginBottom: '1rem' }}>
            🏆 Global Rankings
          </h2>
          <p className="text-xl text-white" style={{ opacity: 0.8 }}>
            Top performing candidates across all evaluations
          </p>
        </div>

        {loading ? (
          <div className="glass-card" style={{ padding: '3rem', borderRadius: '0.75rem', textAlign: 'center' }}>
            <div className="loading-spinner" style={{ width: '32px', height: '32px', margin: '0 auto 1rem' }}></div>
            <p className="text-white">Loading global rankings...</p>
          </div>
        ) : rankings.length > 0 ? (
          <div>
            {rankings.map((candidate, index) => (
              <div key={candidate.id} className="glass-card" style={{ padding: '2rem', borderRadius: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <div style={{
                    minWidth: '4rem',
                    height: '4rem',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: '#000000',
                    backgroundColor: index === 0 ? '#ffffff' : index === 1 ? '#cccccc' : index === 2 ? '#999999' : '#666666'
                  }}>
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 className="text-xl font-semibold text-white">{candidate.filename}</h3>
                      <span className={`px-4 py-2 rounded-full font-bold text-lg ${
                        candidate.overall_score >= 75 ? 'skill-tag-success' :
                        candidate.overall_score >= 50 ? 'skill-tag' : 'skill-tag-error'
                      }`}>
                        {candidate.overall_score.toFixed(1)}%
                      </span>
                    </div>

                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem' }}>
                      <div>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Hard Skills</p>
                        <p className="font-semibold text-white">{candidate.hard_score.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Semantic Match</p>
                        <p className="font-semibold text-white">{candidate.semantic_score.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Evaluated On</p>
                        <p className="font-semibold text-white">
                          {new Date(candidate.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '4rem', borderRadius: '0.75rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '2rem' }}>🏆</div>
            <h3 className="text-2xl font-semibold text-white" style={{ marginBottom: '1rem' }}>
              No Rankings Available Yet
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem' }}>
              Start evaluating resumes to see global rankings here
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <Router>
      <div style={{ position: 'relative', minHeight: '100vh', background: '#000000' }}>
        <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh' }}>
          <Navbar />
          
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/app" element={<ResumeMatcherApp />} />
            <Route path="/rankings" element={<RankingsPage />} />
          </Routes>
        </div>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(255, 255, 255, 0.9)',
              color: '#000000',
              border: '1px solid rgba(0, 0, 0, 0.2)',
              borderRadius: '12px',
              fontWeight: '500'
            }
          }}
        />
      </div>
    </Router>
  );
}

export default App;
