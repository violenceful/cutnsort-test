// Presentation-only bounded impulse solver. No gameplay state is read or changed.
export function stepFlightPhysics(flights,dt){
 const active=flights.filter(p=>p.t>=0&&p.t<p.dur*.76).slice(0,120);
 for(let left=Math.min(dt,.05);left>1e-6;){let h=Math.min(left,1/120);left-=h;
  for(let p of active){let u=Math.max(0,Math.min(1,p.t/p.dur)),e=u*u*(3-2*u),tx=p.x+(p.tx-p.x)*e,ty=p.y+(p.ty-p.y)*e-Math.sin(u*Math.PI)*Math.min(70,p.size*1.35);p.px??=p.x;p.py??=p.y;p.vx??=0;p.vy??=0;p.angular??=0;p.spinVel??=0;p.spinVel*=Math.exp(-5*h);p.angular+=p.spinVel*h;let k=160+u*240,d=15+u*10;p.vx+=(tx-p.px)*k*h;p.vy+=((ty-p.py)*k+110)*h;p.vx*=Math.exp(-d*h);p.vy*=Math.exp(-d*h);p.px+=p.vx*h;p.py+=p.vy*h;}
  // Spatial hash keeps broad-phase work bounded. Only different groups collide.
  let buckets=new Map(),cell=34;for(let p of active){let ix=Math.floor(p.px/cell),iy=Math.floor(p.py/cell);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let q of buckets.get(`${ix+dx},${iy+dy}`)||[]){if(p.batch===q.batch)continue;let x=p.px-q.px,y=p.py-q.py,dist=Math.hypot(x,y),r=(p.size+q.size)*.20;if(dist<r&&dist>.001){let nx=x/dist,ny=y/dist,sep=(r-dist)*.5;p.px+=nx*sep;p.py+=ny*sep;q.px-=nx*sep;q.py-=ny*sep;let v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;if(v<0){let j=-v*.68;p.vx+=nx*j;p.vy+=ny*j;q.vx-=nx*j;q.vy-=ny*j;let spin=Math.max(-7,Math.min(7,(p.vx*ny-p.vy*nx-q.vx*ny+q.vy*nx)/Math.max(12,r)));p.spinVel=Math.max(-8,Math.min(8,p.spinVel+spin*.3));q.spinVel=Math.max(-8,Math.min(8,q.spinVel-spin*.3));}}}let key=`${ix},${iy}`;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(p);}
 }
}
