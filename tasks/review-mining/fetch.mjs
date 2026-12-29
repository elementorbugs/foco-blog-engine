import gplay from 'google-play-scraper';
import fs from 'fs';
const APPS = [
 // group, key, iosId, playId
 ['adhd','foco',6762489184,'com.adiben.foco'],
 ['adhd','tiimo',1480220328,'com.tiimo.androidappreactnative'],
 ['adhd','inflow',1528183849,'inflow.adhd.productivity'],
 ['adhd','goblin',6449003064,'com.goblintools'],
 ['adhd','routineflow',1639800794,'app.routineflow.routineflow'],
 ['adhd','llamalife',6454469750,'com.llamaapp'],
 ['adhd','numo',1628994767,'io.mindist.well'],
 ['adhd','marvin',1314511546,'com.amazingmarvin.marvin'],
 ['adhd','unique',1636324359,'app.univi.prod'],
 ['adhd','mindflow',6743873832,null],
 ['adhd','clarify',1670958524,'co.thefab.tm'],
 ['adhd','yoodoo',1644320094,'pps.android.yoodoo'],
 ['adhd','chillio',6748603301,'com.get.chi'],
 ['adhd','wisey',6747447673,'com.koflimin.limited.wisey.superapp'],
 ['adhd','liven',6450840109,'com.theliven.livenhabits'],
 ['adhd','soothfy',null,'com.soothfy'],
 ['planner','structured',1499198946,'io.unorderly.structured'],
 ['planner','todoist',572688855,'com.todoist'],
 ['planner','meplus',1596403446,'daily.planner.routine.habits'],
 ['planner','routinery',1450486923,'com.alt.goodmorning'],
 ['planner','fabulous',1203637303,'co.thefabulous.app'],
 ['planner','motion',null,'com.usemotion.motion'],
 ['planner','sunsama',1475755747,'com.sunsama.mobile'],
 ['planner','lunatask',1583719331,'app.lunatask.android'],
 ['planner','shovel',1467742357,'com.howtostudyincollege.shovel'],
 ['blocker','opal',1497465230,'com.withopal.opal'],
 ['blocker','onesec',1532875441,'wtf.riedel.onesec'],
 ['blocker','brick',6448794069,'com.brickllc.brick'],
 ['blocker','screenzen',1541027222,'com.screenzen'],
 ['blocker','freedom',1269788228,'to.freedom.android2'],
 ['blocker','bepresent',1644737181,'com.bepresent.android'],
 ['blocker','focusbear',1673296334,'com.focusbear'],
 ['companion','finch',1528595748,'com.finch.finch'],
 ['companion','habitica',994882113,'com.habitrpg.android.habitica'],
 ['companion','focusfriend',6742278016,'com.underthing.focus.friend'],
 ['companion','forest',866450515,'cc.forestapp'],
 ['companion','flora',1225155794,'com.appfinca.flora.android'],
 ['companion','joon',1482225056,'com.joon.android'],
 ['companion','brainfm',1110684238,'com.brainfm.app'],
 ['companion','endel',1346247457,'com.endel.endel'],
];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function ios(id){
  const out=[]; const seen=new Set();
  for (const c of ['us','gb','ca','au']){
    for (let p=1;p<=10;p++){
      let j; try{ j=await fetch(`https://itunes.apple.com/${c}/rss/customerreviews/page=${p}/id=${id}/sortby=mostrecent/json`).then(r=>r.json()); }catch(e){break;}
      let e=j?.feed?.entry; if(!e) break; if(!Array.isArray(e)) e=[e];
      e=e.filter(x=>x['im:rating']); if(!e.length) break;
      for (const x of e){ const k=x.id.label; if(seen.has(k)) continue; seen.add(k);
        out.push({src:'ios',cc:c,rating:+x['im:rating'].label,title:x.title.label,text:x.content.label,date:x.updated.label.slice(0,10),ver:x['im:version']?.label});}
      await sleep(150);
    }
  }
  return out;
}
async function play(id){
  const out=[]; const seen=new Set();
  for (const sort of [gplay.sort.NEWEST, gplay.sort.HELPFULNESS]){
    try{ const r=await gplay.reviews({appId:id,sort,num:sort===gplay.sort.NEWEST?600:300,lang:'en',country:'us'});
      for(const x of r.data){ if(seen.has(x.id)) continue; seen.add(x.id);
        out.push({src:'play',rating:x.score,text:x.text,date:(x.date||'').toString().slice(0,10),thumbs:x.thumbsUp,ver:x.version,reply:x.replyText?1:0}); }
    }catch(e){ console.error('play err',id,e.message); }
  }
  return out;
}
const only=process.argv[2];
for (const [g,k,i,p] of APPS){
  if (only && k!==only) continue;
  const f=`data/${k}.json`; if (fs.existsSync(f)) continue;
  const a = i? await ios(i):[]; const b = p? await play(p):[];
  const all=[...a,...b].filter(x=>x.text && x.text.length>=25);
  fs.writeFileSync(f, JSON.stringify({group:g,app:k,reviews:all}));
  const avg=(all.reduce((s,x)=>s+x.rating,0)/all.length).toFixed(2);
  console.log(k,g,'ios',a.length,'play',b.length,'kept',all.length,'avg',avg);
}
