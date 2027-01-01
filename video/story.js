// Szenen eines Tagebucheintrags: Zeichnungen und Bewegung stehen in data/diary/<Tag>/short.py, hier werden sie abgespielt.
const IDLE={breathe:k=>({sy:1+Math.sin(k*6)*.012}),bob:k=>({y:Math.sin(k*5)*7}),shake:k=>({x:Math.sin(k*55)*3}),spin:k=>({a:k*7}),swing:k=>({a:Math.sin(k*5)*7}),pulse:k=>({s:1+.04*Math.sin(k*14)}),'':()=>({})};
const play=({key,x,y,idle,at,until,pop,start,to,go,dur,k:size,a,turn},k)=>{
 if(k<at||k>=until)return '';
 const m={x:0,y:0,s:1,sy:1,a:0,...IDLE[idle](k-at)},come=start?1-ease(p(k,at,at+dur)):0,q=to?p(k,go,go+dur):0,on=q*q*(3-2*q);
 return g(key,x+m.x+(start?start[0]*come:0)+(to?to[0]*on:0),y+m.y+(start?start[1]*come:0)+(to?to[1]*on:0),size*m.s*(pop?back(p(k,at,at+.35)):1),a+m.a+turn*on,1,m.sy)};
// Aufnahmen stehen nur einmal in der Seite, die Szenen verweisen darauf.
document.body.insertAdjacentHTML('beforeend',`<svg style="position:absolute;width:0;height:0">${Object.entries(SP.pictures).map(([name,data])=>`<clipPath id="c-${name}"><rect width="420" height="720" rx="18"/></clipPath><g id="${name}"><image width="420" height="720" preserveAspectRatio="none" clip-path="url(#c-${name})" href="data:image/jpeg;base64,${data}"/><rect width="420" height="720" rx="18" fill="none" stroke="${INK}" stroke-width="9"/></g>`).join('')}</svg>`);
window.ready=Promise.all([...document.images].map(i=>i.decode()));
let over=0;
const SCENES=SP.story.map(s=>[over+=s.seconds,(t,k)=>{const zoom=1+.035*k/s.seconds;
 return bg(s.ground)+`<g transform="translate(280 560) scale(${zoom}) translate(-280 -560)">${at(s.layers.map(l=>play(l,k)).join(''))}</g>`
  +`<linearGradient id="v" x2="0" y2="1"><stop offset=".65" stop-color="${s.ground}"/><stop offset="1" stop-color="${s.ground}" stop-opacity="0"/></linearGradient><rect width="560" height="${150+s.lines.length*65}" fill="url(#v)" opacity=".93"/>`+words(k,0,s.lines,100,s.size)+(s.after&&k>s.late?words(k,s.late,s.after,852,s.afterSize):'')}]);
