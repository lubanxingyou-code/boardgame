/* ジェム商会(スプレンダー風) */
(function(G){
const DEF={cpu:'normal',target:15,hand:10,resv:3,take2:4,nobleP:3,extraNobles:1};
const TOK={2:4,3:5,4:7},GOLD=5;
const C=['w','b','g','r','k'],ALL=[...C,'y'];
const CN={w:'ダイヤ',b:'サファイア',g:'エメラルド',r:'ルビー',k:'オニキス',y:'金'};
const rot=(c,i)=>C[(C.indexOf(c)+i)%5];
/* 公式の開発カード90枚:[レベル(0-2),ボーナス色,点数,コスト] */
const DATA=[[0,"w",0,{"b":2,"g":2,"k":1}],[0,"w",0,{"r":2,"k":1}],[0,"w",0,{"b":1,"g":1,"r":1,"k":1}],[0,"w",0,{"b":2,"k":2}],[0,"w",0,{"b":1,"g":2,"r":1,"k":1}],[0,"w",0,{"b":3}],[0,"w",0,{"w":3,"b":1,"k":1}],[0,"w",1,{"g":4}],[0,"b",0,{"b":1,"g":3,"r":1}],[0,"b",0,{"w":1,"g":1,"r":1,"k":1}],[0,"b",0,{"k":3}],[0,"b",0,{"w":1,"g":1,"r":2,"k":1}],[0,"b",0,{"w":1,"k":2}],[0,"b",0,{"g":2,"k":2}],[0,"b",0,{"w":1,"g":2,"r":2}],[0,"b",1,{"r":4}],[0,"g",0,{"w":2,"b":1}],[0,"g",0,{"b":1,"r":2,"k":2}],[0,"g",0,{"r":3}],[0,"g",0,{"w":1,"b":1,"r":1,"k":1}],[0,"g",0,{"b":2,"r":2}],[0,"g",0,{"w":1,"b":3,"g":1}],[0,"g",0,{"w":1,"b":1,"r":1,"k":2}],[0,"g",1,{"k":4}],[0,"r",0,{"w":3}],[0,"r",0,{"w":1,"b":1,"g":1,"k":1}],[0,"r",0,{"w":2,"r":2}],[0,"r",0,{"b":2,"g":1}],[0,"r",0,{"w":1,"r":1,"k":3}],[0,"r",0,{"w":2,"b":1,"g":1,"k":1}],[0,"r",0,{"w":2,"g":1,"k":2}],[0,"r",1,{"w":4}],[0,"k",0,{"w":2,"b":2,"r":1}],[0,"k",0,{"g":2,"r":1}],[0,"k",0,{"g":1,"r":3,"k":1}],[0,"k",0,{"w":2,"g":2}],[0,"k",0,{"w":1,"b":1,"g":1,"r":1}],[0,"k",0,{"w":1,"b":2,"g":1,"r":1}],[0,"k",0,{"g":3}],[0,"k",1,{"b":4}],[1,"w",1,{"w":2,"b":3,"r":3}],[1,"w",1,{"g":3,"r":2,"k":2}],[1,"w",2,{"r":5}],[1,"w",2,{"r":5,"k":3}],[1,"w",2,{"g":1,"r":4,"k":2}],[1,"w",3,{"w":6}],[1,"b",1,{"b":2,"g":3,"k":3}],[1,"b",1,{"b":2,"g":2,"r":3}],[1,"b",2,{"w":2,"r":1,"k":4}],[1,"b",2,{"w":5,"b":3}],[1,"b",2,{"b":5}],[1,"b",3,{"b":6}],[1,"g",1,{"w":2,"b":3,"k":2}],[1,"g",1,{"w":3,"g":2,"r":3}],[1,"g",2,{"g":5}],[1,"g",2,{"w":4,"b":2,"k":1}],[1,"g",2,{"b":5,"g":3}],[1,"g",3,{"g":6}],[1,"r",1,{"w":2,"r":2,"k":3}],[1,"r",1,{"b":3,"r":2,"k":3}],[1,"r",2,{"w":1,"b":4,"g":2}],[1,"r",2,{"k":5}],[1,"r",2,{"w":3,"k":5}],[1,"r",3,{"r":6}],[1,"k",1,{"w":3,"b":2,"g":2}],[1,"k",1,{"w":3,"g":3,"k":2}],[1,"k",2,{"g":5,"r":3}],[1,"k",2,{"b":1,"g":4,"r":2}],[1,"k",2,{"w":5}],[1,"k",3,{"k":6}],[2,"w",3,{"b":3,"g":3,"r":5,"k":3}],[2,"w",4,{"k":7}],[2,"w",4,{"w":3,"r":3,"k":6}],[2,"w",5,{"w":3,"k":7}],[2,"b",3,{"w":3,"g":3,"r":3,"k":5}],[2,"b",4,{"w":6,"b":3,"k":3}],[2,"b",4,{"w":7}],[2,"b",5,{"w":7,"b":3}],[2,"g",3,{"w":5,"b":3,"r":3,"k":3}],[2,"g",4,{"b":7}],[2,"g",4,{"w":3,"b":6,"g":3}],[2,"g",5,{"b":7,"g":3}],[2,"r",3,{"w":3,"b":5,"g":3,"k":3}],[2,"r",4,{"g":7}],[2,"r",4,{"b":3,"g":6,"r":3}],[2,"r",5,{"g":7,"r":3}],[2,"k",3,{"w":3,"b":3,"g":5,"r":3}],[2,"k",4,{"g":3,"r":6,"k":3}],[2,"k",4,{"r":7}],[2,"k",5,{"r":7,"k":3}]];
const CARDS=DATA.map(([t,c,p,cost],id)=>({id,t,c,p,cost}));
/* 貴族10枚:隣り合う2色×4、隣り合う3色×3(各3点) */
const NOBLES=[];C.forEach(c=>{NOBLES.push({id:NOBLES.length,req:{[c]:4,[rot(c,1)]:4}});NOBLES.push({id:NOBLES.length,req:{[c]:3,[rot(c,1)]:3,[rot(c,2)]:3}})});

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const emptyTok=()=>({w:0,b:0,g:0,r:0,k:0,y:0});
function setup(pl,set){set={...DEF,...set};const n=pl.length,bank={};C.forEach(c=>bank[c]=TOK[n]);bank.y=GOLD;
  const decks=[0,1,2].map(t=>shuffle(CARDS.filter(x=>x.t===t).map(x=>x.id)));
  const board=decks.map(d=>d.splice(0,4));
  const nobles=shuffle(NOBLES.map(x=>x.id)).slice(0,n+set.extraNobles);
  return{bank,decks,board,nobles,players:pl.map(p=>({id:p.id,name:p.name,cpu:!!p.cpu,tok:emptyTok(),cards:[],res:[],nob:[]})),turn:0,first:0,final:false,pending:null,log:['ゲーム開始'],over:false,rank:null,set}}
const bonus=p=>{const b={w:0,b:0,g:0,r:0,k:0};p.cards.forEach(id=>b[CARDS[id].c]++);return b};
const pts=(p,s)=>p.cards.reduce((a,id)=>a+CARDS[id].p,0)+p.nob.length*s.set.nobleP;
const tsum=t=>ALL.reduce((a,c)=>a+t[c],0);
const cur=s=>s.players[s.turn];
const log=(s,m)=>{s.log=[m,...s.log].slice(0,40)};
function payPlan(p,k){const b=bonus(p),pay={};let gold=0;for(const c of C){const need=Math.max(0,(k.cost[c]||0)-b[c]);const use=Math.min(need,p.tok[c]);pay[c]=use;gold+=need-use}pay.y=gold;return gold<=p.tok.y?pay:null}
/* 公式:異なる3色。残り色が3未満なら取れるだけ。同色2枚は山が4枚以上のとき */
function takeErr(s,sel){if(!sel||!sel.length)return'宝石を選んでください';if(sel.some(c=>!C.includes(c)))return'その宝石は取れません';const u=new Set(sel);
  if(sel.length===2&&u.size===1)return s.bank[sel[0]]>=s.set.take2?'':`同じ色2枚は、山に${s.set.take2}枚以上あるときだけ`;
  if(u.size!==sel.length)return'同じ色は2枚取りのときだけ';
  if(sel.length>3)return'最大3色まで';
  if(sel.some(c=>s.bank[c]<1))return'在庫がありません';
  const avail=C.filter(c=>s.bank[c]>0).length;
  if(sel.length<Math.min(3,avail))return'違う色を3つ選んでください';return''}
function srcCard(s,src){const [k,a,b]=String(src).split(':');const p=cur(s);if(k==='b')return s.board[+a]?.[+b]??null;if(k==='r')return p.res[+a]?p.res[+a].id:null;if(k==='d')return s.decks[+a]?.[0]??null;return null}
function refill(s,t,i){s.board[t][i]=s.decks[t].length?s.decks[t].shift():null}
function canReserve(s,p){return p.res.length<s.set.resv}
function legalTakes(s){const av=C.filter(c=>s.bank[c]>0),out=[];const need=Math.min(3,av.length);
  const rec=(i,acc)=>{if(acc.length===need){out.push(acc.slice());return}for(let j=i;j<av.length;j++){acc.push(av[j]);rec(j+1,acc);acc.pop()}};if(need>0)rec(0,[]);
  C.forEach(c=>{if(s.bank[c]>=s.set.take2)out.push([c,c])});return out}
function anyLegal(s){const p=cur(s);if(legalTakes(s).length)return true;if(canReserve(s,p)&&(s.board.some(r=>r.some(x=>x!=null))||s.decks.some(d=>d.length)))return true;
  const ids=[...s.board.flat().filter(x=>x!=null),...p.res.map(r=>r.id)];return ids.some(id=>payPlan(p,CARDS[id]))}
function after(s){const p=cur(s),over=tsum(p.tok)-s.set.hand;if(over>0){s.pending={t:'discard',n:over};return}nobleStep(s)}
function nobleStep(s){const p=cur(s),b=bonus(p);const ok=s.nobles.filter(id=>C.every(c=>b[c]>=(NOBLES[id].req[c]||0)));
  if(ok.length>1){s.pending={t:'noble',opts:ok};return}if(ok.length===1)takeNoble(s,ok[0]);endTurn(s)}
function takeNoble(s,id){const p=cur(s);s.nobles=s.nobles.filter(x=>x!==id);p.nob.push(id);log(s,`${p.name}:貴族が訪問(+${s.set.nobleP}点)`)}
function endTurn(s){const p=cur(s);s.pending=null;
  if(pts(p,s)>=s.set.target&&!s.final){s.final=true;log(s,`${p.name}が${s.set.target}点に到達。このラウンドで終了`)}
  s.turn=(s.turn+1)%s.players.length;
  if(s.final&&s.turn===s.first){s.over=true;s.rank=s.players.map((q,i)=>({i,pt:pts(q,s),n:q.cards.length})).sort((a,b)=>b.pt-a.pt||a.n-b.n).map(r=>({i:r.i,score:`${r.pt}点・カード${r.n}枚`}));log(s,'ゲーム終了')}}
function apply(s,seat,a){if(s.over)return'ゲームは終了しています';if(seat!==s.turn)return'あなたの番ではありません';const p=cur(s);
  if(s.pending){
    if(s.pending.t==='discard'){if(a.t!=='disc')return'先に宝石を戻してください';const c=a.c;if(!ALL.includes(c)||p.tok[c]<1)return'戻せません';p.tok[c]--;s.bank[c]++;
      if(--s.pending.n<=0){s.pending=null;log(s,`${p.name}:宝石を上限まで戻した`);nobleStep(s)}return''}
    if(s.pending.t==='noble'){if(a.t!=='noble'||!s.pending.opts.includes(a.id))return'貴族を選んでください';takeNoble(s,a.id);endTurn(s);return''}}
  if(a.t==='take'){const e=takeErr(s,a.c);if(e)return e;a.c.forEach(c=>{s.bank[c]--;p.tok[c]++});log(s,`${p.name}:${a.c.map(c=>CN[c]).join('・')}を取った`);after(s);return''}
  if(a.t==='buy'){const id=srcCard(s,a.src);if(id==null||a.src[0]==='d')return'カードがありません';const k=CARDS[id],pay=payPlan(p,k);if(!pay)return'宝石が足りません';
    ALL.forEach(c=>{p.tok[c]-=pay[c];s.bank[c]+=pay[c]});p.cards.push(id);const [kd,x,y]=a.src.split(':');if(kd==='b')refill(s,+x,+y);else p.res.splice(+x,1);
    log(s,`${p.name}:${CN[k.c]}のカード${k.p?`(${k.p}点)`:''}を購入`);after(s);return''}
  if(a.t==='res'){if(!canReserve(s,p))return`予約は${s.set.resv}枚まで`;const [kd,x,y]=String(a.src).split(':');let id;
    if(kd==='b'){id=s.board[+x]?.[+y];if(id==null)return'カードがありません';refill(s,+x,+y);p.res.push({id,hidden:false})}
    else if(kd==='d'){if(!s.decks[+x]||!s.decks[+x].length)return'山札がありません';id=s.decks[+x].shift();p.res.push({id,hidden:true})}else return'予約できません';
    let g='';if(s.bank.y>0){s.bank.y--;p.tok.y++;g='(金+1)'}log(s,`${p.name}:カードを予約${g}`);after(s);return''}
  if(a.t==='pass'){if(anyLegal(s))return'できる行動があります';log(s,`${p.name}:パス`);endTurn(s);return''}
  return'不明な行動'}
const actors=s=>s.over?[]:[s.turn];

/* ===== CPU ===== */
function aiNormal(s,seat){const p=s.players[seat],b=bonus(p);
  if(s.pending){if(s.pending.t==='noble')return{t:'noble',id:s.pending.opts[0]};
    const tgt=target(s,p);const need=tgt?needOf(p,CARDS[tgt.id]):{};const c=ALL.filter(c=>p.tok[c]>0).sort((x,y)=>((need[x]||0)-(p.tok[x]))-((need[y]||0)-(p.tok[y]))||(x==='y')-(y==='y'))[0];return{t:'disc',c}}
  const cands=[];s.board.forEach((r,t)=>r.forEach((id,i)=>{if(id!=null)cands.push({id,src:`b:${t}:${i}`})}));p.res.forEach((r,i)=>cands.push({id:r.id,src:`r:${i}`}));
  const val=id=>{const k=CARDS[id];let v=k.p*4+1;s.nobles.forEach(n=>{const q=NOBLES[n].req[k.c]||0;if(q&&b[k.c]<q)v+=1.5});const tot=Object.values(k.cost).reduce((a,x)=>a+x,0);return v-tot*.15+(pts(p,s)+k.p>=s.set.target?50:0)};
  const buy=cands.filter(c=>payPlan(p,CARDS[c.id])).sort((x,y)=>val(y.id)-val(x.id));
  if(buy.length&&(CARDS[buy[0].id].p>0||p.cards.length<8||val(buy[0].id)>1.2))return{t:'buy',src:buy[0].src};
  const tgt=target(s,p);
  if(tgt){const need=needOf(p,CARDS[tgt.id]);const miss=C.filter(c=>need[c]>0).sort((x,y)=>need[y]-need[x]);
    const roomTok=s.set.hand-tsum(p.tok);
    if(miss.length===1&&need[miss[0]]>=2&&s.bank[miss[0]]>=s.set.take2&&roomTok>=2)return{t:'take',c:[miss[0],miss[0]]};
    const av=C.filter(c=>s.bank[c]>0);const n=Math.min(3,av.length);
    if(n>0&&roomTok>=1){const pick=miss.filter(c=>s.bank[c]>0).slice(0,n);const rest=av.filter(c=>!pick.includes(c)).sort((x,y)=>(p.tok[x]+b[x])-(p.tok[y]+b[y]));while(pick.length<n)pick.push(rest.shift());
      if(!takeErr(s,pick))return{t:'take',c:pick}}
    if(canReserve(s,p)&&tgt.src[0]==='b')return{t:'res',src:tgt.src}}
  const lt=legalTakes(s);if(lt.length&&tsum(p.tok)<s.set.hand)return{t:'take',c:lt[0]};
  if(canReserve(s,p)){const t=[2,1,0].find(t=>s.decks[t].length);if(t!=null)return{t:'res',src:`d:${t}`};const bc=cands.find(c=>c.src[0]==='b');if(bc)return{t:'res',src:bc.src}}
  if(buy.length)return{t:'buy',src:buy[0].src};if(lt.length)return{t:'take',c:lt[0]};return{t:'pass'}}

function legalActions(s){const p=cur(s),out=legalTakes(s).map(c=>({t:'take',c}));
  s.board.forEach((r,t)=>r.forEach((id,i)=>{if(id==null)return;if(payPlan(p,CARDS[id]))out.push({t:'buy',src:`b:${t}:${i}`});if(canReserve(s,p))out.push({t:'res',src:`b:${t}:${i}`})}));
  p.res.forEach((r,i)=>{if(payPlan(p,CARDS[r.id]))out.push({t:'buy',src:`r:${i}`})});
  if(canReserve(s,p))[0,1,2].forEach(t=>{if(s.decks[t].length)out.push({t:'res',src:`d:${t}`})});return out}
const W={bon:3,tok:.2,gold:.5,nob:7,fut:2,res:2.5};
function evalP(s,i){const p=s.players[i],b=bonus(p);let v=pts(p,s)*10;
  C.forEach(c=>{v+=Math.min(b[c],4)*W.bon+Math.max(0,b[c]-4)*W.bon*.35});
  v+=C.reduce((a,c)=>a+p.tok[c],0)*W.tok+p.tok.y*W.gold;
  s.nobles.forEach(id=>{const rq=NOBLES[id].req;let have=0,need=0;C.forEach(c=>{if(rq[c]){need+=rq[c];have+=Math.min(b[c],rq[c])}});v+=Math.pow(have/need,2)*W.nob});
  const cand=[...s.board.flat().filter(x=>x!=null),...p.res.map(r=>r.id)].map(id=>{const k=CARDS[id];let miss=0;C.forEach(c=>miss+=Math.max(0,(k.cost[c]||0)-b[c]-p.tok[c]));miss=Math.max(0,miss-p.tok.y);return(k.p*3+1.5)/Math.pow(1+miss,1.4)}).sort((x,y)=>y-x);
  v+=((cand[0]||0)*1+(cand[1]||0)*.5+(cand[2]||0)*.25)*W.fut;
  if(pts(p,s)>=s.set.target)v+=200;return v}
function settle(s,i){let g=0;while(s.pending&&g++<20){if(s.pending.t==='noble'){const opts=s.pending.opts;apply(s,i,{t:'noble',id:opts[0]});continue}
  const p=s.players[i];let best=null,bv=-1e9;ALL.forEach(c=>{if(!p.tok[c])return;const t=structuredClone(s);apply(t,i,{t:'disc',c});const v=t.over?evalP(t,i):evalP(t,i);if(v>bv){bv=v;best=c}});apply(s,i,{t:'disc',c:best})}}
function aiHard(s,seat){if(s.pending)return aiNormal(s,seat);const acts=legalActions(s);if(!acts.length)return{t:'pass'};
  /* 相手が次の手番で勝てるカードがあれば予約で妨害 */
  const p=s.players[seat];
  if(canReserve(s,p)){for(let j=0;j<s.players.length;j++){if(j===seat)continue;const q=s.players[j];
    for(let t=0;t<3;t++)for(let i=0;i<4;i++){const id=s.board[t][i];if(id==null)continue;const k=CARDS[id];if(payPlan(q,k)&&pts(q,s)+k.p+3>=s.set.target&&!payPlan(p,k))return{t:'res',src:`b:${t}:${i}`}}}}
  /* 候補手ごとに、山札を混ぜ直した仮想対局を最後まで打ってみて勝率の高い手を選ぶ */
  const cands=acts.filter(a=>!(a.t==='res'&&a.src[0]==='d')).map(a=>{const t=structuredClone(s);if(apply(t,seat,a))return null;settle(t,seat);return{a,t,v:evalP(t,seat)+(a.t==='buy'?2:0)}}).filter(Boolean).sort((x,y)=>y.v-x.v).slice(0,10);
  const N=s.players.length>2?16:24;let best=null,bv=-1;
  for(const c of cands){let w=0;for(let k=0;k<N;k++){const t=structuredClone(c.t);t.decks.forEach(d=>shuffle(d));w+=rollout(t,seat)}const v=w/N+c.v*.002;if(v>bv){bv=v;best=c.a}}
  return best||aiNormal(s,seat)}
function rollout(t,seat){let g=0;while(!t.over&&g++<400){const i=t.turn;let a=aiNormal(t,i);if(apply(t,i,a)){if(apply(t,i,{t:'pass'}))return 0}}
  if(!t.over)return 0;const r=t.rank;return r[0].i===seat?1:(r.length>2&&r[1].i===seat?.25:0)}
function aiEasy(s,seat){const p=s.players[seat];
  if(s.pending){if(s.pending.t==='noble')return{t:'noble',id:s.pending.opts[0]};const cs=ALL.filter(c=>p.tok[c]>0);return{t:'disc',c:cs[Math.floor(Math.random()*cs.length)]}}
  const acts=legalActions(s).filter(a=>a.t!=='res');const buys=acts.filter(a=>a.t==='buy');
  if(buys.length&&Math.random()<.7)return buys[Math.floor(Math.random()*buys.length)];
  if(Math.random()<.5&&acts.length)return acts[Math.floor(Math.random()*acts.length)];return aiNormal(s,seat)}
function ai(s,seat){const lv=s.set.cpu||'normal';return lv==='hard'?aiHard(s,seat):lv==='easy'?aiEasy(s,seat):aiNormal(s,seat)}
function needOf(p,k){const b=bonus(p),n={};C.forEach(c=>n[c]=Math.max(0,(k.cost[c]||0)-b[c]-p.tok[c]));return n}
function target(s,p){const cands=[];s.board.forEach((r,t)=>r.forEach((id,i)=>{if(id!=null)cands.push({id,src:`b:${t}:${i}`})}));p.res.forEach((r,i)=>cands.push({id:r.id,src:`r:${i}`}));
  let best=null,bv=-1e9;for(const c of cands){const k=CARDS[c.id],n=needOf(p,k);const miss=Object.values(n).reduce((a,x)=>a+x,0)-p.tok.y;const v=k.p*1.6+(c.src[0]==='r'?1:0)-Math.max(0,miss)*1.0-(p.cards.length<6?k.t*1.5:0);if(v>bv){bv=v;best=c}}return best}

/* ===== 描画 ===== */
/* ===== 描画(豪華版) ===== */
const GCOL={w:['#ffffff','#dfe8f2','#9fb0c6','#6f7f96'],b:['#9cc8ff','#3a78e6','#15398c','#0b2357'],g:['#8ff0c0','#1aa86a','#0a5a35','#053620'],r:['#ffb0b8','#e0384a','#8a1020','#4e0610'],k:['#9b94a6','#4a4452','#1c1920','#0a090c'],y:['#fff4b8','#f0c04a','#a8730f','#5e3e06']};
const CHIP={w:'#ece8df',b:'#1f50b8',g:'#0f7a48',r:'#a91f2d',k:'#2a2530',y:'#c99419'};
const pt=(n,r,rot,cx=16,cy=16,sy=1)=>Array.from({length:n},(_,k)=>{const a=(rot+360/n*k)*Math.PI/180;return[+(cx+Math.cos(a)*r).toFixed(2),+(cy+Math.sin(a)*r*sy).toFixed(2)]});
const P=a=>a.map(p=>p.join(',')).join(' ');
/* ===== 立体宝石:カット面ごとに光源(左上)からの明暗をつける ===== */
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,'0')).join('')};
const shadeOf=(c,b)=>{const g=GCOL[c];if(c==='w')b=b*.8;return b<.5?mixc(g[3],g[1],b*2):b<.85?mixc(g[1],g[0],(b-.5)/.35):mixc(g[0],'#ffffff',(b-.85)/.15*.8)};
const LX=-.55,LY=-.83;
const facetB=(pts,cx=16,cy=16,boost=0)=>{let x=0,y=0;pts.forEach(p=>{x+=p[0];y+=p[1]});x=x/pts.length-cx;y=y/pts.length-cy;const L=Math.hypot(x,y)||1;return Math.max(0,Math.min(1,.5+.48*(x/L*LX+y/L*LY)+boost))};
const poly=(pts,fill,extra='')=>`<polygon points="${P(pts)}" fill="${fill}" ${extra}/>`;
function brilliant(c,n,sy=1,rot=0){const T=pt(n,6.2,rot,16,16,sy),S=pt(n,10.2,rot+180/n,16,16,sy),G=pt(n*2,14,rot,16,16,sy);let o='';
  o+=poly(G,shadeOf(c,.18),`stroke="${GCOL[c][3]}" stroke-width=".9"`);
  for(let k=0;k<n;k++){const a=T[k],b=T[(k+1)%n],sp=S[k],g0=G[2*k],g1=G[2*k+1],g2=G[(2*k+2)%(2*n)],spPrev=S[(k-1+n)%n];
    o+=poly([a,sp,b],shadeOf(c,facetB([a,sp,b],16,16,.12)));
    o+=poly([a,spPrev,g0,sp],shadeOf(c,facetB([a,g0],16,16,k%2?-.08:.06)));
    o+=poly([sp,g0,g1],shadeOf(c,facetB([sp,g0,g1],16,16,-.05)));o+=poly([sp,g1,g2],shadeOf(c,facetB([sp,g1,g2],16,16,.04)))}
  o+=`<polygon points="${P(T)}" fill="url(#tb-${c})" stroke="${GCOL[c][0]}" stroke-width=".35"/>`;
  o+=`<path d="${G.map((p,k)=>(k?'L':'M')+p.join(' ')).join('')}Z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".4"/>`;return o}
function stepCut(c){const R=(w,h)=>{const x=16-w/2,y=16-h/2,k=Math.min(w,h)*.22;return[[x+k,y],[x+w-k,y],[x+w,y+k],[x+w,y+h-k],[x+w-k,y+h],[x+k,y+h],[x,y+h-k],[x,y+k]]};
  const rs=[R(28,22),R(23,17),R(18,12.5),R(12.5,8)];let o=poly(rs[0],shadeOf(c,.2),`stroke="${GCOL[c][3]}" stroke-width=".9"`);
  for(let s=0;s<3;s++){const A=rs[s],B=rs[s+1];for(let k=0;k<8;k++){const q=[A[k],A[(k+1)%8],B[(k+1)%8],B[k]];o+=poly(q,shadeOf(c,facetB(q,16,16,(s===1?.1:0)-(s===2?.06:0))),`stroke="${GCOL[c][0]}" stroke-opacity=".25" stroke-width=".25"`)}}
  return o+`<polygon points="${P(rs[3])}" fill="url(#tb-${c})"/><path d="M${rs[3][0].join(' ')}L${rs[3][4].join(' ')}" stroke="#fff" stroke-opacity=".25" stroke-width=".4"/>`}
function heartCut(c){const H=t=>{const x=16*Math.pow(Math.sin(t),3),y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));return[x,y]};
  const N=28,O=[],I=[];for(let k=0;k<N;k++){const [x,y]=H(k/N*Math.PI*2);O.push([+(16+x*.84).toFixed(2),+(15.4+y*.84).toFixed(2)]);I.push([+(16+x*.4).toFixed(2),+(14.6+y*.4).toFixed(2)])}
  let o=poly(O,shadeOf(c,.18),`stroke="${GCOL[c][3]}" stroke-width=".9"`);
  for(let k=0;k<N;k++){const q=[O[k],O[(k+1)%N],I[(k+1)%N],I[k]];o+=poly(q,shadeOf(c,facetB(q,16,15,k%2?-.07:.07)))}
  return o+`<polygon points="${P(I)}" fill="url(#tb-${c})"/>`+[0,7,14,21].map(k=>`<path d="M${I[k].join(' ')}L${O[k].join(' ')}" stroke="#fff" stroke-opacity=".25" stroke-width=".35"/>`).join('')}
function cabochon(){return`<ellipse cx="16" cy="28.4" rx="10" ry="1.6" fill="#000" opacity=".25"/><circle cx="16" cy="16" r="13.2" fill="url(#gr-k)" stroke="#000" stroke-width=".9"/><circle cx="16" cy="16" r="12.4" fill="none" stroke="#9b94a6" stroke-opacity=".5" stroke-width=".6"/><path d="M6.5 19a10 10 0 0 0 19 0" fill="none" stroke="#c9c2d6" stroke-opacity=".35" stroke-width="1.3"/><ellipse cx="11.2" cy="10.2" rx="5.6" ry="3" fill="#fff" opacity=".55" transform="rotate(-35 11.2 10.2)"/><circle cx="19.5" cy="8.6" r="1.1" fill="#fff" opacity=".7"/>`}
function goldCoin(){const reed=Array.from({length:36},(_,k)=>`<rect x="15.6" y="2" width=".8" height="2.1" fill="#8a5d12" transform="rotate(${k*10} 16 16)"/>`).join('');
  return`<circle cx="16" cy="16" r="14" fill="url(#gg-y)" stroke="#5e3e06" stroke-width=".8"/>${reed}<circle cx="16" cy="16" r="11.2" fill="url(#cg2)" stroke="#fff3b8" stroke-width=".6"/><g transform="translate(0 .6)"><path d="M9.4 20.5 8.4 11.8l4.1 3.4L16 9.4l3.5 5.8 4.1-3.4-1 8.7Z" fill="#8a5d12" transform="translate(.5 .6)"/><path d="M9.4 20.5 8.4 11.8l4.1 3.4L16 9.4l3.5 5.8 4.1-3.4-1 8.7Z" fill="url(#cr)" stroke="#a8730f" stroke-width=".5"/><circle cx="16" cy="9.4" r="1.1" fill="#e0384a"/><path d="M9.6 22h12.8" stroke="url(#cr)" stroke-width="1.6"/></g><ellipse cx="11" cy="9" rx="5" ry="2.2" fill="#fff" opacity=".35" transform="rotate(-35 11 9)"/>`}
const GLINT='<g class="gl"><path d="M8.2 5.2 9 7.6 11.4 8.4 9 9.2 8.2 11.6 7.4 9.2 5 8.4 7.4 7.6Z" fill="#fff"/><circle cx="23.5" cy="21.5" r=".7" fill="#fff" opacity=".8"/></g>';
function gemSymbols(){const sym=(c,body,gl=true)=>`<symbol id="gm-${c}" viewBox="-1 -1 34 34">${body}${gl?GLINT:''}</symbol>`;
  const o=[sym('w',brilliant('w',8)),sym('b',brilliant('b',10,.8,0)),sym('g',stepCut('g')),sym('r',heartCut('r')),sym('k',cabochon(),false),sym('y',goldCoin(),false)];
  const lg=ALL.map(c=>`<linearGradient id="gg-${c}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GCOL[c][0]}"/><stop offset=".45" stop-color="${GCOL[c][1]}"/><stop offset="1" stop-color="${GCOL[c][2]}"/></linearGradient><radialGradient id="tb-${c}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="${GCOL[c][0]}"/><stop offset="1" stop-color="${GCOL[c][1]}"/></radialGradient><radialGradient id="ch-${c}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${CHIP[c]}" stop-opacity=".75"/><stop offset=".6" stop-color="${CHIP[c]}"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>`).join('');
  return`<svg id="gm-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${lg}<radialGradient id="gr-k" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#8d859a"/><stop offset=".45" stop-color="#2e2934"/><stop offset="1" stop-color="#040305"/></radialGradient><radialGradient id="cg2" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff4b8"/><stop offset=".6" stop-color="#e3ad35"/><stop offset="1" stop-color="#a8730f"/></radialGradient><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#f4cf5a"/><stop offset="1" stop-color="#b8861c"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#d4a238"/><stop offset="1" stop-color="#8a5d12"/></linearGradient></defs>${o.join('')}</svg>`}

const gem=(c,cls='')=>`<svg class="gem ${c} ${cls}" viewBox="0 0 32 32"><use href="#gm-${c}"/></svg>`;
function chip(c,cls=''){const inl=Array.from({length:8},(_,k)=>`<rect x="29" y="2.5" width="6" height="9" rx="1.5" transform="rotate(${k*45} 32 32)" fill="${c==='w'?'#b8863a':'#fff'}" opacity=".9"/>`).join('');
  return`<svg class="chip ${cls}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="url(#ch-${c})" stroke="#0008" stroke-width="1.5"/>${inl}<circle cx="32" cy="32" r="20.5" fill="${CHIP[c]}" stroke="url(#gold)" stroke-width="2.2"/><circle cx="32" cy="32" r="17.5" fill="#00000026"/><use href="#gm-${c}" x="18" y="18" width="28" height="28"/></svg>`}
const stackShadow=n=>{const d=Math.min(n,7);return Array.from({length:d},(_,k)=>`0 ${(k+1)*2.2}px 0 -1px #0009`).join(',')+(d?',':'')+'0 '+(d*2.2+6)+'px 12px #000a'};
/* ===== カードの背景:カードごとに違う景色を、番号を種にして描き分ける ===== */
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TOD=[{top:'#f4a98a',bot:'#fff0d6',sun:'#ffd27a',dark:0},{top:'#8ccbf2',bot:'#f2faff',sun:'#fff2b0',dark:0},{top:'#5a3f7a',mid:'#ee8a6a',bot:'#ffd79c',sun:'#ffb36a',dark:.3},{top:'#0f1638',bot:'#34477e',sun:'#f4f0d8',dark:1}];
const f1=v=>+v.toFixed(1);
const ARTC={};
function artFor(id){if(ARTC[id])return ARTC[id];const k=CARDS[id],r=rng(id*7919+13),R=(a,b)=>a+r()*(b-a),pick=a=>a[Math.floor(r()*a.length)];
  const g=GCOL[k.c],A=g[1],D=g[2],Lt=g[0],tod=TOD[Math.floor(r()*4)],night=tod.dark===1,sid='sk'+id;
  const haze=(c,t)=>mixc(c,tod.bot,t);
  let o=`<defs><linearGradient id="${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tod.top}"/>${tod.mid?`<stop offset=".55" stop-color="${tod.mid}"/>`:''}<stop offset="1" stop-color="${tod.bot}"/></linearGradient></defs><rect width="100" height="70" fill="url(#${sid})"/>`;
  /* 空:星・月・太陽・雲・鳥 */
  if(night){for(let i=0;i<18;i++)o+=`<circle cx="${f1(R(2,98))}" cy="${f1(R(2,34))}" r="${f1(R(.25,.8))}" fill="#fff" opacity="${f1(R(.4,1))}"/>`;const mx=R(60,90),my=R(9,18);o+=`<circle cx="${f1(mx)}" cy="${f1(my)}" r="6" fill="#f4f0d8"/><circle cx="${f1(mx+3)}" cy="${f1(my-2)}" r="5.4" fill="${tod.top}"/>`}
  else{const sx=R(55,90),sy=R(10,24);o+=`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(R(5,8))}" fill="${tod.sun}" opacity=".9"/><circle cx="${f1(sx)}" cy="${f1(sy)}" r="12" fill="${tod.sun}" opacity=".18"/>`;
    for(let i=0,n=Math.floor(R(0,3.5));i<n;i++){const cx=R(5,70),cy=R(6,22),s=R(.6,1.2);o+=`<g fill="#fff" opacity=".85"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(7*s)}" ry="${f1(2.4*s)}"/><ellipse cx="${f1(cx-3*s)}" cy="${f1(cy-1.6*s)}" rx="${f1(3.4*s)}" ry="${f1(2.6*s)}"/><ellipse cx="${f1(cx+2*s)}" cy="${f1(cy-2.2*s)}" rx="${f1(3.8*s)}" ry="${f1(3*s)}"/></g>`}
    for(let i=0,n=Math.floor(R(0,4));i<n;i++){const bx=R(10,80),by=R(8,28);o+=`<path d="M${f1(bx)} ${f1(by)}q1.5-1.6 3 0q1.5-1.6 3 0" fill="none" stroke="#3a2a2a" stroke-width=".6" opacity=".7"/>`}}
  const ridge=(y0,amp,n,fill,op=1)=>{let d=`M0 70V${f1(y0)}`;for(let i=1;i<=n;i++){const x=100*i/n,y=y0-R(0,amp)+R(-2,2);d+=`L${f1(x-100/n/2)} ${f1(y)}L${f1(x)} ${f1(y0+R(-amp*.3,amp*.2))}`}return`<path d="${d}V70Z" fill="${fill}" opacity="${op}"/>`};
  const crystal=(x,y,h)=>{let s='';[[-.35,.75,-12],[0,1,0],[.32,.65,14]].forEach(([dx,hh,rot])=>{const H=h*hh,W=h*.22;s+=`<g transform="translate(${f1(x+dx*h)} ${f1(y)}) rotate(${rot})"><path d="M${f1(-W)} 0V${f1(-H*.75)}L0 ${f1(-H)}L${f1(W)} ${f1(-H*.75)}V0Z" fill="${A}" stroke="${D}" stroke-width=".4"/><path d="M0 0V${f1(-H)}L${f1(W)} ${f1(-H*.75)}V0Z" fill="${D}" opacity=".55"/><path d="M${f1(-W*.5)} ${f1(-H*.2)}V${f1(-H*.7)}" stroke="#fff" stroke-width=".6" opacity=".8"/></g>`});return s};
  const pine=(x,y,h)=>`<path d="M${f1(x)} ${f1(y-h)}L${f1(x-h*.35)} ${f1(y-h*.35)}H${f1(x-h*.18)}L${f1(x-h*.42)} ${f1(y)}H${f1(x+h*.42)}L${f1(x+h*.18)} ${f1(y-h*.35)}H${f1(x+h*.35)}Z" fill="${night?'#0c2a1e':'#1f5a3a'}"/>`;
  const flag=(x,y,h,c=A)=>`<path d="M${f1(x)} ${f1(y)}V${f1(y-h)}" stroke="#3a2010" stroke-width=".7"/><path d="M${f1(x)} ${f1(y-h)}l${f1(h*.5)} ${f1(h*.15)}-${f1(h*.5)} ${f1(h*.3)}Z" fill="${c}"/>`;
  const win=(x,y,w,h)=>`<path d="M${f1(x)} ${f1(y+h)}V${f1(y+w/2)}A${f1(w/2)} ${f1(w/2)} 0 0 1 ${f1(x+w)} ${f1(y+w/2)}V${f1(y+h)}Z" fill="${night?'#ffd27a':'#2a1d14'}" opacity="${night?.9:.7}"/>`;
  const v=Math.floor(r()*3);
  if(k.t===0){/* 鉱山・採掘場 */
    o+=ridge(R(30,40),R(10,20),Math.floor(R(3,6)),haze(D,.55),.8)+ridge(R(42,50),R(8,14),Math.floor(R(4,7)),haze(D,.25));
    if(v===0){o+=`<path d="M0 70V54Q25 46 50 52T100 50V70Z" fill="${mixc(D,'#3a2a1a',.4)}"/><path d="M38 70V56Q50 44 62 56V70Z" fill="#140a04"/><path d="M36 57Q50 42 64 57" fill="none" stroke="#7a4a22" stroke-width="3"/><path d="M14 67h70" stroke="#5a3a1c" stroke-width="1.2"/>`+[18,26,34,66,74,82].map(x=>`<path d="M${x} 65v3" stroke="#5a3a1c" stroke-width="1"/>`).join('')+`<path d="M70 59h14l-2 6H72Z" fill="#5a3a1c"/>`+crystal(77,59,R(5,8))+`<circle cx="73" cy="66" r="1.6" fill="#1a0e06"/><circle cx="81" cy="66" r="1.6" fill="#1a0e06"/><path d="M44 52h2v4h-2z" fill="#ffd27a"/>`;for(let i=0;i<3;i++)o+=pine(R(4,30),R(56,62),R(7,12))}
    else if(v===1){o+=`<path d="M0 70V50Q30 40 55 50T100 46V70Z" fill="${mixc(D,'#2a2030',.45)}"/>`;for(let i=0;i<Math.floor(R(3,6));i++)o+=crystal(R(8,92),R(58,68),R(6,13));o+=`<path d="M10 62l6-4 3 2-5 4Z" fill="#6b5a4a"/><path d="M58 58l14-10" stroke="#5a3a1c" stroke-width="1.5"/><path d="M69 46l6 5" stroke="#8a8f99" stroke-width="2.2" stroke-linecap="round"/>`}
    else{o+=`<path d="M0 70V58H100V70Z" fill="${mixc(A,'#3a6a8a',.6)}" opacity=".85"/><path d="M0 60Q20 57 40 60T80 60T100 60" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".6"/><path d="M0 58V48Q15 44 30 50L36 58Z" fill="${mixc(D,'#3a2a1a',.35)}"/><path d="M64 58l8-14 6 5 8-4 14 13Z" fill="${mixc(D,'#3a2a1a',.35)}"/>`+crystal(R(70,90),52,R(6,9))+`<path d="M38 62q6 3 12 0l-2 4h-8Z" fill="#6b4a2a"/><path d="M44 62V54" stroke="#5a3a1c" stroke-width=".8"/>`;for(let i=0;i<2;i++)o+=pine(R(6,26),R(50,54),R(7,10))}}
  else if(k.t===1){/* 交易:海・隊商・橋の町 */
    if(v===0){const sea=mixc(A,'#1e5a8a',.55);o+=ridge(R(44,48),R(4,8),4,haze(D,.6),.7)+`<path d="M0 70V50H100V70Z" fill="${sea}"/>`;for(let i=0;i<5;i++)o+=`<path d="M${f1(R(0,80))} ${f1(R(53,68))}q3-1.5 6 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".6"/>`;
      const sx=R(25,55),m=Math.floor(R(1,3.99));o+=`<path d="M${f1(sx)} 56H${f1(sx+34)}L${f1(sx+28)} 63H${f1(sx+6)}Z" fill="#5a3418" stroke="#2a160a" stroke-width=".6"/><path d="M${f1(sx+4)} 58H${f1(sx+30)}" stroke="#d4a238" stroke-width=".7"/>`;
      for(let i=0;i<m;i++){const mx=sx+8+i*(18/m)+4,h=R(26,36);o+=`<path d="M${f1(mx)} 56V${f1(56-h)}" stroke="#3a2010" stroke-width="1"/><path d="M${f1(mx+.8)} ${f1(56-h+2)}Q${f1(mx+12)} ${f1(56-h*.55)} ${f1(mx+.8)} ${f1(54)}Z" fill="#fbf2da" stroke="#c9b48a" stroke-width=".3"/><path d="M${f1(mx+.8)} ${f1(56-h*.55)}h8" stroke="${A}" stroke-width="1.6"/>`+flag(mx,56-h,5)}
      if(r()<.6)o+=`<path d="M84 50l5-9 5 9Z" fill="#e8dcc0"/><path d="M85 50h8v2h-8z" fill="#5a3418"/>`}
    else if(v===1){o+=ridge(R(40,46),R(6,10),3,haze('#c98a4a',.5),.8)+`<path d="M0 70V50Q30 44 60 50T100 48V70Z" fill="${mixc('#d9a860',A,.18)}"/><path d="M0 70V60Q40 54 100 62V70Z" fill="${mixc('#c08a48',A,.15)}"/>`;
      for(let i=0,n=Math.floor(R(2,4));i<n;i++){const x=18+i*22+R(-3,3),y=60+R(-1,1),cc=i===1?A:'#7a4a22';o+=`<g transform="translate(${f1(x)} ${f1(y)})"><ellipse cx="0" cy="-6" rx="7" ry="3.6" fill="#a8743a"/><ellipse cx="-1" cy="-9.5" rx="3.2" ry="2.6" fill="#a8743a"/><path d="M5 -7q4-3 4-8" stroke="#a8743a" stroke-width="2" fill="none"/><ellipse cx="9.6" cy="-15.2" rx="2" ry="1.2" fill="#a8743a"/><path d="M-5 -4v6M-2 -4v6M3 -4v6M5.5 -4v6" stroke="#7a4f2a" stroke-width="1"/><path d="M-4 -10h6v3h-6z" fill="${cc}"/></g>`}
      o+=`<path d="M84 50V40l4-4 4 4v10" fill="#e8d0a0" stroke="#a8743a" stroke-width=".5"/><circle cx="88" cy="36" r="2" fill="${A}"/>`}
    else{o+=ridge(R(38,44),R(6,10),4,haze(D,.55),.7);[[8,26,40],[20,16,34],[70,22,38],[82,14,42]].forEach(([x,w,y])=>{o+=`<path d="M${x} 52V${y}h${w}V52Z" fill="${mixc('#e8d6b0',A,.12)}" stroke="#a88a5a" stroke-width=".4"/><path d="M${x-1} ${y}l${f1(w/2+1)}-6 ${f1(w/2+1)} 6Z" fill="${mixc(D,'#7a3a1a',.5)}"/>`+win(x+3,y+4,3,5)+win(x+w-6,y+4,3,5)});
      o+=`<path d="M0 70V54H100V70Z" fill="${mixc(A,'#2a6a8a',.6)}"/><path d="M18 54H82V50H18Z" fill="#c9b48a"/>`+[30,50,70].map(x=>`<path d="M${x-9} 54A9 8 0 0 1 ${x+9} 54" fill="${mixc(A,'#2a6a8a',.6)}" stroke="#a88a5a" stroke-width="1"/>`).join('')+`<path d="M44 66q4-2 8 0l-1 2h-6Z" fill="#5a3418"/>`+flag(48,50,6)}}
  else{/* 宮殿・城・宝石店 */
    if(v===0){o+=`<path d="M0 70V56H100V70Z" fill="${mixc('#c9b48a',A,.12)}"/><path d="M14 58V36H86V58Z" fill="${mixc('#f1e2bf',A,.1)}" stroke="#c9a24a" stroke-width=".5"/><path d="M34 36Q50 4 66 36Z" fill="${A}" stroke="#d4a238" stroke-width=".8"/><path d="M42 36Q50 14 58 36" fill="none" stroke="${Lt}" stroke-width=".8" opacity=".7"/><path d="M50 9V2M47.5 4h5" stroke="#d4a238" stroke-width="1.2"/>`+[[14,22],[78,22]].map(([x,w])=>`<path d="M${x-2} 58V26h10V58Z" fill="${mixc('#f1e2bf',A,.15)}" stroke="#c9a24a" stroke-width=".5"/><path d="M${x-3} 26Q${x+3} 14 ${x+9} 26Z" fill="${D}"/>`).join('')+[24,34,44,56,66,76].map(x=>win(x-2,44,4,10)).join('')+`<path d="M10 37H90" stroke="#d4a238" stroke-width="1.6"/>`+flag(17,14,6)+flag(83,14,6)}
    else if(v===1){o+=ridge(R(44,50),R(6,10),4,haze('#4a6a3a',.4))+[[10,14,26],[30,16,18],[54,18,14],[76,14,24]].map(([x,w,y])=>`<path d="M${x} 62V${y}h${w}V62Z" fill="${mixc('#b8aa96',A,.12)}" stroke="#6b5a4a" stroke-width=".5"/>`+Array.from({length:Math.floor(w/4)},(_,i)=>`<rect x="${x+i*4}" y="${y-3}" width="2.4" height="3" fill="${mixc('#b8aa96',A,.12)}" stroke="#6b5a4a" stroke-width=".3"/>`).join('')+win(x+w/2-1.8,y+6,3.6,6)+flag(x+w/2,y-3,7)).join('')+`<path d="M40 62V50q4-6 8 0v12Z" fill="#2a1d14"/><path d="M0 70V62H100V70Z" fill="${mixc('#4a6a3a',A,.1)}"/>`}
    else{const wall=mixc('#5a2a1a',D,.25);o=`<defs><linearGradient id="${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tod.top}"/><stop offset="1" stop-color="${tod.bot}"/></linearGradient></defs><rect width="100" height="70" fill="${wall}"/><path d="M0 0H100V70H0Z" fill="url(#wp${id})" opacity=".25"/><defs><pattern id="wp${id}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M4 0 8 4 4 8 0 4Z" fill="none" stroke="#f6d77a" stroke-width=".4"/></pattern></defs>`+
      `<path d="M36 46V22A14 14 0 0 1 64 22V46Z" fill="url(#${sid})" stroke="#d4a238" stroke-width="1.5"/><path d="M50 8V46M36 30H64" stroke="#d4a238" stroke-width=".8"/>`+
      [[6,30],[6,44],[70,30],[70,44]].map(([x,y])=>`<path d="M${x} ${y}h24" stroke="#c9a24a" stroke-width="1.4"/>`+Array.from({length:4},(_,i)=>`<use href="#gm-${pick(ALL.slice(0,5))}" x="${x+i*6}" y="${y-5.5}" width="5" height="5"/>`).join('')).join('')+
      `<path d="M0 54H100V70H0Z" fill="#6b3a1c"/><path d="M0 54H100" stroke="#d4a238" stroke-width="1.5"/><path d="M30 54q20-10 40 0" fill="#7a2030" opacity=".9"/><use href="#gm-${k.c}" x="43" y="42" width="14" height="14"/><circle cx="50" cy="49" r="10" fill="#fff" opacity=".12"/>`}}
  /* 宝石色の小さなきらめき */
  for(let i=0;i<3;i++){const x=R(6,94),y=R(6,40),s=R(.8,1.6);o+=`<path d="M${f1(x)} ${f1(y-2.5*s)}L${f1(x+.6*s)} ${f1(y-.6*s)}L${f1(x+2.5*s)} ${f1(y)}L${f1(x+.6*s)} ${f1(y+.6*s)}L${f1(x)} ${f1(y+2.5*s)}L${f1(x-.6*s)} ${f1(y+.6*s)}L${f1(x-2.5*s)} ${f1(y)}L${f1(x-.6*s)} ${f1(y-.6*s)}Z" fill="${night?'#fff':Lt}" opacity=".9"/>`}
  return ARTC[id]=o}

function cardH(id,src,cls=''){if(id==null)return'<div class="card empty"><span>空き</span></div>';const k=CARDS[id];
  const cost=C.filter(c=>k.cost[c]).map(c=>`<i class="cc ${c}">${k.cost[c]}</i>`).join('');
  return`<button class="card t${k.t} ${cls}" style="--a:${GCOL[k.c][1]};--d:${GCOL[k.c][2]};--l:${GCOL[k.c][0]}" data-src="${src}" data-id="${id}" aria-label="${CN[k.c]}カード ${k.p}点"><svg class="art" viewBox="0 0 100 70" preserveAspectRatio="xMidYMax slice">${artFor(id)}</svg><span class="band"><b class="pts">${k.p||''}</b>${gem(k.c,'big')}</span><span class="cost">${cost}</span></button>`}
const BUSTS=[
 '<path d="M30 9l-6 4 2-7 4 3 4-3 2 7Z" fill="url(#gold)"/><path d="M22 13h16v3H22Z" fill="url(#gold)"/><circle cx="30" cy="22" r="8"/><path d="M10 60Q11 36 30 32Q49 36 50 60Z"/><path d="M22 33l8 9 8-9" fill="#c62a3a"/>',
 '<circle cx="30" cy="12" r="5"/><circle cx="30" cy="22" r="8"/><path d="M23 15q7-6 14 0l-2-3-5-1-5 1Z" fill="url(#gold)"/><path d="M11 60Q12 37 30 33Q48 37 49 60Z"/><path d="M21 37q9 7 18 0" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 2" fill="none"/>',
 '<path d="M14 17q16-10 32 0-16 3-32 0Z"/><path d="M38 11q10-8 14 2-6-2-10 2Z" fill="#c62a3a"/><circle cx="30" cy="23" r="7.5"/><path d="M10 60Q11 37 30 33Q49 37 50 60Z"/><path d="M20 34q10 8 20 0l-2-2q-8 5-16 0Z" fill="#f6ecd3"/>',
 '<path d="M19 16q11-13 22 0 0 4-11 5-11-1-11-5Z"/><circle cx="30" cy="12" r="2" fill="#2c9a5c"/><circle cx="30" cy="24" r="7.5"/><path d="M10 60Q11 38 30 34Q49 38 50 60Z"/><path d="M30 34v26" stroke="url(#gold)" stroke-width="2"/>',
 '<path d="M19 15q11-9 22 0l2 3H17Z"/><circle cx="30" cy="23" r="7.5"/><path d="M10 60Q11 37 30 33Q49 37 50 60Z"/><path d="M18 33q12 8 24 0l3 2q-15 11-30 0Z" fill="#f6ecd3"/>'];
const nobleH=(s,id,attr='')=>`<${attr?'button':'div'} class="noble" ${attr}><span class="por"><svg viewBox="0 0 60 60" fill="#4a2c14">${BUSTS[id%5]}</svg></span><b class="np">${s.set.nobleP}</b><span class="req">${C.filter(c=>NOBLES[id].req[c]).map(c=>`<span class="sq ${c}">${NOBLES[id].req[c]}</span>`).join('')}</span></${attr?'button':'div'}>`;
const CSS=`
.gm{--gold:linear-gradient(135deg,#fff0b0,#d4a238 35%,#8a5d12 60%,#f6d77a 85%,#a8730f);position:relative;margin:0 -10px;padding:12px 10px 16px;border-radius:22px;color:#fbefd4;
 background:radial-gradient(130% 70% at 50% 0%,#7a1d36,#4a0c1f 45%,#25060f 100%);box-shadow:inset 0 0 0 2px #c9a24a,inset 0 0 0 6px #2a0812,inset 0 0 0 7px #c9a24a88,inset 0 0 80px #000a,0 14px 40px #000c}
.gm::before{content:'';position:absolute;inset:7px;border-radius:16px;pointer-events:none;opacity:.12;background:radial-gradient(circle at 10px 10px,#f6d77a 1.2px,transparent 1.6px) 0 0/20px 20px,radial-gradient(circle at 0 0,#f6d77a 1px,transparent 1.4px) 0 0/20px 20px}
.gm>*{position:relative}
.gm .gem{width:1em;height:1em;display:block;overflow:visible}
.gm .gem.big{width:clamp(22px,4.4vw,32px);height:clamp(22px,4.4vw,32px);filter:drop-shadow(0 3px 2px #0008)}
.gm .gem .gl{animation:tw 2.8s ease-in-out infinite;transform-origin:8px 8px}
@keyframes tw{0%,70%,100%{opacity:.15;transform:scale(.6)}80%{opacity:1;transform:scale(1.15)}}
.gm .num{font-family:"Cinzel","Shippori Mincho B1",serif;font-weight:900}
.gm .opps{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px}
.gm .opp{flex:1 0 156px;border-radius:14px;padding:8px 10px;border:1.5px solid transparent;background:linear-gradient(#2a0a14,#1c060d) padding-box,var(--gold) border-box;box-shadow:0 6px 14px #0008}
.gm .opp.turn{box-shadow:0 0 0 3px #f6d77a55,0 0 18px #f6d77a66}
.gm .opp .h,.gm .mine .h{display:flex;justify-content:space-between;align-items:center;gap:6px;font:800 15px "Shippori Mincho B1",serif}
.gm .medal{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:900 19px "Cinzel",serif;color:#3a2208;background:radial-gradient(circle at 35% 30%,#fff3c0,#e0b04a 55%,#8a5d12);box-shadow:0 2px 0 #5e3e06,0 4px 8px #000a,inset 0 0 0 2px #fff6}
.gm .medal.bump{animation:bump .7s cubic-bezier(.2,1.6,.4,1)}
@keyframes bump{0%{transform:scale(1)}40%{transform:scale(1.45);box-shadow:0 0 24px #ffe08a}100%{transform:scale(1)}}
.gm .mini{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;align-items:center}
.gm .mc{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font:800 13px var(--num);color:#fff;text-shadow:0 1px 2px #000;border:2px dashed #fff8;background:var(--c)}
.gm .mc.w{--c:#cfc9bd;color:#2a1d14;text-shadow:none;border-color:#b8863a99}.gm .mc.b{--c:#1f50b8}.gm .mc.g{--c:#0f7a48}.gm .mc.r{--c:#a91f2d}.gm .mc.k{--c:#2a2530}.gm .mc.y{--c:#c99419}
.gm .mb{display:inline-flex;align-items:center;gap:2px;height:26px;padding:0 5px 0 3px;border-radius:4px;font:800 13px var(--num);color:#fff;text-shadow:0 1px 2px #000;border:1px solid #f6d77a88;background:linear-gradient(var(--l),var(--a) 50%,var(--d))}
.gm .mb .gem{width:15px;height:15px}
.gm .tagx{font-size:13px;color:#f6d77a;font-weight:700}
.gm .status{position:relative;text-align:center;font:800 16px "Shippori Mincho B1",serif;padding:10px 26px;margin:2px 6px 12px;color:#3a2208;background:linear-gradient(#f8e7b0,#d9ae52);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);filter:drop-shadow(0 3px 4px #000a)}
.gm .status.me{background:linear-gradient(#fff3c0,#f0c04a);animation:glow 1.6s ease-in-out infinite alternate}
.gm .status.idle{background:linear-gradient(#d8c8a8,#a89470)}
@keyframes glow{to{filter:drop-shadow(0 0 12px #ffe08acc)}}
.gm .table{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,1.2fr);gap:14px;align-items:start}
.gm .nobles{display:flex;gap:8px;margin-bottom:10px;justify-content:center;flex-wrap:wrap}
.gm .noble{flex:0 1 92px;aspect-ratio:1;position:relative;padding:0;border-radius:10px;border:3px solid transparent;background:linear-gradient(160deg,#fbf1d6,#e2c890) padding-box,var(--gold) border-box;box-shadow:0 6px 14px #000a;color:#2a1d14;overflow:hidden}
.gm .noble .por{position:absolute;right:4%;bottom:0;width:70%;height:82%;border-radius:50% 50% 0 0;background:radial-gradient(circle at 50% 35%,#fff7e0,#d9be86);box-shadow:inset 0 0 0 2px #b8863a}
.gm .noble .por svg{position:absolute;inset:auto 0 0 0;width:100%}
.gm .noble .np{position:absolute;left:4px;top:3px;font:900 22px "Cinzel",serif;color:#5e3e06;text-shadow:0 1px 0 #fff}
.gm .noble .req{position:absolute;left:4px;bottom:4px;display:flex;flex-direction:row;gap:2px;z-index:2}
.gm .sq{width:17px;height:21px;border-radius:3px;font:800 13px/19px var(--num);text-align:center;color:#fff;border:1.5px solid #fff;box-shadow:0 1px 3px #0008;text-shadow:0 1px 1px #000}
.gm .sq.w{background:linear-gradient(#fff,#b8c4d4);color:#2a1d14;text-shadow:none}.gm .sq.b{background:linear-gradient(#5a90ee,#15398c)}.gm .sq.g{background:linear-gradient(#3ac485,#0a5a35)}.gm .sq.r{background:linear-gradient(#ee5a6a,#8a1020)}.gm .sq.k{background:linear-gradient(#6a6474,#1c1920)}
.gm .row5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin-bottom:7px}
.gm .card,.gm .deck{aspect-ratio:5/7;border-radius:10px;padding:0;position:relative;overflow:hidden;text-align:left;width:100%;color:#2a1d14;border:2.5px solid transparent;background:linear-gradient(#fbf6ea,#efe2c2) padding-box,var(--gold) border-box;box-shadow:0 6px 12px #000a;transition:transform .15s}
.gm .card:not(:disabled):hover{transform:translateY(-3px)}
.gm .card .art{position:absolute;inset:0;width:100%;height:100%}
.gm .card::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;border-radius:7px;box-shadow:inset 0 0 0 1.5px #fff8,inset 0 0 14px #0005}
.gm .card .band{position:absolute;inset:0 0 auto 0;height:28%;display:flex;justify-content:space-between;align-items:center;padding:0 6px;background:linear-gradient(#fffdf6f0,#fff4dcd0 70%,#fff4dc00);z-index:2}
.gm .card .pts{font:900 clamp(19px,4.2vw,30px)/1 "Cinzel",serif;background:linear-gradient(#a8730f,#5e3e06);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 #fff)}
.gm .card .cost{z-index:2;position:absolute;left:4px;bottom:4px;top:32%;display:flex;flex-direction:column-reverse;flex-wrap:wrap;align-content:flex-start;gap:3px}
.gm .cc{width:22px;height:22px;border-radius:50%;font:800 13px/19px var(--num);text-align:center;color:#fff;font-style:normal;border:1.5px solid #f6d77a;box-shadow:0 2px 3px #000a;text-shadow:0 1px 2px #000}
.gm .cc.w{background:radial-gradient(circle at 35% 30%,#fff,#9fb0c6);color:#2a1d14;text-shadow:0 1px 0 #fff}.gm .cc.b{background:radial-gradient(circle at 35% 30%,#9cc8ff,#15398c)}.gm .cc.g{background:radial-gradient(circle at 35% 30%,#8ff0c0,#0a5a35)}.gm .cc.r{background:radial-gradient(circle at 35% 30%,#ffb0b8,#8a1020)}.gm .cc.k{background:radial-gradient(circle at 35% 30%,#9b94a6,#1c1920)}
.gm .card.afford{box-shadow:0 0 0 2px #ffe08a,0 0 16px 2px #ffd25acc,0 6px 12px #000a}
.gm .card.afford::after{content:'';position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,#ffffffaa 50%,transparent 60%);animation:shine 2.6s ease-in-out infinite;pointer-events:none}
@keyframes shine{0%{transform:translateX(-60%)}60%,100%{transform:translateX(60%)}}
.gm .card.deal{animation:deal .55s cubic-bezier(.2,.9,.3,1.2)}
@keyframes deal{from{transform:rotateY(90deg) scale(.7);opacity:0}to{transform:none;opacity:1}}
.gm .card.empty{display:grid;place-items:center;background:#00000030;border:1.5px dashed #c9a24a66;box-shadow:none;color:#c9a24a88;font-size:13px}
.gm .deck{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#fbefd4;font:900 20px "Cinzel",serif;text-shadow:0 2px 3px #000}
.gm .deck::before{content:'';position:absolute;inset:4px;border-radius:6px;border:1px solid #f6d77a99;background:repeating-conic-gradient(from 0deg at 50% 50%,#ffffff0d 0 15deg,transparent 15deg 30deg),radial-gradient(circle,transparent 30%,#0006)}
.gm .deck.t0{background:radial-gradient(circle,#1d8a5a,#0a3a24) padding-box,var(--gold) border-box}.gm .deck.t1{background:radial-gradient(circle,#c88a1e,#6a3e06) padding-box,var(--gold) border-box}.gm .deck.t2{background:radial-gradient(circle,#3a64c8,#10265e) padding-box,var(--gold) border-box}
.gm .deck>*{position:relative}
.gm .deck .lv{display:flex;gap:1px}.gm .deck .lv .gem{width:13px;height:13px}
.gm .deck small{font:700 11px var(--font);opacity:.85}
.gm .bank{display:grid;grid-template-columns:repeat(6,minmax(0,88px));justify-content:center;gap:8px;margin-top:10px;padding:12px 8px 16px;border-radius:14px;background:radial-gradient(#00000055,#0000001a);box-shadow:inset 0 2px 10px #000a}
.gm .tok{aspect-ratio:1;border-radius:50%;border:0;padding:0;background:none;position:relative;display:block;transition:transform .2s cubic-bezier(.2,1.6,.4,1)}
.gm .tok .chip{width:100%;height:100%;display:block;border-radius:50%}
.gm .tok b{position:absolute;right:-4px;bottom:-4px;min-width:24px;height:24px;padding:0 5px;border-radius:12px;font:900 14px/22px "Cinzel",serif;color:#3a2208;background:radial-gradient(circle at 35% 30%,#fff3c0,#d9a83a);border:1.5px solid #6b4a12;box-shadow:0 2px 4px #000a}
.gm .tok.zero{opacity:.35}
.gm .tok:not(:disabled):hover{transform:translateY(-4px) rotate(-6deg)}
.gm .tok.sel{transform:translateY(-10px);filter:drop-shadow(0 0 10px #ffe08a)}
.gm .tok .pick{position:absolute;left:-6px;top:-8px;z-index:2;background:#ff7a45;color:#1d0f06;border-radius:999px;min-width:26px;height:26px;font:900 15px/26px var(--num);text-align:center;box-shadow:0 2px 6px #000a;border:2px solid #fff3c0}
.gm .tok:disabled{cursor:default}
.gm .mine{border-radius:16px;padding:12px;border:2px solid transparent;background:linear-gradient(#2e0b16,#1a060c) padding-box,var(--gold) border-box;box-shadow:0 8px 20px #000a}
.gm .mine.turn{box-shadow:0 0 0 3px #f6d77a55,0 0 22px #f6d77a55,0 8px 20px #000a}
.gm .mine .h{font-size:18px}
.gm .mine .medal{width:52px;height:52px;font-size:26px}
.gm .lbl{font:700 13px "Shippori Mincho B1",serif;color:#e9c97a;margin:12px 0 6px;display:flex;align-items:center;gap:6px}
.gm .lbl::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#c9a24a88,transparent)}
.gm .mytok{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.gm .mytok .tok{max-width:56px}
.gm .mytok .tok:not(:disabled){animation:wob 1s ease-in-out infinite alternate}
@keyframes wob{to{transform:translateY(-4px)}}
.gm .bons{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.gm .bons .stk{position:relative;height:44px;border-radius:6px;display:flex;align-items:center;justify-content:center;gap:3px;font:900 18px "Cinzel",serif;color:#fff;text-shadow:0 1px 2px #000;border:1.5px solid #f6d77a;background:linear-gradient(var(--l),var(--a) 45%,var(--d))}
.gm .bons .stk.z{opacity:.4}
.gm .bons .gem{width:17px;height:17px}
.gm .resv{display:grid;grid-template-columns:repeat(3,minmax(0,78px));gap:7px}
.gm .note2{font-size:13px;color:#d9c08c}
.gm .log{margin-top:12px;font-size:14px;color:#e9d6ad}
.gm .log summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font:700 15px "Shippori Mincho B1",serif;color:#f6d77a}
.gm .log ol{margin:0;padding-left:1.4em;max-height:220px;overflow:auto}
.gm .bar{position:fixed;left:0;right:0;bottom:0;padding:10px 16px calc(10px + env(safe-area-inset-bottom));z-index:20;background:linear-gradient(#4a0c1ff2,#25060ff7);border-top:2px solid #c9a24a;box-shadow:0 -8px 24px #000a}
.gm .bar .in{max-width:1100px;margin:0 auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.gm .bar .sel{display:flex;gap:6px;flex:1;align-items:center;min-height:44px}
.gm .bar .sel button{border:0;background:none;padding:0;width:40px;height:40px;animation:pop .35s cubic-bezier(.2,1.6,.4,1)}
.gm .bar .sel .chip{width:40px;height:40px}
@keyframes pop{from{transform:scale(.2)}}
.gm .bar .hint{color:#e9d6ad;font-size:14px}
.gm .bar .btn{background:linear-gradient(#fff3c0,#e0b04a);color:#3a2208;box-shadow:0 3px 0 #8a5d12}
.gm .bar .btn.ghost{background:transparent;color:#f6d77a;border:1.5px solid #c9a24a;box-shadow:none}
.gm .bar .btn:disabled{opacity:.45}
.gmsheet{display:grid;grid-template-columns:130px minmax(0,1fr);gap:16px}
.gmsheet .card,.gmsheet .deck{width:130px}
.gmsheet h3{font-family:"Shippori Mincho B1",serif}
.gmsheet .acts{grid-column:1/-1;margin-top:0}
.gmsheet .why{font-size:14px;color:var(--mut);margin-top:6px}
.gmsheet .pay{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.gmsheet .pay span{display:inline-flex;align-items:center;gap:4px;font:800 16px var(--num)}
.gmsheet .pay .chip{width:30px;height:30px}
.gm-fx{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:55;pointer-events:none;padding:10px 26px;font:800 16px "Shippori Mincho B1",serif;color:#3a2208;background:linear-gradient(#fff3c0,#e0b04a);clip-path:polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%);filter:drop-shadow(0 4px 8px #000a);animation:fxin 2.2s ease forwards;max-width:92vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes fxin{0%{opacity:0;transform:translate(-50%,-14px) scale(.9)}12%{opacity:1;transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-8px)}}
.gm-conf{position:fixed;top:-30px;z-index:56;width:18px;height:18px;pointer-events:none;animation:fall var(--t) cubic-bezier(.3,.6,.6,1) forwards}
@keyframes fall{to{transform:translate(var(--x),110vh) rotate(var(--r));opacity:.9}}
@media(max-width:820px){.gm .table{grid-template-columns:1fr}}
@media(max-width:420px){.gm .row5{gap:5px}.gm .cc{width:19px;height:19px;font-size:12px;line-height:16px}.gm .noble{flex-basis:76px}}`;
let cssDone=false;
function fxBanner(t){const d=document.createElement('div');d.className='gm-fx';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
function confetti(n=36){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let k=0;k<n;k++){const c=ALL[k%6];const d=document.createElement('div');d.className='gm-conf';d.innerHTML=gem(c);d.firstChild.style.cssText='width:100%;height:100%;display:block';
  d.style.left=Math.random()*100+'vw';d.style.setProperty('--x',(Math.random()*120-60)+'px');d.style.setProperty('--r',(Math.random()*720-360)+'deg');d.style.setProperty('--t',(1.6+Math.random()*1.6)+'s');d.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4000)}}
function render(root,s,ctx){
  if(!cssDone){const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Shippori+Mincho+B1:wght@700;800&display=swap';document.head.appendChild(lk);
    document.body.insertAdjacentHTML('beforeend',gemSymbols());cssDone=true}
  const esc=ctx.esc,ui=ctx.ui;ui.sel=ui.sel||[];
  const me=ctx.view,view=me<0?s.turn:me,mine=s.players[view],act=ctx.can(s.turn)&&view===s.turn;
  const b=bonus(mine),cnt=c=>ui.sel.filter(x=>x===c).length;
  /* 前回との差分(演出用) */
  const prev=ui.prev||null,boardNow=s.board.flat(),ptsNow=s.players.map(p=>pts(p,s));
  const dealt=new Set(prev?boardNow.filter((id,k)=>id!=null&&prev.board[k]!==id):[]);
  const bumped=new Set(prev?ptsNow.map((v,i)=>v>prev.pts[i]?i:-1).filter(i=>i>=0):[]);
  if(prev&&s.log[0]!==prev.log){if(!String(s.log[0]).startsWith(mine.name+':')||/貴族|到達|終了/.test(s.log[0]))fxBanner(s.log[0]);if(/貴族が訪問/.test(s.log[0])||s.over&&!prev.over)confetti(s.over?60:30)}
  ui.prev={board:boardNow,pts:ptsNow,log:s.log[0],over:s.over};
  const medal=(i,cls='')=>`<span class="medal ${bumped.has(i)?'bump':''} ${cls}">${ptsNow[i]}</span>`;
  const status=s.over?'ゲーム終了':s.pending&&act?(s.pending.t==='discard'?`宝石が上限を超えています。あと${s.pending.n}枚、自分の宝石をタップして戻してください`:'訪問する貴族を選んでください'):act?(ctx.local&&s.players.filter(p=>!p.cpu).length>1?`${esc(cur(s).name)}の番です`:'あなたの番です'):`${esc(cur(s).name)}の番です`;
  const stk=(c,n)=>`<span class="stk ${n?'':'z'}" style="--a:${GCOL[c][1]};--d:${GCOL[c][2]};--l:${GCOL[c][0]}">${gem(c)}${n}</span>`;
  root.innerHTML=`<div class="gm">
  <div class="opps">${s.players.map((p,i)=>{if(i===view)return'';const bb=bonus(p);
    return`<div class="opp ${i===s.turn?'turn':''}"><div class="h"><span style="color:${ctx.col[i]}">${esc(p.name)}</span>${medal(i)}</div>
    <div class="mini">${ALL.map(c=>p.tok[c]?`<span class="mc ${c}">${p.tok[c]}</span>`:'').join('')||'<span class="note2">宝石なし</span>'}</div>
    <div class="mini">${C.map(c=>bb[c]?`<span class="mb" style="--a:${GCOL[c][1]};--d:${GCOL[c][2]};--l:${GCOL[c][0]}">${gem(c)}${bb[c]}</span>`:'').join('')}${p.res.length?`<span class="tagx">予約${p.res.length}</span>`:''}${p.nob.length?`<span class="tagx">貴族${p.nob.length}</span>`:''}</div></div>`}).join('')}</div>
  <div class="status ${act?'me':s.over?'':'idle'}">${status}${s.final&&!s.over?'(最終ラウンド)':''}</div>
  <div class="table"><section>
   <div class="nobles">${s.nobles.map(id=>nobleH(s,id)).join('')}</div>
   ${[2,1,0].map(t=>`<div class="row5"><button class="deck t${t}" data-src="d:${t}" aria-label="レベル${t+1}の山札 残り${s.decks[t].length}枚"><span class="lv">${Array.from({length:t+1},()=>gem('y')).join('')}</span><span>${s.decks[t].length}</span><small>山札</small></button>${s.board[t].map((id,i)=>cardH(id,`b:${t}:${i}`,(act&&id!=null&&payPlan(mine,CARDS[id])?'afford ':'')+(dealt.has(id)?'deal':''))).join('')}</div>`).join('')}
   <div class="bank">${ALL.map(c=>`<button class="tok ${c} ${cnt(c)?'sel':''} ${s.bank[c]?'':'zero'}" data-tok="${c}" ${act&&!s.pending&&c!=='y'?'':'disabled'} aria-label="${CN[c]} ${s.bank[c]}枚" style="box-shadow:${stackShadow(s.bank[c])}">${chip(c)}<b>${s.bank[c]}</b>${cnt(c)?`<span class="pick">+${cnt(c)}</span>`:''}</button>`).join('')}</div>
  </section><section>
   <div class="mine ${view===s.turn?'turn':''}"><div class="h"><span style="color:${ctx.col[view]}">${esc(mine.name)}の宝物庫</span>${medal(view)}</div>
   <div class="lbl">手持ちの宝石 ${tsum(mine.tok)}/${s.set.hand}</div>
   <div class="mytok">${ALL.map(c=>`<button class="tok ${c} ${mine.tok[c]?'':'zero'}" data-my="${c}" ${act&&s.pending&&s.pending.t==='discard'&&mine.tok[c]?'':'disabled'} aria-label="${CN[c]} ${mine.tok[c]}枚" style="box-shadow:${stackShadow(mine.tok[c])}">${chip(c)}<b>${mine.tok[c]}</b></button>`).join('')}</div>
   <div class="lbl">カードのボーナス(${mine.cards.length}枚)・貴族${mine.nob.length}</div>
   <div class="bons">${C.map(c=>stk(c,b[c])).join('')}</div>
   <div class="lbl">予約 ${mine.res.length}/${s.set.resv}</div>
   <div class="resv">${me>=0?mine.res.map((r,i)=>cardH(r.id,`r:${i}`,act&&payPlan(mine,CARDS[r.id])?'afford':'')).join('')||'<span class="note2">なし</span>':'<span class="note2">非公開</span>'}</div></div>
   <details class="log"><summary>行動ログ</summary><ol>${s.log.map(l=>`<li>${esc(l)}</li>`).join('')}</ol></details>
  </section></div>
  ${act&&!s.pending?`<div class="bar"><div class="in"><div class="sel">${ui.sel.length?ui.sel.map((c,i)=>`<button data-un="${i}" aria-label="${CN[c]}を外す">${chip(c)}</button>`).join(''):'<span class="hint">宝石をタップして選ぶ/カードをタップで購入・予約</span>'}</div><button class="btn ghost" data-clr>クリア</button><button class="btn" data-take ${takeErr(s,ui.sel)?'disabled':''}>宝石を取る</button></div></div>`:''}
  </div>`;
  const rr=()=>render(root,s,ctx);
  root.querySelector('.gm').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;
    if(t.dataset.tok){const c=t.dataset.tok,sel=ui.sel;if(sel.length===2&&sel[0]===sel[1])return ctx.toast('同じ色2枚を選択中です');
      if(sel.includes(c)){if(sel.length===1)sel.push(c);else return ctx.toast('同じ色は2枚取りのときだけ')}else{if(sel.length>=3)return ctx.toast('最大3色まで');sel.push(c)}return rr()}
    if(t.dataset.un!=null){ui.sel.splice(+t.dataset.un,1);return rr()}
    if(t.dataset.clr!=null){ui.sel=[];return rr()}
    if(t.dataset.take!=null){const c=ui.sel.slice();ui.sel=[];return ctx.send({t:'take',c})}
    if(t.dataset.my){return ctx.send({t:'disc',c:t.dataset.my})}
    if(t.dataset.src)openCard(s,ctx,t.dataset.src,act,mine)};
  if(act&&s.pending&&s.pending.t==='noble'){ctx.openSheet(`<h3 style="font-family:'Shippori Mincho B1',serif">貴族を選ぶ</h3><div class="note">条件を満たした貴族のうち1人だけが訪問します</div><div class="gm" style="margin:12px 0 0"><div class="nobles">${s.pending.opts.map(id=>nobleH(s,id,`data-nb="${id}"`)).join('')}</div></div>`);
    document.querySelectorAll('[data-nb]').forEach(x=>x.onclick=()=>{ctx.closeSheet();ctx.send({t:'noble',id:+x.dataset.nb})})}
}
function openCard(s,ctx,src,act,p){const kd=src[0];const sp=src.split(':');act=act&&!s.pending;
  const id=kd==='d'?null:kd==='b'?s.board[+sp[1]][+sp[2]]:p.res[+sp[1]]?.id;if(kd!=='d'&&id==null)return;
  const k=id!=null?CARDS[id]:null,plan=k?payPlan(p,k):null,t=+sp[1];
  const canRes=act&&kd!=='r'&&p.res.length<s.set.resv&&(kd!=='d'||s.decks[t].length>0);
  ctx.openSheet(`<div class="gm gmsheet">${kd==='d'?`<div class="deck t${t}"><span class="lv">${Array.from({length:t+1},()=>gem('y')).join('')}</span><span>${s.decks[t].length}</span><small>山札</small></div>`:cardH(id,'x')}
   <div><h3>${kd==='d'?`レベル${t+1}の山札`:`${CN[k.c]}のカード`}</h3>
   ${k?`<div class="note2">${k.p}点・${CN[k.c]}のボーナス+1</div>`:'<div class="note2">中身を見ずに予約します</div>'}
   ${k?(plan?`<div class="why">支払い</div><div class="pay">${ALL.filter(c=>plan[c]).map(c=>`<span>${chip(c)}×${plan[c]}</span>`).join('')||'<span class="note2">ボーナスだけで買えます</span>'}</div>`:'<div class="why">宝石が足りません</div>'):''}
   ${!act?'<div class="why">いまは操作できません</div>':''}${act&&kd!=='r'&&p.res.length>=s.set.resv?`<div class="why">予約は${s.set.resv}枚まで</div>`:''}</div>
   <div class="acts">${kd!=='d'?`<button class="btn" id="buyB" ${act&&plan?'':'disabled'}>購入</button>`:''}${kd!=='r'?`<button class="btn ghost" id="resB" ${canRes?'':'disabled'}>予約${s.bank.y?'(金+1)':''}</button>`:''}<button class="btn ghost" id="clsB">閉じる</button></div></div>`);
  const q=x=>document.getElementById(x);q('clsB').onclick=ctx.closeSheet;
  if(q('buyB'))q('buyB').onclick=()=>{ctx.closeSheet();ctx.send({t:'buy',src})};
  if(q('resB'))q('resB').onclick=()=>{ctx.closeSheet();ctx.send({t:'res',src})}}

G.gem={id:'gem',name:'ジェム商会',tag:'宝石を集めてカードを買い、15点を目指す。2〜4人・約30分(スプレンダー風)',min:2,max:4,
  settings:[['cpu','CPUの強さ',[['easy','弱い'],['normal','ふつう'],['hard','強い']]],['target','勝利点',[10,12,15,18,21]],['hand','宝石の上限',[8,10,12]],['resv','予約できる枚数',[2,3,4]],['take2','同色2枚取りに必要な山',[3,4,5]],['nobleP','貴族の点数',[2,3,4]],['extraNobles','貴族の枚数(人数+)',[0,1,2]]],
  defaults:DEF,setup,actors,apply,ai,render,aiFallback:(s,seat)=>({t:'pass'}),
  artSvg:'<svg viewBox="0 0 300 110" style="width:100%;height:100%;background:radial-gradient(130% 90% at 50% 0%,#7a1d36,#25060f)">'+[['#e0384a',40],['#3a78e6',95],['#1aa86a',150],['#f3f0ea',205],['#2a2530',260]].map(([c,x],i)=>`<g transform="translate(${x},${48+(i%2)*14})"><ellipse cx="0" cy="20" rx="24" ry="6" fill="#0008"/><circle r="24" fill="${c}" stroke="#d4a238" stroke-width="3"/><circle r="24" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="6 13" opacity=".8"/><circle r="14" fill="#0003" stroke="#f6d77a" stroke-width="1.5"/></g>`).join('')+'</svg>',
  _test:{CARDS,NOBLES,bonus,pts,tsum,W}};
})(typeof window!=='undefined'?(window.GAMES=window.GAMES||{}):(globalThis.GAMES=globalThis.GAMES||{}));
