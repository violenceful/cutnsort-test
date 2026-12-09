import assert from 'node:assert/strict';
import {campaignBase,campaignReward,awardWin} from '../src/economy.js';
import {claimDouble} from '../src/ads.js';
const expected=[[1,5],[5,5],[6,10],[50,10],[51,20],[100,20],[101,25],[1000,25],[1001,30],[2000,30],[2001,40],[3000,40],[3001,50],[4000,50],[4001,60],[5000,60],[5001,70],[6000,70],[6001,80],[7000,80],[7001,90],[8000,90],[8001,100],[9000,100],[9001,110],[10000,110]];
for(let [n,e] of expected){assert.equal(campaignBase(n),e);if(n<=100)assert.equal(campaignReward(n,43),e);}
assert.equal(campaignReward(101,20),28);assert.equal(campaignReward(10000,32),115);
let p={coins:0,album:[],worldStars:{},worldRewards:[],worldNext:0,factory:{level:0}};
for(let [n,base] of expected){let run={mode:'adventure',lv:n-1,assist:0,extra:0,used:15,status:'win'};let g={name:'test',par:15,world:0};p.worldNext=n-1;let prior=p.coins;awardWin(p,run,g,'test');let reward=campaignReward(n,15)+(run.chapterBonus||0)+(run.worldComplete?100:0);assert.equal(run.gain,reward);assert.equal(p.coins-prior,reward);assert.equal(claimDouble(p,run),reward);assert.equal(claimDouble(p,run),0);let replay={...run,doubleClaimed:false};awardWin(p,replay,g,'test');assert.equal(replay.gain,0);}
let total=0;for(let i=1;i<=10000;i++){total+=campaignBase(i);if(i>1)assert(campaignBase(i)>=campaignBase(i-1));}
console.log(JSON.stringify({boundaries:expected,bonus:'after 100: max(0,floor((par-5)/5)), capped at 10',baseTotal:total,replayNoReward:true,doubleOnce:true},null,2));
