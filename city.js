'use strict';
/* Desenho: o herói, a cidade e a cena animada. */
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

/* ---------- edifícios ---------- */
let NF=0;                                   // 0 = dia, 1 = noite
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const C=c=>mix(c,'#141a38',NF*.52);
const FONT='Manrope,system-ui,sans-serif';
function kit(x){
  const R=(a,b,w,h,c,r=0)=>{x.fillStyle=C(c);x.beginPath();r?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill()};
  const P=(c,...p)=>{x.fillStyle=C(c);x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.closePath();x.fill()};
  const E=(a,b,r,c,ry=r)=>{x.fillStyle=C(c);x.beginPath();x.ellipse(a,b,r,ry,0,0,7);x.fill()};
  // janela: vidro de dia, luz acesa de noite
  const W=(a,b,w,h,on=true,fr='#f4efe6')=>{R(a-2.5,b-2.5,w+5,h+5,fr,2);x.fillStyle=on?mix('#86b4cf','#ffd98a',NF):mix('#86b4cf','#26305a',NF);x.fillRect(a,b,w,h);x.fillStyle='#ffffff26';x.beginPath();x.moveTo(a,b+h*.75);x.lineTo(a+w*.6,b);x.lineTo(a+w*.9,b);x.lineTo(a,b+h);x.fill()};
  const D=(a,w,h,c)=>{R(a-4,-h-4,w+8,h+4,'#f4efe6',3);R(a,-h,w,h,c,2);x.fillStyle=mix('#86b4cf','#ffd98a',NF);x.fillRect(a+w*.2,-h*.86,w*.6,h*.36);E(a+w*.82,-h*.4,2,'#f0c860');R(a-8,-4,w+16,4,'#a9a4a0')};
  const S=(cx,b,t,bg,fg,sz=15)=>{x.font=`800 ${sz}px ${FONT}`;const w=x.measureText(t).width+22,h=sz+13;x.fillStyle=mix(bg,'#141a38',NF*.25);x.beginPath();x.roundRect(cx-w/2,b,w,h,5);x.fill();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(t,cx,b+h/2+1)};
  const A=(a,b,w,h,c1,c2)=>{const n=Math.round(w/16),q=w/n;for(let i=0;i<n;i++){x.fillStyle=C(i%2?c2:c1);x.beginPath();x.moveTo(a+i*q,b);x.lineTo(a+i*q+q,b);x.lineTo(a+i*q+q,b+h);x.arc(a+i*q+q/2,b+h,q/2,0,Math.PI);x.closePath();x.fill()}R(a-2,b-4,w+4,5,'#f4efe6')};
  return{R,P,E,W,D,S,A};
}
function tree(k,a,h,c='#4f8f58'){k.R(a-4,-h*.45,8,h*.45,'#7a5640',2);k.E(a,-h*.66,h*.27,shadeHex(c,.86),h*.34);k.E(a-h*.13,-h*.58,h*.2,c);k.E(a+h*.12,-h*.72,h*.19,shadeHex(c,1.12))}
const shadeHex=(h,f)=>f<1?mix(h,'#10182a',1-f):mix(h,'#ffffff',f-1);
const PLACES=[
 {id:'casa',n:'Casa',w:216,h:206,ic:'cama',acts:['dormir','cama','banho','dentes','casa','cozinhar','pet','diario'],d(k,x,s){
   k.R(158,-196,20,50,'#a35d4c');k.R(155,-200,26,8,'#8a4a3c');
   if(!still()){x.fillStyle='#ffffff40';for(let i=0;i<3;i++){const a=(s*.25+i/3)%1;x.globalAlpha=1-a;x.beginPath();x.arc(168+Math.sin(a*5+i)*5,-206-a*44,5+a*8,0,7);x.fill()}x.globalAlpha=1}
   k.R(14,-118,188,118,'#efe0c8');k.R(14,-12,188,12,'#c9b79c');k.P('#b4553f',[-2,-114],[108,-196],[218,-114]);k.P('#9a4634',[-2,-114],[218,-114],[214,-106],[2,-106]);
   k.W(96,-160,24,24);k.D(88,40,70,'#3f6f8f');k.W(32,-84,36,38);k.W(148,-84,36,38);
   for(const a of[26,142]){k.R(a+2,-40,44,8,'#7a5640',2);for(let i=0;i<5;i++)k.E(a+7+i*8.5,-43,5,i%2?'#e2707a':'#5a9a5c')}
   k.S(108,-126,'Casa','#3f6f8f','#fff')}},
 {id:'comida',n:'Restaurante',w:206,h:196,ic:'almoco',acts:['cafe','almoco','janta','lanche','agua','fruta'],d(k,x){
   k.R(0,-190,206,190,'#c9694e');k.R(-5,-196,216,12,'#f0e2cd',2);for(let r=0;r<4;r++)for(let i=0;i<5;i++)k.R(8+i*42+(r%2)*14,-178+r*13,18,4,'#b85c43',1);
   for(const a of[18,84,150])k.W(a,-172,38,36);k.S(103,-128,'Restaurante','#2c2430','#ffd98a');
   k.R(0,-96,206,96,'#7f3d30');k.W(14,-74,104,58);k.D(142,42,72,'#2f5d50');
   x.fillStyle='#3a2a30aa';for(const a of[38,88]){x.fillRect(a-14,-34,28,3);x.fillRect(a-1.5,-34,3,18);x.fillRect(a-22,-40,3,24);x.fillRect(a+19,-40,3,24)}
   k.A(4,-96,198,17,'#f6eee0','#d8513f')}},
 {id:'academia',n:'Academia',w:236,h:216,ic:'fisica',acts:['fisica','along'],d(k,x,s){
   k.R(0,-210,236,210,'#2b3348');k.R(0,-216,236,8,'#f0a83a');k.R(0,-140,236,6,'#f0a83a');
   for(let i=0;i<5;i++)k.W(14+i*43,-128,36,56,true,'#454f6b');
   k.W(14,-60,142,54,true,'#454f6b');k.D(178,42,66,'#f0a83a');
   // gente treinando
   x.strokeStyle=x.fillStyle='#1c2338';x.lineWidth=4;x.lineCap='round';const u=still()?0:Math.sin(s*3)*5;
   x.beginPath();x.arc(48,-38,5,0,7);x.fill();x.beginPath();x.moveTo(48,-32);x.lineTo(48,-18);x.lineTo(43,-7);x.moveTo(48,-18);x.lineTo(53,-7);x.moveTo(36,-44+u);x.lineTo(48,-30);x.lineTo(60,-44+u);x.moveTo(28,-45+u);x.lineTo(68,-45+u);x.stroke();
   x.beginPath();x.arc(26,-45+u,6,0,7);x.arc(70,-45+u,6,0,7);x.fill();
   const r=still()?1:Math.sin(s*7)*8;x.beginPath();x.arc(116,-42,5,0,7);x.fill();x.beginPath();x.moveTo(116,-36);x.lineTo(114,-22);x.lineTo(114+r,-10);x.moveTo(114,-22);x.lineTo(114-r,-10);x.moveTo(98,-9);x.lineTo(136,-9);x.lineTo(140,-36);x.stroke();
   k.S(118,-188,'Academia','#f0a83a','#1c2338',21)}},
 {id:'parque',n:'Parque',w:250,h:176,ic:'arlivre',acts:['arlivre','medita'],d(k,x,s){
   k.E(125,2,132,'#5f9d5c',14);tree(k,34,168);tree(k,214,176,'#5a9a4f');tree(k,176,122,'#6fae5e');
   k.E(112,-6,40,'#c9ccd2',9);k.E(112,-9,33,'#6fb6d8',6);k.R(108,-34,8,28,'#c9ccd2',2);k.E(112,-34,15,'#dfe2e6',5);
   x.strokeStyle='#d8f0fbcc';x.lineWidth=2;for(const d of[-1,1])for(const w of[10,20]){x.beginPath();x.moveTo(112,-38);x.quadraticCurveTo(112+d*w*.7,-60-(still()?0:Math.sin(s*4+w)*2),112+d*w,-10);x.stroke()}
   k.R(56,-22,3,22,'#4a4148');k.R(18,-22,3,22,'#4a4148');for(const b of[-38,-31,-22])k.R(12,b,52,4,'#a8703f',1);
   k.R(74,-118,5,118,'#5a5560');k.R(146,-118,5,118,'#5a5560');k.S(112.5,-134,'Parque','#2f6b46','#fff')}},
 {id:'trabalho',n:'Escritório',w:190,h:300,ic:'trabalho',acts:['trabalho','contas'],d(k,x){
   k.R(0,-290,190,290,'#5f7694');k.R(128,-290,62,290,'#536985');k.R(-4,-296,198,10,'#dfe6ee',2);k.R(70,-318,4,24,'#8a94a8');k.R(110,-308,34,14,'#76869e');
   for(let r=0;r<6;r++)for(let i=0;i<5;i++)k.W(14+i*34,-276+r*31,24,20,(r*5+i*3)%4!==0,'#8296b0');
   k.R(0,-84,190,84,'#3e4f69');k.S(95,-80,'Escritório','#dfe6ee','#2a3850');k.W(14,-44,50,38,true,'#8296b0');k.W(126,-44,50,38,true,'#8296b0');k.D(76,38,46,'#2a3850')}},
 {id:'biblioteca',n:'Biblioteca',w:236,h:216,ic:'leitura',acts:['leitura','estudo'],d(k){
   k.R(12,-148,212,140,'#cfc4b2');k.P('#e8dfcf',[-4,-156],[118,-216],[240,-156]);k.P('#cbbfa9',[26,-163],[118,-206],[210,-163]);k.R(-4,-158,244,13,'#f2eadb',1);
   k.S(118,-140,'Biblioteca','#5b3b63','#f8e7c8');for(const a of[50,150])k.W(a,-96,36,56);k.D(98,40,78,'#5b3b63');
   for(const a of[16,78,142,204]){k.R(a,-108,16,98,'#f2eadb',2);k.R(a+10,-108,4,98,'#ddd2bd');k.R(a-3,-110,22,6,'#fff9ec',1);k.R(a-3,-14,22,6,'#fff9ec',1)}
   k.R(-2,-8,240,8,'#b9ad99')}},
 {id:'lazer',n:'Cinema',w:226,h:226,ic:'lazer',acts:['lazer','redes'],d(k,x,s){
   k.R(0,-196,226,196,'#5a3a78');k.R(88,-226,50,60,'#d8486a',4);x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?6:14;x[i?'lineTo':'moveTo'](113+Math.cos(a)*r,-202+Math.sin(a)*r)}x.fill();
   for(const a of[18,166])k.W(a,-176,42,34,true,'#7a559c');k.R(-6,-132,238,40,'#2a1c3c',4);k.S(113,-127,'Cinema e jogos','#f8ecd4','#2a1c3c',16);
   for(let i=0;i<15;i++){const on=still()||(i+Math.floor(s*3))%3;x.fillStyle=on?'#ffdf7a':'#8a6a3a';for(const b of[-133,-92]){x.beginPath();x.arc(2+i*15.9,b,2.8,0,7);x.fill()}}
   k.R(18,-76,38,54,'#f8ecd4',2);k.R(22,-72,30,46,'#3f87a9');k.E(37,-52,9,'#ffd05a');k.R(170,-76,38,54,'#f8ecd4',2);k.R(174,-72,30,46,'#d8486a');k.P('#2a1c3c',[180,-32],[189,-60],[198,-32]);k.D(76,32,70,'#d8486a');k.D(118,32,70,'#d8486a')}},
 {id:'familia',n:'Família e amigos',w:226,h:190,ic:'familia',acts:['familia','ajudar'],d(k,x,s){
   k.R(10,-122,206,122,'#dfe8dc');k.P('#3f7f74',[-2,-118],[56,-184],[114,-118]);k.P('#3f7f74',[112,-118],[170,-184],[228,-118]);k.R(-2,-120,230,8,'#326a60');
   k.W(46,-154,20,22);k.W(160,-154,20,22);k.S(113,-108,'Família e amigos','#326a60','#fff',14);k.D(93,40,64,'#c4684a');k.W(28,-66,40,34);k.W(158,-66,40,34);
   x.strokeStyle='#4a4148';x.lineWidth=1.5;x.beginPath();x.moveTo(10,-76);x.quadraticCurveTo(50,-62,88,-76);x.moveTo(138,-76);x.quadraticCurveTo(176,-62,216,-76);x.stroke();
   for(let i=0;i<5;i++)for(const o of[12,140]){const t=i/4,a=o+t*74,b=-76+4*t*(1-t)*7+4;x.fillStyle=['#ffd05a','#ff8a7a','#8ad8c0'][i%3];x.beginPath();x.arc(a,b,3.2,0,7);x.fill()}}},
 {id:'bar',n:'Bar',w:176,h:168,ic:'alcool',acts:['fastfood','alcool','cigarro'],d(k,x,s){
   k.R(0,-162,176,162,'#3c3340');k.R(-4,-168,184,10,'#584a5c',2);for(let i=0;i<7;i++)k.R(0,-150+i*22,176,2,'#342c38');
   k.W(18,-72,84,48,true,'#584a5c');k.D(124,36,66,'#7a2f3a');k.R(38,-138,100,42,'#1c1720',6);
   x.save();x.shadowColor='#ff4a6a';x.shadowBlur=still()||Math.sin(s*9)*Math.sin(s*2.3)>-.8?14:0;x.strokeStyle='#ff6a86';x.lineWidth=2;x.beginPath();x.roundRect(42,-134,92,34,5);x.stroke();x.fillStyle='#ffb0c0';x.font=`800 24px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('BAR',88,-116);x.restore();
   }},
 {id:'oficina',n:'Oficina',w:200,h:176,ic:'star',acts:[],d(k){
   k.R(0,-150,200,150,'#8a9a6a');k.P('#6f7f52',[-4,-148],[0,-176],[50,-148],[50,-176],[100,-148],[100,-176],[150,-148],[150,-176],[204,-148]);
   k.S(100,-136,'Oficina','#f4efe6','#4a5a34',17);k.R(16,-92,110,92,'#f4efe6',2);for(let i=0;i<6;i++)k.R(20,-88+i*15,102,12,i%2?'#c9ced4':'#d8dce0',1);k.D(146,36,68,'#4a5a34')}},
];
const GAP=54,placeOf=id=>PLACES.find(p=>p.acts.includes(id))||PLACES.at(-1);
/* A Oficina só existe quando há atividades criadas por você */
function town(){let x=60;const l=PLACES.filter(p=>p.id!=='oficina'||S.custom.length);for(const p of l){p.x=x;x+=p.w+GAP}town.w=x+6;return l}
const RM=matchMedia('(prefers-reduced-motion:reduce)'),still=()=>RM.matches;

/* ---------- cena ---------- */
const HOURS=[[0,'#0b1029','#27305c'],[5,'#141a3c','#3c3f70'],[6.5,'#43508c','#f2a884'],[9,'#3a82c4','#c6e4f0'],[16,'#3f86c6','#cfe4e6'],[18.2,'#4b4488','#f2925e'],[19.8,'#151a3e','#4a3f70'],[24,'#0b1029','#27305c']];
function skyAt(h){let i=0;while(i<HOURS.length-2&&h>=HOURS[i+1][0])i++;const a=HOURS[i],b=HOURS[i+1],t=(h-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],t),mix(a[2],b[2],t)]}
const nightAt=h=>h<5?1:h<7.5?1-(h-5)/2.5:h<17.2?0:h<19.8?(h-17.2)/2.6:1;
const scene={
  raf:0,last:0,m:'ok',mt:-9,cam:0,free:-9,drag:null,pops:[],H:{x:170,dir:1,st:'walk',to:null,t:0,mon:0},hour:null,
  run(){cancelAnimationFrame(this.raf);this.last=0;this.frame(performance.now())},
  frame(t){
    if(tab!=='quest'||document.hidden)return;
    if(!still())this.raf=requestAnimationFrame(t=>this.frame(t));
    if(this.last&&t-this.last<30)return;
    const dt=this.last?Math.min(.1,(t-this.last)/1000):0;this.last=t;this.paint(t/1000,dt);
  },
  geo(){const cv=$('#stage'),W=cv.clientWidth,H=cv.clientHeight,G=H-Math.max(168,H*.27),k=Math.min(1.25,Math.max(.62,(G-150)/330));return{cv,W,H,G,k,vw:W/k}},
  goTo(p){const h=this.H;if(this.m==='ko')return;h.to=p;h.st='walk';h.mon=0;this.free=-9;if(still()){h.x=p.x+p.w/2;this.cam=h.x;this.run()}},
  pop(p,txt,good){this.pops.push({p,txt,good,t:null})},
  /* Ele visita os lugares que você registrou hoje; sem registros, vaga pela rua */
  next(L){
    const d=S.days[today()]||{},V=L.filter(p=>p!==this.H.at&&Object.keys(d).some(id=>placeOf(id)===p)),U=V.length?V:L.filter(p=>p!==this.H.at);
    this.H.to=U[Math.floor(Math.random()*U.length)];this.H.st='walk';this.H.mon=Math.random()<.5?1:0;this.H.go=this.H.x;
  },
  live(dt,L){
    const h=this.H,m=this.m;if(m==='ko'){h.st='ko';return}if(h.st==='ko')h.st='walk';
    if(!h.to||!L.includes(h.to))this.next(L);
    const door=h.to.x+h.to.w/2,v=m==='bad'?20:m==='tired'?34:m==='top'?72:52;h.t+=dt;
    if(h.st==='walk'){
      h.dir=door<h.x?-1:1;const left=Math.abs(door-h.x);
      if(h.mon===1&&left>150&&Math.abs(h.x-h.go)>50){h.st='fight';h.t=0;h.mon=0;return}
      if(left<3){h.st='in';h.t=0;h.at=h.to;return}
      h.x+=h.dir*Math.min(left,v*dt);
    }else if(h.st==='fight'&&h.t>4.6)h.st='walk';
    else if(h.st==='in'&&h.t>7&&!$('#dlg').open){this.next(L)}
  },
  paint(s,dt){
    const{cv,W,H,G,k,vw}=this.geo(),r=Math.min(2,devicePixelRatio||1);if(!W)return;
    if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
    if(s-this.mt>2||s<this.mt||dt===0){this.m=mood().k;this.mt=s}
    const L=town(),q=S.q,m=this.m,Z=ZONES[zoneI(q.l)],x=cv.getContext('2d'),D=new Date(),hr=this.hour??D.getHours()+D.getMinutes()/60,bad=m==='bad'||m==='ko',gray=bad?.62:m==='tired'?.34:0,h=this.H;
    if(!still())this.live(dt,L);
    NF=Math.max(nightAt(hr),bad?.5:0);
    const lim=c=>Math.max(vw/2,Math.min(town.w-vw/2,c));
    if(this.drag||s-this.free<6)this.cam=lim(this.cam);
    else{const T=lim(h.x+h.dir*vw*.08);this.cam+=(T-this.cam)*(dt?Math.min(1,dt*2.5):1)}
    const L0=this.cam-vw/2;
    x.setTransform(r,0,0,r,0,0);
    let[c1,c2]=skyAt(hr);c1=mix(c1,'#2a2d3e',gray);c2=mix(c2,'#6a6a78',gray);
    const g=x.createLinearGradient(0,0,0,G);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,W,H);
    const n=nightAt(hr);
    if(n>.3&&!bad){x.fillStyle='#fff';for(let i=0;i<46;i++){x.globalAlpha=n*(.3+(i%5)*.12);x.fillRect((i*89)%W,(i*53)%(G*.55),1.6,1.6)}x.globalAlpha=1}
    if(!bad){const day=hr>6&&hr<18.6,u=day?(hr-6)/12.6:((hr+24-18.6)%24)/11.4,sx=W*(.12+.76*u),sy=G*.52-Math.sin(u*Math.PI)*G*.22;x.fillStyle=day?'#ffe08a':'#f0f0e0';x.globalAlpha=.2;x.beginPath();x.arc(sx,sy,38,0,7);x.fill();x.globalAlpha=m==='tired'?.6:1;x.beginPath();x.arc(sx,sy,23,0,7);x.fill();x.globalAlpha=1}
    x.fillStyle=mix(mix('#ffffff',c1,.25+gray*.7),'#10142c',n*.6);x.globalAlpha=bad?.95:.8;
    const cn=bad?7:4;for(let i=0;i<cn;i++){const sp=W+180,cx=((i*sp/cn+(still()?0:s*4)-L0*.06)%sp+sp)%sp-90,cy=G*.2+(i*47)%(G*.22);x.beginPath();x.roundRect(cx-44,cy,88,18,9);x.roundRect(cx-22,cy-13,50,26,13);x.fill()}x.globalAlpha=1;
    // horizonte da cidade, em duas camadas
    for(const[sp,base,c,sd]of[[.18,150,mix(mix(Z.far,c2,.55),'#1a2145',n*.55),7],[.4,96,mix(mix(Z.mid,c2,.3),'#141a3a',n*.6),3]]){
      const o=L0*sp*k,bw=46;for(let i=Math.floor(o/bw)-1;i*bw-o<W+bw;i++){const hh=(base+((i*sd*37)%7+7)%7*13-39)*k,X=i*bw-o;x.fillStyle=c;x.fillRect(X,G-hh,bw+1,hh);
        if(n>.4){x.fillStyle='#ffd98a55';for(let j=0;j<4;j++)if(((i*7+j*5)%3+3)%3===0)x.fillRect(X+10+(j%2)*16,G-hh+12+j*13,6,7)}}}
    // chão
    const sw=30*k;x.fillStyle=C('#c4bdb4');x.fillRect(0,G,W,sw);x.fillStyle=C('#a49c94');x.fillRect(0,G+sw,W,5*k);x.fillStyle=C('#4a4d5a');x.fillRect(0,G+sw+5*k,W,H);
    x.fillStyle=C('#b2aaa1');for(let a=Math.floor(L0/40)*40;a<L0+vw;a+=40)x.fillRect((a-L0)*k,G,1.5,sw);
    x.fillStyle=C('#e8dcae');for(let a=Math.floor(L0/80)*80;a<L0+vw+80;a+=80)x.fillRect((a-L0)*k,G+sw+36*k,40*k,4*k);
    x.save();x.scale(k,k);x.translate(-L0,G/k);
    const K=kit(x),need=nextMission(),vis=(a,w)=>a<L0+vw+20&&a+w>L0-20;
    for(const p of L){
      if(L.indexOf(p)%2&&vis(p.x+p.w+GAP/2-20,40)){x.save();x.translate(p.x+p.w+GAP/2,0);tree(K,0,84);x.restore()}
      if(!vis(p.x,p.w))continue;
      x.save();x.translate(p.x,0);x.fillStyle='#0002';x.fillRect(-4,0,p.w+10,7);p.d(K,x,s);x.restore();
    }
    // postes com luz à noite
    for(const[i,p]of L.entries()){const a=p.x+p.w+GAP/2-8;if(i%2||!vis(a-40,100))continue;K.R(a-2,-104,4,112,'#3a3d4a');K.R(a-2,-104,20,4,'#3a3d4a');x.fillStyle=n>.4?'#ffe6a0':C('#d8d4c8');x.beginPath();x.ellipse(a+18,-99,8,4,0,0,7);x.fill();
      if(n>.4){const lg=x.createLinearGradient(0,-99,0,24);lg.addColorStop(0,'#ffe6a055');lg.addColorStop(1,'#ffe6a000');x.fillStyle=lg;x.beginPath();x.moveTo(a+12,-97);x.lineTo(a+24,-97);x.lineTo(a+56,24);x.lineTo(a-20,24);x.fill()}}
    // marcadores: missão pendente ou já registrado hoje
    const dd=S.days[today()]||{};
    for(const p of L)if(vis(p.x,p.w)){
      const mi=need&&placeOf(need.id)===p,ok=Object.keys(dd).some(id=>placeOf(id)===p);if(!mi&&!ok)continue;
      const cx=p.x+p.w/2,cy=-p.h-30+(mi&&!still()?Math.sin(s*3)*4:0);x.fillStyle=mi?'#f0b64a':'#3fae78';x.beginPath();x.arc(cx,cy,15,0,7);x.fill();x.beginPath();x.moveTo(cx-9,cy+10);x.lineTo(cx,cy+23);x.lineTo(cx+9,cy+10);x.fill();
      x.strokeStyle=mi?'#2a1c08':'#fff';x.lineWidth=3.2;x.lineCap=x.lineJoin='round';x.beginPath();if(mi){x.moveTo(cx,cy-7);x.lineTo(cx,cy+1);x.moveTo(cx,cy+7);x.lineTo(cx,cy+7)}else{x.moveTo(cx-6,cy);x.lineTo(cx-1.5,cy+5);x.lineTo(cx+6.5,cy-5)}x.stroke();
    }
    // herói e monstro
    const F=18,big=(q.l+1)%10===0&&q.xp>=needXP(q.l)*.9,lose=bad;let hit=0,ox=0,al=1;
    if(h.st==='in')al=h.t<.4?1-h.t/.4:h.t>6.6?Math.min(1,(h.t-6.6)/.4):0;
    if(h.st==='fight'){
      const t=h.t,md=h.dir,mx=h.x+md*(big?84:64),far=t<1.2?(1-t/1.2)*160:0;
      if(t>1.2&&t<3.8){if(lose){if(t*1.3%1<.25)ox=-md*5}else hit=t*1.6%1}
      if(t<3.8||lose){x.save();x.translate(mx+md*far+(lose&&t>3.8?md*(t-3.8)*200:0)-(lose&&t>1.2&&t<3.8&&t*1.3%1<.25?md*18:0),F);x.scale(.78*md,.78);monster(x,Z.mon,s,!lose&&hit>.45&&hit<.65,big);x.restore()}
      else{const a=(t-3.8)/.8;x.globalAlpha=1-a;for(let i=0;i<8;i++){const an=i*.785;x.fillStyle=i%2?'#ffd97a':Z.mon;x.beginPath();x.arc(mx+Math.cos(an)*a*34,F-14+Math.sin(an)*a*28,4*(1-a)+1,0,7);x.fill()}x.globalAlpha=1}
    }
    if(al>0){x.save();x.globalAlpha=al;x.translate(h.x+ox,F);x.scale(.74*(h.dir||1),.74);hero(x,lookOf(),tierI(q.l),{m,s:still()?1:s,w:h.st==='walk'&&!still()?1:0,hit});x.restore()}
    if(m==='ko'){x.fillStyle='#fff';x.font=`700 15px ${FONT}`;for(let i=0;i<3;i++){const a=((still()?.3:s*.5)+i/3)%1;x.globalAlpha=1-a;x.fillText('z',h.x-30+a*14,-10-a*34)}x.globalAlpha=1}
    // pontos que sobem do edifício depois de registrar
    if(!$('#dlg').open){x.font=`800 24px ${FONT}`;x.textAlign='center';x.lineJoin='round';this.pops=this.pops.filter((o,i)=>{o.t??=s+i*.35;const a=(s-o.t)/1.8;if(a<0)return true;if(a>1||!L.includes(o.p))return false;x.globalAlpha=1-a*a;x.lineWidth=5;x.strokeStyle='#10142c';const px=o.p.x+o.p.w/2,py=-70-a*70;x.strokeText(o.txt,px,py);x.fillStyle=o.good?'#8ff0b8':'#ff9a8a';x.fillText(o.txt,px,py);x.globalAlpha=1;return true})}
    x.restore();
    // um carro de vez em quando
    if(!still()){const cw=70*k,X=((s*70)%(W+900))-cw,Y=G+sw+24*k;x.save();x.translate(X-0,Y);x.scale(k,k);K.R(0,-20,70,18,'#d8583f',6);K.R(13,-34,40,18,'#d8583f',7);x.fillStyle=mix('#a8cfe0','#3a4a70',NF);x.fillRect(18,-30,14,11);x.fillRect(35,-30,13,11);for(const a of[15,54]){K.E(a,-2,7,'#1c1c26');K.E(a,-2,3,'#a0a0a8')}if(NF>.4){x.fillStyle='#fff0b066';x.beginPath();x.moveTo(69,-13);x.lineTo(130,-22);x.lineTo(130,2);x.fill()}x.restore()}
    if(bad){x.strokeStyle='#b0c4e855';x.lineWidth=1.4;x.beginPath();for(let i=0;i<70;i++){const sp=W+40,X=((i*i*37+i*61-(still()?0:s*90))%sp+sp)%sp,Y=(i*97+(still()?0:s*560))%H;x.moveTo(X,Y);x.lineTo(X-4,Y+14)}x.stroke()}
  },
  bind(){
    const cv=$('#stage');
    cv.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY,c:this.cam,mv:false};try{cv.setPointerCapture(e.pointerId)}catch{}});
    cv.addEventListener('pointermove',e=>{const d=this.drag;if(!d)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)d.mv=true;if(d.mv){this.cam=d.c-(e.clientX-d.x)/this.geo().k;if(still())this.paint(performance.now()/1000,.01)}});
    cv.addEventListener('pointercancel',()=>this.drag=null);
    cv.addEventListener('pointerup',e=>{
      const d=this.drag;this.drag=null;if(!d)return;this.free=performance.now()/1000;if(d.mv)return;
      const{G,k,vw}=this.geo(),b=cv.getBoundingClientRect(),X=this.cam-vw/2+(e.clientX-b.left)/k,Y=(e.clientY-b.top-G)/k;
      const p=town().find(p=>X>p.x-14&&X<p.x+p.w+14&&Y<40&&Y>-p.h-60);if(p)DO.place({id:p.id});
    });
  },
};
