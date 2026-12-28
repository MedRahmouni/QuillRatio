const fs=require('fs'),mode=process.argv[2],{skills}=require('../finder/build')(),rows=JSON.parse(fs.readFileSync(0,'utf8'));
const load=f=>require('../'+f);
global.gc();const memory=process.memoryUsage().heapUsed,t=performance.now();
const a=load('finder/search')(skills);
let rank=a;
if(mode!=='A'){
const lex=Object.fromEntries(fs.readFileSync('intl/skills.txt','utf8').trim().split(/\r?\n/).map(l=>[l.split('|')[0],l.split('|').slice(1)]));
rank=load('intl/discover')(skills,lex,load('intl/related')(skills,lex,a,load('intl/rank')));
if(mode==='D')rank=load('intl/guided')(skills,lex,rank,a)
}
const startup=performance.now()-t;global.gc();const heap=process.memoryUsage().heapUsed-memory;
const predict=row=>rank(row.query,row.role,{},row.lang);
const preds=rows.map(r=>predict(r).map(x=>[x.s.id,x.score]));
const times=rows.map(()=>[]);
for(let i=0;i<5;i++)rows.forEach((r,j)=>{const t=performance.now();predict(r);times[j].push(performance.now()-t)});
process.stdout.write(JSON.stringify({preds,times,heap,startup,ids:skills.map(s=>s.id)}));
