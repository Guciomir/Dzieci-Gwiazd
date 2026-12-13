(() => {
const viewport=document.getElementById('map-viewport'),layer=document.getElementById('map-layer');
let scale=1,x=0,y=0,drag=null,moved=false;
const fit=()=>Math.min(viewport.clientWidth/5100,viewport.clientHeight/3300);
function draw(){const min=fit();scale=Math.max(min,Math.min(3,scale));x=Math.max(Math.min(0,viewport.clientWidth-5100*scale),Math.min(x,Math.max(0,(viewport.clientWidth-5100*scale)/2)));y=Math.max(Math.min(0,viewport.clientHeight-3300*scale),Math.min(y,Math.max(0,(viewport.clientHeight-3300*scale)/2)));layer.style.transform=`translate(${x}px,${y}px) scale(${scale})`;}
function reset(){scale=fit();x=(viewport.clientWidth-5100*scale)/2;y=(viewport.clientHeight-3300*scale)/2;draw();}
function zoom(f,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){const next=Math.max(fit(),Math.min(3,scale*f));x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;draw();}
for(const p of worldMapLocations){const a=document.createElement('a');a.className='map-point';a.href='location_'+p.id+'.html';a.style.left=p.x*5100+'px';a.style.top=p.y*3300+'px';a.setAttribute('aria-label',p.name);a.title=p.name;const label=document.createElement('span');label.textContent=p.name;a.append(label);document.getElementById('map-markers').append(a);}
viewport.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:x,oy:y};moved=false;});
viewport.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){moved=true;viewport.setPointerCapture(e.pointerId);}if(moved){x=drag.ox+dx;y=drag.oy+dy;draw();}});
viewport.addEventListener('pointerup',()=>{drag=null;});viewport.addEventListener('pointercancel',()=>{drag=null;});viewport.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;}},true);
viewport.addEventListener('wheel',e=>{e.preventDefault();const r=viewport.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top);},{passive:false});
document.getElementById('map-in').onclick=()=>zoom(1.4);document.getElementById('map-out').onclick=()=>zoom(1/1.4);document.getElementById('map-reset').onclick=reset;
function focusPlace(id){const p=worldMapLocations.find(p=>p.id===id);if(!p)return;scale=Math.max(fit(),.9);x=viewport.clientWidth/2-p.x*5100*scale;y=viewport.clientHeight/2-p.y*3300*scale;draw();}
document.getElementById('map-place').onchange=e=>focusPlace(e.target.value);window.addEventListener('resize',draw);reset();focusPlace(location.hash.slice(1));
})();
