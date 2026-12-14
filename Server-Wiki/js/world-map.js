(() => {
const viewport=document.getElementById('map-viewport'),layer=document.getElementById('map-layer');
let scale=1,x=0,y=0,drag=null,moved=false;
const fit=()=>Math.min(viewport.clientWidth/5100,viewport.clientHeight/3300);
function draw(){const min=fit();scale=Math.max(min,Math.min(10,scale));x=Math.max(Math.min(0,viewport.clientWidth-5100*scale),Math.min(x,Math.max(0,(viewport.clientWidth-5100*scale)/2)));y=Math.max(Math.min(0,viewport.clientHeight-3300*scale),Math.min(y,Math.max(0,(viewport.clientHeight-3300*scale)/2)));layer.style.setProperty('--marker-scale',1/scale);document.getElementById('map-zoom').value=scale;document.getElementById('map-level').textContent=Math.round(scale*100)+' %';layer.style.transform=`translate(${x}px,${y}px) scale(${scale})`;renderMeasure();}
function reset(){scale=fit();x=(viewport.clientWidth-5100*scale)/2;y=(viewport.clientHeight-3300*scale)/2;draw();}
function zoom(f,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){const next=Math.max(fit(),Math.min(10,scale*f));x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;draw();}
for(const p of worldMapLocations){const a=document.createElement('a');a.className='map-point map-'+p.type;a.href='location_'+p.id+'.html';a.style.left=p.x*5100+'px';a.style.top=p.y*3300+'px';a.setAttribute('aria-label',p.name);a.title=p.name;if(p.type==='lair'){a.innerHTML='<svg class="lair-symbol" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3 L26 25 H2 Z" fill="white" stroke="#222" stroke-width="2" stroke-linejoin="round"/></svg>';}const label=document.createElement('span');label.textContent=p.name;a.append(label);document.getElementById('map-markers').append(a);}

// Calibration: the printed 0-500 mile scale spans 911 pixels in the 5100px image.
const milesPerPixel=500/911, svgNS='http://www.w3.org/2000/svg';
let measuring=false,measurePoints=[];
const overlay=document.createElementNS(svgNS,'svg');overlay.id='map-ruler';overlay.setAttribute('viewBox','0 0 5100 3300');layer.append(overlay);
const rulerButton=document.getElementById('map-measure'),rulerResult=document.getElementById('map-distance');
function renderMeasure(){
 overlay.replaceChildren();let pixels=0;
 if(measurePoints.length){const line=document.createElementNS(svgNS,'polyline');line.setAttribute('points',measurePoints.map(p=>p.x+','+p.y).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#c63172');line.setAttribute('stroke-width','3');line.setAttribute('vector-effect','non-scaling-stroke');overlay.append(line);}
 measurePoints.forEach((p,i)=>{if(i)pixels+=Math.hypot(p.x-measurePoints[i-1].x,p.y-measurePoints[i-1].y);const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);dot.setAttribute('r',5/scale);dot.setAttribute('fill','white');dot.setAttribute('stroke','#c63172');dot.setAttribute('stroke-width','2');dot.setAttribute('vector-effect','non-scaling-stroke');overlay.append(dot);});
 const miles=pixels*milesPerPixel;
 rulerResult.textContent=measurePoints.length<2?(measuring?'Kliknij punkt początkowy i kolejne punkty trasy.':'Włącz miarę, aby wyznaczyć trasę.'):`Dystans: ${miles.toLocaleString('pl-PL',{maximumFractionDigits:1})} mil / ${(miles*1.609344).toLocaleString('pl-PL',{maximumFractionDigits:1})} km (${measurePoints.length-1} odcinków).`;
}
function setMeasuring(active){measuring=active;rulerButton.setAttribute('aria-pressed',String(active));viewport.classList.toggle('is-measuring',active);renderMeasure();}
rulerButton.onclick=()=>setMeasuring(!measuring);
document.getElementById('map-measure-clear').onclick=()=>{measurePoints=[];renderMeasure();};
document.getElementById('map-measure-undo').onclick=()=>{measurePoints.pop();renderMeasure();};
viewport.addEventListener('click',e=>{if(!measuring)return;e.preventDefault();e.stopImmediatePropagation();if(moved){moved=false;return;}const rect=viewport.getBoundingClientRect();const point={x:(e.clientX-rect.left-viewport.clientLeft-x)/scale,y:(e.clientY-rect.top-viewport.clientTop-y)/scale};if(point.x>=0&&point.x<=5100&&point.y>=0&&point.y<=3300){measurePoints.push(point);renderMeasure();}},true);
viewport.addEventListener('keydown',e=>{if(e.key==='Escape')setMeasuring(false);});
renderMeasure();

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
viewport.addEventListener('dblclick',e=>{if(measuring)return;if(e.target.closest('.map-point'))return;const p=viewport.getBoundingClientRect();zoom(e.shiftKey?.5:2,e.clientX-p.left,e.clientY-p.top);});
document.getElementById('map-fullscreen').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.getElementById('map-shell').requestFullscreen();};
document.addEventListener('fullscreenchange',()=>requestAnimationFrame(draw));
viewport.addEventListener('keydown',e=>{if(e.target!==viewport)return;if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4);else if(e.key==='0')reset();else return;e.preventDefault();});
reset();focusPlace(location.hash.slice(1));
})();
