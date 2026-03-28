import React, { useState, useRef, useCallback, useEffect } from 'react';
import './App.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

async function detectMedia(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/detect`, { method: 'POST', body: formData });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Server error' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok ? res.json() : null;
  } catch { return null; }
}

const VERDICT_CONFIG = {
  FAKE:      { color: '#ff3b3b', glow: 'rgba(255,59,59,0.3)' },
  REAL:      { color: '#00e87a', glow: 'rgba(0,232,122,0.3)' },
  UNCERTAIN: { color: '#f5a623', glow: 'rgba(245,166,35,0.3)' },
};

const LAYER_LABELS = {
  spatial: 'Forensic ML Model', frequency: 'Frequency Domain', semantic: 'Semantic (CLIP)',
  c2pa: 'C2PA Provenance', waveform: 'Keras CNN Audio', spectrogram: 'Mel-Spectrogram',
  noise_floor: 'Noise Floor', prosody: 'Prosody Analysis', frame_level: 'Frame Analysis',
  temporal: 'Temporal Consistency', blink_pattern: 'Blink Pattern',
  audio_waveform: 'Audio Track', audio_spectrogram: 'Audio Spectrogram',
};

function scoreColor(s) {
  if (s < 0.30) return '#00e87a';
  if (s < 0.55) return '#f5a623';
  return '#ff3b3b';
}

// ─── Scroll Animation Hook ──────────────────────────────
function useScrollAnimate() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ─── Score Ring SVG ─────────────────────────────────────
function ScoreRing({ score, color, size = 72 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score);
  return (
    <div className="result-score-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle className="bg" cx={size/2} cy={size/2} r={r} />
        <circle className="progress" cx={size/2} cy={size/2} r={r}
          stroke={color} strokeDasharray={circ} strokeDashoffset={offset} />
      </svg>
      <div className="result-score-value" style={{ color }}>
        {Math.round(score * 100)}%
      </div>
    </div>
  );
}

// ─── Waveform Visual ────────────────────────────────────
function Waveform({ bars = 40 }) {
  return (
    <div className="waveform-container">
      {Array.from({ length: bars }).map((_, i) => (
        <div key={i} className="wave-bar" style={{
          height: `${15 + Math.random() * 45}px`,
          animationDelay: `${i * 0.05}s`,
          opacity: 0.4 + Math.random() * 0.6,
        }} />
      ))}
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────
export default function App() {
  const [apiOnline, setApiOnline] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const fileRef = useRef();
  const scanRef = useRef();

  useScrollAnimate();

  // Preloader
  useEffect(() => {
    const timer = setTimeout(() => {
      const el = document.getElementById('preloader');
      if (el) el.classList.add('hidden');
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  // Health check
  useEffect(() => {
    checkHealth().then(d => setApiOnline(!!d));
    const iv = setInterval(() => checkHealth().then(d => setApiOnline(!!d)), 15000);
    return () => clearInterval(iv);
  }, []);

  // Navbar scroll
  useEffect(() => {
    const handler = () => setNavScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    setScanning(true); setResult(null); setError(null);
    try {
      const data = await detectMedia(file);
      setResult(data);
      setHistory(prev => [data, ...prev].slice(0, 30));
    } catch (e) {
      setError(e.message);
    } finally {
      setScanning(false);
    }
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const scrollToScan = () => {
    scanRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const verdictConfig = result ? VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG.UNCERTAIN : null;

  return (
    <div className="app">
      {/* ═══ NAVBAR ═══ */}
      <nav className={`navbar ${navScrolled ? 'scrolled' : ''}`}>
        <a href="#top" className="nav-logo">
          <div className="nav-logo-icon">D</div>
          <div className="nav-logo-text">Deep<span>Scan</span></div>
        </a>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#how-it-works">How It Works</a></li>
          <li><a href="#scan">Live Demo</a></li>
          <li><a href="#about">About</a></li>
          <li>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: apiOnline ? '#00e87a' : '#ff3b3b',
                boxShadow: apiOnline ? '0 0 10px rgba(0,232,122,0.5)' : 'none',
              }} />
              {apiOnline ? 'Online' : 'Offline'}
            </span>
          </li>
        </ul>
        <button className="nav-cta" onClick={scrollToScan}>Scan Now</button>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="hero" id="top">
        <div className="hero-bg">
          <div className="hero-grid" />
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            AI-Powered Detection Platform
          </div>
          <h1 className="hero-title">
            Detect Reality.<br />
            <span className="gradient-text">Defeat Deepfakes.</span>
          </h1>
          <p className="hero-subtitle">
            Multi-layer AI analysis for video, audio, and image manipulation.
            Forensic-grade accuracy powered by machine learning.
          </p>
          <div className="hero-buttons">
            <button className="btn-primary" onClick={scrollToScan}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              Scan Now
            </button>
            <a href="#features" className="btn-secondary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Explore Features
            </a>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-value">94.6%</div>
              <div className="hero-stat-label">CV Accuracy</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">4,683</div>
              <div className="hero-stat-label">Training Samples</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">3</div>
              <div className="hero-stat-label">Detection Modes</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">&lt;2s</div>
              <div className="hero-stat-label">Analysis Time</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <div className="section-divider" />
      <section className="section" id="features">
        <div className="animate-in">
          <div className="section-badge">Multi-Modal Detection</div>
          <h2 className="section-title">Three Layers of<br />AI Protection</h2>
          <p className="section-desc">
            DeepScan analyzes content across multiple dimensions — forensic image analysis,
            neural audio classification, and temporal video consistency.
          </p>
        </div>
        <div className="features-grid">
          <div className="feature-card animate-in delay-1">
            <div className="feature-icon">&#128444;</div>
            <h3>Image Detection</h3>
            <p>43-feature forensic analysis with ELA, FFT frequency patterns, noise analysis, and face-region differential. Catches GAN artifacts, diffusion smoothness, and AI hallucinations.</p>
            <div className="feature-tags">
              <span className="feature-tag">ELA Analysis</span>
              <span className="feature-tag">FFT Spectrum</span>
              <span className="feature-tag">Noise Patterns</span>
              <span className="feature-tag">Face Detection</span>
            </div>
          </div>
          <div className="feature-card animate-in delay-2">
            <div className="feature-icon">&#127911;</div>
            <h3>Audio Detection</h3>
            <p>Keras CNN mel-spectrogram classifier trained on ASVspoof dataset. Detects TTS synthesis, voice conversion, and AI-generated speech with 100% test accuracy.</p>
            <div className="feature-tags">
              <span className="feature-tag">Mel CNN</span>
              <span className="feature-tag">Noise Floor</span>
              <span className="feature-tag">Prosody</span>
              <span className="feature-tag">Spectrogram</span>
            </div>
          </div>
          <div className="feature-card animate-in delay-3">
            <div className="feature-icon">&#127909;</div>
            <h3>Video Detection</h3>
            <p>Frame-level forensic analysis, temporal consistency checking, eye blink pattern detection via MediaPipe, and audio track extraction for multi-modal verification.</p>
            <div className="feature-tags">
              <span className="feature-tag">Frame Analysis</span>
              <span className="feature-tag">Blink Detection</span>
              <span className="feature-tag">Temporal</span>
              <span className="feature-tag">Audio Track</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <div className="section-divider" />
      <section className="section">
        <div className="animate-in">
          <div className="section-badge">Performance Metrics</div>
          <h2 className="section-title">Built for Accuracy</h2>
        </div>
        <div className="stats-grid">
          <div className="stat-card animate-in delay-1">
            <div className="stat-number blue">94.6%</div>
            <div className="stat-label">Cross-Validation Accuracy</div>
          </div>
          <div className="stat-card animate-in delay-2">
            <div className="stat-number orange">100%</div>
            <div className="stat-label">Fake Detection Rate</div>
          </div>
          <div className="stat-card animate-in delay-3">
            <div className="stat-number green">4,683</div>
            <div className="stat-label">Training Images</div>
          </div>
          <div className="stat-card animate-in delay-4">
            <div className="stat-number purple">43</div>
            <div className="stat-label">Forensic Features</div>
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <div className="section-divider" />
      <section className="section" id="how-it-works">
        <div className="animate-in" style={{ textAlign: 'center' }}>
          <div className="section-badge">Pipeline</div>
          <h2 className="section-title">How It Works</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Three simple steps to detect deepfakes with forensic-grade AI.
          </p>
        </div>
        <div className="pipeline">
          <div className="pipeline-step animate-in delay-1">
            <div className="pipeline-step-num">1</div>
            <h4>Upload Content</h4>
            <p>Drag & drop any image, audio, or video file</p>
          </div>
          <div className="pipeline-arrow animate-in delay-2">&#8594;</div>
          <div className="pipeline-step animate-in delay-2">
            <div className="pipeline-step-num">2</div>
            <h4>AI Processing</h4>
            <p>Multi-layer forensic analysis across 43+ features</p>
          </div>
          <div className="pipeline-arrow animate-in delay-3">&#8594;</div>
          <div className="pipeline-step animate-in delay-3">
            <div className="pipeline-step-num">3</div>
            <h4>Detection Results</h4>
            <p>Instant verdict with per-layer confidence breakdown</p>
          </div>
        </div>
      </section>

      {/* ═══ AUDIO VISUAL ═══ */}
      <div className="section-divider" />
      <section className="section">
        <div className="animate-in" style={{ textAlign: 'center' }}>
          <div className="section-badge">Audio Analysis</div>
          <h2 className="section-title">Even Voices Can<br />Be Faked</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Our Keras CNN analyzes mel-spectrograms to detect AI-generated speech,
            voice cloning, and text-to-speech synthesis.
          </p>
          <Waveform bars={50} />
        </div>
      </section>

      {/* ═══ LIVE DEMO / SCANNER ═══ */}
      <div className="section-divider" />
      <section className="scanner-section" id="scan" ref={scanRef}>
        <div className="scanner-container">
          <div className="animate-in" style={{ textAlign: 'center', marginBottom: 48 }}>
            <div className="section-badge">Live Scanner</div>
            <h2 className="section-title">Analyze Your Media</h2>
            <p className="section-desc" style={{ margin: '0 auto' }}>
              Upload any image, audio, or video file for instant AI-powered deepfake analysis.
            </p>
          </div>

          {/* Upload / Scanning / Result */}
          {!scanning && !result && !error && (
            <div
              className={`scanner-upload ${dragOver ? 'drag-over' : ''}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              <span className="scanner-upload-icon">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                </svg>
              </span>
              <h3>Drop your file here</h3>
              <p>or click to browse</p>
              <div className="file-types">
                <span className="file-type-badge">JPG / PNG</span>
                <span className="file-type-badge">MP3 / WAV / FLAC</span>
                <span className="file-type-badge">MP4 / AVI</span>
              </div>
              <input ref={fileRef} type="file" hidden
                accept="image/*,audio/*,video/*"
                onChange={(e) => handleFile(e.target.files?.[0])} />
            </div>
          )}

          {scanning && (
            <div className="scanning-overlay">
              <div className="scanning-ring" />
              <div className="scanning-text">Analyzing media...</div>
            </div>
          )}

          {error && (
            <div className="scanning-overlay" style={{ borderColor: 'rgba(255,59,59,0.2)' }}>
              <p style={{ color: '#ff3b3b', fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Analysis Failed</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>{error}</p>
              <button className="btn-scan-again" onClick={() => { setError(null); }}>Try Again</button>
            </div>
          )}

          {result && (
            <div className="result-container">
              <div className="result-header">
                <div>
                  <div className={`result-verdict ${result.verdict?.toLowerCase()}`}>
                    {result.verdict}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-dim)', marginTop: 4 }}>
                    {result.confidence?.replace(/_/g, ' ')}
                  </div>
                </div>
                <div className="result-score">
                  <ScoreRing score={result.score || 0} color={verdictConfig?.color || '#f5a623'} />
                </div>
              </div>
              <div className="result-body">
                <h4 style={{ fontSize: 14, color: 'var(--text-dim)', marginBottom: 16, fontFamily: 'var(--font-mono)', letterSpacing: 1, textTransform: 'uppercase' }}>
                  Layer Breakdown
                </h4>
                <div className="result-layers">
                  {result.breakdown && Object.entries(result.breakdown).map(([key, val]) => (
                    <div key={key} className="result-layer">
                      <div className="result-layer-header">
                        <span className="result-layer-name">{LAYER_LABELS[key] || key}</span>
                        <span className="result-layer-score" style={{ color: scoreColor(val) }}>
                          {(val * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="result-layer-bar">
                        <div className="result-layer-bar-fill" style={{
                          width: `${val * 100}%`,
                          background: `linear-gradient(90deg, ${scoreColor(val)}, ${scoreColor(val)}88)`,
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="result-meta">
                  {result.filename && <div className="result-meta-item">File: <span>{result.filename}</span></div>}
                  {result.modality && <div className="result-meta-item">Type: <span>{result.modality}</span></div>}
                  {result.time_ms && <div className="result-meta-item">Time: <span>{result.time_ms}ms</span></div>}
                  {result.file_size_kb && <div className="result-meta-item">Size: <span>{result.file_size_kb}KB</span></div>}
                </div>
                <div className="result-actions">
                  <button className="btn-scan-again" onClick={() => { setResult(null); setError(null); }}>
                    Scan Another File
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="history-section">
              <div className="history-title">
                Scan History <span className="history-count">{history.length}</span>
              </div>
              <div className="history-grid">
                {history.map((h, i) => {
                  const vc = VERDICT_CONFIG[h.verdict] || VERDICT_CONFIG.UNCERTAIN;
                  return (
                    <div key={i} className="history-card">
                      <div className="history-card-header">
                        <div className="history-card-name">{h.filename}</div>
                        <div className="history-card-type">{h.modality}</div>
                      </div>
                      <div className="history-card-verdict" style={{ color: vc.color }}>
                        {h.verdict}
                      </div>
                      <div className="history-card-score">Score: {Math.round((h.score || 0) * 100)}%</div>
                      <div className="history-card-confidence">{h.confidence?.replace(/_/g, ' ')}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <div className="section-divider" />
      <section className="section" id="about">
        <div className="about-grid">
          <div className="about-visual animate-in">
            <div className="about-ring">
              <div className="about-ring-inner" />
            </div>
            <div className="about-center-text">DS</div>
          </div>
          <div className="about-content animate-in delay-2">
            <div className="section-badge">About DeepScan</div>
            <h2 className="section-title" style={{ fontSize: 40 }}>AI vs AI</h2>
            <p>
              DeepScan is a universal deepfake detection platform that uses multi-layer
              forensic AI to analyze images, audio, and video for signs of artificial
              manipulation.
            </p>
            <p>
              Built with a GradientBoosting + RandomForest ensemble trained on 4,683 images,
              a Keras CNN for audio deepfake detection, and MediaPipe for video analysis.
              Every analysis produces a transparent breakdown of exactly what the AI found.
            </p>
            <h3>Technology Stack</h3>
            <div className="tech-stack">
              <span className="tech-badge">FastAPI</span>
              <span className="tech-badge">React</span>
              <span className="tech-badge">scikit-learn</span>
              <span className="tech-badge">TensorFlow</span>
              <span className="tech-badge">OpenCV</span>
              <span className="tech-badge">MediaPipe</span>
              <span className="tech-badge">librosa</span>
              <span className="tech-badge">NumPy</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <div className="section-divider" />
      <section className="section" style={{ textAlign: 'center' }}>
        <div className="animate-in">
          <h2 className="section-title">
            Ready to Detect<br />
            <span style={{
              background: 'linear-gradient(135deg, #3b82f6, #f97316)',
              WebkitBackgroundClip: 'text', backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>Deepfakes?</span>
          </h2>
          <p className="section-desc" style={{ margin: '0 auto 40px' }}>
            Upload any media file and get instant AI-powered analysis.
          </p>
          <button className="btn-primary" onClick={scrollToScan} style={{ margin: '0 auto' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            Start Scanning
          </button>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-brand-icon">D</div>
            <div className="footer-brand-text">DeepScan</div>
          </div>
          <div className="footer-copyright">
            Universal Deepfake Detector &middot; AI-Powered Analysis
          </div>
        </div>
      </footer>
    </div>
  );
}
