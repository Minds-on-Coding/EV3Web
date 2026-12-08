import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function App() {
  const [running, setRunning] = useState(false);
  const [command, setCommand] = useState('Ready');
  const [speed, setSpeed] = useState(55);
  const [position, setPosition] = useState({ x: 50, y: 58, angle: 0 });
  const [distance, setDistance] = useState(0);
  const [battery, setBattery] = useState(86);
  const [ultrasonic, setUltrasonic] = useState(42);
  const [mode, setMode] = useState('Drive');

  const drive = (direction) => {
    setCommand(direction);
    if (direction === 'Stop') {
      setRunning(false);
      setCommand('Stopped');
    } else {
      setRunning(true);
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
      const keys = { ArrowUp: 'Forward', w: 'Forward', ArrowDown: 'Reverse', s: 'Reverse', ArrowLeft: 'Turn left', a: 'Turn left', ArrowRight: 'Turn right', d: 'Turn right', ' ': 'Stop' };
      if (keys[event.key]) drive(keys[event.key]);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      const step = speed / 1500;
      setPosition((p) => {
        let { x, y, angle } = p;
        if (command === 'Forward') y -= step;
        if (command === 'Reverse') y += step;
        if (command === 'Turn left') angle -= 5;
        if (command === 'Turn right') angle += 5;
        return { x: clamp(x, 8, 92), y: clamp(y, 15, 88), angle };
      });
      if (command === 'Forward' || command === 'Reverse') setDistance((d) => d + speed / 600);
      setBattery((b) => Math.max(12, b - 0.008));
    }, 40);
    return () => window.clearInterval(timer);
  }, [running, command, speed]);

  const reset = () => {
    setRunning(false);
    setCommand('Ready');
    setPosition({ x: 50, y: 58, angle: 0 });
    setDistance(0);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="EV3 Web home"><span className="brand-mark">EV3</span><span>ROBOT <b>LAB</b></span></a>
        <div className="top-actions"><span className="sim-pill"><i /> SIMULATOR MODE</span><button className="avatar" aria-label="Profile">A</button></div>
      </header>

      <section className="welcome" id="home">
        <div><p className="eyebrow">MINDSTORMS · BROWSER EDITION</p><h1>Make it move<span>.</span></h1><p className="subtitle">Your robot lab is ready. Build, drive, and experiment.</p></div>
        <div className="connection"><span className="connection-icon">⌁</span><span><b>Virtual brick</b><small>Connected · Browser simulator</small></span><span className="online-dot" /></div>
      </section>

      <div className="workspace">
        <section className="stage card">
          <div className="card-heading"><div><span className="section-label">01 / PLAYGROUND</span><h2>Robot arena</h2></div><button className="icon-button" onClick={reset} title="Reset arena" aria-label="Reset arena">↻</button></div>
          <div className="arena">
            <div className="arena-grid" />
            <div className="arena-tag"><span className="live-dot" /> LIVE SIMULATION</div>
            <div className="start-marker">START</div><div className="target-marker">◎</div>
            <div className="robot" style={{ left: `${position.x}%`, top: `${position.y}%`, transform: `translate(-50%, -50%) rotate(${position.angle}deg)` }}>
              <div className="robot-wheel wheel-left" /><div className="robot-wheel wheel-right" />
              <div className="robot-body"><div className="brick-screen"><span>EV3</span><i /></div><div className="brick-buttons"><i /><i /><i /><i /></div><div className="sensor-eye"><i /></div></div>
            </div>
            <div className="arena-coords">X {Math.round(position.x)} · Y {Math.round(position.y)}</div>
          </div>
          <div className="stage-footer"><div className="legend"><span><i className="legend-robot" /> EV3 Explorer</span><span><i className="legend-target" /> Target</span></div><span className="keyboard-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys</span></div>
        </section>

        <aside className="controls-column">
          <section className="card drive-card">
            <div className="card-heading compact"><div><span className="section-label">02 / CONTROLS</span><h2>Drive your robot</h2></div><span className={`status-chip ${running ? 'active' : ''}`}><i />{running ? 'RUNNING' : 'IDLE'}</span></div>
            <div className="drive-pad" aria-label="Robot movement controls">
              <button className="drive-key up" onClick={() => drive('Forward')} aria-label="Forward">↑</button>
              <button className="drive-key left" onClick={() => drive('Turn left')} aria-label="Turn left">←</button>
              <button className="drive-key stop" onClick={() => drive('Stop')} aria-label="Stop">■</button>
              <button className="drive-key right" onClick={() => drive('Turn right')} aria-label="Turn right">→</button>
              <button className="drive-key down" onClick={() => drive('Reverse')} aria-label="Reverse">↓</button>
            </div>
            <div className="speed-row"><div><span>Motor power</span><b>{speed}<small>%</small></b></div><input aria-label="Motor power" type="range" min="10" max="100" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} style={{ '--range': `${speed}%` }} /></div>
            <div className="motor-row"><span className="motor-icon">M</span><span><b>Large motors</b><small>Output ports B + C</small></span><span className="motor-state">{running ? 'ON' : 'READY'}</span></div>
          </section>

          <section className="card sensor-card">
            <div className="card-heading compact"><div><span className="section-label">03 / TELEMETRY</span><h2>Brick sensors</h2></div><span className="sensor-live"><i /> LIVE</span></div>
            <div className="sensor-item"><span className="sensor-icon ultrasonic-icon">⌁</span><div className="sensor-info"><div><b>Ultrasonic</b><span>Port 4</span></div><strong>{ultrasonic}<small> cm</small></strong><div className="sensor-bar"><i style={{ width: `${ultrasonic}%` }} /></div></div></div>
            <input className="sensor-adjust" aria-label="Simulated ultrasonic distance" type="range" min="5" max="100" value={ultrasonic} onChange={(e) => setUltrasonic(Number(e.target.value))} />
            <div className="sensor-item light-item"><span className="sensor-icon light-icon">☼</span><div className="sensor-info"><div><b>Reflected light</b><span>Port 3</span></div><strong>68<small> %</small></strong><div className="light-meter"><i style={{ width: '68%' }} /></div></div></div>
          </section>
        </aside>
      </div>

      <section className="bottom-grid">
        <div className="card program-card"><div className="card-heading compact"><div><span className="section-label">04 / PROGRAM</span><h2>Quick commands</h2></div><div className="mode-switch"><button className={mode === 'Drive' ? 'selected' : ''} onClick={() => setMode('Drive')}>Drive</button><button className={mode === 'Code' ? 'selected' : ''} onClick={() => setMode('Code')}>Code</button></div></div>
          {mode === 'Drive' ? <div className="command-list"><div className="command-block"><span className="block-icon">↟</span><b>Move forward</b><span className="block-value">2 rotations</span><button onClick={() => drive('Forward')} aria-label="Run move forward">▶</button></div><div className="command-block turn-block"><span className="block-icon">⤺</span><b>Turn right</b><span className="block-value">90 degrees</span><button onClick={() => drive('Turn right')} aria-label="Run turn right">▶</button></div><button className="add-command" onClick={() => setMode('Code')}>＋ <span>Add a command</span></button></div> : <div className="code-empty"><span>⌘</span><div><b>Build a simple program</b><p>Choose a command block to get started. This starter lab includes drive and turn blocks.</p></div><button onClick={() => { drive('Forward'); setMode('Drive'); }}>Add move block <span>＋</span></button></div>}
        </div>
        <div className="card stats-card"><div className="card-heading compact"><div><span className="section-label">BRICK STATUS</span><h2>Performance</h2></div><span className="brick-ready">● READY</span></div><div className="stats-row"><div className="stat"><span>Distance</span><b>{distance.toFixed(1)}<small> cm</small></b><div className="stat-track"><i style={{ width: `${Math.min(distance * 2, 100)}%` }} /></div></div><div className="stat"><span>Battery</span><b>{Math.round(battery)}<small>%</small></b><div className="battery-track"><i style={{ width: `${battery}%` }} /></div></div></div><div className="command-status"><span className="status-wave">⌁</span><span><small>LAST COMMAND</small><b>{command}</b></span><span className="time-label">JUST NOW</span></div></div>
      </section>
      <footer><span>EV3 WEB <i>·</i> A LITTLE ROBOT LAB</span><span>Built for curious minds <b>✳</b></span></footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
