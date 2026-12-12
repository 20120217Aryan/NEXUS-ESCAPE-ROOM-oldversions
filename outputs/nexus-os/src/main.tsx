import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Clue = { name: string; hint: string; answer: string };
const defaults: Clue[] = [
  { name: 'The archive', hint: 'The word beneath the owl. Demo: ATHENA', answer: 'ATHENA' },
  { name: 'The laboratory', hint: 'The number on the cold vial. Demo: 17', answer: '17' },
  { name: 'The observatory', hint: 'The marked constellation. Demo: ORION', answer: 'ORION' },
  { name: 'The study', hint: 'The name inside the watch. Demo: ELIAS', answer: 'ELIAS' },
  { name: 'The vault', hint: 'The three engraved digits. Demo: 409', answer: '409' },
  { name: 'The passage', hint: 'The final door symbol. Demo: ECHO', answer: 'ECHO' },
];
const normalize = (s: string) => s.trim().toUpperCase();
function readClues(): Clue[] { try { const c = JSON.parse(localStorage.getItem('nexus-clues') || 'null'); if (Array.isArray(c) && c.length === 6 && c.every(x => ['name','hint','answer'].every(k => typeof x[k] === 'string' && x[k].trim()))) return c; } catch {} return defaults; }
const evidence = [
  { id: 'E-01', title: 'Security event log', type: 'Recovered telemetry', body: '23:41 — Dr. Elias Voss enters the core chamber.\n23:47 — Camera feed interrupted.\n23:49 — Biometric signal lost.\n23:52 — Emergency call placed by Director Vale.', note: 'All core telemetry uses local facility time.' },
  { id: 'E-02', title: 'Medical examination', type: 'Forensic report / Voss', body: 'Cause of death: acute exposure to compound N-7.\nThe biometric signal terminates at the moment of death.\nNo evidence of a delayed sensor response.', note: 'The time of the emergency call is not the time of death.' },
  { id: 'E-03', title: 'An impossible alibi', type: 'Interview / Director Vale', body: '“I left the facility at 23:40. I did not return.”\n\nDoor controller: VALE / override accepted / 23:48.\nCompound cabinet: N-7 removed / 23:46.', note: 'NEXUS preserved what someone tried to erase.' },
];
function App() {
  const [phase, setPhase] = useState<'boot'|'active'|'lockdown'>('boot');
  const [boot, setBoot] = useState(0);
  const [clues, setClues] = useState<Clue[]>(readClues);
  const [draft, setDraft] = useState(clues);
  const [settings, setSettings] = useState(false);
  const [verified, setVerified] = useState<boolean[]>(Array(6).fill(false));
  const [inputs, setInputs] = useState<string[]>(Array(6).fill(''));
  const [feedback, setFeedback] = useState('');
  const [scanned, setScanned] = useState(false);
  const [selected, setSelected] = useState(0);
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState(['NEXUS kernel 9.4.1 / isolated network', 'Investigator connected. Type help to begin.']);
  const [history, setHistory] = useState<string[]>([]);
  const [historyPos, setHistoryPos] = useState(-1);
  const [seconds, setSeconds] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (phase !== 'boot') return; const t = setInterval(() => setBoot(n => Math.min(n + 1, 4)), 650); return () => clearInterval(t); }, [phase]);
  useEffect(() => { if (phase !== 'active') return; const t = setInterval(() => setSeconds(n => n + 1), 1000); return () => clearInterval(t); }, [phase]);
  useEffect(() => { logRef.current?.scrollTo(0, logRef.current.scrollHeight); }, [logs]);
  const count = verified.filter(Boolean).length;
  function run(raw: string) {
    const value = raw.trim(); if (!value) return;
    setHistory(h => [...h, value]); setHistoryPos(-1); setCommand('');
    const [verb, ...args] = value.toLowerCase().split(/\s+/); let response = '';
    if (verb === 'help') response = 'help — command index\nstatus — investigation progress\nscan — recover classified evidence\naccess HHMM — submit time of death (24-hour time)\nclear — clear terminal';
    else if (verb === 'status') response = `Evidence: ${scanned ? '3 files recovered' : 'scan required'}\nExternal relays: ${count}/6 verified\nCore override: sealed`;
    else if (verb === 'scan') { setScanned(true); response = 'Scan complete. 3 classified files recovered. Read the evidence dossier.'; }
    else if (verb === 'access') {
      if (!scanned) response = 'Access denied. Run scan and inspect the recovered evidence first.';
      else if (count < 6) response = `Access denied. Verify all six external relays first (${count}/6).`;
      else if (args.join('').replace(':','') !== '2349') response = 'Timestamp rejected. Correlate the biometric log with the medical report.';
      else { response = 'Timestamp accepted. VALE identified. Initiating containment protocol…'; setPhase('lockdown'); }
    } else if (verb === 'clear') { setLogs([]); return; }
    else response = `Unknown command: ${verb}. Type help for available commands.`;
    setLogs(l => [...l, `› ${value}`, response]);
  }
  function reset() { setPhase('boot'); setBoot(0); setVerified(Array(6).fill(false)); setInputs(Array(6).fill('')); setScanned(false); setSeconds(0); setFeedback(''); setLogs(['NEXUS kernel 9.4.1 / isolated network','Investigator connected. Type help to begin.']); setHistory([]); setSettings(false); }
  return <div className="app">
    <header><a className="brand" href="#" onClick={e => e.preventDefault()}><span className="brandmark">N</span>NEXUS<span className="os">OS</span></a><span className="header-sub">Facility intelligence / Terminal 07</span><div className="connection"><i/> Local connection</div><button onClick={() => {setDraft(clues.map(c => ({...c}))); setSettings(true);}}>Operator setup</button><button onClick={reset}>Reset session</button></header>
    <main>
      <div className="mission-heading"><div><div className="eyebrow">Project Lazarus / Restricted access</div><h1>The last protocol<span>.</span></h1><p>Someone erased the truth. The system remembers.</p></div><div className="session"><span>Session elapsed</span><strong>{String(Math.floor(seconds/60)).padStart(2,'0')}<b>:</b>{String(seconds%60).padStart(2,'0')}</strong><small>Investigation mode</small></div></div>
      <div className="workspace"><section className="terminal panel"><div className="panel-title"><span><i className="square"/> NEXUS command interface</span><span className="muted">v9.4.1</span></div><div className="terminal-banner"><div className="orb"><span>N</span></div><div><span className="eyebrow">Neural executive system</span><h2>Awaiting your command.</h2><p>Recover the evidence. Reconstruct the final minutes.</p></div></div><div className="logs" ref={logRef} role="log" aria-label="Terminal output">{logs.map((l,i) => <pre key={i} className={l.startsWith('›')?'entered':''}>{l}</pre>)}</div><form onSubmit={e => {e.preventDefault();run(command);}} className="command-line"><label htmlFor="command">investigator@nexus <span>›</span></label><input id="command" autoComplete="off" spellCheck={false} value={command} placeholder="Enter command…" onChange={e => setCommand(e.target.value)} onKeyDown={e => {if(e.key==='ArrowUp'){e.preventDefault();const p=historyPos<0?history.length-1:Math.max(0,historyPos-1);setHistoryPos(p);setCommand(history[p]||'');}if(e.key==='ArrowDown'){e.preventDefault();const p=historyPos+1;setHistoryPos(p);setCommand(history[p]||'');}}}/><button aria-label="Run command">↵</button></form><div className="quick">{['help','status','scan'].map(c => <button key={c} onClick={() => run(c)}>{c}</button>)}<span>Type help to view commands</span></div></section>
      <aside className="panel dossier"><div className="panel-title"><span>Classified dossier</span><span className="tag">Level 04</span></div><div className="case"><span className="eyebrow">Case file 09 / 2049</span><h2>The Voss incident</h2><p>Dr. Elias Voss was found dead inside the core chamber. Establish the actual time of death to authorize containment.</p></div>{!scanned?<div className="sealed"><span>⌁</span><h3>Evidence encrypted</h3><p>Run <code>scan</code> in the terminal to recover the facility records.</p><button onClick={() => run('scan')}>Scan facility records</button></div>:<><div className="file-tabs">{evidence.map((f,i)=><button className={selected===i?'selected':''} key={f.id} onClick={()=>setSelected(i)}>{f.id}</button>)}</div><article className="evidence"><span className="eyebrow">{evidence[selected].type}</span><h3>{evidence[selected].title}</h3><p>{evidence[selected].body}</p><blockquote>{evidence[selected].note}</blockquote></article></>}<div className="dossier-foot"><span className="amber-dot"/> Internal records / eyes only</div></aside></div>
      <section className="relay-section"><div className="relay-heading"><div><h2>External clue network</h2><p>Enter the fragments recovered from the six previous rooms.</p></div><span className="relay-count">{count} <span>/ 6 relays verified</span></span></div><div className="relays">{clues.map((clue,i)=><form key={i} className={`relay ${verified[i]?'verified':''}`} onSubmit={e=>{e.preventDefault(); if(normalize(inputs[i])===normalize(clue.answer)){setVerified(v=>v.map((b,j)=>j===i?true:b));setFeedback(`Relay ${i+1} verified.`);}else setFeedback(`Relay ${i+1}: fragment rejected. Check the clue and try again.`);}}><div className="relay-top"><span>0{i+1}</span><span>{verified[i]?'● Verified':'○ Pending'}</span></div><h3>{clue.name}</h3><p>{clue.hint}</p><div className="relay-input"><input aria-label={`Room ${i+1} clue`} value={inputs[i]} disabled={verified[i]} placeholder="Enter fragment" onChange={e=>setInputs(v=>v.map((s,j)=>j===i?e.target.value:s))}/><button disabled={verified[i]} aria-label={`Verify room ${i+1}`}>{verified[i]?'✓':'↵'}</button></div></form>)}</div><p className="feedback" role="status">{feedback||'All six relays and the correct timestamp are required for core access.'}</p></section>
      <footer><span>NEXUS CORPORATION © 2049</span><span>Isolated environment <i/> No external network required</span><span>Containment protocol: standing by</span></footer>
    </main>
    {phase==='boot'&&<div className="overlay boot"><div className="boot-content"><span className="eyebrow">Terminal 07 / Secure initialization</span><div className="boot-logo">NEXUS<span>OS</span></div><p>Every system has a secret.</p><div className="boot-lines">{['Initializing neural kernel','Mounting classified archive','Establishing isolated connection','Investigator authorization ready'].slice(0,boot).map(l=><div key={l}><span>✓</span> {l}</div>)}</div><div className="progress"><div style={{width:`${boot*25}%`}}/></div><button onClick={()=>setPhase('active')}>{boot===4?'Enter investigation':'Skip boot sequence'} <span>↗</span></button></div><small>Project Lazarus · Facility intelligence division</small></div>}
    {phase==='lockdown'&&<div className="overlay lockdown" role="dialog" aria-modal="true" aria-label="Containment complete"><div className="lock-icon">!</div><span className="eyebrow">Emergency directive 01</span><h1>LOCKDOWN</h1><h2>The truth is contained.</h2><p>Death confirmed at <strong>23:49</strong>. Director Vale’s alibi is false.<br/>Evidence secured. All facility exits sealed.</p><div className="ending-stats"><span>6 / 6 relays verified</span><span>Suspect: Director Vale</span></div><blockquote>“You wanted the truth, investigator.<br/>You never asked what it would cost.”<cite>— NEXUS</cite></blockquote><button onClick={reset}>Start a new investigation</button><small>Demo complete / No physical doors are controlled</small></div>}
    {settings&&<div className="modal-backdrop"><section className="settings" role="dialog" aria-modal="true" aria-labelledby="setup-title"><div className="panel-title"><h2 id="setup-title">Operator setup</h2><button onClick={()=>setSettings(false)}>Close</button></div><p>Configure the six previous-room clues. Changes save on this browser and reset relay progress. These answers are demo data, visible in the app source.</p><form onSubmit={e=>{e.preventDefault();try {localStorage.setItem('nexus-clues',JSON.stringify(draft));setClues(draft.map(c=>({...c})));setVerified(Array(6).fill(false));setInputs(Array(6).fill(''));setSettings(false);setFeedback('Configuration saved. Relay progress reset.');}catch{setFeedback('Could not save configuration. Browser storage may be disabled.');}}}>{draft.map((c,i)=><fieldset key={i}><legend>Room {i+1}</legend>{(['name','hint','answer'] as const).map(k=><label key={k}>{k}<input required maxLength={k==='hint'?180:60} value={c[k]} onChange={e=>setDraft(d=>d.map((v,j)=>j===i?{...v,[k]:e.target.value}:v))}/></label>)}</fieldset>)}<div className="settings-actions"><button type="button" onClick={()=>setDraft(defaults.map(c=>({...c})))}>Load demo clues</button><button>Save configuration</button></div></form></section></div>}
  </div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
if ('serviceWorker' in navigator && !location.port.startsWith('517')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(console.error); });
}
