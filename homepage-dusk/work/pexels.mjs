import fs from 'fs';
const key=fs.readFileSync('C:/Users/USER/remindher-blog/.pexels-key','utf8').trim();
const Q={desk:'desk laptop night window city',stars:'purple night sky stars',stretch:'woman stretching window morning',study:'desk lamp night study',jazzy:'jazz saxophone dark bar',chill:'ocean dusk purple',rainy:'rain drops window night',silence:'calm lake fog morning'};
const out='C:/Users/USER/foco website/homepage-dusk/work/cand/';const credits={};
for(const [k,q] of Object.entries(Q)){
  const r=await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=4&orientation=portrait`,{headers:{Authorization:key}}).then(r=>r.json());
  let i=0;for(const p of r.photos||[]){const b=Buffer.from(await (await fetch(p.src.large)).arrayBuffer());fs.writeFileSync(`${out}${k}-${i}.jpg`,b);credits[`${k}-${i}`]={photographer:p.photographer,url:p.url};i++}
}
fs.writeFileSync(out+'credits.json',JSON.stringify(credits,null,1));console.log('ok',Object.keys(credits).length);
