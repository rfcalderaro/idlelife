'use strict';
/* Quest: o herói vive sozinho e a rotina registrada decide como ele se sai.
   Usa S, act(), total(), add(), iso(), esc(), num(), save() e $ do index.html (só em tempo de execução). */
const TIERS=[[1,'Aprendiz'],[10,'Aventureiro'],[25,'Cavaleiro'],[50,'Campeão'],[100,'Lenda']];
const ZONES=[
  {n:'Campos do Começo',far:'#6d8f7a',mid:'#4f8a55',gnd:'#3c6b3f',mon:'#7ac74f'},
  {n:'Floresta Sussurrante',far:'#4c6f70',mid:'#2f5f4a',gnd:'#264a35',mon:'#b06ad8'},
  {n:'Deserto de Âmbar',far:'#b98a5e',mid:'#c79a55',gnd:'#9c7038',mon:'#e2703a'},
  {n:'Montanha Gelada',far:'#8fa3c4',mid:'#b9c9de',gnd:'#8da2bd',mon:'#4ab4f0'},
  {n:'Cidadela Antiga',far:'#75648a',mid:'#5c4a72',gnd:'#43344f',mon:'#d9b04a'},
  {n:'Portões do Submundo',far:'#6b2f45',mid:'#54233a',gnd:'#351627',mon:'#ff5a3a'},
];
const GUARDS=['Javali de Bronze','Coruja da Névoa','Escorpião Rei','Gigante de Gelo','Estátua Viva','Cão de Três Cabeças'];
const LOOK={
  pele:['#ffe0c7','#f2c19c','#d99b6c','#b0714a','#7d4a2e','#54301f'],
  cor:['#1d1a22','#4a2c1c','#8a5a2e','#d9a441','#b5482a','#9a9aa5'],
  roupa:['#c8433a','#2f7fd0','#2f9a5f','#8a4fc0','#e08a2a','#3a3f58'],
  cabelo:['Curto','Topete','Cacheado','Comprido','Raspado','Careca'],
  barba:['Sem barba','Bigode','Cavanhaque','Barba cheia'],
  oculos:['Sem óculos','Óculos'],
};
const LOOKN={pele:'Pele',cor:'Cor do cabelo',roupa:'Roupa',cabelo:'Cabelo',barba:'Barba',oculos:'Óculos'};
const zoneI=l=>Math.floor(l/10)%ZONES.length;
const tierI=l=>TIERS.filter(t=>l>=t[0]).length-1;
const needXP=l=>30+10*l;

function newQ(){return{t:Date.now(),born:Date.now(),l:1,xp:0,hp:80,gold:0,rest:0,wait:0,won:0,falls:0,pot:'',claim:{d:'',ids:[]},name:'Herói',look:null,log:[{t:Date.now(),m:'A jornada começou.'}]}}
function cleanQ(r){
  const q=newQ();if(!r||typeof r!=='object')return q;
  q.t=num(r.t,0,Date.now(),q.t);q.born=num(r.born,0,Date.now(),q.t);q.l=Math.floor(num(r.l,1,9999,1));q.xp=num(r.xp,0,needXP(q.l),0);q.hp=num(r.hp,0,100,80);
  q.gold=num(r.gold,0,1e9,0);q.rest=num(r.rest,0,240,0);q.wait=num(r.wait,0,120,0);q.won=Math.floor(num(r.won,0,999,0));q.falls=Math.floor(num(r.falls,0,99999,0));
  if(typeof r.pot==='string')q.pot=r.pot.slice(0,10);
  if(r.claim&&Array.isArray(r.claim.ids))q.claim={d:String(r.claim.d).slice(0,10),ids:r.claim.ids.map(String).slice(0,9)};
  if(typeof r.name==='string'&&r.name.trim())q.name=r.name.trim().slice(0,16);
  if(r.look&&typeof r.look==='object'){q.look={};for(const k in LOOK)q.look[k]=Math.floor(num(r.look[k],0,LOOK[k].length-1,0))}
  if(Array.isArray(r.log))q.log=r.log.filter(x=>x&&typeof x==='object').slice(0,30).map(x=>({t:num(x.t,0,8e15,0),m:String(x.m).slice(0,160)}));
  return q;
}
const lookOf=()=>S.q.look||{pele:1,cor:1,roupa:1,cabelo:0,barba:0,oculos:0};

/* Atributos de um dia, de 0 a 1 */
const ATTR=[
  {k:'vig',i:'😴',n:'Vigor',up:'dormir de 7 a 9h'},
  {k:'nut',i:'🍛',n:'Nutrição',up:'refeições, água e frutas'},
  {k:'forca',i:'💪',n:'Força',up:'atividade física e alongamento'},
  {k:'foco',i:'🧠',n:'Foco',up:'leitura, estudo, trabalho e meditação'},
  {k:'ani',i:'😊',n:'Ânimo',up:'lazer, família e amigos'},
];
function dayStats(k){
  const d=S.days[k]||{},v=id=>d[id]?.v||0,c=x=>Math.min(1,Math.max(0,x)),sl=v('dormir');
  return{
    r:Math.min(1.2,total(k)/S.goal),
    vig:sl?c(1-(sl<7?7-sl:sl>9?sl-9:0)*.25):0,
    nut:c((v('cafe')+v('almoco')+v('janta'))*.25+Math.min(1,v('agua')/6)*.15+Math.min(1,v('fruta')/2)*.1-v('fastfood')*.1),
    forca:c(v('fisica')/30*.8+v('along')/10*.2+v('arlivre')/30*.2-v('cigarro')*.05),
    foco:c((v('leitura')+v('estudo')+v('medita')*2)/45+v('trabalho')/480*.6+v('diario')*.15-v('redes')/480),
    ani:c(v('lazer')/60*.6+v('familia')/60*.5+v('ajudar')*.3+v('pet')*.15+v('diario')*.15-v('alcool')*.1),
  };
}
/* Agora = o maior entre hoje e o que sobrou de ontem (perde força ao longo do dia), mais 15% do menor.
   No primeiro dia de uso, ontem conta como metade. */
function condition(ms,cache){
  const D=new Date(ms),k=iso(D),h=D.getHours(),key=k+h;
  if(cache&&cache[key])return cache[key];
  const y=add(k,-1),first=!Object.keys(S.days).some(x=>x<k)&&iso(new Date(S.q.born))>=k;
  const a=dayStats(k),b=first?null:dayStats(y),w=1-.6*h/24,o={};
  for(const n in a){const u=(b?b[n]:.5)*w;o[n]=Math.min(n==='r'?1.2:1,Math.max(a[n],u)+.15*Math.min(a[n],u))}
  if(cache)cache[key]=o;return o;
}
const power=(c,hp)=>Math.min(100,Math.round(50*c.r+25*c.forca+15*hp/100));
const guardNeed=l=>Math.min(80,40+Math.floor((l+1)/10)*5);
function qlog(t,m){S.q.log.unshift({t,m});S.q.log.length=Math.min(30,S.q.log.length)}

/* Avança a vida do herói minuto a minuto, no máximo 3 dias de ausência */
function tick(now=Date.now()){
  const q=S.q;if(now<q.t){q.t=now;return false}
  if(now-q.t<60000)return false;
  if(now-q.t>3*864e5)q.t=now-3*864e5;
  const cache={};
  while(now-q.t>=60000){
    q.t+=60000;const c=condition(q.t,cache);
    if(q.rest>0){if(--q.rest<=0){q.rest=0;q.hp=40;qlog(q.t,'Acordou e voltou para a estrada.')}continue}
    q.hp=Math.min(100,q.hp+((c.r-.45)*14+(c.vig-.5)*4+(c.nut-.5)*4)/60);
    if(q.hp<=0){fall(q);continue}
    q.gold+=.12*Math.sqrt(q.l)*Math.min(1,c.r)*(.5+c.ani);
    if(c.r<.25)continue;                       // rotina péssima: não sai do lugar
    q.xp+=Math.min(1,c.r)*(.75+.5*c.foco)*(1+.03*q.won)*(q.hp<30?.5:1);
    if(q.wait>0)q.wait--;
    levels(q,c);
  }
  save();return true;
}
function fall(q){
  const g=Math.floor(q.gold*.2);q.gold-=g;q.hp=0;q.rest=240;q.falls++;q.xp=0;if(q.l>1&&q.l%10)q.l--;
  qlog(q.t,`Desmaiou de exaustão. Perdeu ${g} de ouro e voltou ao nível ${q.l}.`);
}
function levels(q,c){
  while(q.xp>=needXP(q.l)){
    if((q.l+1)%10===0){
      q.xp=needXP(q.l);if(q.wait>0)return;
      const g=GUARDS[zoneI(q.l)],p=power(c,q.hp),n=guardNeed(q.l);
      if(p<n){q.wait=120;q.hp=Math.max(5,q.hp-20);qlog(q.t,`Perdeu para o guardião ${g}: força ${p}, precisava de ${n}.`);return}
      q.won++;q.gold+=50+q.l*5;q.xp=0;q.l++;
      qlog(q.t,`Venceu o guardião ${g} e ganhou uma relíquia. Chegou a ${ZONES[zoneI(q.l)].n}.`);
      const t=TIERS.find(t=>t[0]===q.l);if(t)qlog(q.t,`Evoluiu para ${t[1]}!`);
      continue;
    }
    q.xp-=needXP(q.l);q.l++;
    const t=TIERS.find(t=>t[0]===q.l);if(t)qlog(q.t,`Evoluiu para ${t[1]}!`);else if(q.l<10||q.l%5===0)qlog(q.t,`Subiu para o nível ${q.l}.`);
  }
}
function mood(c=condition(Date.now())){
  const q=S.q;
  if(q.rest>0)return{k:'ko',t:'está desmaiado',d:`Acorda em ${hm(Math.ceil(q.rest))}. Sua rotina decide como ele levanta.`};
  if(c.r<.25)return{k:'bad',t:'está sofrendo',d:'Com a rotina assim, ele não avança e perde vida.'};
  if(q.hp<30)return{k:'bad',t:'está por um fio',d:'Vida baixa: ele anda na metade da velocidade.'};
  if(c.r<.5)return{k:'tired',t:'está cansado',d:'Ele avança devagar. Registre mais atividades boas hoje.'};
  if(c.r<.85)return{k:'ok',t:'está bem',d:'Ele segue firme na jornada.'};
  return{k:'top',t:'está radiante',d:'Sua boa rotina faz ele avançar na velocidade máxima.'};
}

/* Missões do dia: três, sorteadas pela data */
const MISS=[
  ['dormir','Dormir pelo menos 7h',7],['agua','Beber 6 copos de água',6],['fisica','30 min de atividade física',30],['fruta','Comer 2 frutas ou verduras',2],
  ['leitura','Ler por 15 min',15],['medita','Meditar por 5 min',5],['casa','15 min de tarefas de casa',15],['familia','30 min com família ou amigos',30],
  ['along','Alongar por 10 min',10],['cama','Arrumar a cama',1],['diario','Escrever no diário',1],['arlivre','15 min ao ar livre',15],
];
function missions(){
  const k=today();let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;
  const l=MISS.filter(m=>!S.off[m[0]]),out=[];
  while(l.length&&out.length<3){h=(h*1103515245+12345)>>>0;out.push(l.splice((h>>>8)%l.length,1)[0])}
  return out.map(([id,n,need])=>{const v=S.days[k]?.[id]?.v||0;return{id,n,need,v,ok:v>=need,got:S.q.claim.d===k&&S.q.claim.ids.includes(id)}});
}
const potCost=()=>30+10*S.q.l;

function drawQuest(){
  const q=S.q,c=condition(Date.now()),m=mood(c),T=TIERS[tierI(q.l)],nx=TIERS[tierI(q.l)+1];
  const guard=(q.l+1)%10===0,p=power(c,q.hp),n=guardNeed(q.l);
  const bar=(v,cl,l)=>`<div class="bar ${cl}" role="img" aria-label="${l}"><i style="width:${Math.round(Math.min(1,v)*100)}%"></i></div>`;
  const low=[...ATTR].sort((a,b)=>c[a.k]-c[b.k])[0];
  const h=`
  <div class="qhead"><h1>${esc(q.name)}</h1><p>${T[1]}, nível ${q.l}</p></div>
  <div class="qbars"><div><span>Vida</span>${bar(q.hp/100,'hp','Vida '+Math.round(q.hp)+' de 100')}<b>${Math.round(q.hp)}</b></div>
  <div><span>Nível</span>${bar(q.xp/needXP(q.l),'xp','Progresso do nível')}<b>${Math.floor(q.xp/needXP(q.l)*100)}%</b></div></div>
  <div class="qcard say m-${m.k}" role="status"><strong>${esc(q.name)} ${m.t}</strong><p>${m.d}${c[low.k]<.6?` O ponto mais fraco é ${low.n.toLowerCase()}: ajude com ${low.up}.`:''}</p></div>
  ${q.look?'':`<button class="wide qmain" data-a="look">Deixar o herói parecido comigo</button>`}
  <section><h2>Missões de hoje</h2><div class="qcard">${missions().map(x=>`<div class="qrow"><div class="txt"><strong>${x.n}</strong><small>${x.got?'Recompensa recebida':x.ok?'Concluída':`${Math.min(x.v,x.need)} de ${x.need}`}</small></div>${x.got?'<span class="done">✓</span>':x.ok?`<button class="pick on" data-a="claim" data-id="${x.id}">Receber</button>`:`<span class="prize">+${20+5*q.l} ouro</span>`}</div>`).join('')}</div></section>
  <section><h2>Como sua rotina chega nele</h2><div class="qcard">${ATTR.map(a=>`<div class="qattr"><span class="ico" aria-hidden="true">${a.i}</span><div><strong>${a.n}</strong><small>${a.up}</small>${bar(c[a.k],c[a.k]<.35?'low':'at',a.n+' '+Math.round(c[a.k]*100)+'%')}</div><b>${Math.round(c[a.k]*100)}</b></div>`).join('')}</div>
  <p class="qnote">De manhã ainda vale o seu dia de ontem, que perde força com as horas. Depois, vale o de hoje.</p></section>
  <section><h2>Jornada</h2><div class="qcard">
    <div class="qrow"><div class="txt"><strong>Guardião do nível ${Math.ceil((q.l+1)/10)*10}: ${GUARDS[zoneI(q.l)]}</strong><small>${guard?(q.wait>0?`Nova tentativa em ${hm(Math.ceil(q.wait))}. `:'É o próximo. '):''}Força de luta ${p}, precisa de ${n}</small></div><span class="${p>=n?'done':'prize'}">${p>=n?'✓':'−'+(n-p)}</span></div>
    ${nx?`<div class="qrow"><div class="txt"><strong>Próxima evolução: ${nx[1]}</strong><small>no nível ${nx[0]}</small></div></div>`:''}
    <div class="qrow"><div class="txt"><strong>Poção de vida</strong><small>+30 de vida, uma por dia. Você tem ${Math.floor(q.gold)} de ouro</small></div><button class="pick" data-a="potion" ${q.pot===today()||q.gold<potCost()||q.rest>0||q.hp>=100?'disabled':''}>${q.pot===today()?'Usada':potCost()+' ouro'}</button></div>
    <div class="qrow"><div class="txt"><strong>${q.won} ${q.won===1?'relíquia':'relíquias'}, ${q.falls} ${q.falls===1?'desmaio':'desmaios'}</strong><small>Cada relíquia dá 3% mais experiência</small></div></div></div></section>
  <section><h2>Diário do herói</h2><div class="qcard">${q.log.slice(0,10).map(x=>`<div class="qrow log"><small>${new Date(x.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small><div class="txt">${esc(x.m)}</div></div>`).join('')}</div></section>
  ${q.look?`<section><button class="wide sec qsec" data-a="look">Mudar aparência</button></section>`:''}`;
  if(drawQuest.last!==h||!$('#quest').firstChild){$('#quest').innerHTML=h;drawQuest.last=h}
  $('#zone').textContent=ZONES[zoneI(q.l)].n;
  scene.run();
}

let ed=null;
function lookSheet(){
  const sw=['pele','cor','roupa'];
  $('#dlg').innerHTML=`<h3>Seu herói</h3><canvas id="prev" aria-hidden="true"></canvas><label>Nome<input class="field" id="hname" maxlength="16" value="${esc(ed.name)}"></label>
  ${['pele','cabelo','cor','barba','oculos','roupa'].map(k=>`<label>${LOOKN[k]}</label><div class="chips" role="group" aria-label="${LOOKN[k]}">${LOOK[k].map((o,i)=>`<button data-a="lk" data-k="${k}" data-d="${i}" aria-pressed="${ed[k]===i}" ${sw.includes(k)?`class="sw" style="background:${o}" aria-label="${LOOKN[k]} ${i+1}"`:''}>${sw.includes(k)?'':o}</button>`).join('')}</div>`).join('')}
  <button class="wide" data-a="lkok">Salvar</button><button class="wide sec" data-a="close">Cancelar</button>`;
  preview();
}
function preview(){
  const cv=$('#prev'),r=devicePixelRatio||1;cv.width=160*r;cv.height=150*r;
  const x=cv.getContext('2d');x.scale(r,r);x.translate(80,140);x.scale(1.15,1.15);hero(x,ed,tierI(S.q.l),{m:'ok',s:0});
}
const QUEST_DO={
  look(){ed={...lookOf(),name:S.q.name};lookSheet();$('#dlg').showModal()},
  lk(b){ed[b.k]=+b.d;ed.name=$('#hname').value;const y=$('#dlg').scrollTop;lookSheet();$('#dlg').scrollTop=y},
  lkok(){S.q.name=$('#hname').value.trim()||'Herói';const{name,...l}=ed;S.q.look=l;save();$('#dlg').close();draw()},
  claim(b){
    tick();const x=missions().find(x=>x.id===b.id),q=S.q,k=today();if(!x||!x.ok||x.got)return;
    if(q.claim.d!==k)q.claim={d:k,ids:[]};
    q.claim.ids.push(b.id);q.gold+=20+5*q.l;q.xp+=40;levels(q,condition(Date.now()));qlog(Date.now(),`Missão cumprida: ${x.n}.`);save();draw();
  },
  potion(){tick();const q=S.q,c=potCost();if(q.pot===today()||q.gold<c||q.rest>0)return draw();q.gold-=c;q.pot=today();q.hp=Math.min(100,q.hp+30);save();draw()},
};

/* ---------- desenho ---------- */
function shade(h,f){const n=parseInt(h.slice(1),16),g=s=>Math.max(0,Math.min(255,Math.round((n>>s&255)*f)));return`rgb(${g(16)},${g(8)},${g(0)})`}
/* Herói cabeçudo de frente, com a origem entre os pés. m = humor, s = segundos, w = andando, hit = golpe 0..1 */
function hero(x,L,tier,{m,s=0,w=0,hit=0}){
  const E=(cx,cy,a,b,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,cy,a,b,0,0,7);x.fill()};
  const R=(a,b,c,d,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,c,d,r);x.fill()};
  const skin=LOOK.pele[L.pele],hair=LOOK.cor[L.cor],cloth=LOOK.roupa[L.roupa],sad=m==='bad'||m==='tired'||m==='ko';
  const st=Math.sin(s*7)*w,by=-Math.abs(Math.cos(s*7))*2.5*w+(m==='bad'?3:0),metal=tier>=4?'#ffd97a':tier>=2?'#c3cbdc':null;
  x.save();
  if(m==='ko'){x.translate(38,-14);x.rotate(-Math.PI/2)}
  else E(0,1,26,5,'#0004');
  if(tier>=1){x.fillStyle=shade(tier>=3?'#d8a83a':'#b53a3a',.9);x.beginPath();x.moveTo(-13,-40+by);x.lineTo(13,-40+by);x.quadraticCurveTo(24+st*3,-20,20+st*4,-5);x.lineTo(-20+st*4,-5);x.quadraticCurveTo(-24+st*3,-20,-13,-40+by);x.fill()}
  for(const d of[-1,1])R(d*8-5.5+d*st*0,-16+Math.max(0,-d*st)*-5,11,16,4,metal?shade(metal,.75):'#3a3148');
  // braço de trás, corpo, braço da frente
  x.save();x.translate(-15,-37+by);x.rotate(.25+st*.35);R(-5,0,10,20,5,shade(cloth,.8));E(0,20,5,5,skin);x.restore();
  R(-16,-43+by,32,31,11,cloth);x.fillStyle='#0002';x.beginPath();x.roundRect(4,-43+by,12,31,[0,11,11,0]);x.fill();
  if(metal){R(-13,-41+by,26,20,8,metal);R(-13,-41+by,26,5,4,'#fff6')}
  R(-16,-20+by,32,5,2,tier>=3?'#ffd97a':'#4a2f22');R(-3.5,-21+by,7,7,2,'#ffd97a');
  x.save();x.translate(15,-37+by);x.rotate(m==='bad'?-.1:-.35-st*.35-Math.sin(hit*Math.PI)*1.7);
  x.save();x.translate(0,20);x.rotate(-1.25);
  if(tier<1)R(-2,-2,4,30,2,'#8a5a34');else{R(-2.5,3,5,32,2,tier>=3?'#ffe9a8':'#dfe6f2');R(-7,1,14,4,2,'#d8a83a');R(-2,-5,4,7,2,'#4a2f22')}
  x.restore();R(-5,0,10,20,5,metal||cloth);E(0,20,5,5,skin);x.restore();
  // cabeça
  x.translate(0,-66+by+(m==='bad'?3:0));if(m==='bad')x.rotate(.1);
  const h2=shade(hair,.75);
  if(L.cabelo===3)R(-30,-22,60,54,22,h2);
  if(L.cabelo===2)for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);E(Math.cos(a)*27,Math.sin(a)*24-4,11,11,h2)}
  E(-28,3,5,7,shade(skin,.88));E(28,3,5,7,skin);
  R(-28,-25,56,51,24,skin);x.fillStyle='#0000000d';x.beginPath();x.roundRect(10,-25,18,51,[0,24,24,0]);x.fill();
  if(L.barba===3){x.fillStyle=hair;x.beginPath();x.moveTo(-28,2);x.quadraticCurveTo(-22,10,-12,10);x.lineTo(12,10);x.quadraticCurveTo(22,10,28,2);x.quadraticCurveTo(29,31,0,32);x.quadraticCurveTo(-29,31,-28,2);x.fill()}
  if(L.barba===2)R(-7,17,14,13,6,hair);
  if(L.barba===1||L.barba===3){x.fillStyle=L.barba===3?h2:hair;x.beginPath();x.moveTo(0,9);x.quadraticCurveTo(10,7,14,14);x.quadraticCurveTo(6,15,0,12.5);x.quadraticCurveTo(-6,15,-14,14);x.quadraticCurveTo(-10,7,0,9);x.fill()}
  // cabelo da frente
  x.fillStyle=hair;x.beginPath();
  if(L.cabelo===0){x.moveTo(-29,0);x.quadraticCurveTo(-33,-32,0,-32);x.quadraticCurveTo(33,-32,29,0);x.quadraticCurveTo(25,-12,16,-13);x.lineTo(8,-9);x.lineTo(2,-14);x.lineTo(-7,-9);x.lineTo(-14,-13);x.quadraticCurveTo(-25,-11,-29,0)}
  if(L.cabelo===1){x.moveTo(-29,-2);x.quadraticCurveTo(-32,-26,-14,-30);x.quadraticCurveTo(-6,-46,24,-39);x.quadraticCurveTo(18,-36,22,-31);x.quadraticCurveTo(32,-22,29,-2);x.quadraticCurveTo(25,-15,14,-16);x.lineTo(-16,-15);x.quadraticCurveTo(-26,-14,-29,-2)}
  if(L.cabelo===3){x.moveTo(-30,14);x.quadraticCurveTo(-35,-33,0,-33);x.quadraticCurveTo(35,-33,30,14);x.quadraticCurveTo(25,-8,4,-19);x.quadraticCurveTo(-20,-12,-24,-2);x.quadraticCurveTo(-27,4,-30,14)}
  x.fill();
  if(L.cabelo===2)for(let i=0;i<7;i++){const a=Math.PI*(1.08+i*.14);E(Math.cos(a)*22,Math.sin(a)*17-6,9.5,9,hair)}
  if(L.cabelo===4){x.save();x.globalAlpha*=.55;x.beginPath();x.moveTo(-28,-4);x.quadraticCurveTo(-30,-26,0,-26);x.quadraticCurveTo(30,-26,28,-4);x.quadraticCurveTo(22,-15,0,-15);x.quadraticCurveTo(-22,-15,-28,-4);x.fill();x.restore()}
  if(L.cabelo===5)E(-10,-16,7,3.5,'#ffffff55');
  // rosto
  const blink=!sad&&s%3.4<.12;x.lineCap='round';
  for(const d of[-1,1]){
    x.strokeStyle='#1b1220';x.lineWidth=2.4;
    if(m==='ko'){x.beginPath();x.moveTo(d*12-4,-2);x.lineTo(d*12+4,6);x.moveTo(d*12+4,-2);x.lineTo(d*12-4,6);x.stroke();continue}
    if(blink){x.beginPath();x.moveTo(d*12-5,3);x.lineTo(d*12+5,3);x.stroke()}
    else{E(d*12,2,6,7.5,'#fff');E(d*11,3,4,5.6,'#1b1220');E(d*11+1.6,.6,1.5,1.8,'#fff');if(sad)R(d*12-7,-7,14,m==='bad'?7:5,2,shade(skin,.93))}
    x.strokeStyle=L.cabelo===5?h2:shade(hair,.8);x.lineWidth=3;x.beginPath();x.moveTo(d*6,sad?-12:-8.5);x.lineTo(d*18,sad?-7:-10);x.stroke();
  }
  if(L.oculos){x.strokeStyle='#20182a';x.lineWidth=2;for(const d of[-1,1]){x.beginPath();x.roundRect(d*12.5-9.5,-7,19,18,7);x.stroke()}x.beginPath();x.moveTo(-3,0);x.lineTo(3,0);x.stroke()}
  x.strokeStyle=L.barba===3?'#f0b8a0':'#6b2f2a';x.lineWidth=2.2;x.beginPath();
  if(m==='top'){x.fillStyle='#6b2f2a';x.arc(0,15,5.5,0,Math.PI);x.fill()}
  else if(sad)x.arc(0,21,4.5,Math.PI*1.15,Math.PI*1.85);else x.arc(0,13,5,.35,Math.PI-.35);
  x.stroke();
  if(tier>=4){x.fillStyle='#ffd97a';x.beginPath();x.moveTo(-17,-27);x.lineTo(-19,-43);x.lineTo(-9,-35);x.lineTo(0,-46);x.lineTo(9,-35);x.lineTo(19,-43);x.lineTo(17,-27);x.fill()}
  else if(tier>=2){R(-29,-20,58,6,3,metal);E(0,-17,4,4,tier>=3?'#ff7a4a':'#4ab4f0')}
  if(m==='bad'){const d=(s*.8)%1;E(25,-14+d*16,2.6,4,`rgba(140,205,255,${1-d})`)}
  x.restore();
}
function monster(x,c,s,hurt,big){
  const k=big?1.7:1,j=Math.abs(Math.sin(s*5))*7,q=1+Math.sin(s*10)*.05;
  x.save();x.scale(k,k);x.fillStyle='#0004';x.beginPath();x.ellipse(0,1,20,4,0,0,7);x.fill();
  x.translate(0,-j);x.scale(2-q,q);x.fillStyle=hurt?'#fff':c;x.beginPath();x.moveTo(-21,0);x.quadraticCurveTo(-24,-34,0,-34);x.quadraticCurveTo(24,-34,21,0);x.quadraticCurveTo(0,5,-21,0);x.fill();
  x.fillStyle='#fff5';x.beginPath();x.ellipse(8,-26,6,3,.4,0,7);x.fill();
  if(big){x.fillStyle='#ffd97a';for(const d of[-1,1]){x.beginPath();x.moveTo(d*8,-32);x.lineTo(d*19,-46);x.lineTo(d*17,-26);x.fill()}}
  for(const d of[-1,1]){x.fillStyle='#fff';x.beginPath();x.ellipse(d*7-4,-16,4.5,5.5,0,0,7);x.fill();x.fillStyle='#1b1220';x.beginPath();x.ellipse(d*7-5.5,-15,2.5,3.5,0,0,7);x.fill()}
  x.strokeStyle='#1b1220';x.lineWidth=2.4;x.lineCap='round';x.beginPath();x.moveTo(-15,-24);x.lineTo(-8,-21);x.moveTo(7,-24);x.lineTo(0,-21);x.stroke();x.restore();
}
const SKY={top:['#2b7cba','#a9dcf0'],ok:['#4a6fb0','#e8c79a'],tired:['#4b5270','#a78f98'],bad:['#1c1a2c','#4b4258'],ko:['#120e22','#33264a']};
const scene={
  raf:0,last:0,dist:0,still:matchMedia('(prefers-reduced-motion:reduce)'),
  run(){cancelAnimationFrame(this.raf);this.last=0;this.frame(performance.now())},
  frame(t){
    if(tab!=='quest'||document.hidden)return;
    if(!this.still.matches)this.raf=requestAnimationFrame(t=>this.frame(t));
    if(this.last&&t-this.last<30)return;
    const dt=this.last?Math.min(.1,(t-this.last)/1000):0;this.last=t;this.paint(t/1000,dt);
  },
  paint(s,dt){
    const cv=$('#stage'),W=cv.clientWidth,H=cv.clientHeight,r=Math.min(2,devicePixelRatio||1);if(!W)return;
    if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
    if(!this.m||s-this.mt>2||s<this.mt||dt===0){this.m=mood().k;this.mt=s}
    const x=cv.getContext('2d'),q=S.q,m=this.m,Z=ZONES[zoneI(q.l)],G=H-44,still=this.still.matches;
    if(still)s=1;
    x.setTransform(r,0,0,r,0,0);
    // ciclo de 7 s: anda, o monstro chega, luta
    const cyc=s%7,fight=m!=='ko'&&cyc>3.6&&cyc<6.4,walk=m!=='ko'&&!fight;
    if(walk)this.dist+=dt*(m==='bad'?22:m==='tired'?42:m==='top'?90:65);
    const g=x.createLinearGradient(0,0,0,G);g.addColorStop(0,SKY[m][0]);g.addColorStop(1,SKY[m][1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    if(m==='top'||m==='ok'){x.fillStyle='#ffd97a33';x.beginPath();x.arc(W-62,78,40,0,7);x.fill();x.fillStyle='#ffd97a';x.beginPath();x.arc(W-62,78,25,0,7);x.fill()}
    x.fillStyle=m==='bad'||m==='ko'?'#0e0b1a99':m==='tired'?'#5b587599':'#ffffffb0';
    const nC=m==='bad'?6:3;for(let i=0;i<nC;i++){const cx=((i*173+40-this.dist*.08-s*3)%(W+140)+W+140)%(W+140)-70,cy=70+(i*37)%50;for(const[a,b,c]of[[-18,4,13],[0,-3,18],[19,4,12]]){x.beginPath();x.arc(cx+a,cy+b,c,0,7);x.fill()}}
    const dark=m==='bad'||m==='ko'?.5:m==='tired'?.8:1;
    const hill=(c,sp,base,amp,f)=>{x.fillStyle=shade(c,dark);x.beginPath();x.moveTo(0,H);for(let i=0;i<=W+12;i+=12){const u=(i+this.dist*sp)*f;x.lineTo(i,G-base-Math.sin(u)*amp-Math.sin(u*2.3+1)*amp*.45)}x.lineTo(W,H);x.fill()};
    hill(Z.far,.15,48,22,.012);hill(Z.mid,.4,18,11,.021);
    x.fillStyle=shade(Z.gnd,dark);x.fillRect(0,G-8,W,H);
    x.fillStyle=shade(Z.gnd,dark*1.25);for(let i=0;i<9;i++){const gx=((i*67-this.dist)%(W+60)+W+60)%(W+60)-30;x.fillRect(gx,G+8+(i*13)%26,16,3)}
    const hx=W*.32,big=(q.l+1)%10===0&&q.xp>=needXP(q.l)*.9,lose=m==='bad';
    let hit=0,ox=0;
    if(m!=='ko'){
      const mx=hx+(big?105:86),px=cyc<2?W+60:cyc<3.6?W+60+(mx-W-60)*((cyc-2)/1.6):mx,f=(cyc-3.6)/2.8;
      if(fight){hit=lose?0:(cyc*1.6)%1;if(lose&&(cyc*1.2)%1<.25)ox=-6}
      if(cyc>=2&&(fight||cyc<=3.6||lose)){x.save();x.translate(lose&&cyc>6.4?px+(cyc-6.4)*300:px-(lose&&(cyc*1.2)%1<.25?22:0),G+6);monster(x,Z.mon,s,fight&&!lose&&hit>.45&&hit<.65,big);x.restore()}
      if(!lose&&cyc>=6.4){const a=(cyc-6.4)/.6;x.globalAlpha=1-a;for(let i=0;i<8;i++){const an=i*.785;x.fillStyle=i%2?'#ffd97a':Z.mon;x.beginPath();x.arc(mx+Math.cos(an)*a*42,G-16+Math.sin(an)*a*34,5*(1-a)+1,0,7);x.fill()}x.globalAlpha=1}
    }
    x.save();x.translate(hx+ox,G+8);x.scale(1.05,1.05);hero(x,lookOf(),tierI(q.l),{m,s,w:walk&&!still?1:0,hit});x.restore();
    if(m==='ko'){x.fillStyle='#fff';x.font='700 18px system-ui';for(let i=0;i<3;i++){const a=(s*.5+i/3)%1;x.globalAlpha=1-a;x.fillText('z',hx-50+a*16+i*3,G-34-a*36)}x.globalAlpha=1}
    if(m==='bad'){x.strokeStyle='#a8bfe855';x.lineWidth=1.5;x.beginPath();for(let i=0;i<46;i++){const rx=(i*61+s*-90)%(W+40),yy=(i*97+s*520)%H;const X=(rx+W+40)%(W+40);x.moveTo(X,yy);x.lineTo(X-4,yy+13)}x.stroke()}
  },
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();draw()}});
setInterval(()=>{if(!document.hidden&&tick()&&(tab==='quest'||tab==='hoje')&&!$('#dlg').open)draw()},20000);
