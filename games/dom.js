/* 王国デッキ(ドミニオン風・基本セット第2版のルールと効果) */
(function(G){
const DEF={cpu:'normal',kingdom:'first'};
/* 基本カード */
const CARD={
 copper:{jp:'銅貨',cost:0,types:['treasure'],coin:1},silver:{jp:'銀貨',cost:3,types:['treasure'],coin:2},gold:{jp:'金貨',cost:6,types:['treasure'],coin:3},
 estate:{jp:'屋敷',cost:2,types:['victory'],vp:1},duchy:{jp:'公領',cost:5,types:['victory'],vp:3},province:{jp:'属州',cost:8,types:['victory'],vp:6},curse:{jp:'呪い',cost:0,types:['curse'],vp:-1},
 /* 王国カード(26種) */
 cellar:{jp:'地下貯蔵庫',cost:2,types:['action'],txt:'+1アクション。手札を好きな枚数捨て札にし、捨てた枚数と同じ枚数のカードを引く。'},
 chapel:{jp:'礼拝堂',cost:2,types:['action'],txt:'手札から最大4枚までのカードを廃棄する。'},
 moat:{jp:'堀',cost:2,types:['action','reaction'],txt:'+2カード。他のプレイヤーがアタックカードを使ったとき、手札からこのカードを公開すれば、そのアタックの影響を受けない。'},
 harbinger:{jp:'前駆者',cost:3,types:['action'],txt:'+1カード、+1アクション。捨て札を見て、その中からカード1枚を山札の上に置いてもよい。'},
 merchant:{jp:'商人',cost:3,types:['action'],txt:'+1カード、+1アクション。このターン、最初に銀貨を使ったとき+1コイン。'},
 vassal:{jp:'家臣',cost:3,types:['action'],txt:'+2コイン。山札の一番上のカードを捨て札にする。それがアクションカードなら、それを使ってもよい。'},
 village:{jp:'村',cost:3,types:['action'],txt:'+1カード、+2アクション。'},
 workshop:{jp:'工房',cost:3,types:['action'],txt:'コスト4以下のカード1枚を獲得する。'},
 bureaucrat:{jp:'役人',cost:4,types:['action','attack'],txt:'銀貨1枚を獲得し、山札の上に置く。他のプレイヤーは全員、手札の勝利点カード1枚を公開して山札の上に置く(なければ手札を公開する)。'},
 gardens:{jp:'庭園',cost:4,types:['victory'],txt:'あなたのカード10枚につき1勝利点(端数切り捨て)。'},
 militia:{jp:'民兵',cost:4,types:['action','attack'],txt:'+2コイン。他のプレイヤーは全員、手札が3枚になるまで捨て札にする。'},
 moneylender:{jp:'金貸し',cost:4,types:['action'],txt:'手札の銅貨1枚を廃棄してもよい。そうした場合、+3コイン。'},
 poacher:{jp:'密猟者',cost:4,types:['action'],txt:'+1カード、+1アクション、+1コイン。空のサプライの山1つにつき、手札1枚を捨て札にする。'},
 remodel:{jp:'改築',cost:4,types:['action'],txt:'手札1枚を廃棄する。廃棄したカードよりコストが最大2多いカード1枚を獲得する。'},
 smithy:{jp:'鍛冶屋',cost:4,types:['action'],txt:'+3カード。'},
 throne:{jp:'玉座の間',cost:4,types:['action'],txt:'手札のアクションカード1枚を、2回使ってもよい。'},
 bandit:{jp:'山賊',cost:5,types:['action','attack'],txt:'金貨1枚を獲得する。他のプレイヤーは全員、山札の上から2枚を公開し、銅貨以外の財宝1枚を廃棄して、残りを捨て札にする。'},
 council:{jp:'議事堂',cost:5,types:['action'],txt:'+4カード、+1購入。他のプレイヤーは全員、カードを1枚引く。'},
 festival:{jp:'祝祭',cost:5,types:['action'],txt:'+2アクション、+1購入、+2コイン。'},
 lab:{jp:'研究所',cost:5,types:['action'],txt:'+2カード、+1アクション。'},
 library:{jp:'書庫',cost:5,types:['action'],txt:'手札が7枚になるまでカードを引く。その途中で引いたアクションカードは脇に置いてもよい(脇に置いたカードは最後に捨て札にする)。'},
 market:{jp:'市場',cost:5,types:['action'],txt:'+1カード、+1アクション、+1購入、+1コイン。'},
 mine:{jp:'鉱山',cost:5,types:['action'],txt:'手札の財宝1枚を廃棄してもよい。そうした場合、それよりコストが最大3多い財宝1枚を獲得し、手札に加える。'},
 sentry:{jp:'衛兵',cost:5,types:['action'],txt:'+1カード、+1アクション。山札の上から2枚を見る。そのうち好きな枚数を廃棄・捨て札にし、残りを好きな順番で山札の上に戻す。'},
 witch:{jp:'魔女',cost:5,types:['action','attack'],txt:'+2カード。他のプレイヤーは全員、呪い1枚を獲得する。'},
 artisan:{jp:'職人',cost:6,types:['action'],txt:'コスト5以下のカード1枚を獲得し、手札に加える。手札1枚を山札の上に置く。'}};
const KINGDOM=['cellar','chapel','moat','harbinger','merchant','vassal','village','workshop','bureaucrat','gardens','militia','moneylender','poacher','remodel','smithy','throne','bandit','council','festival','lab','library','market','mine','sentry','witch','artisan'];
const PRESETS={first:['cellar','market','merchant','militia','mine','moat','remodel','smithy','village','workshop'],
  size:['artisan','bandit','bureaucrat','chapel','festival','gardens','sentry','throne','witch','workshop'],
  deck:['artisan','bureaucrat','council','festival','harbinger','lab','moneylender','sentry','vassal','village'],
  sleight:['cellar','council','festival','gardens','library','harbinger','militia','poacher','smithy','throne'],
  improve:['artisan','cellar','market','merchant','mine','moat','moneylender','poacher','remodel','witch'],
  silver:['bandit','bureaucrat','chapel','harbinger','lab','merchant','mine','moneylender','throne','vassal']};
const is=(n,t)=>CARD[n].types.includes(t);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const log=(s,m)=>{s.log=[m,...s.log].slice(0,60)};
const BASE=['copper','silver','gold','estate','duchy','province','curse'];

function setup(pl,set){set={...DEF,...set};const n=pl.length;const v=n===2?8:12;
  const k=(PRESETS[set.kingdom]||shuffle(KINGDOM.slice()).slice(0,10)).slice().sort((a,b)=>CARD[a].cost-CARD[b].cost||a.localeCompare(b));
  const supply={copper:60-7*n,silver:40,gold:30,estate:v,duchy:v,province:v,curse:10*(n-1)};k.forEach(x=>supply[x]=x==='gardens'?v:10);
  const s={supply,kingdom:k,trash:[],players:pl.map(p=>({id:p.id,name:p.name,cpu:!!p.cpu,deck:shuffle([...Array(7).fill('copper'),...Array(3).fill('estate')]),hand:[],disc:[],play:[],aside:[],turns:0})),
    turn:0,phase:'action',actions:1,buys:1,coins:0,merchant:0,silverDone:false,bought:false,stack:[],ask:null,look:[],n:0,log:['ゲーム開始'],over:false,rank:null,set};
  s.players.forEach((p,i)=>draw(s,i,5));return s}
function draw(s,i,n){const p=s.players[i];let got=0;for(let k=0;k<n;k++){if(!p.deck.length){if(!p.disc.length)break;p.deck=shuffle(p.disc);p.disc=[]}p.hand.push(p.deck.pop());got++}return got}
function topCard(s,i){const p=s.players[i];if(!p.deck.length){if(!p.disc.length)return null;p.deck=shuffle(p.disc);p.disc=[]}return p.deck.pop()}
function gain(s,i,n,where='disc'){if(!s.supply[n])return false;s.supply[n]--;const p=s.players[i];if(where==='hand')p.hand.push(n);else if(where==='deck')p.deck.push(n);else p.disc.push(n);return true}
const others=s=>{const o=[];for(let k=1;k<s.players.length;k++)o.push((s.turn+k)%s.players.length);return o};
const emptyPiles=s=>Object.values(s.supply).filter(x=>x===0).length;
const allCards=p=>[...p.deck,...p.hand,...p.disc,...p.play,...p.aside];
function vp(p){const all=allCards(p);return all.reduce((a,n)=>a+(n==='gardens'?Math.floor(all.length/10):(CARD[n].vp||0)),0)}
const ask=(s,o)=>{s.ask=o};
const nm=(s,i)=>s.players[i].name;

/* カード効果:手順を stack に積んで1つずつ処理。選択が必要なら ask で止まる */
function playEffect(s,n){const T=s.turn,st=[];const add=(...x)=>st.push(...x);
  switch(n){
   case'cellar':add({op:'actions',n:1},{op:'cellar'});break;
   case'chapel':add({op:'chapel'});break;
   case'moat':add({op:'draw',n:2});break;
   case'harbinger':add({op:'draw',n:1},{op:'actions',n:1},{op:'harbinger'});break;
   case'merchant':add({op:'draw',n:1},{op:'actions',n:1},{op:'merchant'});break;
   case'vassal':add({op:'coins',n:2},{op:'vassal'});break;
   case'village':add({op:'draw',n:1},{op:'actions',n:2});break;
   case'workshop':add({op:'gainAsk',max:4,to:'disc'});break;
   case'bureaucrat':add({op:'gainTo',c:'silver',to:'deck'},{op:'attack',kind:'bureaucrat'});break;
   case'militia':add({op:'coins',n:2},{op:'attack',kind:'militia'});break;
   case'moneylender':add({op:'moneylender'});break;
   case'poacher':add({op:'draw',n:1},{op:'actions',n:1},{op:'coins',n:1},{op:'poacher'});break;
   case'remodel':add({op:'remodel'});break;
   case'smithy':add({op:'draw',n:3});break;
   case'throne':add({op:'throne'});break;
   case'bandit':add({op:'gainTo',c:'gold',to:'disc'},{op:'attack',kind:'bandit'});break;
   case'council':add({op:'draw',n:4},{op:'buys',n:1},{op:'othersDraw'});break;
   case'festival':add({op:'actions',n:2},{op:'buys',n:1},{op:'coins',n:2});break;
   case'lab':add({op:'draw',n:2},{op:'actions',n:1});break;
   case'library':add({op:'library'});break;
   case'market':add({op:'draw',n:1},{op:'actions',n:1},{op:'buys',n:1},{op:'coins',n:1});break;
   case'mine':add({op:'mine'});break;
   case'sentry':add({op:'draw',n:1},{op:'actions',n:1},{op:'sentry'});break;
   case'witch':add({op:'draw',n:2},{op:'attack',kind:'witch'});break;
   case'artisan':add({op:'gainAsk',max:5,to:'hand'},{op:'artisan2'});break}
  s.stack.unshift(...st)}
function run(s){let guard=0;while(!s.ask&&s.stack.length&&guard++<500){exec(s,s.stack.shift())}}
function exec(s,st){const T=s.turn,p=s.players[T];
  switch(st.op){
   case'draw':draw(s,T,st.n);break;
   case'actions':s.actions+=st.n;break;case'buys':s.buys+=st.n;break;case'coins':s.coins+=st.n;break;
   case'merchant':s.merchant++;break;
   case'othersDraw':others(s).forEach(i=>draw(s,i,1));break;
   case'gainTo':if(gain(s,T,st.c,st.to))log(s,`${nm(s,T)}:${CARD[st.c].jp}を獲得`);break;
   case'cellar':if(!p.hand.length)break;ask(s,{seat:T,type:'hand',min:0,max:p.hand.length,msg:'捨てるカードを選ぶ(同じ枚数を引きます)',then:{op:'cellar2'}});break;
   case'cellar2':{const c=takeIdx(p.hand,st.ans);p.disc.push(...c);draw(s,T,c.length);if(c.length)log(s,`${nm(s,T)}:${c.length}枚入れ替え`);break}
   case'chapel':if(!p.hand.length)break;ask(s,{seat:T,type:'hand',min:0,max:Math.min(4,p.hand.length),msg:'廃棄するカードを4枚まで選ぶ',then:{op:'trashSel'}});break;
   case'trashSel':{const c=takeIdx(s.players[st.seat??T].hand,st.ans);s.trash.push(...c);if(c.length)log(s,`${nm(s,st.seat??T)}:${c.map(x=>CARD[x].jp).join('・')}を廃棄`);break}
   case'harbinger':if(!p.disc.length)break;ask(s,{seat:T,type:'list',list:p.disc.slice(),min:0,max:1,msg:'山札の上に置くカード(任意)',then:{op:'harb2'}});break;
   case'harb2':if(st.ans.length){const c=p.disc.splice(st.ans[0],1)[0];p.deck.push(c);log(s,`${nm(s,T)}:${CARD[c].jp}を山札の上へ`)}break;
   case'vassal':{const c=topCard(s,T);if(!c)break;p.disc.push(c);log(s,`${nm(s,T)}:家臣で${CARD[c].jp}を捨てた`);if(is(c,'action'))ask(s,{seat:T,type:'yn',msg:`${CARD[c].jp}を使いますか?`,then:{op:'vassal2',c}});break}
   case'vassal2':if(st.ans){const k=p.disc.lastIndexOf(st.c);if(k>=0){p.disc.splice(k,1);p.play.push(st.c);log(s,`${nm(s,T)}:${CARD[st.c].jp}を使用`);playEffect(s,st.c)}}break;
   case'gainAsk':{const opts=pilesUpTo(s,st.max,st.filter);if(!opts.length)break;ask(s,{seat:T,type:'supply',max:st.max,filter:st.filter||null,msg:`コスト${st.max}以下のカードを獲得${st.to==='hand'?'(手札へ)':''}`,then:{op:'gainSel',to:st.to}});break}
   case'gainSel':if(gain(s,T,st.ans,st.to))log(s,`${nm(s,T)}:${CARD[st.ans].jp}を獲得`);break;
   case'artisan2':if(!p.hand.length)break;ask(s,{seat:T,type:'hand',min:1,max:1,msg:'山札の上に置くカードを1枚',then:{op:'topSel'}});break;
   case'topSel':{const c=takeIdx(s.players[st.seat??T].hand,st.ans);s.players[st.seat??T].deck.push(...c);break}
   case'moneylender':if(p.hand.includes('copper'))ask(s,{seat:T,type:'yn',msg:'銅貨を廃棄して+3コインにしますか?',then:{op:'ml2'}});break;
   case'ml2':if(st.ans){p.hand.splice(p.hand.indexOf('copper'),1);s.trash.push('copper');s.coins+=3;log(s,`${nm(s,T)}:銅貨を廃棄して+3`)}break;
   case'poacher':{const k=Math.min(emptyPiles(s),p.hand.length);if(k)ask(s,{seat:T,type:'hand',min:k,max:k,msg:`空の山の数だけ(${k}枚)捨てる`,then:{op:'discSel'}});break}
   case'discSel':{const q=s.players[st.seat??T];const c=takeIdx(q.hand,st.ans);q.disc.push(...c);if(c.length)log(s,`${q.name}:${c.length}枚捨てた`);break}
   case'remodel':if(!p.hand.length)break;ask(s,{seat:T,type:'hand',min:1,max:1,msg:'廃棄するカードを1枚(コスト+2まで獲得)',then:{op:'remodel2'}});break;
   case'remodel2':{const c=takeIdx(p.hand,st.ans)[0];s.trash.push(c);log(s,`${nm(s,T)}:${CARD[c].jp}を廃棄`);s.stack.unshift({op:'gainAsk',max:CARD[c].cost+2,to:'disc'});break}
   case'throne':if(p.hand.some(c=>is(c,'action')))ask(s,{seat:T,type:'hand',min:0,max:1,filter:'action',msg:'2回使うアクションを選ぶ(任意)',then:{op:'throne2'}});break;
   case'throne2':if(st.ans.length){const c=takeIdx(p.hand,st.ans)[0];p.play.push(c);log(s,`${nm(s,T)}:${CARD[c].jp}を2回使用`);s.stack.unshift({op:'replay',c},{op:'replay',c})}break;
   case'replay':playEffect(s,st.c);break;
   case'library':{if(p.hand.length>=7||(!p.deck.length&&!p.disc.length)){if(p.aside.length){p.disc.push(...p.aside);p.aside=[]}break}
     const c=topCard(s,T);if(!c)break;p.hand.push(c);s.stack.unshift({op:'library'});if(is(c,'action'))ask(s,{seat:T,type:'yn',msg:`${CARD[c].jp}を引きました。脇に置きますか?`,then:{op:'lib2',c}});break}
   case'lib2':if(st.ans){const k=p.hand.lastIndexOf(st.c);if(k>=0){p.hand.splice(k,1);p.aside.push(st.c)}}break;
   case'mine':if(p.hand.some(c=>is(c,'treasure')))ask(s,{seat:T,type:'hand',min:0,max:1,filter:'treasure',msg:'廃棄する財宝(任意。コスト+3までの財宝を手札に獲得)',then:{op:'mine2'}});break;
   case'mine2':if(st.ans.length){const c=takeIdx(p.hand,st.ans)[0];s.trash.push(c);log(s,`${nm(s,T)}:${CARD[c].jp}を廃棄`);s.stack.unshift({op:'gainAsk',max:CARD[c].cost+3,filter:'treasure',to:'hand'})}break;
   case'sentry':{s.look=[];for(let k=0;k<2;k++){const c=topCard(s,T);if(c)s.look.push(c)}if(!s.look.length)break;ask(s,{seat:T,type:'list',list:s.look.slice(),min:0,max:s.look.length,msg:'廃棄するカード(任意)',then:{op:'sentry2'}});break}
   case'sentry2':{const t=takeIdx(s.look,st.ans);s.trash.push(...t);if(t.length)log(s,`${nm(s,T)}:${t.map(x=>CARD[x].jp).join('・')}を廃棄`);if(s.look.length)ask(s,{seat:T,type:'list',list:s.look.slice(),min:0,max:s.look.length,msg:'捨て札にするカード(任意)',then:{op:'sentry3'}});break}
   case'sentry3':{const d=takeIdx(s.look,st.ans);p.disc.push(...d);if(s.look.length===2)ask(s,{seat:T,type:'list',list:s.look.slice(),min:1,max:1,msg:'山札の一番上にするカード',then:{op:'sentry4'}});else{p.deck.push(...s.look);s.look=[]}break}
   case'sentry4':{const top=s.look.splice(st.ans[0],1)[0];p.deck.push(s.look[0],top);s.look=[];break}
   case'attack':{const steps=[];others(s).forEach(i=>steps.push({op:'moatChk',kind:st.kind,v:i}));s.stack.unshift(...steps);break}
   case'moatChk':{const v=s.players[st.v];if(v.hand.includes('moat'))ask(s,{seat:st.v,type:'yn',msg:`${nm(s,T)}のアタック(${atkName(st.kind)})。堀を公開して防ぎますか?`,then:{op:'moat2',kind:st.kind,v:st.v}});else s.stack.unshift({op:'hit',kind:st.kind,v:st.v});break}
   case'moat2':if(st.ans)log(s,`${nm(s,st.v)}:堀で防いだ`);else s.stack.unshift({op:'hit',kind:st.kind,v:st.v});break;
   case'hit':hit(s,st.kind,st.v);break;
   case'banditSel':{const v=s.players[st.v];const c=st.list[st.ans[0]];const rest=st.list.slice();rest.splice(st.ans[0],1);s.trash.push(c);v.disc.push(...rest);log(s,`${v.name}:${CARD[c].jp}を廃棄された`);break}
  }}
const atkName=k=>CARD[k].jp;
function hit(s,kind,i){const v=s.players[i];
  if(kind==='witch'){if(gain(s,i,'curse'))log(s,`${v.name}:呪いを獲得`)}
  if(kind==='militia'){const k=v.hand.length-3;if(k>0)ask(s,{seat:i,type:'hand',min:k,max:k,msg:`民兵:手札が3枚になるまで${k}枚捨てる`,then:{op:'discSel',seat:i}})}
  if(kind==='bureaucrat'){const vs=v.hand.filter(c=>is(c,'victory'));if(vs.length)ask(s,{seat:i,type:'hand',min:1,max:1,filter:'victory',msg:'役人:勝利点カード1枚を山札の上に置く',then:{op:'topSel',seat:i}});else log(s,`${v.name}:手札に勝利点カードなし`)}
  if(kind==='bandit'){const L=[];for(let k=0;k<2;k++){const c=topCard(s,i);if(c)L.push(c)}const tr=L.map((c,k)=>is(c,'treasure')&&c!=='copper'?k:-1).filter(k=>k>=0);
    if(!tr.length){v.disc.push(...L);if(L.length)log(s,`${v.name}:${L.map(c=>CARD[c].jp).join('・')}を公開して捨てた`)}
    else if(tr.length===1||L[0]===L[1])s.stack.unshift({op:'banditSel',v:i,list:L,ans:[tr[0]]});
    else ask(s,{seat:i,type:'list',list:L,min:1,max:1,filter:'banditT',msg:'山賊:廃棄する財宝を1枚選ぶ',then:{op:'banditSel',v:i,list:L}})}}
function takeIdx(arr,idx){const ix=[...new Set(idx)].sort((a,b)=>b-a);const out=[];ix.forEach(k=>{out.unshift(arr.splice(k,1)[0])});return out}
function pilesUpTo(s,max,filter){return Object.keys(s.supply).filter(n=>s.supply[n]>0&&CARD[n].cost<=max&&(!filter||is(n,filter)))}
function endTurn(s){const p=s.players[s.turn];p.disc.push(...p.hand,...p.play);p.hand=[];p.play=[];p.turns++;draw(s,s.turn,5);
  if(s.supply.province===0||emptyPiles(s)>=3){s.over=true;
    const R=s.players.map((q,i)=>({i,v:vp(q),t:q.turns})).sort((a,b)=>b.v-a.v||a.t-b.t);s.rank=R.map(r=>({i:r.i,score:`${r.v}点・${r.t}手番`}));log(s,'ゲーム終了');return}
  s.turn=(s.turn+1)%s.players.length;Object.assign(s,{phase:'action',actions:1,buys:1,coins:0,merchant:0,silverDone:false,bought:false})}
const actors=s=>s.over?[]:s.ask?[s.ask.seat]:[s.turn];
function playTreasure(s,i){const p=s.players[s.turn];const c=p.hand[i];if(!c||!is(c,'treasure'))return'財宝ではありません';if(s.bought)return'購入後は財宝を出せません';
  p.hand.splice(i,1);p.play.push(c);s.coins+=CARD[c].coin;if(c==='silver'&&!s.silverDone){s.silverDone=true;s.coins+=s.merchant}s.phase='buy';return''}
function apply(s,seat,a){if(s.over)return'ゲームは終了しています';if(!actors(s).includes(seat))return'いまは操作できません';const e=act(s,seat,a);if(!e)s.n++;return e}
function act(s,seat,a){const p=s.players[s.turn];
  if(s.ask){if(a.t!=='answer')return s.ask.msg;const q=s.ask,P=s.players[q.seat];let ans;
    if(q.type==='yn')ans=!!a.yes;
    else if(q.type==='supply'){if(!s.supply[a.pile]||CARD[a.pile].cost>q.max||(q.filter&&!is(a.pile,q.filter)))return'そのカードは選べません';ans=a.pile}
    else{const src=q.type==='hand'?P.hand:q.list;const sel=[...new Set(a.sel||[])];if(sel.length<q.min||sel.length>q.max)return q.min===q.max?`${q.min}枚選んでください`:`${q.min}〜${q.max}枚選んでください`;
      if(sel.some(k=>!(k>=0&&k<src.length)))return'選択が正しくありません';
      if(q.filter&&sel.some(k=>q.filter==='banditT'?!(is(src[k],'treasure')&&src[k]!=='copper'):!is(src[k],q.filter)))return'そのカードは選べません';ans=sel}
    s.ask=null;s.stack.unshift({...q.then,ans});run(s);return''}
  if(seat!==s.turn)return'いまは操作できません';
  if(a.t==='play'){if(s.phase!=='action')return'アクションフェイズではありません';if(s.actions<1)return'アクションが残っていません';const c=p.hand[a.i];if(!c||!is(c,'action'))return'アクションカードではありません';
    s.actions--;p.hand.splice(a.i,1);p.play.push(c);log(s,`${p.name}:${CARD[c].jp}`);playEffect(s,c);run(s);return''}
  if(a.t==='treasure')return playTreasure(s,a.i);
  if(a.t==='allTreasures'){if(s.bought)return'購入後は財宝を出せません';let k;while((k=p.hand.findIndex(c=>is(c,'treasure')))>=0)playTreasure(s,k);s.phase='buy';return''}
  if(a.t==='toBuy'){s.phase='buy';return''}
  if(a.t==='buy'){const n=a.pile;if(!CARD[n]||!(n in s.supply))return'そのカードはありません';if(s.buys<1)return'購入権がありません';if(!s.supply[n])return'売り切れです';if(s.coins<CARD[n].cost)return'コインが足りません';
    s.phase='buy';s.bought=true;s.buys--;s.coins-=CARD[n].cost;gain(s,s.turn,n);log(s,`${p.name}:${CARD[n].jp}を購入`);return''}
  if(a.t==='end'){log(s,`${p.name}:ターン終了`);endTurn(s);return''}
  return'不明な行動'}

/* ===== CPU ===== */
const BUY5=['lab','market','witch','festival','council','library','sentry','bandit','mine'];
const BUY4=['smithy','militia','moneylender','remodel','poacher','gardens','bureaucrat','throne'];
const BUY3=['village','merchant','harbinger','vassal','workshop'];
const NONTERM=['village','festival','lab','market','merchant','poacher','harbinger','cellar','sentry'];
const TERM=['witch','council','smithy','library','militia','bandit','moneylender','mine','artisan','remodel','bureaucrat','vassal','workshop','moat','chapel','throne'];
function aiNormal(s,seat){const p=s.players[seat];
  if(s.ask)return answer(s,seat);
  if(s.phase==='action'&&s.actions>0){const has=n=>p.hand.indexOf(n);
    for(const n of NONTERM){const k=has(n);if(k>=0&&!(n==='cellar'&&!p.hand.some(c=>is(c,'victory')||c==='curse')))return{t:'play',i:k}}
    for(const n of TERM){const k=has(n);if(k<0)continue;if(n==='moneylender'&&!p.hand.includes('copper'))continue;if(n==='mine'&&!p.hand.some(c=>c==='copper'||c==='silver'))continue;
      if(n==='remodel'&&!p.hand.some(c=>['curse','estate','gold'].includes(c)))continue;if(n==='throne'&&p.hand.filter(c=>is(c,'action')).length<2)continue;if(n==='chapel'&&!p.hand.some(c=>c==='curse'||c==='estate'))continue;return{t:'play',i:k}}}
  if(p.hand.some(c=>is(c,'treasure'))&&!s.bought)return{t:'allTreasures'};
  if(s.buys>0){const lv=s.set.cpu;const n=lv==='hard'?chooseHard(s,seat,s.coins):choose(s,seat,s.coins);if(n)return{t:'buy',pile:n}}
  return{t:'end'}}

function chooseHard(s,seat,c,filter){const p=s.players[seat],all=allCards(p),cnt=n=>all.filter(x=>x===n).length,ok=n=>(n in s.supply)&&s.supply[n]>0&&CARD[n].cost<=c&&(!filter||is(n,filter));
  const prov=s.supply.province,my=vp(p),opp=Math.max(...s.players.map((q,j)=>j===seat?-99:vp(q))),n=s.players.length,term=all.filter(x=>TERM.includes(x)).length,money=all.reduce((a,x)=>a+(CARD[x].coin||0),0)/all.length;
  const piles=emptyPiles(s),near=prov<=3||piles>=2;
  if(!filter){
    if(ok('province')){if(prov===1&&my+6<=opp)return ok('duchy')?'duchy':null;if(prov===2&&opp>my&&ok('duchy'))return'duchy';if(cnt('gold')>0||all.length>15)return'province'}
    if(near&&ok('duchy')&&c<8&&(prov<=4||piles>=2))return'duchy';
    if(near&&ok('estate')&&c<5&&(prov<=2||piles>=2))return'estate'}
  const want=(k,max)=>ok(k)&&cnt(k)<max;
  if(want('witch',n>2?2:2)&&c>=5&&cnt('witch')<2)return'witch';
  if(ok('gold')&&c>=6)return'gold';
  if(c>=6&&want('artisan',1))return'artisan';
  if(!filter||filter==='action'){const draw=['smithy','council','library'].find(k=>k in s.supply),tlim=1+Math.floor(all.length/12);
    if(c>=5){if(ok('lab'))return'lab';if(draw==='council'&&want('council',tlim)&&term<tlim)return'council';if(draw==='library'&&want('library',tlim)&&term<tlim)return'library';if(want('militia',1)&&term<tlim&&!draw)return'militia';if(ok('market')&&cnt('market')<2&&all.length>14)return'market'}
    if(c>=4){if(draw==='smithy'&&want('smithy',tlim)&&term<tlim)return'smithy';if(!draw&&want('militia',tlim)&&term<tlim)return'militia';if(!draw&&want('moneylender',1)&&cnt('copper')>5&&all.length<14)return'moneylender'}}
  if(ok('silver')&&c>=3)return'silver';
  if(!filter&&c>=3){if(want('village',term>=2?term-1:0))return'village';if(want('merchant',1)&&cnt('silver')>1)return'merchant'}
  if(!filter&&c>=2&&want('cellar',1)&&all.filter(x=>is(x,'victory')).length>5)return'cellar';
  return null}
function aiEasy(s,seat){const p=s.players[seat],rnd=a=>a[Math.floor(Math.random()*a.length)];
  if(s.ask)return answer(s,seat);
  if(s.phase==='action'&&s.actions>0){const acts=p.hand.map((c,k)=>is(c,'action')?k:-1).filter(k=>k>=0);if(acts.length&&Math.random()<.8)return{t:'play',i:rnd(acts)}}
  if(p.hand.some(c=>is(c,'treasure'))&&!s.bought)return{t:'allTreasures'};
  if(s.buys>0&&!s.bought){const opts=Object.keys(s.supply).filter(n=>s.supply[n]>0&&CARD[n].cost<=s.coins&&n!=='curse'&&n!=='copper');
    if(opts.length&&Math.random()<.85){if(opts.includes('province')&&Math.random()<.6)return{t:'buy',pile:'province'};const best=opts.sort((a,b)=>CARD[b].cost-CARD[a].cost).slice(0,4);return{t:'buy',pile:rnd(best)}}}
  return{t:'end'}}
function ai(s,seat){const lv=s.set.cpu||'normal';return lv==='easy'?aiEasy(s,seat):aiNormal(s,seat)}
function choose(s,seat,c,filter){const p=s.players[seat],all=allCards(p),cnt=n=>all.filter(x=>x===n).length,ok=n=>(n in s.supply)&&s.supply[n]>0&&CARD[n].cost<=c&&(!filter||is(n,filter));
  const prov=s.supply.province,acts=all.filter(x=>is(x,'action')).length,term=all.filter(x=>TERM.includes(x)).length;
  if(!filter){if(ok('province')&&(cnt('gold')>0||prov<=6||all.length>16))return'province';
    if(ok('duchy')&&prov<=4&&c<8)return'duchy';if(ok('estate')&&prov<=2&&c<5)return'estate';}
  if(ok('gold')&&c>=6)return'gold';
  if(c>=6&&ok('artisan')&&cnt('artisan')<1)return'artisan';
  if(!filter||filter==='action'){for(const n of BUY5)if(ok(n)&&c>=5&&(n!=='witch'||cnt('witch')<2)&&(TERM.includes(n)?term<all.length/8:true))return n;
    for(const n of BUY4)if(ok(n)&&c>=4&&term<all.length/9&&(n!=='gardens'))return n;}
  if(ok('silver')&&c>=3)return'silver';
  if(!filter)for(const n of BUY3)if(ok(n)&&cnt(n)<2&&acts<all.length/5)return n;
  return null}
function junk(n){return n==='curse'?0:n==='estate'?1:n==='copper'?2:is(n,'victory')?1.5:3+CARD[n].cost}
function answer(s,seat){const q=s.ask,p=s.players[seat];
  if(q.type==='yn'){if(q.then.op==='lib2')return{t:'answer',yes:s.actions===0};return{t:'answer',yes:true}}
  if(q.type==='supply'){const n=(s.set.cpu==='hard'?chooseHard(s,seat,q.max,q.filter):choose(s,seat,q.max,q.filter))||pilesUpTo(s,q.max,q.filter).filter(n=>n!=='curse').sort((a,b)=>CARD[b].cost-CARD[a].cost)[0]||pilesUpTo(s,q.max,q.filter)[0];return{t:'answer',pile:n}}
  const src=q.type==='hand'?p.hand:q.list,op=q.then.op;const idx=src.map((c,k)=>k);const okF=k=>!q.filter||(q.filter==='banditT'?is(src[k],'treasure')&&src[k]!=='copper':is(src[k],q.filter));
  let pick;
  if(op==='cellar2')pick=idx.filter(k=>is(src[k],'victory')||src[k]==='curse');
  else if(op==='trashSel'){const money=allCards(p).reduce((a,c)=>a+(CARD[c].coin||0),0);let m=money;pick=idx.filter(k=>{if(src[k]==='curse'||src[k]==='estate')return true;if(src[k]==='copper'&&m>7){m--;return true}return false}).slice(0,q.max)}
  else if(op==='harb2')pick=idx.filter(k=>['gold','lab','market','witch','smithy','silver'].includes(src[k])).sort((a,b)=>CARD[src[b]].cost-CARD[src[a]].cost).slice(0,1);
  else if(op==='throne2')pick=idx.filter(okF).sort((a,b)=>CARD[src[b]].cost-CARD[src[a]].cost).slice(0,1);
  else if(op==='mine2')pick=idx.filter(k=>src[k]==='silver'&&s.supply.gold||src[k]==='copper'&&s.supply.silver).sort((a,b)=>CARD[src[b]].cost-CARD[src[a]].cost).slice(0,1);
  else if(op==='sentry2')pick=idx.filter(k=>src[k]==='curse'||src[k]==='estate');
  else if(op==='sentry3')pick=idx.filter(k=>is(src[k],'victory')||src[k]==='copper');
  else if(op==='remodel2')pick=[idx.sort((a,b)=>{const v=c=>c==='gold'&&s.supply.province<=6?-1:junk(c);return v(src[a])-v(src[b])})[0]];
  else if(op==='banditSel')pick=[idx.filter(okF).sort((a,b)=>CARD[src[a]].cost-CARD[src[b]].cost)[0]];
  else pick=idx.filter(okF).sort((a,b)=>junk(src[a])-junk(src[b]));
  pick=pick.filter(k=>k!=null&&okF(k));
  if(pick.length>q.max)pick=pick.slice(0,q.max);
  if(pick.length<q.min){const rest=idx.filter(k=>okF(k)&&!pick.includes(k)).sort((a,b)=>junk(src[a])-junk(src[b]));while(pick.length<q.min&&rest.length)pick.push(rest.shift())}
  return{t:'answer',sel:pick}}
function aiFallback(s,seat){if(s.ask){const q=s.ask;if(q.type==='yn')return{t:'answer',yes:false};if(q.type==='supply')return{t:'answer',pile:pilesUpTo(s,q.max,q.filter)[0]};const src=q.type==='hand'?s.players[seat].hand:q.list;const okF=k=>!q.filter||(q.filter==='banditT'?is(src[k],'treasure')&&src[k]!=='copper':is(src[k],q.filter));return{t:'answer',sel:src.map((_,k)=>k).filter(okF).slice(0,q.min)}}return{t:'end'}}

/* ===== 描画 ===== */
const IC={
copper:'<circle cx="12" cy="12" r="8" fill="#c27a3e" stroke="#7a4518"/><circle cx="12" cy="12" r="5" fill="none" stroke="#e8a56a"/>',
silver:'<circle cx="12" cy="12" r="8" fill="#c9ccd3" stroke="#6f7480"/><circle cx="12" cy="12" r="5" fill="none" stroke="#f2f3f6"/>',
gold:'<circle cx="12" cy="12" r="8" fill="#e8b93a" stroke="#8a6410"/><circle cx="12" cy="12" r="5" fill="none" stroke="#fde28a"/><path d="M12 8v8M10 10h4" stroke="#8a6410"/>',
estate:'<path d="M4 20V11l8-6 8 6v9z" fill="#6aa05a"/><path d="M10 20v-5h4v5" fill="#3d6b33"/>',
duchy:'<path d="M4 20V9h3V6h3v3h4V6h3v3h3v11z" fill="#4f8a44"/><path d="M10 20v-5h4v5" fill="#2e5a26"/>',
province:'<path d="M3 20V8h3V5h3v3h2V3h2v5h2V5h3v3h3v12z" fill="#2f6f3a"/><path d="M12 3h4l-1 1.5 1 1.5h-4" fill="#d33"/><path d="M10 20v-5h4v5" fill="#1d4a25"/>',
curse:'<circle cx="12" cy="10" r="7" fill="#efe4f7"/><circle cx="9.5" cy="10" r="1.7" fill="#4a2a66"/><circle cx="14.5" cy="10" r="1.7" fill="#4a2a66"/><path d="M9 17h6v3H9z" fill="#efe4f7"/>',
cellar:'<path d="M7 4h10l1.5 8L17 20H7l-1.5-8z" fill="#9a6a3a" stroke="#5a3a1c"/><path d="M6 9h12M6 15h12" stroke="#5a3a1c"/>',
chapel:'<path d="M6 21V11l6-4 6 4v10z" fill="#d8cfbf" stroke="#6b5a40"/><path d="M12 2v5M10 4h4" stroke="#6b5a40"/><path d="M10 21v-4h4v4" fill="#6b5a40"/>',
moat:'<path d="M7 13V5h10v8" fill="#9aa3ad" stroke="#4b525b"/><path d="M3 15q2-2 4.5 0t4.5 0 4.5 0 4.5 0M3 19q2-2 4.5 0t4.5 0 4.5 0 4.5 0" stroke="#2d6aa8" stroke-width="1.6" fill="none"/>',
harbinger:'<path d="M4 10v4l11 5V5z" fill="#c9a24a" stroke="#6b4a12"/><path d="M15 9h4v6h-4" fill="#e3c26a" stroke="#6b4a12"/>',
merchant:'<path d="M7 8h10l2 12H5z" fill="#b5834a" stroke="#5a3a1c"/><path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="#5a3a1c"/><circle cx="12" cy="14" r="2" fill="#e8b93a"/>',
vassal:'<path d="M6 14a6 6 0 0 1 12 0v6H6z" fill="#a7adb6" stroke="#4b525b"/><path d="M6 14h12M12 8v12" stroke="#4b525b"/>',
village:'<path d="M2 20v-7l5-4 5 4v7z" fill="#c98a4a" stroke="#5a3a1c"/><path d="M11 20v-9l5.5-5 5.5 5v9z" fill="#d9a066" stroke="#5a3a1c"/><path d="M15 20v-4h3v4" fill="#5a3a1c"/>',
workshop:'<path d="M13 3l7 7-3 3-7-7z" fill="#8a8f99" stroke="#3a3e45"/><path d="M11.5 8.5 3 20" stroke="#7a4f2a" stroke-width="2.4" stroke-linecap="round"/>',
bureaucrat:'<path d="M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2z" fill="#f3e6c6" stroke="#6b4a2a"/><path d="M9 9h6M9 12h6M9 15h4" stroke="#6b4a2a"/><circle cx="16" cy="18" r="2.2" fill="#c0392b"/>',
gardens:'<g fill="#e46a8a"><circle cx="12" cy="7" r="3"/><circle cx="8" cy="11" r="3"/><circle cx="16" cy="11" r="3"/><circle cx="10" cy="15" r="3"/><circle cx="14" cy="15" r="3"/></g><circle cx="12" cy="11.5" r="2.4" fill="#f5d34a"/><path d="M12 18v4" stroke="#3d7a35" stroke-width="2"/>',
militia:'<path d="M5 20 19 4" stroke="#6b4a2a" stroke-width="2" stroke-linecap="round"/><path d="M16 3h5v5z" fill="#9aa3ad"/><path d="M4 9h8v5q0 4-4 6-4-2-4-6z" fill="#b03a2e" stroke="#5a1a14"/>',
moneylender:'<g fill="#e8b93a" stroke="#8a6410"><ellipse cx="12" cy="18" rx="7" ry="2.5"/><ellipse cx="12" cy="14.5" rx="7" ry="2.5"/><ellipse cx="12" cy="11" rx="7" ry="2.5"/></g><path d="M12 3v5M10 5l2-2 2 2" stroke="#3a2a14" fill="none"/>',
poacher:'<path d="M6 3q11 9 0 18" fill="none" stroke="#7a4f2a" stroke-width="2"/><path d="M6 3v18" stroke="#3a2a14"/><path d="M4 12h15" stroke="#3a2a14" stroke-width="1.5"/><path d="M16 9l4 3-4 3z" fill="#9aa3ad"/>',
remodel:'<g fill="#c0602f" stroke="#7a3214"><rect x="3" y="15" width="8" height="5"/><rect x="11" y="15" width="8" height="5"/><rect x="7" y="10" width="8" height="5"/></g><path d="M15 3l6 6-3 1-4-4z" fill="#9aa3ad" stroke="#3a3e45"/>',
smithy:'<path d="M3 8h12l5-2v5h-5l-2 3H7l-2-3H3z" fill="#5d636c" stroke="#2a2d32"/><path d="M8 14v4h7v-4" fill="#5d636c"/><path d="M5 20h13" stroke="#2a2d32" stroke-width="2"/><path d="M17 2l-2 3M20 3l-3 2" stroke="#ff8a3a"/>',
throne:'<path d="M4 18 3 7l5 4 4-6 4 6 5-4-1 11z" fill="#e8b93a" stroke="#8a6410"/><circle cx="12" cy="14" r="1.6" fill="#c0392b"/><circle cx="7.5" cy="15" r="1.1" fill="#2c68d8"/><circle cx="16.5" cy="15" r="1.1" fill="#16955c"/>',
bandit:'<path d="M3 10q9-4 18 0-1 6-5 6-2 0-4-2-2 2-4 2-4 0-5-6z" fill="#2b2522"/><circle cx="8.5" cy="11.5" r="1.4" fill="#f3e6c6"/><circle cx="15.5" cy="11.5" r="1.4" fill="#f3e6c6"/>',
council:'<rect x="3" y="13" width="18" height="3" rx="1" fill="#7a4f2a"/><g fill="#5b3f8a"><circle cx="6" cy="9" r="2.4"/><circle cx="12" cy="7.5" r="2.6"/><circle cx="18" cy="9" r="2.4"/></g><path d="M5 16v4M19 16v4" stroke="#5a3a1c" stroke-width="1.6"/>',
festival:'<path d="M6 21V3" stroke="#5a3a1c" stroke-width="1.6"/><path d="M6 4h13l-3 4 3 4H6z" fill="#d33a5a" stroke="#7a1a2a"/><circle cx="17" cy="17" r="1.5" fill="#f5d34a"/><circle cx="13" cy="19" r="1.2" fill="#2c68d8"/>',
lab:'<path d="M9 3h6M10 3v6l-5 10q-1 2 1 2h12q2 0 1-2l-5-10V3" fill="#dff2ea" stroke="#2d5a4a"/><path d="M7 15h10l2 4q1 2-1 2H6q-2 0-1-2z" fill="#4fc19a"/>',
library:'<g stroke="#3a2a14"><rect x="3" y="5" width="4" height="15" fill="#2c68d8"/><rect x="7" y="7" width="4" height="13" fill="#c0392b"/><rect x="11" y="4" width="4" height="16" fill="#16955c"/><rect x="15" y="6" width="5" height="14" fill="#c9a24a" transform="rotate(8 17 13)"/></g>',
market:'<path d="M3 9h18l-2-5H5z" fill="#d33a3a" stroke="#7a1a1a"/><path d="M5 9v11h14V9" fill="#f3e6c6" stroke="#6b4a2a"/><path d="M9 20v-6h6v6" fill="#7a4f2a"/><path d="M7 4v5M12 4v5M17 4v5" stroke="#fff"/>',
mine:'<path d="M3 9q9-7 18 0" fill="none" stroke="#7a838d" stroke-width="2.4" stroke-linecap="round"/><path d="M12 5v16" stroke="#7a4f2a" stroke-width="2.2" stroke-linecap="round"/><path d="M4 20l3-3 3 3z" fill="#e8b93a"/>',
sentry:'<path d="M2 12q10-9 20 0-10 9-20 0z" fill="#f3e6c6" stroke="#3a2a14"/><circle cx="12" cy="12" r="3.5" fill="#2c68d8"/><circle cx="12" cy="12" r="1.5" fill="#111"/>',
witch:'<path d="M3 19h18" stroke="#2b2522" stroke-width="2.2" stroke-linecap="round"/><path d="M6 19 11 3l3 6 2 10z" fill="#2b2522"/><path d="M7 16h10" stroke="#8a4fc0" stroke-width="2"/><circle cx="18" cy="6" r="1.2" fill="#b07ae0"/>',
artisan:'<path d="M9 3h6l-1 4q5 3 3 10-1 4-5 4t-5-4q-2-7 3-10z" fill="#c9773a" stroke="#6b3a14"/><path d="M8 12h8" stroke="#f3d6a8"/>'};
const TC={action:'#efe6d2',treasure:'#f2d47a',victory:'#a9d18e',curse:'#b48ad6',attack:'#efe6d2',reaction:'#9cc5ea'};
const CSS=`
.dm .status{font-weight:900;font-size:17px;padding:10px 14px;border-radius:12px;background:#00000040;margin-bottom:10px}
.dm .status.me{background:var(--acc);color:#1d0f06}
.dm .pls{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px}
.dm .pl{flex:1 0 140px;background:var(--bg2);border:2px solid var(--line);border-radius:14px;padding:8px 10px;font-size:14px}
.dm .pl.turn{border-color:var(--acc)}
.dm .pl .h{display:flex;justify-content:space-between;font-weight:900;font-size:16px}
.dm .pl .h b{font:800 22px var(--num)}
.dm .sup{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.dm .base{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-bottom:8px}
.dm .cd{position:relative;border-radius:10px;border:3px solid #3a2a1a;padding:4px 4px 6px;text-align:center;color:#2a1d14;background:linear-gradient(#f8f0dc,#eadbb8);box-shadow:0 4px 10px #0008,inset 0 0 0 2px #fff6;display:flex;flex-direction:column;gap:3px;width:100%;align-items:stretch}
.dm .cd .nm{font-weight:900;font-size:14px;line-height:1.2;background:linear-gradient(#fffaf0,#efe1bf);border:1.5px solid #8a6a3a;border-radius:999px;padding:1px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dm .cd .art{display:flex;align-items:center;justify-content:center;aspect-ratio:1.5;border-radius:5px;background:radial-gradient(circle at 50% 40%,#fff8e6,color-mix(in srgb,var(--tc) 70%,#6b4a2a));border:1.5px solid #6b4a2a}
.dm .cd .art svg{width:62%;height:auto;filter:drop-shadow(0 2px 2px #0005)}
.dm .cd .tx{font-size:13px;line-height:1.3;text-align:left;padding:0 2px;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.dm .cd .tg{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;font-weight:900;background:var(--tc);border-radius:4px;padding:1px 2px 1px 26px;margin-top:auto;text-align:center;border:1px solid #0003}
.dm .cd .co{position:absolute;left:3px;bottom:3px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe08a,#c9951f 60%,#8a6410);color:#2a1d14;font:800 14px/22px var(--num);text-align:center;border:1.5px solid #6b4a12}
.dm .cd .ct{position:absolute;right:4px;top:30px;font:800 13px var(--num);background:#2a1d14d0;color:#fff;border-radius:6px;padding:0 6px}
.dm .cd.empty{opacity:.35}
.dm .cd.buyable{outline:3px solid #7bea9a;outline-offset:1px}
.dm .sup .cd .tx,.dm .base .cd .tx{display:none}
.dm .base .cd .tg{font-size:11px;padding-left:22px}
.dm .hand{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 8px}
.dm .hand .cd{flex:0 0 118px}
.dm .hand .cd.sel{outline:4px solid var(--acc);transform:translateY(-6px)}
.dm .hand .cd.dim{opacity:.5}
.dm .hud{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
.dm .hud span{background:#00000040;border-radius:10px;padding:6px 12px;font-weight:900}
.dm .hud b{font:800 20px var(--num);margin-left:4px}
.dm .lbl{font-size:13px;color:var(--mut);margin:12px 0 4px}
.dm .play{display:flex;gap:4px;flex-wrap:wrap}
.dm .play span{font-size:13px;font-weight:700;background:var(--tc);color:#2a1d14;border-radius:6px;padding:2px 8px}
.dm .bar{position:fixed;left:0;right:0;bottom:0;background:#120c08f0;border-top:1.5px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom));z-index:20}
.dm .bar .in{max-width:1100px;margin:0 auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dm .bar .msg{flex:1 1 200px;font-weight:700}
.dm .log{margin-top:12px;font-size:14px;color:var(--mut)}
.dm .log summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;color:var(--ink)}
.dm .log ol{margin:0;padding-left:1.4em;max-height:220px;overflow:auto}
.dmsheet .list{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.dmsheet .list button{min-height:48px;padding:6px 12px;border-radius:10px;border:0;background:var(--tc);color:#2a1d14;font-weight:900}
.dmsheet .list button.on{outline:4px solid var(--acc)}
@media(max-width:700px){.dm .sup{grid-template-columns:repeat(3,minmax(0,1fr))}.dm .base{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
let cssDone=false;
const tcol=n=>{const t=CARD[n].types;return TC[t.includes('reaction')?'reaction':t.includes('curse')?'curse':t.includes('victory')?'victory':t.includes('treasure')?'treasure':'action']};
const tags=n=>CARD[n].types.map(t=>({action:'アクション',attack:'攻撃',reaction:'反応',treasure:'財宝',victory:'勝利点',curse:'呪い'})[t]).join('・');
function cardBtn(n,attrs='',cls='',count=null){const c=CARD[n];const tx=c.txt||(c.coin?`+${c.coin}コイン`:c.vp!=null?`${c.vp}点`:'');
  return`<button class="cd ${cls}" style="--tc:${tcol(n)}" ${attrs}><span class="nm">${c.jp}</span><span class="art"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg></span><span class="tx">${tx}</span><span class="tg">${tags(n)}</span><span class="co">${c.cost}</span>${count!=null?`<span class="ct">${count}</span>`:''}</button>`}
function render(root,s,ctx){if(!cssDone){const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);cssDone=true}
  const esc=ctx.esc,ui=ctx.ui,me=ctx.view,view=me<0?s.turn:me,p=s.players[view],act=actors(s);
  const myTurn=ctx.can(s.turn)&&view===s.turn&&!s.ask,myAsk=s.ask&&ctx.can(s.ask.seat)&&view===s.ask.seat;
  if(ui.n!==s.n){ui.n=s.n;ui.sel=[]}ui.sel=ui.sel||[];
  const buyMode=myTurn&&s.buys>0;
  const askHand=myAsk&&s.ask.type==='hand',askSup=myAsk&&s.ask.type==='supply';
  const supOK=n=>askSup?(s.supply[n]>0&&CARD[n].cost<=s.ask.max&&(!s.ask.filter||is(n,s.ask.filter))):(buyMode&&(s.phase==='buy'||s.coins>0)&&s.supply[n]>0&&CARD[n].cost<=s.coins);
  const status=s.over?'ゲーム終了':myAsk?esc(s.ask.msg):s.ask?`${esc(s.players[s.ask.seat].name)}が選択中`:myTurn?(s.phase==='action'?'アクションフェイズ:アクションを使うか、財宝を出して購入へ':'購入フェイズ:サプライから購入'):`${esc(s.players[s.turn].name)}の番`;
  const handOK=k=>{const c=p.hand[k];if(askHand){const f=s.ask.filter;return!f||is(c,f)}if(!myTurn)return false;if(is(c,'action'))return s.phase==='action'&&s.actions>0;if(is(c,'treasure'))return!s.bought;return false};
  root.innerHTML=`<div class="dm">
   <div class="pls">${s.players.map((q,i)=>`<div class="pl ${i===s.turn?'turn':''}"><div class="h"><span style="color:${ctx.col[i]}">${esc(q.name)}</span><b>${vp(q)}</b></div>手札${q.hand.length}・山札${q.deck.length}・捨て札${q.disc.length}</div>`).join('')}</div>
   <div class="status ${myTurn||myAsk?'me':''}">${status}</div>
   <div class="base">${BASE.map(n=>cardBtn(n,`data-pile="${n}"`,(s.supply[n]?'':'empty ')+(supOK(n)?'buyable':''),s.supply[n])).join('')}</div>
   <div class="sup">${s.kingdom.map(n=>cardBtn(n,`data-pile="${n}"`,(s.supply[n]?'':'empty ')+(supOK(n)?'buyable':''),s.supply[n])).join('')}</div>
   <div class="hud"><span>アクション<b>${s.actions}</b></span><span>購入<b>${s.buys}</b></span><span>コイン<b>${s.coins}</b></span><span class="note">廃棄${s.trash.length}・空の山${emptyPiles(s)}</span></div>
   <div class="lbl">場に出したカード(${esc(s.players[s.turn].name)})</div><div class="play">${s.players[s.turn].play.map(n=>`<span style="--tc:${tcol(n)}">${CARD[n].jp}</span>`).join('')||'<span class="note" style="background:none;color:var(--mut)">なし</span>'}</div>
   <div class="lbl">${esc(p.name)}の手札${me<0?'(観戦中)':''}</div>
   <div class="hand">${me<0?'':p.hand.map((n,k)=>cardBtn(n,`data-h="${k}"`,(ui.sel.includes(k)?'sel ':'')+(handOK(k)?'':'dim'))).join('')}</div>
   <details class="log"><summary>行動ログ</summary><ol>${s.log.map(l=>`<li>${esc(l)}</li>`).join('')}</ol></details>
   ${myTurn?`<div class="bar"><div class="in"><span class="msg">${s.phase==='action'?'手札のアクションをタップで使用':'光っているカードをタップで購入'}</span>${!s.bought&&p.hand.some(c=>is(c,'treasure'))?'<button class="btn ghost" data-a="allTreasures">財宝を全部出す</button>':''}${s.phase==='action'?'<button class="btn ghost" data-a="toBuy">購入へ</button>':''}<button class="btn" data-a="end">ターン終了</button></div></div>`:''}
   ${askHand?`<div class="bar"><div class="in"><span class="msg">${esc(s.ask.msg)}(${ui.sel.length}枚選択)</span><button class="btn" data-a="ok" ${ui.sel.length>=s.ask.min&&ui.sel.length<=s.ask.max?'':'disabled'}>決定</button></div></div>`:''}
   ${askSup?`<div class="bar"><div class="in"><span class="msg">${esc(s.ask.msg)}:光っているカードをタップ</span></div></div>`:''}
  </div>`;
  const R_=()=>render(root,s,ctx);
  root.querySelector('.dm').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;
    if(t.dataset.h!=null){const k=+t.dataset.h;if(askHand){if(!handOK(k))return ctx.toast('そのカードは選べません');const i=ui.sel.indexOf(k);if(i>=0)ui.sel.splice(i,1);else{if(ui.sel.length>=s.ask.max){if(s.ask.max===1)ui.sel=[];else return ctx.toast(`${s.ask.max}枚までです`)}ui.sel.push(k)}return R_()}
      if(!myTurn)return;const c=p.hand[k];if(is(c,'action'))return s.phase==='action'&&s.actions>0?ctx.send({t:'play',i:k}):ctx.toast(s.phase!=='action'?'購入フェイズではアクションは使えません':'アクションが残っていません');
      if(is(c,'treasure'))return ctx.send({t:'treasure',i:k});return}
    if(t.dataset.pile){const n=t.dataset.pile;if(askSup){if(!supOK(n))return ctx.toast('そのカードは選べません');return ctx.send({t:'answer',pile:n},s.ask.seat)}
      return pileSheet(s,ctx,n,buyMode&&supOK(n))}
    const a=t.dataset.a;if(a==='ok'){const sel=ui.sel.slice();ui.sel=[];return ctx.send({t:'answer',sel},s.ask.seat)}if(a)ctx.send({t:a})};
  const key='ask:'+s.n;
  if(myAsk&&(s.ask.type==='yn'||s.ask.type==='list')&&ui.sk!==key){ui.sk=key;askSheet(s,ctx)}}
function pileSheet(s,ctx,n,can){const c=CARD[n];ctx.openSheet(`<div class="dm dmsheet"><h3>${c.jp}</h3><div class="note">${tags(n)}・コスト${c.cost}・残り${s.supply[n]}</div><p>${c.txt||(c.coin?`+${c.coin}コイン`:`${c.vp}点`)}</p>
  <div class="acts"><button class="btn ghost" id="pX">閉じる</button>${can?`<button class="btn" id="pB">購入する(残りコイン${s.coins-c.cost})</button>`:''}</div></div>`);
  document.getElementById('pX').onclick=ctx.closeSheet;const b=document.getElementById('pB');if(b)b.onclick=()=>{ctx.closeSheet();ctx.send({t:'buy',pile:n})}}
function askSheet(s,ctx){const q=s.ask,seat=q.seat;
  if(q.type==='yn'){ctx.openSheet(`<div class="dmsheet"><h3>${ctx.esc(q.msg)}</h3><div class="acts"><button class="btn ghost" id="aN">いいえ</button><button class="btn" id="aY">はい</button></div></div>`);
    document.getElementById('aN').onclick=()=>{ctx.closeSheet();ctx.send({t:'answer',yes:false},seat)};document.getElementById('aY').onclick=()=>{ctx.closeSheet();ctx.send({t:'answer',yes:true},seat)};return}
  let sel=[];const draw=()=>{ctx.openSheet(`<div class="dmsheet"><h3>${ctx.esc(q.msg)}</h3><div class="note">${q.min===q.max?q.min+'枚':q.min+'〜'+q.max+'枚'}選択</div>
    <div class="list">${q.list.map((n,k)=>`<button data-k="${k}" class="${sel.includes(k)?'on':''}" style="--tc:${tcol(n)}">${CARD[n].jp}</button>`).join('')}</div>
    <div class="acts"><button class="btn" id="aOk" ${sel.length>=q.min&&sel.length<=q.max?'':'disabled'}>決定</button></div></div>`);
    document.querySelectorAll('#sheet [data-k]').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;const i=sel.indexOf(k);if(i>=0)sel.splice(i,1);else{if(sel.length>=q.max){if(q.max===1)sel=[];else return}sel.push(k)}draw()});
    document.getElementById('aOk').onclick=()=>{ctx.closeSheet();ctx.send({t:'answer',sel},seat)}};draw()}

G.dom={id:'dom',name:'王国デッキ',tag:'カードを買って自分の山札を育て、勝利点を集める。2〜4人・約30分(ドミニオン風・基本26種)',min:2,max:4,
  settings:[['cpu','CPUの強さ',[['easy','弱い'],['normal','ふつう'],['hard','強い']]],['kingdom','王国カード(公式推奨)',[['first','最初のゲーム'],['size','サイズ変形'],['deck','デッキトップ'],['sleight','臨機応変'],['improve','改善'],['silver','銀と金'],['random','ランダム10種']]]],
  defaults:DEF,setup,actors,apply,ai,render,aiFallback,
  artSvg:'<svg viewBox="0 0 300 110" style="width:100%;height:100%">'+[0,1,2,3,4].map(i=>`<rect x="${40+i*44}" y="${18+Math.abs(2-i)*6}" width="60" height="84" rx="7" transform="rotate(${(i-2)*8} ${70+i*44} 100)" fill="${['#f2d47a','#efe6d2','#a9d18e','#efe6d2','#f2d47a'][i]}" stroke="#6b4a12" stroke-width="2"/>`).join('')+'</svg>',
  _test:{CARD,vp,allCards,KINGDOM}};
})(typeof window!=='undefined'?(window.GAMES=window.GAMES||{}):(globalThis.GAMES=globalThis.GAMES||{}));
