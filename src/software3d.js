// CPU ray-marched, orthographic rounded-box material sprites. No GPU or network.
// A reusable geometry buffer makes shading cheap; pixels are cached by materials.js.
const N3=112, cpuGeo3=new Map();
function norm3(x,y,z){let l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];}
function dot3(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function geom3(m){let radius=[.18,.12,.045,.045,.16,.075,.08,.05,.14,.07,.12,.16][m];if(cpuGeo3.has(radius))return cpuGeo3.get(radius);let data=new Float32Array(N3*N3*7),ax=.24,ay=-.19,cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),inner=.5-radius;
 function inverse(x,y,z){let yy=cx*y+sx*z,zz=-sx*y+cx*z;return [cy*x-sy*zz,yy,sy*x+cy*zz];}
 function rotate(x,y,z){let xx=cy*x+sy*z,zz=-sy*x+cy*z;return [xx,cx*y-sx*zz,sx*y+cx*zz];}
 let dir=inverse(0,0,-1);for(let j=0;j<N3;j++)for(let i=0;i<N3;i++){let p=inverse((i+.5-N3/2)/(N3*.81),-(j+.5-N3/2)/(N3*.81),1.2),hit=false;for(let t=0;t<30;t++){let q=p.map(v=>Math.abs(v)-inner),d=Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-radius;if(d<.001){hit=true;break;}if(d>2||p[2]<-1.6)break;for(let k=0;k<3;k++)p[k]+=dir[k]*d;}if(!hit)continue;let n=norm3(...p.map(v=>v-Math.max(-inner,Math.min(inner,v))));n=rotate(...n);let o=(j*N3+i)*7;data.set([...p,...n,1],o);}cpuGeo3.set(radius,data);return data;}
export function softwareTile3(c,m,z,symbol=''){let a=document.createElement('canvas');a.width=a.height=N3;let ctx=a.getContext('2d'),im=ctx.createImageData(N3,N3),d=im.data,g=geom3(m),v=parseInt(c.slice(1),16),rgb=[v>>16,v>>8&255,v&255],rough=[.12,.25,.09,.83,.50,.53,.06,.65,.19,.12,.17,.22][m],L=norm3(-.5,.75,1),H=norm3(-.26,.45,1),H2=norm3(.65,-.08,1);let rand=0x5c1234+m*717;
 for(let k=0;k<N3*N3;k++){let o=k*7;if(!g[o+6])continue;let [x,y,z0,nx,ny,nz]=g.subarray(o,o+6),n=[nx,ny,nz];rand=(Math.imul(rand,1664525)+1013904223)|0;let noise=(rand>>>0)/4294967296-.5,lam=Math.max(0,dot3(n,L)),rim=(1-Math.max(0,nz))**2,sp=Math.max(0,dot3(n,H))**(10+90*(1-rough)),sp2=Math.max(0,dot3(n,H2))**28;let light=.77+.40*lam,tex=1,grain=0,white=sp*(1-rough)*125+sp2*24+rim*11;let extra=[0,0,0];
  if([0,6,9].includes(m)){let bx=(x+.5)*7,by=(y+.5)*7,ix=Math.floor(bx),iy=Math.floor(by),hash=(Math.imul(ix+13,73856093)^Math.imul(iy+23,19349663))>>>0,fx=bx-ix-(.25+(hash%997)/997*.5),fy=by-iy-(.25+((hash>>>10)%997)/997*.5),br=.075+(hash%13)*.005,bb=Math.hypot(fx,fy);if(hash%5!==0)white+=bb<br*.65?10:bb<br?29:0;white+=rim*46;light+=.15*Math.max(0,y+.1);let topGlow=Math.exp(-((y-.24)**2/.024+(x+.10)**2/.21));let reflection=Math.exp(-((y-.29)**2/.006+(x+.12)**2/.15));white+=(topGlow*26+reflection*65)*Math.max(0,nz);let bottomGlow=Math.exp(-((y+.36)**2/.012+x*x/.18));white+=bottomGlow*25; if(m===6)white+=Math.abs(x+y-.18)<.045?37:0;if(m===9)white+=Math.abs(Math.sin(x*23+y*31+Math.sin(z0*15)))>.987?44:0;}
  if(m===1){white+=Math.sin((x+y)*26)>.65?37:0;grain=noise*9;}
  if(m===2){let facet=(Math.abs(x+y)>.35?1:0)+(Math.abs(x-y)>.4?1:0);tex=.68+.16*facet;white+=rim*42+(facet===2?24:0);if(Math.abs(Math.abs(x+y)-.35)<.012||Math.abs(Math.abs(x-y)-.4)<.012)white+=35;}
  if(m===3){let clump=Math.sin(x*109+Math.sin(y*91)*1.6)*Math.sin(y*97);grain=noise*105+clump*12;tex=.96;white*=.12;}
  if(m===4){grain=noise*9;white+=8+Math.exp(-((y-.24)**2/.025+(x+.14)**2/.18))*18;}
  if(m===5){tex=.80+.20*(.5+.5*Math.sin(y*44));grain=noise*16;}
  if(m===7){let ring=Math.sin(Math.hypot((x+.21)*.72,(y-.18)*2.1)*48);tex=.73+.22*(.5+.5*Math.sin(y*72+Math.sin(x*11)*2+Math.sin(z0*18)))+.08*ring;grain=noise*18;}
  if(m===8)white+=7;
  if(m===10){extra=extra.map((_,i)=>Math.cos((x+y+z0)*8+i*2.094+rim*5)*34);}
  if(m===11){tex=.75+.25*Math.sin(x*12+Math.sin(y*9));white+=noise>.488?140:0;}
  for(let i=0;i<3;i++)d[k*4+i]=Math.min(255,Math.max(0,rgb[i]*light*(.28+.72*tex)+grain*.85+white+extra[i]+(255-rgb[i])*.055));d[k*4+3]=255;
 }ctx.putImageData(im,0,0);let b=document.createElement('canvas');b.width=b.height=z;let out=b.getContext('2d');out.shadowColor='#432b5733';out.shadowBlur=z*.055;out.shadowOffsetY=z*.035;out.drawImage(a,0,0,z,z);out.shadowBlur=0;out.shadowOffsetY=0;if(symbol){out.font=`900 ${z*.4}px system-ui`;out.textAlign='center';out.textBaseline='middle';out.lineWidth=Math.max(1.5,z*.03);out.strokeStyle='#fff';out.strokeText(symbol,z/2,z/2);out.fillStyle='#18273a';out.fillText(symbol,z/2,z/2);}return b;}
