// Eintrag vom 2. Januar: „Ich weiß etwas, was ihr nicht wisst“
const breathe=t=>1+Math.sin(t*6)*.012;
const SCENES=[
// Taro weiß etwas
[3,(t,k)=>bg(PAPER)+at(`<g opacity=".7">${g('gold',280,300,1.2,k*6)}</g>`+g('floor')
  +g('sly',280,535,1.35*back(p(k,0,.35)),0,1,breathe(t))
  +[[95,150,-14],[465,130,12],[75,330,-8],[490,320,16]].map(([x,y,a],i)=>g('ask',x,y+Math.sin(k*5+i)*8,back(p(k,.8+i*.15,1.1+i*.15)),a)).join(''))+words(t,0,W.start,95,62)],
// Ben jongliert, die Tasse fällt
[8.4,(t,k)=>{const hit=k>2.3,fall=p(k,2.3,2.85),broken=k>=2.85,shake=broken?Math.sin(k*60)*6*(1-p(k,2.85,3.3)):0;
  // Jeder Ball fliegt im Bogen von Hand zu Hand und wieder zurück.
  const toss=(time,i)=>{const m=time*1.25+i*2/3,q=m%1,back=Math.floor(m)%2;return [mix(300,505,back?1-q:q),135-4*q*(1-q)*168]};
  const fruit=[0,1,2].map(i=>{const [x,y]=toss(hit?2.3:k,i);
    if(!hit||i)return g('mandarin',hit?mix(x,[0,520,425][i],ease(p(k,2.3,3.1))):x,hit?mix(y,[0,462,475][i],p(k,2.3,3.1)**2):y,1.15,k*200*(1-p(k,3,3.2)));
    return g('mandarin',mix(x,300,fall),mix(y,266,fall),1.15,-k*90*(1-fall))}).join('');
  const up=-430*ease(p(k,2.6,3)),lift=Math.sin(k*1.25*Math.PI*2)*12; // Vor Schreck reißt Ben die Hände hoch.
  return bg(SKY)+`<g transform="translate(${shake} 0)">`+at(g('floor')+g('ben',365,440)+g('table')
  +(broken?g('shards',272,482):g('cup',mix(315,235,fall),mix(290,455,fall*fall),1,-120*fall))+g('left',300,175+up-lift)+g('right',505,175+up+lift)+fruit
  +g(broken?'shock':'watch',105,520,1,0,1,breathe(t))
  +(broken?g('crash',195,150,back(p(k,2.85,3.1))*(1+.03*Math.sin(k*14)),-8):''))+'</g>'+(broken?words(k,2.85,W.mug,95,60):words(k,0,W.juggle,95,64))+(k>3.5?at(words(k,3.5,W.notme,580,50)):'')}],
// Ben bezahlt fürs Schweigen
[12.2,(t,k)=>bg(PAPER)+at(g('floor')+g(k>1.7?'slyR':'watch',165,510,1.15,0,1,breathe(t))
  +g('hand',mix(680,345,ease(p(k,.5,1.2)))+Math.sin(k*9)*3,350,1.1)
  +(k>1.1?g('tell',340,110,back(p(k,1.1,1.45))):''))+words(k,0,W.ben,95,62)],
// Die Preisliste
[16.6,(t,k)=>{const rows=[['eleven','cheese'],['one','ham'],['three','button']],odd=k>3;
  return bg(SKY)+at(g('floor')+g(odd?'puzzled':k%1.6>.8?'slyL':'slyR',280,560,1.15,odd?Math.sin(k*5)*2:0,1,breathe(t)))
  +rows.map(([word,item],i)=>{const from=.5+i*.95,y=200+i*92,q=back(p(k,from,from+.35));return q?`<g transform="translate(225 ${y}) scale(${q})"><text class="w" font-size="50">${W[word]}</text></g>`+g(item,490,y-14,q*.95,Math.sin(k*5+i)*7):''}).join('')+words(k,0,W.price,98,66)}],
// Alle sehen Taro an, da meldet sich Ben
[21,(t,k)=>{const brave=k>2.3,q=ease(p(k,2.1,2.7));
  return bg(brave?PAPER:SKY)+at((brave?`<g opacity=".7">${g('gold',270,330,1.2,k*6)}</g>`:'')+g('floor')+g('papa',55,440)+g('mama',mix(430,760,q),440)+(k>2.1?g('ben',mix(760,430,q),440):'')
  +g(brave?'happy':'scared',265+(brave?0:Math.sin(k*40)*1.5),515,1.1,0,1,breathe(t))
  +(k>.9&&!brave?g('me',275,175,back(p(k,.9,1.2))*(1+.05*Math.sin(k*16)),-6):'')
  +(k>2.6?g('itwasme',265,20,back(p(k,2.5,2.85))):'')
  +[0,1,2].map(i=>{const r=p(k,3+i*.3,4.6+i*.3);return r?g('heart',360+Math.sin(k*3+i*2)*20,310-r*110,.7+.12*i,Math.sin(k*4+i)*12,1-r*r):''}).join(''))+words(k,0,W.dinner,95,56)}],
// Auch Oma kaut Käse
[24,(t,k)=>bg(PAPER)+at(g('floor')+g('oma',385,440)+g(k>1?'slyR':'watch',150,510,1.1,0,1,breathe(t))
  +g('hand',mix(700,330,ease(p(k,.3,.9))),170+Math.sin(k*12)*5,1,-8)
  +(k>.9?g('munch',200,110,back(p(k,.9,1.2))*(1+.06*Math.sin(k*14)),-10):''))+words(k,0,W.grandma,95,62)+(k>1.1?at(words(k,1.1,W.too,585,50)):'')],
];
