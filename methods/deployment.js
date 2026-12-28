'use strict';
// Confirm what the application actually combines. This is post-test regression only.
const engine=require('../skills/quillratio/scripts/verify');
const extract=require('../skills/quillratio/scripts/single');
const {fixedStatement:propose}=require('../intl/confirmed');
const confirm=require('./bound');
const assert=require('node:assert/strict');
const refs=require('../trials/third/reference.json');
let positives=0, negatives=0, swaps=0;
for(const r of refs)for(const sign of ['','-'])for(const spec of ['Unadjusted two-sided','Two-tailed, unadjusted'])for(const delimiter of [', ','; ',' and ']){
 for(const key of ['p','conflict']){
  const p=r[key],t=sign+r.t,df=r.df;
  const tags=['t = '+t,'df = '+df,'p = '+p];
  const rows=['t('+df+') = '+t+delimiter+tags[2]];
  for(const i of [0,1,2])for(const j of [0,1,2])if(i!==j)rows.push([tags[i],tags[j],tags[3-i-j]].join(delimiter));
  for(const row of rows){
   const full=spec+' '+row;
   const result=propose(full,engine,extract);
   assert.equal(result.status,key==='p'?'match':'conflict');
   assert.ok(confirm(full,result.t,result.df,result.p),full);
   for(const [x,y,z] of [[t,p,df],[df,t,p],[p,df,t],[df,p,t],[p,t,df]]){
    assert.equal(confirm(full,x,y,z),false);
    swaps++
   }
   positives++;
   for(const bad of ['Adjusted two-sided '+row,'Unadjusted one-sided '+row,full+' (other endpoint)',full+'\n'+row,full.replace('p =','p <'),full+' t = 3']){
    assert.equal(propose(bad,engine,extract).status,'review');
    assert.equal(confirm(bad,t,df,p),false);negatives++
   }
  }
 }
}
for(const text of ['Unadjusted two-sided test t(23)=1.04 for score and p=.03 for mean','Two-sided Student t(23)=1.04 for score and p=.03 for difference','Two-sided Student t(23)=1.04, p=.03'])assert.equal(confirm(text,'1.04','23','.03'),false);
assert.ok(confirm('Unadjusted two-sided test of a score gave t(23) = 1.04, p = 0.3091.','1.04','23','0.3091'));
console.log({positives,negatives,swaps});
