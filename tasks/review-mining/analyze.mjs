import fs from 'fs'; import {tag} from './themes.mjs';
const all=[]; for(const f of fs.readdirSync('data')){const d=JSON.parse(fs.readFileSync('data/'+f));if(d.app==='foco')continue;d.reviews.forEach(r=>{r.app=d.app;r.group=d.group;r.tags=tag(r);all.push(r)})}
fs.writeFileSync('tagged.json',JSON.stringify(all));
const avg=a=>a.reduce((s,x)=>s+x.rating,0)/a.length;
console.log('TOTAL',all.length,'avg',avg(all).toFixed(2));
const groups=['ALL','adhd','planner','blocker','companion'];
const keys=Object.keys((await import('./themes.mjs')).THEMES);
let rows=[];
for(const k of keys){ const row=[k];
 for(const g of groups){const s=g==='ALL'?all:all.filter(r=>r.group===g); const w=s.filter(r=>r.tags.includes(k)); const neg=s.filter(r=>r.rating<=2), pos=s.filter(r=>r.rating===5);
  const pn=neg.filter(r=>r.tags.includes(k)).length/neg.length*100, pp=pos.filter(r=>r.tags.includes(k)).length/pos.length*100;
  row.push(`${(w.length/s.length*100).toFixed(1)}% Δ${(avg(w)-avg(s)).toFixed(2)} n${pn.toFixed(0)}/p${pp.toFixed(0)}`);}
 rows.push(row);}
console.log(['theme',...groups].join(' | '));rows.forEach(r=>console.log(r.join(' | ')));
