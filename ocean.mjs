// Optional ocean mode, isolated from the Animator renderer and interpreter.
const panel = document.createElement('section');
panel.style.cssText = 'position:fixed;right:16px;top:16px;z-index:1000;color:#d9f4ff;font:14px system-ui';
const toggle = document.createElement('button');
toggle.textContent = 'Ocean waves';
panel.append(toggle);
const view = document.createElement('div');
view.hidden = true;
view.style.cssText = 'background:#10263d;padding:12px;border-radius:10px;width:min(520px,85vw);box-shadow:0 4px 20px #0008';
const canvas = document.createElement('canvas');
canvas.style.cssText = 'width:100%;height:280px;display:block';
view.append(canvas);
const legend = document.createElement('p');
legend.textContent = 'Light blue: wave 1 • Blue: wave 2 • White-blue: combined wave';
view.append(legend);
const phase = document.createElement('input');
phase.type='range'; phase.min='0'; phase.max='360'; phase.value='90';
const label=document.createElement('label'); label.textContent='Phase offset: '; label.append(phase); view.append(label);
const status=document.createElement('p'); view.append(status);
panel.append(view); document.body.append(panel);
let active=false, time=0, last=0, frameId=0;
function slider(id, fallback) {
  const el=document.querySelector(`[data-test-id="${id}"], #${id}, [data-testid="${id}"]`);
  const n=el ? Number(el.value) : fallback;
  return Number.isFinite(n)?n:fallback;
}
function frame(now) {
  if(!active)return;
  const speed=slider('speed-slider',1);
  const shape=slider('shape-slider',10);
  time += Math.min((now-last)/1000,0.1)*speed; last=now;
  const w=canvas.clientWidth, h=canvas.clientHeight, dpr=window.devicePixelRatio||1;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  const ctx=canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle='#071a30';ctx.fillRect(0,0,w,h);
  const s=Math.min(100,Math.abs(shape)); const a=12+s*.35; const k=2+s*.035;
  const p=Number(phase.value)*Math.PI/180;
  const f=x=>a*Math.sin(k*2*Math.PI*x-time*2);
  const g=x=>a*Math.sin(k*2*Math.PI*x-time*2+p);
  function draw(fn,color,width){ctx.beginPath();for(let i=0;i<=w;i++){const y=h/2-fn(i/Math.max(w,1));if(i===0)ctx.moveTo(i,y);else ctx.lineTo(i,y);}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  draw(f,'#70c9ff',1.5);draw(g,'#287ce0',1.5);draw(x=>f(x)+g(x),'#d5f5ff',3);
  status.textContent=`Shape: ${shape} | Speed: ${speed} | Phase: ${phase.value}°`;
  frameId=requestAnimationFrame(frame);
}
toggle.addEventListener('click',()=>{active=!active;view.hidden=!active;toggle.textContent=active?'Close ocean waves':'Ocean waves';if(active){last=performance.now();frameId=requestAnimationFrame(frame);}else cancelAnimationFrame(frameId);});
