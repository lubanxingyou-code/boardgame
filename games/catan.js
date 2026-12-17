/* 開拓の島(カタン風・基本ルール 5版準拠) */
(function(G){
const DEF={cpu:'normal',target:10,discardOver:7};
const R=['L','B','S','W','O'];
const RN={L:'木材',B:'レンガ',S:'羊毛',W:'小麦',O:'鉱石'},RS={L:'木',B:'瓦',S:'羊',W:'麦',O:'鉱'};
const RC={L:'#2f6b35',B:'#b9572a',S:'#86bf4f',W:'#e3bf3c',O:'#7e8590',D:'#d6bd86'};
const COST={road:{L:1,B:1},sett:{L:1,B:1,S:1,W:1},city:{W:2,O:3},dev:{S:1,W:1,O:1}};
const DEVN={K:'騎士',V:'勝利点',R:'街道建設',Y:'収穫',M:'独占'};
const PIP={2:1,3:2,4:3,5:4,6:5,8:5,9:4,10:3,11:2,12:1};

/* ===== 盤面の幾何(19マス) ===== */
const S3=Math.sqrt(3),HEX=[],VERTS=[],EDGES=[],vkey={},ekey={};
for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2)HEX.push({q,r,x:S3*(q+r/2),y:1.5*r,v:[],e:[],nb:[]});
HEX.forEach((h,hi)=>{const vs=[];for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-30),x=h.x+Math.cos(a),y=h.y+Math.sin(a);const key=Math.round(x*100)+','+Math.round(y*100);
  if(vkey[key]==null){vkey[key]=VERTS.length;VERTS.push({x,y,hexes:[],adj:[],edges:[]})}const vi=vkey[key];VERTS[vi].hexes.push(hi);vs.push(vi)}
  h.v=vs;for(let k=0;k<6;k++){const a=vs[k],b=vs[(k+1)%6],key=Math.min(a,b)+'-'+Math.max(a,b);
  if(ekey[key]==null){ekey[key]=EDGES.length;EDGES.push({a,b,hexes:[]});VERTS[a].adj.push(b);VERTS[b].adj.push(a);VERTS[a].edges.push(ekey[key]);VERTS[b].edges.push(ekey[key])}
  EDGES[ekey[key]].hexes.push(hi);h.e.push(ekey[key])}});
HEX.forEach(h=>{h.nb=HEX.map((o,i)=>i).filter(i=>{const o=HEX[i];const dq=o.q-h.q,dr=o.r-h.r;return(Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))===2})});
const PERIM=EDGES.map((e,i)=>i).filter(i=>EDGES[i].hexes.length===1).sort((a,b)=>{const m=i=>{const e=EDGES[i];return Math.atan2((VERTS[e.a].y+VERTS[e.b].y)/2,(VERTS[e.a].x+VERTS[e.b].x)/2)};return m(a)-m(b)});
const PORT_IDX=[0,3,6,10,13,16,20,23,26];

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const zero=()=>({L:0,B:0,S:0,W:0,O:0});
const log=(s,m)=>{s.log=[m,...s.log].slice(0,50)};
function setup(pl,set){set={...DEF,...set};const n=pl.length;
  let hex;for(let tries=0;tries<500;tries++){const res=shuffle(['L','L','L','L','S','S','S','S','W','W','W','W','B','B','B','O','O','O','D']);const nums=shuffle([2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);
    hex=res.map(r=>({res:r,num:r==='D'?0:nums.pop()}));const red=i=>hex[i].num===6||hex[i].num===8;
    if(!HEX.some((h,i)=>red(i)&&h.nb.some(j=>red(j))))break}
  const types=shuffle(['3','3','3','3','L','B','S','W','O']);
  const order=[...pl.map((_,i)=>i),...pl.map((_,i)=>n-1-i)];
  const deck=shuffle([...'KKKKKKKKKKKKKKVVVVVRRYYMM']);
  return{hex,ports:PORT_IDX.map((pi,k)=>({e:PERIM[pi],type:types[k]})),vb:VERTS.map(()=>null),road:EDGES.map(()=>null),robber:hex.findIndex(h=>h.res==='D'),
    players:pl.map(p=>({id:p.id,name:p.name,cpu:!!p.cpu,res:zero(),dev:[],newDev:[],kn:0,road:15,sett:5,city:4,lr:0})),
    bank:{L:19,B:19,S:19,W:19,O:19},deck,longest:-1,army:-1,turn:0,phase:'setup',order,sp:0,sub:'S',lastV:-1,dice:null,devPlayed:false,disc:{},ret:'main',trade:null,free:0,bt:0,n:0,log:['ゲーム開始:初期配置'],over:false,rank:null,set}}

/* ===== 判定 ===== */
const cur=s=>s.players[s.turn];
const total=r=>R.reduce((a,k)=>a+r[k],0);
const afford=(p,c)=>R.every(k=>p.res[k]>=(c[k]||0));
const vpOf=(s,i,hidden=true)=>{const p=s.players[i];return(5-p.sett)+2*(4-p.city)+(hidden?[...p.dev,...p.newDev].filter(x=>x==='V').length:0)+(s.longest===i?2:0)+(s.army===i?2:0)};
const distOK=(s,v)=>s.vb[v]==null&&VERTS[v].adj.every(u=>s.vb[u]==null);
function roadOK(s,i,e){if(s.road[e]!=null)return false;const E=EDGES[e];
  return[E.a,E.b].some(x=>{const b=s.vb[x];if(b&&b.p===i)return true;if(b&&b.p!==i)return false;return VERTS[x].edges.some(f=>f!==e&&s.road[f]===i)})}
const settOK=(s,i,v)=>distOK(s,v)&&VERTS[v].edges.some(f=>s.road[f]===i);
const portsOf=(s,i)=>{const t=new Set();s.ports.forEach(pt=>{const E=EDGES[pt.e];if([E.a,E.b].some(v=>s.vb[v]&&s.vb[v].p===i))t.add(pt.type)});return t};
const rate=(s,i,r)=>{const t=portsOf(s,i);return t.has(r)?2:t.has('3')?3:4};
function longestFor(s,i){let best=0;const blocked=v=>s.vb[v]&&s.vb[v].p!==i;
  const dfs=(v,used,len)=>{if(len>best)best=len;if(blocked(v))return;for(const f of VERTS[v].edges){if(s.road[f]!==i||used.has(f))continue;used.add(f);const E=EDGES[f];dfs(E.a===v?E.b:E.a,used,len+1);used.delete(f)}};
  s.road.forEach((o,k)=>{if(o!==i)return;const E=EDGES[k];dfs(E.b,new Set([k]),1);dfs(E.a,new Set([k]),1)});return best}
/* 最長交易路:5本以上。保持者は同点なら保持。保持者が切られて複数が同点なら誰も持たない */
function updLongest(s){const L=s.players.map((p,i)=>(p.lr=longestFor(s,i)));const max=Math.max(...L),h=s.longest,before=h;
  if(h>=0&&L[h]>=5&&L[h]===max)return;
  if(max<5)s.longest=-1;else{const top=L.map((v,i)=>v===max?i:-1).filter(i=>i>=0);s.longest=top.length===1?top[0]:-1}
  if(s.longest!==before)log(s,s.longest>=0?`${s.players[s.longest].name}が最長交易路(+2点)`:'最長交易路は持ち主なし')}
function pay(s,p,c){R.forEach(k=>{const n=c[k]||0;p.res[k]-=n;s.bank[k]+=n})}
function produce(s,num){const owed=s.players.map(()=>zero());
  s.hex.forEach((h,hi)=>{if(h.num!==num||hi===s.robber)return;HEX[hi].v.forEach(v=>{const b=s.vb[v];if(b)owed[b.p][h.res]+=b.city?2:1})});
  R.forEach(k=>{const need=owed.reduce((a,o)=>a+o[k],0);if(!need)return;const who=owed.map((o,i)=>o[k]?i:-1).filter(i=>i>=0);
    if(need<=s.bank[k])who.forEach(i=>{s.players[i].res[k]+=owed[i][k];s.bank[k]-=owed[i][k]});
    else if(who.length===1){const g=s.bank[k];s.players[who[0]].res[k]+=g;s.bank[k]=0;if(g)log(s,`${RN[k]}が不足:${s.players[who[0]].name}は${g}枚だけ受け取り`)}
    else log(s,`銀行の${RN[k]}が足りないため、誰も受け取れません`)})}
function checkWin(s){if(s.over||s.phase==='setup')return;const i=s.turn;if(vpOf(s,i)>=s.set.target){s.over=true;s.phase='over';
  s.rank=s.players.map((p,j)=>({i:j,v:vpOf(s,j)})).sort((a,b)=>b.v-a.v).map(r=>({i:r.i,score:r.v+'点'}));log(s,`${cur(s).name}の勝利`)}}
function victims(s){const set=new Set();HEX[s.robber].v.forEach(v=>{const b=s.vb[v];if(b&&b.p!==s.turn&&total(s.players[b.p].res)>0)set.add(b.p)});return[...set]}
function steal(s,vi){const v=s.players[vi],p=cur(s);const pool=R.flatMap(k=>Array(v.res[k]).fill(k));if(!pool.length)return;const k=pool[Math.floor(Math.random()*pool.length)];v.res[k]--;p.res[k]++;log(s,`${p.name}が${v.name}から1枚奪った`)}
function afterRobber(s){const vs=victims(s);if(vs.length>1){s.phase='steal';return}if(vs.length===1)steal(s,vs[0]);s.phase=s.ret}

function actors(s){if(s.over)return[];if(s.phase==='setup')return[s.order[s.sp]];
  if(s.phase==='discard')return Object.keys(s.disc).map(Number).filter(i=>s.disc[i]>0);
  if(s.phase==='main'&&s.trade)return s.players.map((_,i)=>i).filter(i=>i!==s.turn&&!s.trade.no.includes(i)).concat([s.turn]);
  return[s.turn]}

function apply(s,seat,a){if(s.over)return'ゲームは終了しています';if(!actors(s).includes(seat))return'いまは操作できません';
  const e=act(s,seat,a);if(!e){s.n++;checkWin(s)}return e}
function act(s,seat,a){const p=s.players[seat],i=seat;
  if(s.phase==='setup'){
    if(s.sub==='S'){if(a.t!=='sett')return'開拓地を置く場所を選んでください';const v=a.v;if(!(v>=0&&v<VERTS.length)||!distOK(s,v))return'そこには置けません(隣に建物があります)';
      s.vb[v]={p:i,city:false};p.sett--;s.lastV=v;s.sub='R';
      if(s.sp>=s.players.length){VERTS[v].hexes.forEach(hi=>{const r=s.hex[hi].res;if(r!=='D'&&s.bank[r]>0){p.res[r]++;s.bank[r]--}})}
      log(s,`${p.name}:開拓地を配置`);updLongest(s);return''}
    if(a.t!=='road')return'街道を置く場所を選んでください';const e=a.e;if(!(e>=0&&e<EDGES.length)||s.road[e]!=null)return'そこには置けません';const E=EDGES[e];if(E.a!==s.lastV&&E.b!==s.lastV)return'今置いた開拓地につながる街道にしてください';
    s.road[e]=i;p.road--;s.sub='S';s.sp++;updLongest(s);
    if(s.sp>=s.order.length){s.phase='roll';s.turn=0;log(s,'初期配置完了。'+s.players[0].name+'の番')}return''}
  if(s.phase==='discard'){if(a.t!=='discard')return'捨てる資源を選んでください';const need=s.disc[i],r=a.r||{};const n=R.reduce((x,k)=>x+(r[k]|0),0);
    if(n!==need)return`${need}枚選んでください`;if(R.some(k=>(r[k]|0)<0||(r[k]|0)>p.res[k]))return'持っていない資源です';
    R.forEach(k=>{p.res[k]-=r[k]|0;s.bank[k]+=r[k]|0});s.disc[i]=0;log(s,`${p.name}:${need}枚捨てた`);
    if(Object.values(s.disc).every(x=>!x)){s.disc={};s.phase='robber';s.ret='main'}return''}
  if(s.phase==='robber'){if(a.t!=='robber')return'盗賊を動かす土地を選んでください';const h=a.h;if(!(h>=0&&h<HEX.length)||h===s.robber)return'別の土地を選んでください';
    s.robber=h;log(s,`${p.name}:盗賊を移動`);afterRobber(s);return''}
  if(s.phase==='steal'){if(a.t!=='steal'||!victims(s).includes(a.p))return'奪う相手を選んでください';steal(s,a.p);s.phase=s.ret;return''}
  if(s.phase==='road2'){if(a.t==='skip'){s.free=0;s.phase=s.rret||'main';return''}if(a.t!=='road')return'街道を置いてください';if(p.road<1){s.free=0;s.phase=s.rret||'main';return'街道が残っていません'}
    if(!roadOK(s,i,a.e))return'そこには置けません';s.road[a.e]=i;p.road--;updLongest(s);if(--s.free<=0||p.road<1||!EDGES.some((_,e)=>roadOK(s,i,e)))s.phase=s.rret||'main',s.free=0;return''}
  if(s.phase==='roll'){
    if(a.t==='dev')return playDev(s,i,a);
    if(a.t!=='roll')return'まずサイコロを振ってください';
    const d=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)],sum=d[0]+d[1];s.dice=d;log(s,`${p.name}:${sum}(${d[0]}+${d[1]})`);
    if(sum===7){s.disc={};s.players.forEach((q,j)=>{const t=total(q.res);if(t>s.set.discardOver)s.disc[j]=Math.floor(t/2)});
      if(Object.keys(s.disc).length){s.phase='discard'}else{s.phase='robber';s.ret='main'}}
    else{produce(s,sum);s.phase='main'}return''}
  if(s.phase==='main'){
    if(s.trade){if(i!==s.turn){if(a.t!=='resp')return'交易に応答してください';
        if(!a.ok){s.trade.no.push(i);if(s.trade.no.length>=s.players.length-1){log(s,'交易は成立しませんでした');s.trade=null}return''}
        const t=s.trade,f=s.players[t.from];if(!afford(f,t.give))return'提案者の資源が足りません';if(!afford(p,t.get))return'資源が足りません';
        R.forEach(k=>{f.res[k]+=-(t.give[k]|0)+(t.get[k]|0);p.res[k]+=(t.give[k]|0)-(t.get[k]|0)});log(s,`${f.name}と${p.name}が交易`);s.trade=null;return''}
      if(a.t==='cancel'){s.trade=null;log(s,`${p.name}:交易を取り下げ`);return''}return'交易の返事を待っています'}
    if(i!==s.turn)return'いまは操作できません';
    switch(a.t){
      case'road':{if(p.road<1)return'街道が残っていません';if(!afford(p,COST.road))return'資源が足りません';if(!roadOK(s,i,a.e))return'そこには置けません';pay(s,p,COST.road);s.road[a.e]=i;p.road--;log(s,`${p.name}:街道を建設`);updLongest(s);return''}
      case'sett':{if(p.sett<1)return'開拓地が残っていません';if(!afford(p,COST.sett))return'資源が足りません';if(!settOK(s,i,a.v))return'そこには置けません';pay(s,p,COST.sett);s.vb[a.v]={p:i,city:false};p.sett--;log(s,`${p.name}:開拓地を建設`);updLongest(s);return''}
      case'city':{if(p.city<1)return'都市が残っていません';if(!afford(p,COST.city))return'資源が足りません';const b=s.vb[a.v];if(!b||b.p!==i||b.city)return'自分の開拓地を選んでください';pay(s,p,COST.city);b.city=true;p.city--;p.sett++;log(s,`${p.name}:都市に発展`);return''}
      case'buyDev':{if(!s.deck.length)return'発展カードが残っていません';if(!afford(p,COST.dev))return'資源が足りません';pay(s,p,COST.dev);p.newDev.push(s.deck.pop());log(s,`${p.name}:発展カードを購入`);return''}
      case'dev':return playDev(s,i,a);
      case'bank':{const g=a.give,r=a.get;if(!R.includes(g)||!R.includes(r)||g===r)return'資源を選んでください';const n=rate(s,i,g);if(p.res[g]<n)return`${RN[g]}が${n}枚必要です`;if(s.bank[r]<1)return'銀行に在庫がありません';
        p.res[g]-=n;s.bank[g]+=n;p.res[r]++;s.bank[r]--;s.bt++;log(s,`${p.name}:${RN[g]}${n}枚→${RN[r]}1枚`);return''}
      case'offer':{const g=a.give||{},r=a.get||{};const gn=R.reduce((x,k)=>x+(g[k]|0),0),rn=R.reduce((x,k)=>x+(r[k]|0),0);if(!gn||!rn)return'渡すものと欲しいものを両方選んでください';
        if(R.some(k=>(g[k]|0)&&(r[k]|0)))return'同じ資源どうしは交換できません';if(!afford(p,g))return'資源が足りません';
        s.po=(s.po||0)+1;s.trade={from:i,give:Object.fromEntries(R.map(k=>[k,g[k]|0])),get:Object.fromEntries(R.map(k=>[k,r[k]|0])),no:[]};log(s,`${p.name}:交易を提案`);return''}
      case'end':{s.po=0;p.dev.push(...p.newDev);p.newDev=[];s.devPlayed=false;s.bt=0;s.turn=(s.turn+1)%s.players.length;s.phase='roll';s.dice=null;return''}
    }return'不明な行動'}
  return'いまは操作できません'}
/* 発展カード:1ターン1枚、買ったターンは不可(勝利点は自動計上) */
function playDev(s,i,a){const p=s.players[i];if(i!==s.turn)return'自分の番だけ使えます';if(s.devPlayed)return'発展カードは1ターンに1枚まで';const k=a.k;if(!['K','R','Y','M'].includes(k))return'使えないカードです';
  const idx=p.dev.indexOf(k);if(idx<0)return p.newDev.includes(k)?'買ったターンには使えません':'そのカードを持っていません';
  if(k==='Y'){const x=a.a,y=a.b;if(!R.includes(x)||!R.includes(y))return'資源を2つ選んでください';const need=zero();need[x]++;need[y]++;if(R.some(r=>s.bank[r]<need[r]))return'銀行に在庫がありません';
    R.forEach(r=>{p.res[r]+=need[r];s.bank[r]-=need[r]})}
  if(k==='M'&&!R.includes(a.r))return'資源を選んでください';
  if(k==='R'&&(p.road<1||!EDGES.some((_,e)=>roadOK(s,i,e))))return'街道を置ける場所がありません';
  p.dev.splice(idx,1);s.devPlayed=true;
  if(k==='K'){p.kn++;log(s,`${p.name}:騎士を使用`);if(p.kn>=3&&(s.army<0||p.kn>s.players[s.army].kn)&&s.army!==i){s.army=i;log(s,`${p.name}が最大騎士力(+2点)`)}s.ret=s.phase==='roll'?'roll':'main';s.phase='robber'}
  if(k==='R'){s.free=2;s.rret=s.phase;s.phase='road2';log(s,`${p.name}:街道建設`)}
  if(k==='Y')log(s,`${p.name}:収穫(${RN[a.a]}・${RN[a.b]})`);
  if(k==='M'){let n=0;s.players.forEach((q,j)=>{if(j!==i){n+=q.res[a.r];p.res[a.r]+=q.res[a.r];q.res[a.r]=0}});log(s,`${p.name}:独占で${RN[a.r]}を${n}枚獲得`)}
  return''}

/* ===== CPU ===== */
function vScore(s,v,i){let sc=0;const rs=new Set();VERTS[v].hexes.forEach(hi=>{const h=s.hex[hi];if(h.res!=='D'){sc+=PIP[h.num]*(hi===s.robber?.5:1);rs.add(h.res)}});
  sc+=rs.size*1.2;s.ports.forEach(pt=>{const E=EDGES[pt.e];if(E.a===v||E.b===v)sc+=pt.type==='3'?1:1.5});if(i!=null){const mine=new Set();s.vb.forEach((b,u)=>{if(b&&b.p===i)VERTS[u].hexes.forEach(hi=>mine.add(s.hex[hi].res))});['B','L','W','O','S'].forEach(r=>{if(rs.has(r)&&!mine.has(r))sc+=1.5})}return sc}
function bestRoad(s,i,need){let best=-1,bv=0;EDGES.forEach((E,e)=>{if(!(need?need(e):roadOK(s,i,e)))return;let v=0;[E.a,E.b].forEach(x=>{if(s.vb[x])return;if(distOK(s,x))v=Math.max(v,vScore(s,x,i));else VERTS[x].adj.forEach(y=>{if(distOK(s,y))v=Math.max(v,vScore(s,y,i)*.6)})});if(v>bv){bv=v;best=e}});return best}
function missing(p,c){return R.reduce((a,k)=>a+Math.max(0,(c[k]||0)-p.res[k]),0)}
function aiNormal(s,seat){const p=s.players[seat],i=seat;
  if(s.phase==='setup'){if(s.sub==='S'){let b=-1,bv=-1;VERTS.forEach((_,v)=>{if(distOK(s,v)){const x=vScore(s,v,i)+Math.random()*.3;if(x>bv){bv=x;b=v}}});return{t:'sett',v:b}}
    const e=bestRoad(s,i,e=>s.road[e]==null&&(EDGES[e].a===s.lastV||EDGES[e].b===s.lastV));return{t:'road',e:e>=0?e:VERTS[s.lastV].edges.find(f=>s.road[f]==null)}}
  if(s.phase==='discard'){const n=s.disc[i],r=zero(),tmp={...p.res};for(let k=0;k<n;k++){const x=R.slice().sort((a,b)=>tmp[b]-tmp[a])[0];tmp[x]--;r[x]++}return{t:'discard',r}}
  if(s.phase==='robber'){let b=-1,bv=-1e9;const lead=s.players.map((_,j)=>vpOf(s,j,false));HEX.forEach((h,hi)=>{if(hi===s.robber)return;let v=0;h.v.forEach(x=>{const bb=s.vb[x];if(!bb)return;const w=(bb.city?2:1)*(PIP[s.hex[hi].num]||0);v+=bb.p===i?-w*3:w*(1+lead[bb.p]*.15)});if(v>bv){bv=v;b=hi}});return{t:'robber',h:b}}
  if(s.phase==='steal'){const vs=victims(s).sort((a,b)=>total(s.players[b].res)-total(s.players[a].res));return{t:'steal',p:vs[0]}}
  if(s.phase==='road2'){const e=bestRoad(s,i);return e>=0?{t:'road',e}:{t:'skip'}}
  if(s.phase==='main'&&s.trade&&i!==s.turn){const t=s.trade;if(!afford(p,t.get))return{t:'resp',ok:false};
    const goal=goalOf(s,i);const before=missing(p,goal);const after={...p,res:{...p.res}};R.forEach(k=>after.res[k]+=(t.give[k]|0)-(t.get[k]|0));
    const ok=missing(after,goal)<before&&vpOf(s,t.from,false)<s.set.target-2;return{t:'resp',ok}}
  if(s.phase==='main'&&s.trade){const pend=s.players.map((_,j)=>j).filter(j=>j!==s.turn&&!s.trade.no.includes(j));return pend.some(j=>!s.players[j].cpu)?{t:'wait'}:{t:'cancel'}}
  const robOnMe=HEX[s.robber].v.some(v=>s.vb[v]&&s.vb[v].p===i);
  if(s.phase==='roll'){if(!s.devPlayed&&robOnMe&&p.dev.includes('K'))return{t:'dev',k:'K'};return{t:'roll'}}
  if(s.phase!=='main')return{t:'end'};
  if(p.city>0&&afford(p,COST.city)){const vs=s.vb.map((b,v)=>b&&b.p===i&&!b.city?v:-1).filter(v=>v>=0).sort((a,b)=>vScore(s,b)-vScore(s,a));if(vs.length)return{t:'city',v:vs[0]}}
  const spots=VERTS.map((_,v)=>v).filter(v=>settOK(s,i,v)).sort((a,b)=>vScore(s,b,i)-vScore(s,a,i));
  if(p.sett>0&&spots.length&&afford(p,COST.sett))return{t:'sett',v:spots[0]};
  if(!s.devPlayed){if(p.dev.includes('K')&&(robOnMe||p.kn>=2))return{t:'dev',k:'K'};
    if(p.dev.includes('M')){const tot=R.map(k=>[k,s.players.reduce((a,q,j)=>a+(j!==i?q.res[k]:0),0)]).sort((a,b)=>b[1]-a[1])[0];if(tot[1]>=3)return{t:'dev',k:'M',r:tot[0]}}
    if(p.dev.includes('Y')){const g=goalOf(s,i);const m=R.filter(k=>(g[k]||0)>p.res[k]);const a1=m[0]||'O',a2=m[1]||m[0]||'W';if(s.bank[a1]>0&&s.bank[a2]>(a1===a2?1:0))return{t:'dev',k:'Y',a:a1,b:a2}}
    if(p.dev.includes('R')&&p.road>=1&&!spots.length&&bestRoad(s,i)>=0)return{t:'dev',k:'R'}}
  if(p.road>0&&!spots.length&&afford(p,COST.road)&&p.sett>0){const e=bestRoad(s,i);if(e>=0)return{t:'road',e}}
  if(s.deck.length&&afford(p,COST.dev)&&!(p.city>0&&p.res.O>=2&&p.res.W>=1&&p.sett<5))return{t:'buyDev'};
  if(s.bt<4){const g=goalOf(s,i);const need=R.filter(k=>(g[k]||0)>p.res[k]&&s.bank[k]>0);
    if(need.length){const give=R.filter(k=>p.res[k]-(g[k]||0)>=rate(s,i,k)).sort((a,b)=>p.res[b]-p.res[a])[0];if(give)return{t:'bank',give,get:need[0]}}}
  if(total(p.res)>s.set.discardOver&&s.deck.length&&afford(p,COST.dev))return{t:'buyDev'};
  return{t:'end'}}

function scarcity(s){const t={L:0,B:0,S:0,W:0,O:0};s.hex.forEach(h=>{if(h.res!=='D')t[h.res]+=PIP[h.num]});const avg=R.reduce((a,k)=>a+t[k],0)/5;const w={};R.forEach(k=>w[k]=Math.min(1.8,Math.max(.7,avg/Math.max(1,t[k]))));return w}
function vScoreHard(s,v,i){const w=scarcity(s);let sc=0;const rs={};VERTS[v].hexes.forEach(hi=>{const h=s.hex[hi];if(h.res!=='D'&&hi!==s.robber){sc+=PIP[h.num]*w[h.res];rs[h.res]=(rs[h.res]||0)+PIP[h.num]}});
  const mine={};s.vb.forEach((b,u)=>{if(b&&b.p===i)VERTS[u].hexes.forEach(hi=>{const r=s.hex[hi].res;if(r!=='D')mine[r]=(mine[r]||0)+PIP[s.hex[hi].num]})});
  Object.keys(rs).forEach(r=>{if(!mine[r])sc+=2.2});const early=s.phase==='setup';
  if(early&&(rs.B||mine.B)&&(rs.L||mine.L))sc+=1.5;if(rs.O&&rs.W)sc+=1.5;
  s.ports.forEach(pt=>{const E=EDGES[pt.e];if(E.a===v||E.b===v){const prod=(mine[pt.type]||0)+(rs[pt.type]||0);sc+=pt.type==='3'?1.2:prod>=6?3:.5}});return sc}
function leader(s,i){let b=-1,bv=-1;s.players.forEach((q,j)=>{if(j===i)return;const v=vpOf(s,j,false)*3+total(q.res)*.3+q.kn;if(v>bv){bv=v;b=j}});return b}
const HF={setup:1,robber:1,resp:1,offer:1,build:0,knight:1,bank:1};
function aiHard(s,seat){const p=s.players[seat],i=seat;
  if(HF.setup&&s.phase==='setup'&&s.sub==='S'){let b=-1,bv=-1;VERTS.forEach((_,v)=>{if(distOK(s,v)){const x=vScoreHard(s,v,i);if(x>bv){bv=x;b=v}}});return{t:'sett',v:b}}
  if(HF.robber&&s.phase==='robber'){const L=leader(s,i);let b=-1,bv=-1e9;HEX.forEach((h,hi)=>{if(hi===s.robber)return;let v=0;h.v.forEach(x=>{const bb=s.vb[x];if(!bb)return;const w=(bb.city?2:1)*(PIP[s.hex[hi].num]||0);v+=bb.p===i?-w*4:w*(bb.p===L?2.2:1)});if(v>bv){bv=v;b=hi}});return{t:'robber',h:b}}
  if(HF.robber&&s.phase==='steal'){const L=leader(s,i);const vs=victims(s);return{t:'steal',p:vs.includes(L)?L:vs.sort((a,b)=>total(s.players[b].res)-total(s.players[a].res))[0]}}
  if(HF.resp&&s.phase==='main'&&s.trade&&i!==s.turn){const t=s.trade;if(!afford(p,t.get)||vpOf(s,t.from,false)>=s.set.target-3)return{t:'resp',ok:false};
    const goal=goalOf(s,i);const before=missing(p,goal);const after={...p,res:{...p.res}};R.forEach(k=>after.res[k]+=(t.give[k]|0)-(t.get[k]|0));
    const gv=R.reduce((a,k)=>a+(t.give[k]|0),0),rv=R.reduce((a,k)=>a+(t.get[k]|0),0);return{t:'resp',ok:missing(after,goal)<before&&gv>=rv}}
  if(HF.offer&&s.phase==='main'&&!s.trade&&i===s.turn){const g=goalOf(s,i);const need=R.filter(k=>(g[k]||0)>p.res[k]);
    if(need.length===1&&(s.po||0)<1&&!afford(p,g)){const give=R.filter(k=>p.res[k]-(g[k]||0)>=1&&!need.includes(k)).sort((a,b)=>p.res[b]-p.res[a])[0];
      if(give&&p.res[give]-(g[give]||0)<rate(s,i,give)){const gv=zero(),rv=zero();gv[give]=1;rv[need[0]]=1;return{t:'offer',give:gv,get:rv}}}}
  if(HF.build&&s.phase==='main'&&i===s.turn&&!s.trade){const spots=VERTS.map((_,v)=>v).filter(v=>settOK(s,i,v)).sort((a,b)=>vScoreHard(s,b,i)-vScoreHard(s,a,i));
    if(p.city>0&&afford(p,COST.city)){const vs=s.vb.map((b,v)=>b&&b.p===i&&!b.city?v:-1).filter(v=>v>=0).sort((a,b)=>vScoreHard(s,b,i)-vScoreHard(s,a,i));if(vs.length)return{t:'city',v:vs[0]}}
    if(p.sett>0&&spots.length&&afford(p,COST.sett))return{t:'sett',v:spots[0]};
    if(HF.knight&&!s.devPlayed&&p.dev.includes('K')){const top=s.army>=0&&s.army!==i?s.players[s.army].kn:2;if(p.kn+1>top||HEX[s.robber].v.some(v=>s.vb[v]&&s.vb[v].p===i))return{t:'dev',k:'K'}}
    if(HF.bank&&s.bt<6){const g=goalOf(s,i);const need=R.filter(k=>(g[k]||0)>p.res[k]&&s.bank[k]>0);
      if(need.length&&missing(p,g)<=2){const give=R.filter(k=>p.res[k]-(g[k]||0)>=rate(s,i,k)).sort((a,b)=>(p.res[b]-rate(s,i,b))-(p.res[a]-rate(s,i,a)))[0];if(give)return{t:'bank',give,get:need[0]}}}}
  return aiNormal(s,seat)}
function aiEasy(s,seat){const p=s.players[seat],i=seat,rnd=a=>a[Math.floor(Math.random()*a.length)];
  if(s.phase==='setup'&&s.sub==='S'){const vs=VERTS.map((_,v)=>v).filter(v=>distOK(s,v)).sort((a,b)=>vScore(s,b,i)-vScore(s,a,i));return{t:'sett',v:rnd(vs.slice(0,Math.max(1,Math.ceil(vs.length*.5))))}}
  if(s.phase==='robber'){const hs=HEX.map((_,h)=>h).filter(h=>h!==s.robber&&!HEX[h].v.some(v=>s.vb[v]&&s.vb[v].p===i));return{t:'robber',h:rnd(hs.length?hs:HEX.map((_,h)=>h).filter(h=>h!==s.robber))}}
  if(s.phase==='main'&&s.trade&&i!==s.turn)return{t:'resp',ok:afford(p,s.trade.get)&&Math.random()<.35};
  if(s.phase==='main'&&i===s.turn&&!s.trade){const a=aiNormal(s,seat);if(a.t==='bank'||a.t==='dev'&&a.k!=='K')return{t:'end'};if(a.t==='buyDev'&&Math.random()<.5)return{t:'end'};return a}
  return aiNormal(s,seat)}
function ai(s,seat){const lv=s.set.cpu||'normal';return lv==='hard'?aiHard(s,seat):lv==='easy'?aiEasy(s,seat):aiNormal(s,seat)}
function goalOf(s,i){const p=s.players[i];const hasSett=s.vb.some(b=>b&&b.p===i&&!b.city);const spot=VERTS.some((_,v)=>settOK(s,i,v));
  if(p.city>0&&hasSett&&(p.res.O>=2||!spot))return COST.city;if(spot&&p.sett>0)return COST.sett;if(p.road>0&&p.sett>0)return COST.road;return COST.dev}

/* ===== 描画 ===== */
const CSS=`
.ct .row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:start}
.ct .board{background:radial-gradient(circle at 50% 45%,#3d8fcf,#1b4c7e 72%,#143a63);border-radius:20px;padding:4px;box-shadow:inset 0 0 50px #0008,0 0 0 6px #5a3b22,0 0 0 9px #3a2616,0 10px 30px #000a}
.ct svg.map{width:100%;height:auto;display:block;touch-action:manipulation}
.ct .status{font-weight:900;font-size:17px;padding:10px 14px;border-radius:12px;background:#00000040;margin-bottom:10px}
.ct .status.me{background:var(--acc);color:#1d0f06}
.ct .pls{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px}
.ct .pl{flex:1 0 140px;background:var(--bg2);border:2px solid var(--line);border-radius:14px;padding:8px 10px;font-size:14px}
.ct .pl.turn{border-color:var(--acc)}
.ct .pl .h{display:flex;justify-content:space-between;font-weight:900;font-size:16px}
.ct .pl .h b{font:800 22px var(--num)}
.ct .bdg{display:inline-block;font-size:12px;font-weight:900;padding:1px 6px;border-radius:6px;background:#ffffff1f;margin:2px 2px 0 0}
.ct .panel{background:var(--bg2);border:2px solid var(--line);border-radius:16px;padding:12px}
.ct .hand{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.ct .rc{border-radius:10px;padding:6px 4px 4px;text-align:center;color:#2a1d14;font-weight:900;background:linear-gradient(#fbf4e3,#efe2c2);border:3px solid var(--rc);box-shadow:0 3px 8px #0006;display:flex;flex-direction:column;align-items:center}
.ct .rc .ri{width:34px;height:34px;background:color-mix(in srgb,var(--rc) 22%,#fff);border-radius:50%;padding:4px}
.ct .rc b{display:block;font:800 20px var(--num);line-height:1.1}
.ct .rc small{font-size:13px}
.ct .btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:10px}
.ct .btns .btn{padding:0 8px;font-size:15px}
.ct .btns .btn.on{outline:3px solid #fff}
.ct .cost{font-size:13px;color:var(--mut);display:block;font-weight:500}
.ct .devs{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.ct .dv{border-radius:8px;padding:6px 10px;background:linear-gradient(#f6ecd3,#e6d4ab);color:#3b2a6b;font-weight:900;font-size:14px;border:2px solid #6a4fa0;min-height:44px;box-shadow:0 2px 6px #0006}
.ct .dv.new{opacity:.55}
.ct .dice{display:flex;gap:6px;align-items:center;margin:8px 0}
.ct .die{width:38px;height:38px;border-radius:9px;background:#f7f0e3;color:#2a1d14;font:800 22px/38px var(--num);text-align:center;box-shadow:0 3px 0 #0005}
.ct .lbl{font-size:13px;color:var(--mut);margin:10px 0 4px}
.ct .log{margin-top:12px;font-size:14px;color:var(--mut)}
.ct .log summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;color:var(--ink)}
.ct .log ol{margin:0;padding-left:1.4em;max-height:220px;overflow:auto}
.ct .hot{cursor:pointer}
.ct .pulse{animation:ctp 1s infinite alternate}
@keyframes ctp{from{opacity:.55}to{opacity:1}}
.ctsheet .step{display:grid;grid-template-columns:auto minmax(0,1fr) 44px auto 44px;gap:8px;align-items:center;margin:6px 0}
.ctsheet .step b{font:800 18px var(--num);text-align:center;min-width:2ch}
.ctsheet .step button{width:44px;height:44px;border-radius:10px;border:1.5px solid var(--line);background:#0003;font-weight:900;font-size:20px}
.ctsheet .chips{display:flex;gap:6px;flex-wrap:wrap}
.ctsheet .chips button{min-height:44px;padding:0 12px;border-radius:10px;border:2px solid #0004;color:#fff;font-weight:900;text-shadow:0 1px 2px #0008}
.ctsheet .rc{border-radius:10px;color:#2a1d14;font-weight:900;background:#f6ecd3;border:3px solid var(--rc);display:flex;align-items:center}
.ctsheet .rc .ri{width:26px;height:26px}
.ctsheet .chips button.on{outline:3px solid #fff}
@media(max-width:820px){.ct .row{grid-template-columns:1fr}}`;
let cssDone=false;
const chip=(k,n)=>`<span class="rc" style="--rc:${RC[k]}">${resIcon(k,'ri')}<small>${RN[k]}</small><b>${n}</b></span>`;
const costTxt=c=>R.filter(k=>c[k]).map(k=>RS[k]+(c[k]>1?c[k]:'')).join('');
const ICON={L:'<path d="M12 2 5 11h3l-4 6h6v5h4v-5h6l-4-6h3z" fill="#1f5a28"/><path d="M12 2 9 7h6z" fill="#3f8f45"/>',
 B:'<g fill="#a8471f" stroke="#6e2b10" stroke-width=".8"><rect x="3" y="14" width="8" height="5" rx=".6"/><rect x="13" y="14" width="8" height="5" rx=".6"/><rect x="8" y="8" width="8" height="5" rx=".6"/></g>',
 S:'<g><ellipse cx="11" cy="13" rx="7" ry="5" fill="#fff" stroke="#9aa" stroke-width=".8"/><circle cx="7" cy="11" r="2.6" fill="#fff"/><circle cx="12" cy="9.5" r="3" fill="#fff"/><circle cx="16" cy="11" r="2.6" fill="#fff"/><ellipse cx="19" cy="12" rx="2.2" ry="1.8" fill="#2b2522"/><path d="M8 17v3M14 17v3" stroke="#2b2522" stroke-width="1.4"/></g>',
 W:'<g stroke="#9a6d10" stroke-width="1.1" fill="#f0c43c"><path d="M12 22V6" fill="none"/><ellipse cx="12" cy="5" rx="1.5" ry="2.4"/><ellipse cx="9.6" cy="8.5" rx="1.4" ry="2.2" transform="rotate(-30 9.6 8.5)"/><ellipse cx="14.4" cy="8.5" rx="1.4" ry="2.2" transform="rotate(30 14.4 8.5)"/><ellipse cx="9.6" cy="12.5" rx="1.4" ry="2.2" transform="rotate(-30 9.6 12.5)"/><ellipse cx="14.4" cy="12.5" rx="1.4" ry="2.2" transform="rotate(30 14.4 12.5)"/></g>',
 O:'<path d="M3 18 7 8l6-3 6 5 2 8z" fill="#6b717b" stroke="#3a3e45" stroke-width=".8"/><path d="M7 8l4 5 2-8M11 13l10 5M11 13 3 18" stroke="#9aa1ab" stroke-width=".8" fill="none"/>'};
const resIcon=(k,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const DEFS=`<defs>
<pattern id="cF" width=".62" height=".56" patternUnits="userSpaceOnUse"><rect width=".62" height=".56" fill="#2e6b34"/><path d="M.08 .5 .18 .24 .28 .5Z" fill="#1c4a22"/><path d="M.12 .36 .18 .16 .24 .36Z" fill="#3e8a45"/><path d="M.36 .26 .46 .02 .56 .26Z" fill="#1c4a22"/><path d="M.4 .14 .46 -.02 .52 .14Z" fill="#4b9a50"/><rect x=".17" y=".5" width=".02" height=".05" fill="#5a3a1c"/></pattern>
<pattern id="cS" width=".7" height=".6" patternUnits="userSpaceOnUse"><rect width=".7" height=".6" fill="#86bf4f"/><path d="M.05 .5q.03-.06 .06 0M.5 .2q.03-.06 .06 0M.32 .55q.03-.06 .06 0" stroke="#5f9a34" stroke-width=".02" fill="none"/><ellipse cx=".3" cy=".25" rx=".08" ry=".055" fill="#fbfbf6"/><circle cx=".385" cy=".235" r=".027" fill="#2b2522"/></pattern>
<pattern id="cW" width=".3" height=".3" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><rect width=".3" height=".3" fill="#e2b93a"/><path d="M0 .07h.3M0 .22h.3" stroke="#c99a22" stroke-width=".035"/><circle cx=".1" cy=".14" r=".018" fill="#f5d878"/><circle cx=".24" cy=".29" r=".018" fill="#f5d878"/></pattern>
<pattern id="cB" width=".34" height=".2" patternUnits="userSpaceOnUse"><rect width=".34" height=".2" fill="#b8582b"/><path d="M0 0h.34M0 .1h.34M.17 0v.1M0 .1v.1M.34 .1v.1" stroke="#8a3d1a" stroke-width=".02"/><rect x=".02" y=".02" width=".13" height=".06" fill="#c86a3a" opacity=".6"/></pattern>
<pattern id="cO" width=".8" height=".6" patternUnits="userSpaceOnUse"><rect width=".8" height=".6" fill="#7d838d"/><path d="M0 .55 .22 .18 .44 .55Z" fill="#5d626a"/><path d="M.14 .31 .22 .18 .3 .31 .26 .28 .22 .32 .18 .28Z" fill="#eef0f2"/><path d="M.4 .45 .58 .12 .78 .45Z" fill="#666b74"/><path d="M.52 .23 .58 .12 .65 .23 .6 .21Z" fill="#eef0f2"/></pattern>
<pattern id="cD" width=".7" height=".4" patternUnits="userSpaceOnUse"><rect width=".7" height=".4" fill="#dcc28d"/><path d="M0 .3q.17-.12 .35 0t.35 0" stroke="#c4a66a" stroke-width=".025" fill="none"/></pattern>
<pattern id="cWave" width="1" height=".5" patternUnits="userSpaceOnUse"><path d="M0 .25q.25-.12 .5 0t.5 0" stroke="#ffffff1c" stroke-width=".035" fill="none"/></pattern>
<filter id="cSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy=".035" stdDeviation=".025" flood-color="#000" flood-opacity=".55"/></filter>
</defs>`;
const PAT={L:'cF',S:'cS',W:'cW',B:'cB',O:'cO',D:'cD'};
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};
function boardSVG(s,ctx,hot){const pad=1.5,xs=VERTS.map(v=>v.x),ys=VERTS.map(v=>v.y);const x0=Math.min(...xs)-pad,y0=Math.min(...ys)-pad,w=Math.max(...xs)-x0+pad,h=Math.max(...ys)-y0+pad;
  const P=(x,y)=>`${x.toFixed(3)},${y.toFixed(3)}`,poly=(hx,k)=>hx.v.map(v=>P(hx.x+(VERTS[v].x-hx.x)*k,hx.y+(VERTS[v].y-hx.y)*k)).join(' ');
  let o=`<svg class="map" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="盤面">${DEFS}<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#cWave)"/>`;
  HEX.forEach(hx=>{o+=`<polygon points="${poly(hx,1.16)}" fill="#e3cf9c" stroke="#e3cf9c" stroke-width=".2" stroke-linejoin="round"/>`});
  HEX.forEach(hx=>{o+=`<polygon points="${poly(hx,1.02)}" fill="#cdb478"/>`});
  s.ports.forEach(pt=>{const E=EDGES[pt.e],a=VERTS[E.a],b=VERTS[E.b],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,L=Math.hypot(mx,my),px=mx+mx/L*.82,py=my+my/L*.82;
    [a,b].forEach(v=>{const vx=v.x+(px-v.x)*.12,vy=v.y+(py-v.y)*.12;o+=`<line x1="${vx}" y1="${vy}" x2="${px}" y2="${py}" stroke="#6b4a2a" stroke-width=".11" stroke-linecap="round"/><line x1="${vx}" y1="${vy}" x2="${px}" y2="${py}" stroke="#a87a4a" stroke-width=".06" stroke-dasharray=".05 .04"/>`});
    o+=`<g filter="url(#cSh)"><circle cx="${px}" cy="${py}" r=".42" fill="#f6ecd3" stroke="${pt.type==='3'?'#6b4a2a':RC[pt.type]}" stroke-width=".07"/>${pt.type==='3'?`<text x="${px}" y="${py+.02}" font-size=".27" text-anchor="middle" dominant-baseline="middle" font-weight="900" fill="#2a1d14" font-family="Outfit,sans-serif">3:1</text><text x="${px}" y="${py+.25}" font-size=".11" text-anchor="middle" fill="#6b4a2a">?</text>`:`<svg x="${px-.2}" y="${py-.34}" width=".4" height=".4" viewBox="0 0 24 24">${ICON[pt.type]}</svg><text x="${px}" y="${py+.24}" font-size=".19" text-anchor="middle" font-weight="900" fill="#2a1d14" font-family="Outfit,sans-serif">2:1</text>`}</g>`});
  HEX.forEach((hx,hi)=>{const H=s.hex[hi];o+=`<polygon points="${poly(hx,.955)}" fill="url(#${PAT[H.res]})" stroke="#3b2a1d" stroke-width=".035"/><polygon points="${poly(hx,.955)}" fill="none" stroke="#ffffff30" stroke-width=".05" transform="translate(0,-.015)"/>`;
    if(H.num){const red=H.num===6||H.num===8,pc=PIP[H.num];o+=`<g filter="url(#cSh)"><circle cx="${hx.x}" cy="${hx.y}" r=".33" fill="#f4e7c6" stroke="#a88a58" stroke-width=".03"/><circle cx="${hx.x}" cy="${hx.y}" r=".27" fill="none" stroke="#d9c49a" stroke-width=".015"/></g><text x="${hx.x}" y="${hx.y-.03}" font-size="${red?.31:.27}" text-anchor="middle" dominant-baseline="middle" font-weight="800" fill="${red?'#c0261f':'#2a1d14'}" font-family="Outfit,sans-serif">${H.num}</text>`;
      for(let k=0;k<pc;k++)o+=`<circle cx="${hx.x+(k-(pc-1)/2)*.065}" cy="${hx.y+.19}" r=".022" fill="${red?'#c0261f':'#2a1d14'}"/>`}
    if(hi===s.robber)o+=`<g transform="translate(${hx.x+(H.num?.45:0)},${hx.y+.05})" filter="url(#cSh)"><ellipse cx="0" cy=".3" rx=".19" ry=".06" fill="#0007"/><path d="M-.16 .3 Q-.17 .12 -.08 .02 A.13 .13 0 1 1 .08 .02 Q.17 .12 .16 .3Z" fill="#3a3640" stroke="#16141a" stroke-width=".03"/><ellipse cx="-.04" cy="-.1" rx=".03" ry=".05" fill="#fff" opacity=".35"/></g>`;
    if(hot.h&&hi!==s.robber)o+=`<polygon class="hot pulse" data-h="${hi}" points="${poly(hx,.955)}" fill="#ffffff2a" stroke="#fff" stroke-width=".08"/>`});
  EDGES.forEach((E,e)=>{const a=VERTS[E.a],b=VERTS[E.b];const own=s.road[e];const ax=a.x+(b.x-a.x)*.17,ay=a.y+(b.y-a.y)*.17,bx=b.x+(a.x-b.x)*.17,by=b.y+(a.y-b.y)*.17;
    if(own!=null){const c=ctx.col[own];o+=`<g filter="url(#cSh)"><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${shade(c,.45)}" stroke-width=".2" stroke-linecap="round"/><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${c}" stroke-width=".13" stroke-linecap="round"/><line x1="${ax}" y1="${ay-.025}" x2="${bx}" y2="${by-.025}" stroke="#ffffff55" stroke-width=".03" stroke-linecap="round"/></g>`}
    else if(hot.e&&hot.e(e))o+=`<line class="hot pulse" data-e="${e}" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width=".14" stroke-linecap="round" stroke-dasharray=".1 .08"/><line class="hot" data-e="${e}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width=".45"/>`});
  VERTS.forEach((V,v)=>{const b=s.vb[v];if(b){const c=ctx.col[b.p],d=shade(c,.62),k=shade(c,.4);
      o+=`<g transform="translate(${V.x},${V.y})" filter="url(#cSh)">`+(b.city?`<path d="M-.27 .16V-.02H-.04V-.2L.06 -.3 .16 -.2V-.02H.27V.16Z" fill="${c}" stroke="${k}" stroke-width=".03" stroke-linejoin="round"/><path d="M.16 -.2 .22 -.25V-.07L.32 -.08V.12L.27 .16V-.02H.16Z" fill="${d}" stroke="${k}" stroke-width=".03" stroke-linejoin="round"/><rect x="-.19" y=".04" width=".07" height=".09" fill="${k}"/><rect x=".02" y="-.14" width=".05" height=".07" fill="${k}"/>`
        :`<path d="M-.15 .13V-.03L-.03 -.16 .09 -.03V.13Z" fill="${c}" stroke="${k}" stroke-width=".03" stroke-linejoin="round"/><path d="M-.03 -.16 .07 -.2 .19 -.07V.09L.09 .13V-.03Z" fill="${d}" stroke="${k}" stroke-width=".03" stroke-linejoin="round"/><rect x="-.06" y=".02" width=".06" height=".11" fill="${k}"/>`)+'</g>';
      if(hot.v&&hot.v(v))o+=`<circle class="hot pulse" data-v="${v}" cx="${V.x}" cy="${V.y}" r=".32" fill="none" stroke="#fff" stroke-width=".07"/>`}
    else if(hot.v&&hot.v(v))o+=`<circle class="hot pulse" data-v="${v}" cx="${V.x}" cy="${V.y}" r=".17" fill="#fff" stroke="#1b120c" stroke-width=".05"/><circle class="hot" data-v="${v}" cx="${V.x}" cy="${V.y}" r=".34" fill="transparent"/>`});
  return o+'</svg>'}

function render(root,s,ctx){if(!cssDone){const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);cssDone=true}
  const esc=ctx.esc,ui=ctx.ui,me=ctx.view,view=me<0?s.turn:me,p=s.players[view],myTurn=ctx.can(s.turn)&&view===s.turn;
  const iAct=me>=0&&ctx.can(me);
  if(ui.n!==s.n){ui.n=s.n;if(!['road','sett','city'].includes(ui.mode)||!myTurn||s.phase!=='main')ui.mode=null}
  let hot={},status='';const nm=x=>esc(s.players[x].name);
  if(s.over)status='ゲーム終了';
  else if(s.phase==='setup'){const w=s.order[s.sp];status=iAct&&me===w?(s.sub==='S'?'初期配置:開拓地を置く場所をタップ':'初期配置:その開拓地から伸びる街道をタップ'):`${nm(w)}が初期配置中`;
    if(iAct&&me===w){if(s.sub==='S')hot.v=v=>distOK(s,v);else hot.e=e=>s.road[e]==null&&(EDGES[e].a===s.lastV||EDGES[e].b===s.lastV)}}
  else if(s.phase==='discard'){status=iAct&&s.disc[me]?`7が出ました。資源を${s.disc[me]}枚捨ててください`:'7:手札が多い人が捨てています'}
  else if(s.phase==='robber'){status=myTurn?'盗賊を移動する土地をタップ':`${nm(s.turn)}が盗賊を移動中`;if(myTurn)hot.h=true}
  else if(s.phase==='steal')status=myTurn?'奪う相手を選んでください':`${nm(s.turn)}が奪う相手を選択中`;
  else if(s.phase==='road2'){status=myTurn?`街道建設:街道を置く場所をタップ(残り${s.free})`:`${nm(s.turn)}が街道建設中`;if(myTurn)hot.e=e=>roadOK(s,view,e)}
  else if(s.phase==='roll')status=myTurn?'サイコロを振ってください':`${nm(s.turn)}の番`;
  else if(s.phase==='main'){if(s.trade)status=s.trade.from===view?'交易の返事を待っています':iAct&&!s.trade.no.includes(me)?`${nm(s.trade.from)}から交易の提案`:'交易中';
    else status=myTurn?'建設・交易・ターン終了':`${nm(s.turn)}の番`;
    if(myTurn&&!s.trade){if(ui.mode==='road')hot.e=e=>roadOK(s,view,e);if(ui.mode==='sett')hot.v=v=>settOK(s,view,v);if(ui.mode==='city')hot.v=v=>s.vb[v]&&s.vb[v].p===view&&!s.vb[v].city}}
  const pubVP=i=>vpOf(s,i,i===me||s.over);
  root.innerHTML=`<div class="ct">
  <div class="pls">${s.players.map((q,i)=>`<div class="pl ${i===s.turn?'turn':''}"><div class="h"><span style="color:${ctx.col[i]}">${esc(q.name)}</span><b>${pubVP(i)}</b></div>
    資源${total(q.res)}・発展${q.dev.length+q.newDev.length}・騎士${q.kn}<br>${s.longest===i?'<span class="bdg">最長交易路</span>':''}${s.army===i?'<span class="bdg">最大騎士力</span>':''}<span class="bdg">交易路${q.lr}</span></div>`).join('')}</div>
  <div class="status ${myTurn||(iAct&&s.phase!=='main')?'me':''}">${status}</div>
  <div class="row"><section class="board">${boardSVG(s,ctx,hot)}</section>
  <section><div class="panel"><div class="lbl" style="margin-top:0">${esc(p.name)}の手札${me<0?'(観戦中)':''}</div>
   <div class="hand">${R.map(k=>chip(k,me<0?'?':p.res[k])).join('')}</div>
   ${s.dice?`<div class="dice"><span class="die">${s.dice[0]}</span><span class="die">${s.dice[1]}</span><span class="note">合計 ${s.dice[0]+s.dice[1]}</span></div>`:''}
   ${me>=0?`<div class="lbl">発展カード(薄いものは次のターンから)</div><div class="devs">${p.dev.map(k=>`<button class="dv" data-dev="${k}" ${myTurn&&!s.devPlayed&&k!=='V'&&(s.phase==='main'&&!s.trade||s.phase==='roll')?'':'disabled'}>${DEVN[k]}</button>`).join('')}${p.newDev.map(k=>`<span class="dv new">${DEVN[k]}</span>`).join('')||(p.dev.length?'':'<span class="note">なし</span>')}</div>`:''}
   <div class="btns">${myTurn&&s.phase==='roll'?'<button class="btn" data-a="roll" style="grid-column:1/-1">サイコロを振る</button>':''}
   ${myTurn&&s.phase==='main'&&!s.trade?[['road','街道',COST.road],['sett','開拓地',COST.sett],['city','都市',COST.city]].map(([m,l,c])=>`<button class="btn ghost ${ui.mode===m?'on':''}" data-mode="${m}" ${afford(p,c)?'':'disabled'}>${l}<span class="cost">${costTxt(c)}</span></button>`).join('')+
     `<button class="btn ghost" data-a="buyDev" ${afford(p,COST.dev)&&s.deck.length?'':'disabled'}>発展カード<span class="cost">${costTxt(COST.dev)}・残${s.deck.length}</span></button><button class="btn ghost" data-a="bank">銀行・港と交易</button><button class="btn ghost" data-a="offer">プレイヤーと交易</button><button class="btn" data-a="end" style="grid-column:1/-1">ターン終了</button>`:''}
   ${myTurn&&s.phase==='main'&&s.trade?'<button class="btn ghost" data-a="cancel" style="grid-column:1/-1">交易を取り下げる</button>':''}
   ${myTurn&&s.phase==='road2'?'<button class="btn ghost" data-a="skip" style="grid-column:1/-1">残りの街道を置かない</button>':''}</div>
   <div class="lbl">銀行の資源</div><div class="note">${R.map(k=>`${RN[k]} ${s.bank[k]}`).join(' ・ ')}</div>
  </div><details class="log"><summary>行動ログ</summary><ol>${s.log.map(l=>`<li>${esc(l)}</li>`).join('')}</ol></details></section></div></div>`;
  const R_=()=>render(root,s,ctx);
  root.querySelector('.ct').onclick=e=>{const t=e.target.closest('[data-v],[data-e],[data-h],button');if(!t||t.disabled)return;
    if(t.dataset.v!=null){const v=+t.dataset.v;if(s.phase==='setup')return ctx.send({t:'sett',v});return ctx.send({t:ui.mode==='city'?'city':'sett',v})}
    if(t.dataset.e!=null){return ctx.send({t:'road',e:+t.dataset.e})}
    if(t.dataset.h!=null)return ctx.send({t:'robber',h:+t.dataset.h});
    if(t.dataset.mode){ui.mode=ui.mode===t.dataset.mode?null:t.dataset.mode;return R_()}
    if(t.dataset.dev)return devSheet(s,ctx,t.dataset.dev);
    const a=t.dataset.a;if(!a)return;if(a==='bank')return bankSheet(s,ctx,view);if(a==='offer')return offerSheet(s,ctx,view);ctx.send({t:a})};
  /* 自動で開くシート */
  const key=s.phase+':'+s.n;
  if(!s.over&&iAct&&s.phase==='discard'&&s.disc[me]&&ui.sk!==key){ui.sk=key;discardSheet(s,ctx,me)}
  else if(!s.over&&myTurn&&s.phase==='steal'&&ui.sk!==key){ui.sk=key;const vs=victims(s);ctx.openSheet(`<div class="ctsheet"><h3>誰から奪う?</h3><div class="chips">${vs.map(j=>`<button data-st="${j}" style="background:${ctx.col[j]}">${esc(s.players[j].name)}(${total(s.players[j].res)}枚)</button>`).join('')}</div></div>`);
    document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ctx.closeSheet();ctx.send({t:'steal',p:+b.dataset.st})})}
  else if(!s.over&&s.phase==='main'&&s.trade&&iAct&&me!==s.trade.from&&!s.trade.no.includes(me)&&ui.sk!==key){ui.sk=key;const t=s.trade;
    const ls=o=>R.filter(k=>o[k]).map(k=>`${RN[k]}×${o[k]}`).join('、');
    ctx.openSheet(`<div class="ctsheet"><h3>${esc(s.players[t.from].name)}からの交易</h3><p>あなたがもらう:<b>${ls(t.give)}</b><br>あなたが渡す:<b>${ls(t.get)}</b></p><div class="acts"><button class="btn ghost" id="tNo">断る</button><button class="btn" id="tOk" ${afford(p,t.get)?'':'disabled'}>受ける</button></div></div>`);
    document.getElementById('tNo').onclick=()=>{ctx.closeSheet();ctx.send({t:'resp',ok:false},me)};document.getElementById('tOk').onclick=()=>{ctx.closeSheet();ctx.send({t:'resp',ok:true},me)}}
}
function stepper(id,max){return R.map(k=>`<div class="step"><span class="rc" style="--rc:${RC[k]};padding:2px 6px;flex-direction:row;gap:4px">${resIcon(k,'ri')}<small>${RN[k]}</small></span><span class="note">${max?'持:'+max[k]:''}</span><button data-m="${id}:${k}">−</button><b id="${id}-${k}">0</b><button data-p="${id}:${k}">+</button></div>`).join('')}
function bindSteps(vals,lim,onch){document.querySelectorAll('#sheet [data-m],#sheet [data-p]').forEach(b=>b.onclick=()=>{const [id,k]=(b.dataset.m||b.dataset.p).split(':');const v=vals[id];v[k]=Math.max(0,Math.min(lim(id,k),v[k]+(b.dataset.p?1:-1)));document.getElementById(id+'-'+k).textContent=v[k];onch&&onch()})}
function discardSheet(s,ctx,i){const p=s.players[i],need=s.disc[i],vals={d:zero()};
  ctx.openSheet(`<div class="ctsheet"><h3>${need}枚捨てる</h3>${stepper('d',p.res)}<div class="acts"><button class="btn" id="dOk" disabled>捨てる(0/${need})</button></div></div>`);
  const ok=document.getElementById('dOk');bindSteps(vals,(id,k)=>p.res[k],()=>{const n=total(vals.d);ok.disabled=n!==need;ok.textContent=`捨てる(${n}/${need})`});
  ok.onclick=()=>{ctx.closeSheet();ctx.send({t:'discard',r:vals.d},i)}}
function bankSheet(s,ctx,i){const p=s.players[i];let g=null,r=null;
  const draw=()=>{ctx.openSheet(`<div class="ctsheet"><h3>銀行・港と交易</h3><div class="lbl note">渡す資源(必要枚数)</div><div class="chips">${R.map(k=>`<button data-g="${k}" class="${g===k?'on':''}" style="background:${RC[k]}" ${p.res[k]>=rate(s,i,k)?'':'disabled'}>${RN[k]} ${rate(s,i,k)}枚</button>`).join('')}</div>
    <div class="lbl note" style="margin-top:12px">もらう資源(1枚)</div><div class="chips">${R.map(k=>`<button data-r="${k}" class="${r===k?'on':''}" style="background:${RC[k]}" ${s.bank[k]&&k!==g?'':'disabled'}>${RN[k]}</button>`).join('')}</div>
    <div class="acts"><button class="btn ghost" id="bX">閉じる</button><button class="btn" id="bOk" ${g&&r&&g!==r?'':'disabled'}>交換する</button></div></div>`);
    document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;if(r===g)r=null;draw()});document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{r=b.dataset.r;draw()});
    document.getElementById('bX').onclick=ctx.closeSheet;document.getElementById('bOk').onclick=()=>{ctx.closeSheet();ctx.send({t:'bank',give:g,get:r})}};draw()}
function offerSheet(s,ctx,i){const p=s.players[i],vals={g:zero(),r:zero()};
  ctx.openSheet(`<div class="ctsheet"><h3>プレイヤーと交易</h3><div class="note">全員に提案し、最初に受けた人と成立します</div><div class="lbl note">渡す</div>${stepper('g',p.res)}<div class="lbl note">欲しい</div>${stepper('r')}<div class="acts"><button class="btn ghost" id="oX">閉じる</button><button class="btn" id="oOk">提案する</button></div></div>`);
  bindSteps(vals,(id,k)=>id==='g'?p.res[k]:9);document.getElementById('oX').onclick=ctx.closeSheet;document.getElementById('oOk').onclick=()=>{ctx.closeSheet();ctx.send({t:'offer',give:vals.g,get:vals.r})}}
function devSheet(s,ctx,k){if(k==='K'||k==='R'){return ctx.send({t:'dev',k})}
  let a=null,b=null;const draw=()=>{ctx.openSheet(`<div class="ctsheet"><h3>${DEVN[k]}</h3><div class="note">${k==='Y'?'銀行から好きな資源を2枚(同じでも可)':'1種類を選ぶと、他の全員からその資源をすべてもらえます'}</div>
    <div class="chips" style="margin-top:10px">${R.map(r=>`<button data-x="${r}" class="${a===r||b===r?'on':''}" style="background:${RC[r]}">${RN[r]}${k==='Y'&&a===r&&b===r?'×2':''}</button>`).join('')}</div>
    <div class="acts"><button class="btn ghost" id="dX">閉じる</button><button class="btn" id="dOk" ${k==='Y'?(a&&b?'':'disabled'):(a?'':'disabled')}>使う</button></div></div>`);
    document.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{const r=x.dataset.x;if(k==='M'){a=r}else{if(!a)a=r;else if(!b)b=r;else{a=r;b=null}}draw()});
    document.getElementById('dX').onclick=ctx.closeSheet;document.getElementById('dOk').onclick=()=>{ctx.closeSheet();ctx.send(k==='Y'?{t:'dev',k,a,b}:{t:'dev',k,r:a})}};draw()}

G.catan={id:'catan',name:'開拓の島',tag:'資源を集めて交易し、街道と街を広げて10点を目指す。3〜4人・約60分(カタン風・基本ルール)',min:3,max:4,
  settings:[['cpu','CPUの強さ',[['easy','弱い'],['normal','ふつう'],['hard','強い']]],['target','勝利点',[8,10,12]],['discardOver','7で捨てる手札の基準(超えたら)',[7,8,9]]],
  defaults:DEF,setup,actors,apply,ai,render,aiFallback:(s,seat)=>s.phase==='main'&&seat===s.turn?{t:'end'}:null,
  artSvg:'<svg viewBox="0 0 300 110" style="width:100%;height:100%">'+[[60,55,'#2f6b35'],[120,55,'#e3bf3c'],[180,55,'#b9572a'],[240,55,'#7e8590'],[90,10,'#86bf4f'],[150,10,'#2f6b35'],[210,10,'#e3bf3c'],[90,100,'#7e8590'],[150,100,'#86bf4f'],[210,100,'#b9572a']].map(([x,y,c])=>`<polygon transform="translate(${x},${y})" points="0,-34 29,-17 29,17 0,34 -29,17 -29,-17" fill="${c}" stroke="#f3e2bd" stroke-width="3"/>`).join('')+'</svg>',
  _test:{HF,VERTS,EDGES,HEX,vpOf,longestFor,total,PERIM}};
})(typeof window!=='undefined'?(window.GAMES=window.GAMES||{}):(globalThis.GAMES=globalThis.GAMES||{}));
