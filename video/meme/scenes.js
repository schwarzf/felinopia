// „GET DOWN!“ – Taro hält das für seinen Namen und freut sich am Ende sogar darüber.
const breathe=t=>1+Math.sin(t*6)*.012,pop=(k,a)=>back(p(k,a,a+.22));
const SCENES=[
[3.6,(t,k)=>{const shaking=k>.3&&k<1.8?Math.sin(t*40)*2:0,thinking=k>2;
  return scene(SKY,g('floor')+g('shelf')+g('calm',150+shaking,284,1,0,1,breathe(t))+(thinking?g('love',0,0,1,0,p(k,2,2.2)):g('shout1',395,70,pop(k,.3),-6)+g('shout2',410,185,pop(k,.8),7)+g('shout3',400,290,pop(k,1.3),-5)))}],
[5.6,(t,k)=>{const x=mix(620,325,ease(p(k,.1,.7)));
  return scene(SKY,g('floor')+g('shelf')+g('plan',150,284,1,0,1,breathe(t))+g('box',x,320)+g('flaps',x,320)+(k>.9?g('mine',0,-6,1,0,p(k,.9,1.05)):''))}],
[7.2,(t,k)=>{const q=p(k,.1,1.6),x=mix(-330,120,q),y=mix(60,120,q)-Math.sin(q*Math.PI)*120;
  return scene(PAPER,g('rays',260,200,1+.1*k,k*4)+g('floor')+g('flaps',300,350)+g('jump',x,y,1,mix(-14,26,q))+g('box',300,350))}],
[9.4,(t,k)=>{const shake=k<.7?(1-k/.7)*9:0;let cards='';
  for(let i=0;i<16;i++){const a=i*2.4+.4,d=k*(150+i*53%130)*1.15+30;cards+=g('c'+i%3,280+Math.cos(a)*d*1.05,250+Math.sin(a)*d*1.2-110*Math.sin(cl(k/2.2)*Math.PI)+k*k*14,.55+.5*p(k,0,.4),i*47+k*(i%2?150:-130))}
  return scene(PAPER,g('gold',280,260,1,k*5)+g('floor')+cards+g('flaps',180,350)+g('peek',280,mix(400,296,back(p(k,.1,.5))),1.15)+(k>.4?g('paws',280,300):'')+g('box',180,350)+g('boom',280,120,pop(k,.05)*(1+.03*Math.sin(k*12)),-6),Math.sin(k*70)*shake,Math.cos(k*60)*shake)}],
[14,(t,k)=>scene(SKY,g('floor')+g('oma',mix(640,425,ease(p(k,0,.6))),452)+g('box',60,320)+g('proud',165,326,.86,0,1,breathe(t))+g('order',400,70,.86*pop(k,.8)*(k<1.6?1+.03*Math.sin(k*40):1),-5)
  +(k>2?g('yes',0,0,1,0,p(k,2,2.15)):'')+(k>2.5?[0,1,2].map(i=>{const q=p(k,2.5+i*.3,4.2+i*.3);return q?g('heart',22+i*26,250-q*110,.6+.15*i,Math.sin(k*4+i)*12,1-q*q):''}).join(''):''))],
];
