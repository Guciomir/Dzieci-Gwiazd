(() => {
const canvas=document.getElementById('d20-background');if(!canvas)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
const phi=(1+Math.sqrt(5))/2;
const vertices=[];for(const a of [-1,1])for(const b of [-phi,phi])vertices.push([0,a,b],[a,b,0],[b,0,a]);
const edges=[];vertices.forEach((v,i)=>vertices.forEach((w,j)=>{if(j>i&&Math.abs(Math.hypot(...v.map((n,k)=>n-w[k]))-2)<.001)edges.push([i,j]);}));
const motion=matchMedia('(prefers-reduced-motion: reduce)');let width=0,height=0,frame=0,last=0,angle=.4;
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);width=r.width;height=r.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
function draw(){ctx.clearRect(0,0,width,height);const size=Math.min(width,height)*.25;
 const points=vertices.map(([x,y,z])=>{const a=angle,b=angle*.63+.4;const rx=x*Math.cos(a)+z*Math.sin(a),rz=-x*Math.sin(a)+z*Math.cos(a);const ry=y*Math.cos(b)-rz*Math.sin(b),depth=y*Math.sin(b)+rz*Math.cos(b);const perspective=5/(5-depth);return [width/2+rx*size*perspective,height/2+ry*size*perspective,depth];});
 ctx.strokeStyle='#bbb';ctx.lineWidth=1;
 for(const [i,j] of edges){ctx.globalAlpha=.12+.16*((points[i][2]+points[j][2]+4)/8);ctx.beginPath();ctx.moveTo(points[i][0],points[i][1]);ctx.lineTo(points[j][0],points[j][1]);ctx.stroke();}ctx.globalAlpha=1;
}
function animate(time){if(document.hidden||motion.matches){frame=0;last=0;return;}if(last)angle+=Math.min(time-last,50)*.00008;last=time;draw();frame=requestAnimationFrame(animate);}
function start(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw();if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(animate);}
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',start);motion.addEventListener('change',start);resize();start();
})();
