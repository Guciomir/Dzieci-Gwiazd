(() => {
const viewport=document.getElementById('map-viewport'),layer=document.getElementById('map-layer');
let scale=1,x=0,y=0,drag=null,moved=false;
const fit=()=>Math.min(viewport.clientWidth/5100,viewport.clientHeight/3300);
function draw(){const min=fit();scale=Math.max(min,Math.min(10,scale));x=Math.max(Math.min(0,viewport.clientWidth-5100*scale),Math.min(x,Math.max(0,(viewport.clientWidth-5100*scale)/2)));y=Math.max(Math.min(0,viewport.clientHeight-3300*scale),Math.min(y,Math.max(0,(viewport.clientHeight-3300*scale)/2)));layer.style.setProperty('--marker-scale',1/scale);document.getElementById('map-zoom').value=scale;document.getElementById('map-level').textContent=Math.round(scale*100)+' %';layer.style.transform=`translate(${x}px,${y}px) scale(${scale})`;}
function reset(){scale=fit();x=(viewport.clientWidth-5100*scale)/2;y=(viewport.clientHeight-3300*scale)/2;draw();}
function zoom(f,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){const next=Math.max(fit(),Math.min(10,scale*f));x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;draw();}
for(const p of worldMapLocations){const a=document.createElement('a');a.className='map-point map-'+p.type;a.href='location_'+p.id+'.html';a.style.left=p.x*5100+'px';a.style.top=p.y*3300+'px';a.setAttribute('aria-label',p.name);a.title=p.name;const label=document.createElement('span');label.textContent=p.name;a.append(label);document.getElementById('map-markers').append(a);}
const touches=new Map();let pinchDistance=0;
viewport.addEventListener('pointerdown',e=>{touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){const [a,b]=[...touches.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);}});
viewport.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){const [a,b]=[...touches.values()],distance=Math.hypot(a.x-b.x,a.y-b.y),rect=viewport.getBoundingClientRect();if(pinchDistance>0)zoom(distance/pinchDistance,(a.x+b.x)/2-rect.left,(a.y+b.y)/2-rect.top);pinchDistance=distance;moved=true;}});
for(const name of ['pointerup','pointercancel'])viewport.addEventListener(name,e=>{touches.delete(e.pointerId);pinchDistance=0;});
viewport.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:x,oy:y};moved=false;});
viewport.addEventListener('pointermove',e=>{if(touches.size>1)return;if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){moved=true;viewport.setPointerCapture(e.pointerId);}if(moved){x=drag.ox+dx;y=drag.oy+dy;draw();}});
viewport.addEventListener('pointerup',()=>{drag=null;});viewport.addEventListener('pointercancel',()=>{drag=null;});viewport.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;}},true);
viewport.addEventListener('wheel',e=>{e.preventDefault();const r=viewport.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top);},{passive:false});
document.getElementById('map-in').onclick=()=>zoom(1.4);document.getElementById('map-out').onclick=()=>zoom(1/1.4);document.getElementById('map-reset').onclick=reset;
function focusPlace(id){const p=worldMapLocations.find(p=>p.id===id);if(!p)return;scale=Math.max(fit(),.9);x=viewport.clientWidth/2-p.x*5100*scale;y=viewport.clientHeight/2-p.y*3300*scale;draw();}
document.getElementById('map-place').onchange=e=>focusPlace(e.target.value);window.addEventListener('resize',draw);
document.getElementById('map-zoom').addEventListener('input',e=>zoom(+e.target.value/scale));
viewport.addEventListener('dblclick',e=>{if(e.target.closest('.map-point'))return;const p=viewport.getBoundingClientRect();zoom(e.shiftKey?.5:2,e.clientX-p.left,e.clientY-p.top);});
document.getElementById('map-fullscreen').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.getElementById('map-shell').requestFullscreen();};
document.addEventListener('fullscreenchange',()=>requestAnimationFrame(draw));
viewport.addEventListener('keydown',e=>{if(e.target!==viewport)return;if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4);else if(e.key==='0')reset();else return;e.preventDefault();});
reset();focusPlace(location.hash.slice(1));
})();
