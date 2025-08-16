export class Stopwatch {
  constructor(display, startBtn, pauseBtn, resetBtn) {
    this.display = display;
    this.t0 = 0; this.elapsed = 0; this.raf = null; this.running = false;
    startBtn.onclick = () => this.start();
    pauseBtn.onclick = () => this.pause();
    resetBtn.onclick = () => this.reset();
  }
  fmt(ms){ const m=Math.floor(ms/60000), s=Math.floor((ms%60000)/1000), cs=Math.floor((ms%1000)/10);
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;}
  tick = () => { this.display.textContent = this.fmt(this.elapsed + (performance.now()-this.t0)); this.raf=requestAnimationFrame(this.tick); }
  start(){ if (this.running) return; this.running=true; this.t0=performance.now(); this.raf=requestAnimationFrame(this.tick); }
  pause(){ if (!this.running) return; this.running=false; this.elapsed += performance.now()-this.t0; cancelAnimationFrame(this.raf); }
  reset(){ this.pause(); this.elapsed=0; this.display.textContent='00:00.00'; }
}

export class Timer {
  constructor(display, minInput, secInput, startBtn, pauseBtn, resetBtn, beepEl){
    this.display=display; this.minInput=minInput; this.secInput=secInput; this.ms=0; this.deadline=0; this.raf=null; this.running=false; this.beep=beepEl;
    startBtn.onclick=()=>this.start(); pauseBtn.onclick=()=>this.pause(); resetBtn.onclick=()=>this.reset();
  }
  fmt(ms){ const m=Math.max(0,Math.floor(ms/60000)), s=Math.max(0,Math.floor((ms%60000)/1000)); return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;}
  tick=()=>{ const left=Math.max(0,this.deadline - performance.now()); this.display.textContent=this.fmt(left);
    if(left<=0){ this.finish(); } else { this.raf=requestAnimationFrame(this.tick); } }
  start(){ if(this.running) return; const m=+this.minInput.value||0, s=+this.secInput.value||0; const total=(m*60+s)*1000; if(total<=0)return;
    this.running=true; this.deadline=performance.now()+total; this.raf=requestAnimationFrame(this.tick); }
  pause(){ if(!this.running)return; this.running=false; cancelAnimationFrame(this.raf); const left=Math.max(0,this.deadline - performance.now()); this.minInput.value=Math.floor(left/60000); this.secInput.value=Math.floor((left%60000)/1000); }
  reset(){ this.pause(); this.minInput.value=''; this.secInput.value=''; this.display.textContent='00:00'; }
  finish(){ this.reset(); try{ navigator.vibrate?.(300); this.beep?.play?.(); }catch{} alert('Timer done!'); }
}

export class Alarm {
  constructor(input, setBtn, cancelBtn, statusEl, beepEl){
    this.input=input; this.statusEl=statusEl; this.beep=beepEl; this.id=null;
    setBtn.onclick=()=>this.set(); cancelBtn.onclick=()=>this.cancel();
  }
  set(){
    const t=this.input.value; if(!t){ this.statusEl.textContent='Pick a time'; return; }
    const [hh,mm]=t.split(':').map(Number), now=new Date();
    const target=new Date(); target.setHours(hh,mm,0,0); if(target<=now) target.setDate(target.getDate()+1);
    const ms=target - now; this.cancel(); this.id=setTimeout(()=>this.ring(), ms);
    this.statusEl.textContent = `Alarm set for ${target.toLocaleTimeString()}`;
    localStorage.setItem('alarmTime', t);
  }
  cancel(){ if(this.id){ clearTimeout(this.id); this.id=null; this.statusEl.textContent='Alarm cleared'; } }
  ring(){ try{ navigator.vibrate?.([200,100,200]); this.beep?.play?.(); }catch{} alert('Wake up!'); this.cancel(); }
}