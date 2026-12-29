// usage: node q.mjs apps=a,b group=x rating=1-2 tag=price re="regex" since=2025-01 min=80 n=60 sort=long|rand
import fs from 'fs';
const A=Object.fromEntries(process.argv.slice(2).map(s=>{const i=s.indexOf('=');return [s.slice(0,i),s.slice(i+1)]}));
let r=JSON.parse(fs.readFileSync(new URL('./tagged.json',import.meta.url)));
if(A.apps){const s=A.apps.split(',');r=r.filter(x=>s.includes(x.app))}
if(A.group)r=r.filter(x=>x.group===A.group);
if(A.rating){const [a,b]=A.rating.split('-').map(Number);r=r.filter(x=>x.rating>=a&&x.rating<=(b||a))}
if(A.tag)r=r.filter(x=>A.tag.split(',').every(t=>x.tags.includes(t)));
if(A.re){const re=new RegExp(A.re,'i');r=r.filter(x=>re.test((x.title||'')+' '+x.text))}
if(A.since)r=r.filter(x=>x.date>=A.since);
r=r.filter(x=>x.text.length>=(+A.min||80));
console.log('# matched',r.length);
if(A.sort==='rand')r.sort(()=>Math.random()-.5);else r.sort((a,b)=>(b.thumbs||0)-(a.thumbs||0)||b.text.length-a.text.length);
r.slice(0,+A.n||60).forEach(x=>console.log(`[${x.app} ${x.rating}★ ${x.date} ${x.src}] ${(x.title?x.title+' | ':'')}${x.text.replace(/\s+/g,' ').slice(0,600)}`));
