(() => {
'use strict';
const v=document.getElementById('ship-viewport'),layer=document.getElementById('ship-layer'),deck=document.getElementById('ship-deck'),pick=document.getElementById('ship-room'),info=document.getElementById('ship-room-info'),slider=document.getElementById('ship-zoom');
const W=2848,H=3531;
const decks={observation:{name:'Pokład obserwacyjny',box:[860,80,1190,310]},gallery:{name:'Galeria',box:[640,520,1780,440]},promenade:{name:'Pokład spacerowy',box:[0,1080,2700,570]},quarter:{name:'Pokład kwater',box:[0,1760,2370,570]},command:{name:'Pokład dowodzenia',box:[0,2430,2330,610]},cargo:{name:'Ładownia',box:[140,3020,1750,510]}};
const rooms=[];
function add(id,d,x,y,type){rooms.push({id,deck:d,x,y,type});}
add(1,'quarter',140,1960,'Kwatera pasażerska');add(2,'quarter',140,2140,'Prywatny apartament');add(3,'quarter',370,2155,'Prywatny apartament');add(4,'quarter',600,1960,'Kwatera pasażerska');add(5,'quarter',600,2160,'Prywatny apartament');add(6,'quarter',825,1970,'Kwatera załogi');add(7,'quarter',995,1960,'Kwatera załogi');add(8,'quarter',1170,1960,'Kwatera załogi');add(9,'quarter',1055,2190,'Kwatera załogi');add(10,'quarter',1225,2190,'Kwatera załogi');
[1225,1395,1590].forEach((x,i)=>add(11+i,'promenade',x,1235,'Kabina pasażerska'));
[1225,1395,1570].forEach((x,i)=>add(14+i,'promenade',x,1500,'Kabina pasażerska'));
[1080,1310,1540,1760].forEach((x,i)=>add(17+i,'gallery',x,640,'Kabina pasażerska'));
[1080,1310,1540,1760].forEach((x,i)=>add(21+i,'gallery',x,840,'Kabina pasażerska'));
[1000,1170,1340,1510,1665].forEach((x,i)=>add(25+i,'observation',x,255,'Kabina pasażerska'));
// Additional spaces follow the room functions in the supplied Whaleship legend.
add(30,'gallery',770,800,'Biuro ochmistrza');
add(31,'gallery',850,615,'Skarbiec ochmistrza');
add(32,'gallery',1990,665,'Magazyn pościeli i zapasów statku');
add(33,'gallery',2190,740,'Pralnia i zapas wody');
add(34,'gallery',685,740,'Przejście do salonu dziobowego');
add(35,'promenade',385,1360,'Salon dziobowy - bar i scena');
add(36,'promenade',1010,1450,'Część wspólna statku');
add(37,'promenade',1880,1370,'Jadalnia');
add(38,'promenade',2220,1340,'Kuchnia');
add(39,'promenade',2480,1370,'Spiżarnia');
add(40,'promenade',1080,1140,'Wysuwany trap pasażerski - górny');
add(42,'promenade',880,1225,'Przejście w podłodze na pokład kwater');
add(43,'quarter',1790,2050,'Przestrzeń ładunkowa z systemem bloczków');
add(44,'quarter',880,2190,'Przejście w podłodze na pokład spacerowy');
add(45,'command',170,2730,'Kwatera kapitana');
add(46,'command',370,2700,'Kwatera oficerska - pierwsza');
add(47,'command',565,2700,'Kwatera oficerska - druga');
add(48,'command',795,2740,'Mostek i pokój dzienny');
add(49,'command',940,2740,'Przejście zabezpieczające');
add(50,'command',1180,2740,'Sterowanie płetwami');
add(51,'command',1760,2740,'Centralna przestrzeń ładunkowa');
add(52,'command',2140,2740,'Wyrzutnia ładunku');
add(53,'cargo',700,3300,'Rampa załadunkowa');
add(54,'cargo',1400,3300,'Przestrzeń ładunkowa');
add(55,'promenade',940,1370,'Tablica ogłoszeń');
let scale=1,x=0,y=0,selected=null,drag=null,moved=false;
const pointers=new Map();let pinch=null;
const fit=()=>Math.min(v.clientWidth/W,v.clientHeight/H);
function draw(){scale=Math.max(fit(),Math.min(3,scale));x=W*scale<v.clientWidth?(v.clientWidth-W*scale)/2:Math.max(v.clientWidth-W*scale,Math.min(0,x));y=H*scale<v.clientHeight?(v.clientHeight-H*scale)/2:Math.max(v.clientHeight-H*scale,Math.min(0,y));layer.style.transform=`translate(${x}px,${y}px) scale(${scale})`;layer.style.setProperty('--ship-pin-scale',1/scale);slider.min=fit();slider.value=scale;document.getElementById('ship-level').textContent=Math.round(scale*100)+'%';}
function zoom(next,cx=v.clientWidth/2,cy=v.clientHeight/2){next=Math.max(fit(),Math.min(3,next));x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;draw();}
function frame(box){const [bx,by,bw,bh]=box;scale=Math.min(v.clientWidth/bw,v.clientHeight/bh)*.94;x=v.clientWidth/2-(bx+bw/2)*scale;y=v.clientHeight/2-(by+bh/2)*scale;draw();}
function showDeck(){if(deck.value==='all')frame([0,0,W,H]);else frame(decks[deck.value].box);}
function select(id,center){const p=rooms.find(r=>r.id===Number(id));if(!p)return;selected=p.id;pick.value=p.id;deck.value=p.deck;info.replaceChildren();const h=document.createElement('h4');h.textContent=p.id<=29?'Pokój '+p.id:p.type;const a=document.createElement('p');a.textContent=decks[p.deck].name;const b=document.createElement('p');b.textContent=p.type;if(p.id<=29)info.append(h,a,b);else info.append(h,a);document.querySelectorAll('[data-room]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.room)===p.id)));if(center){scale=Math.max(fit(),.85);x=v.clientWidth/2-p.x*scale;y=v.clientHeight/2-p.y*scale;draw();}}
rooms.forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=(p.id<=29?p.id+' - ':'')+p.type+' ('+decks[p.deck].name+')';pick.append(o);for(const parent of ['ship-pins','ship-room-list']){const b=document.createElement('button');b.type='button';b.textContent=p.id<=29?p.id:(parent==='ship-pins'?(p.id===55?'▤':'•'):p.type);b.dataset.room=p.id;b.setAttribute('aria-label',(p.id<=29?'Pokój '+p.id+' - ':'')+p.type);b.setAttribute('aria-pressed','false');b.title=(p.id<=29?'Pokój '+p.id+' - ':'')+p.type;if(parent==='ship-pins'){b.className='ship-pin'+(p.id>29?' ship-special-pin':'');b.style.left=p.x+'px';b.style.top=p.y+'px';if(p.id>29){const label=document.createElement('span');label.className='ship-pin-label';label.textContent=p.type;b.append(label);}}else if(p.id>29){b.classList.add('ship-special-list');}b.addEventListener('click',()=>select(p.id,parent==='ship-room-list'));document.getElementById(parent).append(b);}});
pick.addEventListener('change',()=>select(pick.value,true));deck.addEventListener('change',showDeck);
document.getElementById('ship-plus').onclick=()=>zoom(scale*1.35);document.getElementById('ship-minus').onclick=()=>zoom(scale/1.35);document.getElementById('ship-reset').onclick=()=>{deck.value='all';showDeck();};slider.oninput=()=>zoom(Number(slider.value));
v.addEventListener('wheel',e=>{e.preventDefault();const r=v.getBoundingClientRect();zoom(scale*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left,e.clientY-r.top);},{passive:false});v.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;const r=v.getBoundingClientRect();zoom(scale*(e.shiftKey?.5:2),e.clientX-r.left,e.clientY-r.top);});
v.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:x,oy:y};moved=false;if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}});
v.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=v.getBoundingClientRect();if(pinch)zoom(scale*d/pinch,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch=d;drag=null;moved=true;return;}if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){moved=true;v.setPointerCapture(e.pointerId);}if(moved){x=drag.ox+dx;y=drag.oy+dy;draw();}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(event,e=>{pointers.delete(e.pointerId);pinch=null;drag=null;});
v.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;}},true);
v.addEventListener('keydown',e=>{if(e.target!==v)return;if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();if(e.key==='+'||e.key==='=')zoom(scale*1.35);else if(e.key==='-')zoom(scale/1.35);else if(e.key==='0'){deck.value='all';showDeck();}else{if(e.key==='ArrowLeft')x+=60;if(e.key==='ArrowRight')x-=60;if(e.key==='ArrowUp')y+=60;if(e.key==='ArrowDown')y-=60;draw();}});
document.getElementById('ship-fullscreen').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.ship-map-panel').requestFullscreen();};document.addEventListener('fullscreenchange',()=>requestAnimationFrame(showDeck));new ResizeObserver(()=>draw()).observe(v);showDeck();
})();

