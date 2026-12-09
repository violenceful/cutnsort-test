import assert from 'node:assert/strict';
import {stepFlightPhysics} from '../src/visualphysics.js';
const f=(x,batch)=>({x,y:30,tx:150,ty:40,size:40,dur:.6,t:.04,batch});
let a=[f(20,1),f(25,2)],b=[f(20,1),f(25,1)];stepFlightPhysics(a,.008);stepFlightPhysics(b,.008);assert.ok(Math.abs(a[0].px-a[1].px)>Math.abs(b[0].px-b[1].px));let z=JSON.parse(JSON.stringify(a)),w=JSON.parse(JSON.stringify(a));for(let i=0;i<45;i++){for(let q of z)q.t+=.008;for(let q of w)q.t+=.008;stepFlightPhysics(z,.008);stepFlightPhysics(w,.008);}assert.deepEqual(z,w);assert.ok(z.every(p=>Number.isFinite(p.px)&&Number.isFinite(p.py)));console.log(JSON.stringify({crossGroupCollision:true,sameGroupNoRepulsion:true,deterministicAtEqualSteps:true,finite:true}));
