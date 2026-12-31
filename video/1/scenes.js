// Eintrag vom 31. Dezember: „Ich heiße nicht ‚Runter da‘“
const SCENES=[
[4,(t,k)=>{const b=Math.sin(t*6)*.012,sh=(a)=>back(p(t,a,a+.25)),j=t>1.5&&t<3.6?Math.sin(t*40)*2:0;
  return bg(SKY)+at(g('floor')+g(t<1.6?'sit_a':'sit_b',270+j,535,1.3,0,1,1+b))+words(t,0,W.start,95,64)+at(g('shout1',200,0,sh(1.5),-7)+g('shout2',395,82,sh(2.1),8)+g('shout3',150,150,sh(2.7)*.9,-9))}],
[8,(t,k)=>{return bg(SKY)+at(g('floor')+g('shelf')+g('plan',150,284,1,0,1,1+Math.sin(t*6)*.012)+g('box',mix(620,325,ease(p(k,.3,1.1))),320)+g('flaps',mix(620,325,ease(p(k,.3,1.1))),320)+(k>1.6?g('mine',0,-6,1,0,p(k,1.6,1.8)):''))+words(k,0,W.boxes,95,64)+(k>2.3?at(words(k,2.3,W.part1,520,50)):'')}],
[11,(t,k)=>{const q=p(k,.5,2.7),x=mix(-330,120,q),y=mix(60,120,q)-Math.sin(q*Math.PI)*150;
  return bg(PAPER)+at(g('rays',260,200,1+.1*k,k*4)+g('floor')+g('flaps',300,350)+g('jump',x,y,1,mix(-14,26,q))+g('box',300,350))+words(k,0,W.part2,110,66)}],
[16,(t,k)=>{const sh=k<.7?(1-k/.7)*9:0,X=Math.sin(k*70)*sh,Y=Math.cos(k*60)*sh;let c='';
  for(let i=0;i<16;i++){const a=i*2.4+.4,v=150+(i*53%130),d=k*v*1.15+30,x=280+Math.cos(a)*d*1.05,y=250+Math.sin(a)*d*1.2-110*Math.sin(cl(k/2.2)*Math.PI)+k*k*14;c+=g('c'+i%3,x,y,.55+.5*p(k,0,.4),i*47+k*(i%2?150:-130))}
  return bg(PAPER)+`<g transform="translate(${X} ${Y})">`+at(g('gold',280,260,1,k*5)+(k>1.3?Array.from({length:9},(_,i)=>{const y=-420-(i*173%420)+(k-1.3)*(330+i*17%60);return g('c'+i%3,30+i*62+Math.sin(k*2+i)*14,y,.8,k*70*(i%2?1:-1)+i*40,cl((y+60)/50))}).join(''):'')+g('floor')+c+g('flaps',180,350)+g('peek',280,mix(400,296,back(p(k,.1,.5))),1.15)+(k>.4?g('paws',280,300):'')+g('box',180,350)+g('boom',280,170,back(p(k,.05,.4))*(1+.03*Math.sin(k*12)),-6))+'</g>'+words(k,1.2,W.part3,80,60)}],
[21,(t,k)=>{return bg(SKY)+at(g('floor')+g('oma',mix(640,400,ease(p(k,.2,1))),452)+g('named',200,475,1.1,0,1,1+Math.sin(t*6)*.012)+(k>1.5?g('say',0,40,1,0,p(k,1.5,1.7)):'')+(k>3?[0,1,2].map(i=>{const q=p(k,3+i*.3,4.8+i*.3);return q?g('heart',28+i*34,300-q*150,.7+.2*i,Math.sin(k*4+i)*12,1-q*q):''}).join(''):''))+words(k,0,W.laugh,95,64)}],
];
