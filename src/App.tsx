import { useEffect, useRef, useState } from 'react'
import { makeSword } from './sword'

function Crest(){return <svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="29" fill="none" stroke="currentColor" strokeWidth="3"/>{[0,120,240].map(a=><path key={a} transform={`rotate(${a})`} fill="currentColor" d="M-23 -10 C-10 -35 19 -23 12 -10 C8 -2 0 -4 -4 -9 Q-11 -20 -23 -10"/>)}<circle r="4" fill="currentColor"/></svg>}
function Paper(){return <div className="paper"><div className="script">居合道<span>刀</span></div></div>}
export default function App(){
 const canvas=useRef<HTMLCanvasElement>(null),audio=useRef<AudioContext|null>(null)
 const [sound,setSound]=useState(false),[phase,setPhase]=useState('ready')
 const state=useRef({drag:false,start:0,sy:0,goal:0,time:0,x:0,y:0})
 function play(long:boolean){
 const ctx=audio.current;if(!ctx)return
 const t=ctx.currentTime
 const noise=ctx.createBuffer(1,ctx.sampleRate*.55,ctx.sampleRate),a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(long?3800:1800,t);filter.frequency.exponentialRampToValueAtTime(240,t+.4);gain.gain.setValueAtTime(.18,t);gain.gain.exponentialRampToValueAtTime(.001,t+.48);src.connect(filter).connect(gain).connect(ctx.destination);src.start()
 if(long)for(const hz of [1480,2217,3891]){const osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=hz;g.gain.setValueAtTime(.025,t+.28);g.gain.exponentialRampToValueAtTime(.0001,t+1.7);osc.connect(g).connect(ctx.destination);osc.start(t+.28);osc.stop(t+1.8)}
 }
 function draw(){const s=state.current;if(s.time)return;s.time=performance.now();s.drag=false;s.goal=1;setPhase('drawing');if(sound)play(true)}
 useEffect(()=>{
 const sword=makeSword(canvas.current!),s=state.current;let raf=0,x=0,y=0,p=0
 const move=(e:PointerEvent)=>{s.x=e.clientX/innerWidth*2-1;s.y=e.clientY/innerHeight*2-1}
 function loop(now:number){
 const dt=s.time?now-s.time:0
 if(dt>=1100){setPhase('open');p=0;raf=requestAnimationFrame(wait);return}
 x+=(s.x-x)*.055;y+=(s.y-y)*.055;p+=(s.goal-p)*(s.time?.17:.24)
 if(dt>380)setPhase('cut')
 if(dt<700)sword.render(p,x,y+Math.sin(now*.0015)*.24,Math.min(1,Math.max(0,(dt-305)/290)**2))
 raf=requestAnimationFrame(loop)
 }
 function wait(now:number){if(!s.time)loop(now);else raf=requestAnimationFrame(wait)}
 loop(performance.now());window.addEventListener('pointermove',move)
 return ()=>{cancelAnimationFrame(raf);sword.dispose();window.removeEventListener('pointermove',move)}
 },[])
 const s=state.current,open=phase==='open',ready=phase==='ready'
 return <main className={phase}>
 <section className="next" inert={!open}><Crest/><h1>Katana</h1><button onClick={()=>{s.time=0;s.goal=0;setPhase('ready')}}>Повторить</button></section>
 <div className="half upper"><Paper/></div><div className="half lower"><Paper/></div>
 <canvas ref={canvas}/>
 <header><div className="brand"><Crest/>Katana</div><button className="sound" disabled={!ready} aria-pressed={sound} onClick={()=>{if(!sound){audio.current??=new AudioContext();void audio.current.resume();play(false)}setSound(!sound)}}><i>{[7,14,21,10,17,8,12].map((n,i)=><b key={i} style={{height:n,animationDelay:`-${i*.13}s`}}/>)}</i>Звук {sound?'вкл':'выкл'}</button></header>
 <button className="pull" disabled={!ready} aria-label="Обнажить клинок" onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);s.drag=true;s.start=e.clientX;s.sy=e.clientY;if(sound)play(false)}} onPointerMove={e=>{if(!s.drag)return;const d=e.clientX-s.start+(s.sy-e.clientY)*.55;s.goal=Math.min(.95,Math.max(0,d/Math.min(220,innerWidth*.23)));if(s.goal>.79)draw()}} onPointerUp={e=>{if(!s.drag)return;s.drag=false;if(s.goal>.17||Math.hypot(e.clientX-s.start,e.clientY-s.sy)<6)draw();else s.goal=0}} onPointerCancel={()=>{if(s.drag){s.drag=false;s.goal=0}}} onClick={e=>{if(!e.detail)draw()}}/>
 <button className="hint" disabled={!ready} onClick={draw}><strong>Обнажите клинок</strong><span>Потяните за рукоять <svg width="42" height="12" viewBox="0 0 42 12" fill="none" stroke="currentColor"><path d="M0 6h40m-6-5 6 5-6 5"/></svg></span></button>
 <div className="slash"/>
 </main>
}
