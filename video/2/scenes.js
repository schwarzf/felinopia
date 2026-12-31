// Eintrag vom 1. Januar: „Ich kann zaubern (mit Beweis)“
const breathe=t=>1+Math.sin(t*6)*.012;
const SCENES=[
// Taro stellt sich vor, um ihn kreisen Sterne
[3,(t,k)=>bg(PAPER)+at(`<g opacity=".7">${g('gold',280,300,1.2,k*6)}</g>`+g('floor')
  +g('proud',280,535,1.35*back(p(k,0,.35)),0,1,breathe(t))
  +[0,1,2,3,4,5].map(i=>{const a=k*1.7+i*Math.PI/3;return g('spark',280+Math.cos(a)*215,300+Math.sin(a)*150,back(p(k,.4+i*.08,.8+i*.08))*(.8+.3*Math.sin(k*7+i)),k*60)}).join(''))
  +words(t,0,W.start,95,68)],
// Beweis 1: Der Napf füllt sich
[8.5,(t,k)=>{const full=k>3.1,q=ease(p(k,2.3,2.9)),shake=k>1.2&&!full?Math.sin(k*45)*1.6*p(k,1.2,2.6):0;
  return bg(full?PAPER:SKY)+(full?at(g('gold',400,410,1.1,k*8)):'')+at(g('floor')+(q?g('mama',mix(700,440,q),440):'')
  +(full?g('glow',385,420,1+.05*Math.sin(k*10)):'')
  +(k<2.6?[0,1,2,3].map(i=>{const m=(k*.9+i/4)%1;return k>.6?g('wave',245+m*90,320+m*55,.6+m*.7,18,1-m*m):''}).join(''):'')
  +g(full?'full':'empty',385,482,full?1+.25*(1-ease(p(k,3.1,3.5))):1)
  +g(full?'amazed':'stare',150+shake,500,1.12,0,1,breathe(t)*(full?1+.08*(1-ease(p(k,3.1,3.5))):1))
  +(k>1&&k<3.1?g('food',375,120,back(p(k,1,1.4))*(1+.12*p(k,1.4,2.8))):'')
  +(full?g('works',250,120,back(p(k,3.1,3.45))*(1+.03*Math.sin(k*12)),-5):''))+words(k,0,W.proof1,95,64)}],
// Beweis 2: Das Brot fällt, mit etwas Hilfe
[13.5,(t,k)=>{const push=p(k,2.1,2.75),drop=p(k,2.75,3.3),x=mix(205,118,push),y=mix(274,452,drop*drop),paw=k>1.9?mix(0,1,ease(p(k,1.9,2.75)))*(1-p(k,3,3.4)):0;
  return bg(SKY)+at(g('floor')+g('table',0,0)+g('bread',x-drop*14,y,1,-34*drop+(k>3.3?0:0))
  +g(k>1.8?'push':'think2',355,294,1.05,0,1,breathe(t))
  +(paw>0?`<path d="M312 232Q${mix(300,240,paw)} ${mix(250,222,paw)} ${mix(300,x+52,paw)} ${mix(280,262,paw)}" fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="round"/>`:'')
  +(k>.7&&k<2?g('fall',170,80,back(p(k,.7,1.1))):'')
  +(k>2.6?g('nudge',130,185,back(p(k,2.6,2.9)),-12):''))+words(k,0,W.proof2,95,64)+(k>3.2?at(words(k,3.2,W.helped,540,50)):'')}],
// Beweis 3: Der Hase war nie weg
[18.5,(t,k)=>{const seen=k>2.6,up=back(p(k,2.6,3));
  return bg(SKY)+at(g('floor')+g('lotte',mix(660,440,ease(p(k,.3,1))),446)
  +(seen?g('rabbit',318,mix(520,440,up),1.05,8*up+Math.sin(k*5)*2):'')
  +g(seen?'caught':'loaf',190,500,1.12,0,1,breathe(t))
  +(k>1&&!seen?g('where',215,130,back(p(k,1,1.35))):''))+words(k,0,W.proof3,95,64)+(k>3?at(words(k,3,W.lay,575,56)):'')}],
// Lotte drückt ihn
[22,(t,k)=>{const s=1+.03*Math.sin(k*11);
  return bg(PAPER)+at(g('gold',230,250,1.15,k*5)+g('floor')+g('lotte',340,454)+`<g transform="translate(${(1-s)*220} 0) scale(${s} ${2-s})">${g('cat')}</g>`+g('arms')
  +(k>.5?g('squeak',150,75,back(p(k,.5,.8))*(1+.05*Math.sin(k*20)),-10):'')
  +[0,1,2,3].map(i=>{const q=p(k,.9+i*.35,2.8+i*.35);return q?g('heart',490+Math.sin(k*3+i*2)*22,330-q*270,.8+.15*(i%3),Math.sin(k*4+i)*12,1-q*q):''}).join(''))+words(k,0,W.hug,95,64)}],
];
