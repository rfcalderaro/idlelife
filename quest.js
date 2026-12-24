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
const needXP=l=>60+20*l;

function newQ(){return{t:Date.now(),born:Date.now(),l:1,xp:0,hp:80,gold:0,rest:0,wait:0,won:0,falls:0,pot:'',claim:{d:'',ids:[]},name:'Herói',look:null,log:[{t:Date.now(),m:'A jornada começou.'}]}}
function cleanQ(r,old){
  const q=newQ();if(!r||typeof r!=='object')return q;
  q.t=num(r.t,0,Date.now(),q.t);q.born=num(r.born,0,Date.now(),q.t);q.l=Math.floor(num(r.l,1,9999,1));q.xp=num(old?r.xp/(30+10*q.l)*needXP(q.l):r.xp,0,needXP(q.l),0);q.hp=num(r.hp,0,100,80);
  q.gold=num(r.gold,0,1e9,0);q.rest=num(r.rest,0,240,0);q.wait=num(r.wait,0,360,0);q.won=Math.floor(num(r.won,0,999,0));q.falls=Math.floor(num(r.falls,0,99999,0));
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
  {k:'forca',i:'fisica',n:'Corpo',up:'45 min de exercício, alongamento, ar livre',big:true},
  {k:'vig',i:'dormir',n:'Vigor',up:'dormir de 7 a 9h'},
  {k:'nut',i:'almoco',n:'Nutrição',up:'refeições, água e frutas'},
  {k:'foco',i:'foco',n:'Foco',up:'leitura, estudo, trabalho, meditação'},
  {k:'ani',i:'dentes',n:'Ânimo',up:'lazer, família e amigos'},
];
function dayStats(k){
  const d=S.days[k]||{},v=id=>d[id]?.v||0,c=x=>Math.min(1,Math.max(0,x)),sl=v('dormir');
  return{
    r:Math.min(1.2,total(k)/goalOf(k)),
    vig:sl?c(1-(sl<7?7-sl:sl>9?sl-9:0)*.25):0,
    nut:c((v('cafe')+v('almoco')+v('janta'))*.25+Math.min(1,v('agua')/6)*.15+Math.min(1,v('fruta')/2)*.1-v('fastfood')*.1),
    forca:c(v('fisica')/45*.85+v('along')/10*.15+v('arlivre')/60*.2-v('cigarro')*.05),
    foco:c((v('leitura')+v('estudo')+v('medita')*2)/45+v('trabalho')/480*.6+v('diario')*.15-v('redes')/480),
    ani:c(v('lazer')/60*.6+v('familia')/60*.5+v('ajudar')*.3+v('pet')*.15+v('diario')*.15-v('alcool')*.1),
  };
}
/* Agora = o maior entre hoje e o que sobrou de ontem (perde força ao longo do dia), mais 15% do menor.
   No primeiro dia de uso, ontem conta como metade.
   O Corpo dura mais (treinar dia sim, dia não sustenta) e multiplica todo o resto: sem ele, a rotina rende 45%. */
function condition(ms,cache){
  const D=new Date(ms),k=iso(D),h=D.getHours(),key=k+h;
  if(cache&&cache[key])return cache[key];
  const y=add(k,-1),first=!Object.keys(S.days).some(x=>x<k)&&iso(new Date(S.q.born))>=k;
  const a=dayStats(k),b=first?null:dayStats(y),w=1-.6*h/24,o={};
  for(const n in a){const u=(b?b[n]:.5)*w;o[n]=Math.min(n==='r'?1.2:1,Math.max(a[n],u)+.15*Math.min(a[n],u))}
  o.forca=Math.min(1,Math.max(a.forca,b?Math.max(b.forca*.85,dayStats(add(k,-2)).forca*.55):.5));
  o.r=Math.min(1,o.r*(.45+.55*o.forca));
  if(cache)cache[key]=o;return o;
}
const power=(c,hp)=>Math.min(100,Math.round(35*c.r+50*c.forca+15*hp/100));
const guardNeed=l=>Math.min(90,50+Math.floor((l+1)/10)*5);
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
    q.hp=Math.min(100,q.hp+((c.r-.5)*16+(c.vig-.5)*4+(c.nut-.5)*4+(c.forca-.5)*4)/60);
    if(q.hp<=0){fall(q);continue}
    q.gold+=.12*Math.sqrt(q.l)*Math.min(1,c.r)*(.5+c.ani);
    if(c.r<.3)continue;                        // rotina péssima: não sai do lugar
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
      if(p<n){q.wait=360;q.hp=Math.max(5,q.hp-20);qlog(q.t,`Perdeu para o guardião ${g}: força de luta ${p}, precisava de ${n}.`);return}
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
  if(c.r<.3)return{k:'bad',t:'está sofrendo',d:'Com a rotina assim, ele não avança e perde vida.'};
  if(q.hp<30)return{k:'bad',t:'está por um fio',d:'Vida baixa: ele anda na metade da velocidade.'};
  if(c.r<.5)return{k:'tired',t:'está cansado',d:'Ele avança devagar. Registre mais atividades boas hoje.'};
  if(c.r<.8)return{k:'ok',t:'está bem',d:'Ele segue firme na jornada.'};
  return{k:'top',t:'está radiante',d:'Sua boa rotina faz ele avançar na velocidade máxima.'};
}

/* Missões do dia: uma de Corpo, que paga o dobro, e duas sorteadas pela data */
const BODY=[['fisica','45 min de atividade física',45],['fisica','30 min de atividade física',30],['along','Alongar por 15 min',15]];
const MISS=[
  ['dormir','Dormir pelo menos 7h',7],['agua','Beber 8 copos de água',8],['fruta','Comer 2 frutas ou verduras',2],
  ['leitura','Ler por 20 min',20],['medita','Meditar por 10 min',10],['casa','30 min de tarefas de casa',30],['familia','30 min com família ou amigos',30],
  ['cama','Arrumar a cama',1],['diario','Escrever no diário',1],['arlivre','30 min ao ar livre',30],
];
function missions(){
  const k=today();let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;
  const rnd=n=>{h=(h*1103515245+12345)>>>0;return(h>>>8)%n},on=m=>!S.off[m[0]],b=BODY.filter(on),l=MISS.filter(on),out=[];
  if(b.length)out.push([...b[rnd(b.length)],2]);
  while(l.length&&out.length<3)out.push([...l.splice(rnd(l.length),1)[0],1]);
  return out.map(([id,n,need,x])=>{const v=S.days[k]?.[id]?.v||0;return{id,n,need,v,x,gold:x*(20+5*S.q.l),ok:v>=need,got:S.q.claim.d===k&&S.q.claim.ids.includes(id)}});
}
const nextMission=()=>missions().find(m=>!m.ok);
const potCost=()=>30+10*S.q.l;
const bar=(v,cl,l)=>`<div class="bar ${cl}" role="img" aria-label="${l}"><i style="width:${Math.round(Math.min(1,v)*100)}%"></i></div>`;

/* Tela principal: a cidade, um cartão do herói, o menu e uma faixa com o próximo passo */
function drawQuest(){
  cur=today();const q=S.q,c=condition(Date.now()),m=mood(c),p=total(cur),g=goalOf(cur),ms=missions(),cl=ms.find(x=>x.ok&&!x.got),nx=ms.find(x=>!x.ok);
  $('#hname1').textContent=q.name;$('#hlvl').textContent=`Nível ${q.l}`;
  $('#hbars').innerHTML=bar(q.hp/100,'hp','Vida '+Math.round(q.hp)+' de 100')+bar(q.xp/needXP(q.l),'xp','Progresso do nível');
  $('#hpts').innerHTML=`<b>${p}</b> de ${g} pontos`;
  const s=$('#strip');
  s.dataset.a=cl?'claim':nx?'place':'hero';s.dataset.id=cl?cl.id:nx?placeOf(nx.id).id:'';s.className='strip m-'+m.k+(cl?' win':'');
  s.innerHTML=`<span class="tile">${icon(cl?'gem':nx?nx.id:'heroi')}</span><span class="txt"><strong>${esc(q.name)} ${m.t}</strong><small>${cl?`Missão cumprida: receber ${cl.gold} de ouro`:nx?`Missão: ${nx.n.toLowerCase()}`:'Todas as missões de hoje cumpridas'}</small></span>${icon('next')}`;
  $('#places').innerHTML=town().map(p=>`<button data-a="place" data-id="${p.id}">${p.n}</button>`).join('');
  const cv=$('#face'),r=devicePixelRatio||1;cv.width=cv.height=52*r;const x=cv.getContext('2d');x.scale(r,r);x.translate(25,69);x.scale(.68,.68);hero(x,lookOf(),tierI(q.l),{m:m.k,s:1});
  scene.run();
}

/* Folhas que abrem sobre a cidade */
const head=(t,sub='',back)=>`<header class="sh">${back?`<button class="ib" data-a="${back}" aria-label="Voltar">${icon('back')}</button>`:''}<div><h3 tabindex="-1" autofocus>${t}</h3>${sub?`<p>${sub}</p>`:''}</div><button class="ib" data-a="close" aria-label="Fechar">${icon('x')}</button></header>`;
const VIEW={
  place(){
    const p=PLACES.find(p=>p.id===view.id),d=S.days[cur]||{},xs=acts().filter(a=>placeOf(a.id)===p&&(!S.off[a.id]||d[a.id])),t=xs.reduce((n,a)=>n+(d[a.id]?.s||0),0);
    return head(p.n,p.id==='bar'?'O que você fizer aqui tira pontos':t?`${sg(t)} pontos hoje`:'O que você fez hoje?')+`<div class="card">${xs.map(a=>row(a,d[a.id])).join('')||'<p class="empty">As atividades daqui estão escondidas. Mostre de novo em Ajustes.</p>'}</div>`;
  },
  add:()=>head('O que você fez?',`${total(cur)} de ${goalOf(cur)} pontos hoje`)+groupList(),
  menu:()=>head('Menu')+`<div class="card">${[['hero','','heroi','Herói e missões'],['tab','hist','hist','Histórico'],['tab','hoje','lista','Todas as atividades'],['look','','diario','Aparência do herói'],['tab','conf','conf','Ajustes']].map(([a,t,i,n])=>`<button class="row link" data-a="${a}" data-t="${t}"><span class="tile">${icon(i)}</span><strong class="txt">${n}</strong>${icon('next')}</button>`).join('')}</div>`,
  hero(){
    const q=S.q,c=condition(Date.now()),m=mood(c),nx=TIERS[tierI(q.l)+1],guard=(q.l+1)%10===0,p=power(c,q.hp),n=guardNeed(q.l);
    const low=c.forca<.5?ATTR[0]:[...ATTR].sort((a,b)=>c[a.k]-c[b.k])[0];
    return head(esc(q.name),`${TIERS[tierI(q.l)][1]}, nível ${q.l}`)+`
    <p class="say m-${m.k}"><strong>Ele ${m.t}.</strong> ${m.d}${low.big&&c.forca<.5?' Falta cuidar do corpo: sem exercício, o resto da rotina rende menos da metade.':c[low.k]<.6?` O ponto mais fraco é ${low.n.toLowerCase()}.`:''}</p>
    <h2>Missões de hoje</h2><div class="card">${missions().map(x=>`<div class="row"><span class="tile">${icon(x.id)}</span><div class="txt"><strong>${x.n}</strong><small>${x.got?'Recompensa recebida':x.ok?'Concluída':`${Math.min(x.v,x.need)} de ${x.need}`}</small></div>${x.got?`<span class="pos">${icon('check')}</span>`:x.ok?`<button class="pick on" data-a="claim" data-id="${x.id}">Receber</button>`:`<span class="prize">+${x.gold} ouro</span>`}</div>`).join('')}</div>
    <h2>Atributos</h2><div class="card">${ATTR.map(a=>`<div class="row"><span class="tile">${icon(a.i)}</span><div class="txt"><strong>${a.n}${a.big?' <em>vale mais</em>':''}</strong><small>${a.up}</small>${bar(c[a.k],c[a.k]<.35?'low':'at',a.n+' '+Math.round(c[a.k]*100)+'%')}</div><b class="nr">${Math.round(c[a.k]*100)}</b></div>`).join('')}</div>
    <h2>Jornada</h2><div class="card">
    <div class="row"><span class="tile">${icon('swords')}</span><div class="txt"><strong>${GUARDS[zoneI(q.l)]}, nível ${Math.ceil((q.l+1)/10)*10}</strong><small>${guard&&q.wait>0?`Nova tentativa em ${hm(Math.ceil(q.wait))}. `:''}Força de luta ${p}, precisa de ${n}</small></div>${p>=n?`<span class="pos">${icon('check')}</span>`:`<span class="neg">−${n-p}</span>`}</div>
    ${nx?`<div class="row"><span class="tile">${icon('up')}</span><div class="txt"><strong>Evolui para ${nx[1]}</strong><small>no nível ${nx[0]}</small></div></div>`:''}
    <div class="row"><span class="tile">${icon('gem')}</span><div class="txt"><strong>${q.won} ${q.won===1?'relíquia':'relíquias'}, ${q.falls} ${q.falls===1?'desmaio':'desmaios'}</strong><small>Cada relíquia dá 3% mais experiência</small></div></div>
    <div class="row"><span class="tile">${icon('pocao')}</span><div class="txt"><strong>Poção de vida</strong><small>+30 de vida, uma por dia. Você tem ${Math.floor(q.gold)} de ouro</small></div><button class="pick" data-a="potion" ${q.pot===today()||q.gold<potCost()||q.rest>0||q.hp>=100?'disabled':''}>${q.pot===today()?'Usada':potCost()+' ouro'}</button></div></div>
    <h2>Diário</h2><div class="card">${q.log.slice(0,10).map(x=>`<div class="row log"><small>${new Date(x.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small><div class="txt">${esc(x.m)}</div></div>`).join('')}</div>`;
  },
  time(){
    const a=act(sh.id),sl=a.t==='sleep',se=a.t==='sess',l=S.days[cur]?.[a.id]?.l||[],h=Math.floor(sh.m/60),mi=sh.m%60;
    const col=(u,v,n)=>`<div class="col"><span>${n}</span><button data-a="adj" data-d="${u}" aria-label="Mais ${n.toLowerCase()}">${icon('plus')}</button><output>${v}</output><button data-a="adj" data-d="-${u}" aria-label="Menos ${n.toLowerCase()}">${icon('minus')}</button></div>`;
    return head(esc(a.n),sl?'Quanto você dormiu na última noite?':`${rule(a)}, conta até ${hm(a.max)} por dia`,sh.back?'back':'')+
    (se?l.map((x,i)=>`<div class="sess"><span>${esc(x.w)}, ${hm(x.m)}</span><button data-a="rm" data-d="${i}">Remover</button></div>`).join('')+
    `<div class="chips">${a.o.map(o=>`<button data-a="what" data-w="${esc(o)}" aria-pressed="${sh.w===o}">${esc(o)}</button>`).join('')}</div><input class="field" id="what" maxlength="40" placeholder="Ou escreva outra" aria-label="Outra atividade" value="${a.o.includes(sh.w)?'':esc(sh.w)}">`:'')+
    `<div class="time">${col(60,h,'Horas')}<b>:</b>${col(sl?15:5,String(mi).padStart(2,'0'),'Minutos')}</div>
    <div class="chips mid">${presets(a).map(x=>`<button data-a="set" data-d="${x}" aria-pressed="${sh.m===x}">${hm(x)}</button>`).join('')}</div>
    <button class="wide" data-a="ok" ${sh.m?'':'disabled'}>${se?'Adicionar':'Salvar'} ${hm(sh.m)}</button>${!se&&S.days[cur]?.[a.id]?'<button class="wide danger" data-a="clr">Limpar registro</button>':''}`;
  },
};
const presets=a=>a.t==='sleep'?[360,420,480,540]:a.id==='trabalho'?[240,360,480,540]:a.max>=120?[30,60,120,180]:[10,15,30,45,60];
let view=null;
function paintDlg(){if(!view)return;$('#dlg').innerHTML=VIEW[view.k]();if(!$('#dlg').open){$('#dlg').showModal();$('#dlg').scrollTop=0}}
/* A lista de adicionar volta para onde estava depois de escolher o tempo */
function show(v){const D=$('#dlg');if(view)view.y=D.scrollTop;const y=v.y||0;view=v;paintDlg();D.scrollTop=y}

let ed=null;
function lookSheet(){
  const sw=['pele','cor','roupa'];
  $('#dlg').innerHTML=head('Aparência do herói')+`<canvas id="prev" aria-hidden="true"></canvas><label>Nome<input class="field" id="hname" maxlength="16" value="${esc(ed.name)}"></label>
  ${['pele','cabelo','cor','barba','oculos','roupa'].map(k=>`<label>${LOOKN[k]}</label><div class="chips" role="group" aria-label="${LOOKN[k]}">${LOOK[k].map((o,i)=>`<button data-a="lk" data-k="${k}" data-d="${i}" aria-pressed="${ed[k]===i}" ${sw.includes(k)?`class="sw" style="background:${o}" aria-label="${LOOKN[k]} ${i+1}"`:''}>${sw.includes(k)?'':o}</button>`).join('')}</div>`).join('')}
  <button class="wide" data-a="lkok">Salvar</button>`;
  preview();
}
function preview(){
  const cv=$('#prev'),r=devicePixelRatio||1;cv.width=160*r;cv.height=150*r;
  const x=cv.getContext('2d');x.scale(r,r);x.translate(80,140);x.scale(1.15,1.15);hero(x,ed,tierI(S.q.l),{m:'ok',s:0});
}
const QUEST_DO={
  look(){ed={...lookOf(),name:S.q.name};view=null;lookSheet();if(!$('#dlg').open)$('#dlg').showModal();$('#dlg').scrollTop=0},
  add(){show({k:'add'})},menu(){show({k:'menu'})},hero(){tick();show({k:'hero'})},
  place(b){const p=PLACES.find(p=>p.id===b.id);if(!p)return;scene.goTo(p);show({k:'place',id:p.id})},
  back(){show(sh.back)},
  lk(b){ed[b.k]=+b.d;ed.name=$('#hname').value;const y=$('#dlg').scrollTop;lookSheet();$('#dlg').scrollTop=y},
  lkok(){S.q.name=$('#hname').value.trim()||'Herói';const{name,...l}=ed;S.q.look=l;save();$('#dlg').close();draw()},
  claim(b){
    tick();const x=missions().find(x=>x.id===b.id),q=S.q,k=today();if(!x||!x.ok||x.got)return;
    if(q.claim.d!==k)q.claim={d:k,ids:[]};
    q.claim.ids.push(b.id);q.gold+=x.gold;q.xp+=50*x.x;levels(q,condition(Date.now()));qlog(Date.now(),`Missão cumprida: ${x.n}.`);save();draw();
  },
  potion(){tick();const q=S.q,c=potCost();if(q.hp>=100||q.pot===today()||q.gold<c||q.rest>0)return draw();q.gold-=c;q.pot=today();q.hp=Math.min(100,q.hp+30);save();draw()},
};

document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();draw()}});
setInterval(()=>{if(!document.hidden&&tick()&&(tab==='quest'||tab==='hoje')&&(!$('#dlg').open||view?.k==='hero'))draw()},20000);
