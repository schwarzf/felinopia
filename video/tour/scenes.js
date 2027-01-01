// Rundgang durch felinopia.com, erzählt von Taro. Jede Szene liefert [hinter den Aufnahmen, davor], k zählt ab ihrem Beginn.
const CARDS=Object.keys(PH).filter(key=>key.startsWith('card-')),OWN=CARDS.map(key=>key.replace('card','own'));
const rnd=i=>{const x=Math.sin(i*127.1+3)*43758.5;return x-Math.floor(x)};
const SCENES=[
// 1. Neugier: zwei Augen im Dunkeln
[15.5,(t,k)=>{const lit=k>9.3;
 if(!lit){const gone=p(k,7,7.6);
  for(let i=0;i<14;i++){const q=ease(p(k,3.9+i*.13,4.7+i*.13));if(!q)continue;const side=i%2?1:-1,x=960+side*(430+(i>>1)%3*210),y=250+Math.floor(i/6)*300+((i>>1)%3)*20,fall=ease(p(k,7+rnd(i)*.25,7.8+rnd(i)*.25));
   card(CARDS[(i*11+4)%78],mix(960,x,q),mix(1250,y,q)+fall*1100,175,{a:(rnd(i)-.5)*26+k*side*.8,o:1-fall*.5})}
  const open=k>.9&&!(k>2.9&&k<3.05)&&!(k>6.2&&k<6.35);
  return [ground(DARK),(open?g(gone>.5?'slit':'eyes',960,690,1.9*back(p(k,.9,1.15))):'')+words(k,1.3,W.cards78,{x:960,y:160,size:104,end:3.9,night:true})+words(k,4.1,W.everycat,{x:960,y:160,size:104,end:6.9,night:true})+words(k,7.3,W.missing,{x:960,y:250,size:118,night:true,end:9.3})]}
 const j=k-9.3,shake=j<.5?Math.sin(j*70)*10*(1-j*2):0;
 return [ground(PAPER)+`<g opacity=".8">${g('sun',960,640,1,k*5)}</g>`,`<g transform="translate(${shake} 0)">`+g(j>2?'halfF':'front',960,1060,3,0,1,breathe(t))+(j<2.1?g('me',960,250,back(p(j,0,.25))*(1+.04*Math.sin(j*16)),0):'')+'</g>'+words(j,2.3,W.promise,{x:960,y:140,size:112})]}],
// 2. Taro, Oma und die Karten
[28,(t,k)=>{const q=ease(p(k,3.6,4.3)),net=k>8;
 if(k>4.6)for(let i=0;i<5;i++){const u=back(p(k,4.7+i*.14,5.2+i*.14));if(u>0)card(CARDS[[19,2,40,6,17][i]],mix(1360,1100+i*135,u),mix(820,590-Math.sin(i/4*Math.PI)*60,u),170,{a:(i-2)*9,s:u})}
 return [ground(SKY,'#f1e2c0')+(k>3.5?g('oma',mix(2100,1640,q),900,1.9):''),cat(t,k>3.8?'up':'grin',400,1020,2.15)+(k>4.2?g('box',1370,1020,1.6*back(p(k,4.2,4.6))):'')
  +words(k,.2,W.iam,{x:960,y:170,end:3.5,size:104})+words(k,3.9,W.gran,{x:720,y:150,end:7.9})+(net?words(k,8,W.net,{x:760,y:150}):'')+(net?`<g transform="translate(760 400) scale(${back(p(k,8.9,9.3))*1.25}) rotate(-3)">${SP.small[boil]}<text y="22" font-size="74">${W.url}</text></g>`:'')]}],
// 3. Karte des Tages
[50,(t,k)=>{const top=phone(k,[[0,'start'],[4.6,'day']],{taps:[[4.4,'pick']],scroll:x=>40*io(p(x,1,2.4))+(x>4.6?0:60*io(p(x,1,2.4)))+330*io(p(x,9.6,11))});
 const ham=k>15.2;
 return [ground(PAPER,'#f1e2c0')+(ham?`<g opacity=".7">${g('sun',560,640,.8,k*8)}</g>`:''),cat(t,ham?'huge':k>9.5?'think':'calm')+words(k,.5,W.day,{end:6})+words(k,6.2,W.says,{end:10.8})+(k>10.9?words(k,11,W.quote,{c:'#a4521f',end:15.1}):'')
  +(ham?g('hamcry',600,200,back(p(k,15.2,15.5))*(1+.03*Math.sin(k*14)))+[0,1,2,3].map(i=>g('ham',200+i*240,350+Math.sin(k*4+i)*18,back(p(k,15.6+i*.2,16+i*.2))*1.3,Math.sin(k*3+i)*14)).join(''):'')+top]}],
// 4. Alle 78 Karten ziehen vorbei, eine ist verdächtig
[65.5,(t,k)=>{const one=ease(p(k,6.8,7.6));
 for(let r=0;r<3;r++)for(let i=0;i<14;i++){const w=190,step=212,d=r%2?-1:1,total=14*step,x=((i*step+d*k*75+r*70)%total+total)%total-step;if(x>1920+w)continue;card(CARDS[(r*26+i)%78],x+w/2,205+r*345,w,{o:1-.82*one})}
 if(one>0)card('card-muenzen-12',1390,540,mix(190,500,one),{a:mix(0,4,one),o:one});
 return [ground(NIGHT),(k<6.8?`<g opacity="${p(k,.3,.6)*(1-p(k,6.5,6.8))}"><rect x="0" y="425" width="1920" height="230" fill="${PAPER}" stroke="${INK}" stroke-width="9"/></g>`:'')+words(k,.6,W.all,{x:960,y:575,size:118,end:3.5})+words(k,3.6,W.some,{x:960,y:575,size:110,end:6.6})
  +(k>7?cat(t,k>11?'half':'think',560,1040,2.5):'')+words(k,7.4,W.black,{x:610,y:160,end:11,night:true})+words(k,11.2,W.helmet,{x:610,y:160,night:true})]}],
// 5. Drei Karten, zehn Karten, Jahreskarte
[85,(t,k)=>{const top=phone(k,[[0,'three-closed'],[2.3,'three'],[6.2,'cross-closed'],[8,'cross'],[12.1,'year']],{scroll:x=>x<6.2?120*io(p(x,1,2)):x<12.1?150+150*io(p(x,8.6,10.4)):130*io(p(x,13,14))});
 const ask=k>16;return [ground(SKY,'#f1e2c0'),cat(t,ask?'up':'calm')+words(k,.5,W.small,{end:5.9})+words(k,6.2,W.big,{end:11.8})+words(k,12.1,W.year,{end:15.9})+words(k,16.1,W.food)+(ask?g('ham',930,640+Math.sin(k*4)*14,1.7*back(p(k,16.7,17.1)),-8)+g('cheese',1060,830+Math.sin(k*4+2)*14,1.7*back(p(k,16.9,17.3)),9):'')+top]}],
// 6. Quiz
[109.5,(t,k)=>{const steps=[[0,'quiz-1'],[8.3,'quiz-2'],[9.9,'quiz-3'],[13.5,'quiz-4'],[16.5,'quiz-5'],[17.6,'quiz-6'],[18.7,'quiz-end']];
 const top=phone(k,steps,{scroll:x=>x<18.7?90*io(p(x,1,2)):100,taps:[[8.1,'quiz-1'],[9.7,'quiz-2'],[13.3,'quiz-3'],[16.3,'quiz-4'],[17.4,'quiz-5'],[18.5,'quiz-6']]});
 return [ground(PAPER,'#f1e2c0'),cat(t,k>22?'front':k>18.7?'half':k>9.9&&k<13.5?'front':k>13.5?'up':'calm')+words(k,.5,W.quiz,{end:3.1})+words(k,3.2,W.test,{end:5.9})+words(k,6.1,W.q1,{end:9.6})+words(k,10.3,W.q3,{end:13.3})+words(k,13.7,W.q4,{end:17.2})+words(k,18.9,W.tower,{c:'#a4521f',size:80,end:21.9})+words(k,22,W.exact)+top]}],
// 7. Album
[119.5,(t,k)=>{const top=phone(k,[[0,'album']],{scroll:x=>1900*io(p(x,1.2,9.5))});const s=k>5;
 return [ground(SKY,'#f1e2c0'),cat(t,s?'grin':'calm')+words(k,.4,W.album,{end:4.9})+words(k,5.1,W.socks)+(s?[0,1,2].map(i=>g('sock',870+i*125,900-i%2*40,1.5*back(p(k,5.7+i*.25,6.1+i*.25)),i*16-14)).join(''):'')+top]}],
// 8. Tagebuch
[145,(t,k)=>{
 if(k<6.3)return [ground('#22304d','#3c4a66')+g('window',1230,130,1.45),g('down',640,990,2.5,0,1,breathe(t))+g('book',860,985,1.8)+g('pencil',820+Math.sin(k*9)*26,890+Math.cos(k*13)*6,1.7,-10)+words(k,.4,W.night,{x:660,y:140,size:84,night:true})];
 const j=k-6.3;
 if(j<9.2){const top=phone(j,[[0,'entry']],{scroll:x=>2350*io(p(x,1,9))});return [ground(PAPER,'#f1e2c0'),cat(t,j>4.5?'grin':'half')+words(j,.5,W.really,{end:4.6})+words(j,4.9,W.every)+top]}
 const m=j-9.2,third=m>5;
 return [ground(third?'#22304d':SKY,third?'#3c4a66':'#f1e2c0'),(third?g('crate',1250,930,2.6*back(p(m,5,5.4)))+g('note',1250,970,1.6*back(p(m,6,6.3)),Math.sin(m*5)*5):(m<2.6?`<g opacity=".8" transform="translate(1330 720) scale(.42)">${SP.sun[boil]}</g>`+g('bowl',1330,800,2.3*back(p(m,.3,.7))):'')+g('cheese',1330,600+Math.sin(m*4)*14,3*back(p(m,2.9,3.3)),-8))+cat(t,third?'think':m>2.6?'halfF':'grin',560,1000,2.5)
  +words(m,.1,W.s1,{x:960,y:170,size:104,end:2.5})+words(m,2.6,W.s2,{x:960,y:170,size:104,end:4.9})+words(m,5.1,W.s3,{x:960,y:170,size:104,night:true,end:7.5})+words(m,7.6,W.s3b,{x:960,y:170,size:104,night:true})]}],
// 9. Taro kommt auf die Karten
[170,(t,k)=>{
 if(k<14.6){const S=x=>x<3.4?0:x<5.6?470*io(p(x,3.4,4.2)):x<8.2?mix(470,690,io(p(x,5.7,6.4))):x<10.7?mix(690,1850,io(p(x,8,8.9))):mix(1850,2430,io(p(x,10.4,11.1)));
  const top=phone(k,[[0,'cat-1'],[5.2,'cat-2'],[7.6,'cat-3'],[10,'cat-4'],[11.9,'cat-5']],{scroll:S,taps:[[5,'coat'],[7.4,'pattern'],[9.8,'eyes'],[11.7,'name']]});
  return [ground(PAPER,'#f1e2c0'),cat(t,k>12.4?'huge':k>3?'half':'halfF')+words(k,.2,W.now,{end:2.7})+words(k,2.8,W.make,{end:4.7})+words(k,4.9,W.coat,{end:6.6})+words(k,6.8,W.plain,{end:9})+words(k,9.2,W.eyes,{end:11})+words(k,11.2,W.name,{end:12.6})+words(k,12.7,W.ready)+top]}
 const j=k-14.6,zoom=ease(p(j,5.4,6.2)),cols=13,w=118;
 for(let i=0;i<78;i++){const c=i%cols,r=Math.floor(i/cols),x=86+c*146,y=92+r*179.5,when=.9+(c+r)*.13,q=p(j,when,when+.4),key=q<.5?CARDS[i]:OWN[i];card(key,x,y,w*.86,{sx:Math.max(.02,Math.abs(Math.cos(q*Math.PI))),o:1-.85*zoom})}
 if(zoom>0)card('own-04-herrscher',1390,540,mix(100,540,zoom),{o:zoom,a:4*zoom});
 return [ground(NIGHT),(j>3.3&&j<5.5?`<g opacity="${p(j,3.4,3.6)*(1-p(j,5.2,5.45))}"><rect y="425" width="1920" height="230" fill="${GOLD}" stroke="${INK}" stroke-width="9"/><text x="960" y="580" font-size="122">${W.times[0]}</text></g>`:'')
  +(j>5.6?cat(t,'halfF',560,1040,2.6):'')+words(j,5.9,W.right,{y:170,size:112,night:true,end:8})+words(j,8.1,W.yours,{y:170,size:104,night:true})]}],
// 10. Die Adresse
[999,(t,k)=>{const pulse=1+.018*Math.sin(k*Math.PI*1.6);
 return [ground(PAPER)+`<g opacity=".6">${g('sun',960,330,1,k*4)}</g>`,`<g transform="translate(960 250) scale(${back(p(k,.2,.6))*pulse}) rotate(-2)">${SP.wide[boil]}<text y="52" font-size="200">${W.url}</text></g>`
  +words(k,1.2,W.free,{x:960,y:520,size:86})+words(k,2.2,W.link,{x:1330,y:760,size:72})+(k>2.6?g('arrow',1330,925+Math.abs(Math.sin(k*4))*26,1.9):'')+g((k%2.8)>2.6?'shut':'grin',620,mix(1500,1060,back(p(k,.6,1.2))),1.9,0,1,breathe(t))]}],
];
