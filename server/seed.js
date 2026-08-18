// Starter apps so the "Trending" feed isn't empty on first run.
// Each `html` is a fully self-contained page (inline CSS + JS, no external
// requests) — exactly the shape the AI generator is asked to produce too,
// so these double as a quality bar / reference examples.

function page(title, body) {
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>${title}</title>
<style>
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
  html,body{margin:0;height:100%;font-family:'Segoe UI',system-ui,sans-serif;overflow:hidden}
  body{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  button{font:inherit;cursor:pointer;border:none;border-radius:16px}
</style></head><body>${body}</body></html>`;
}

const virtualDog = page('הכלב הווירטואלי שלי', `
<style>
  body{background:linear-gradient(160deg,#ffe9c7,#ffd1a3)}
  #dog{font-size:110px;transition:transform .15s}
  #dog.bounce{transform:translateY(-18px) rotate(-6deg)}
  .bars{width:min(320px,85vw);margin:14px 0}
  .bar{background:#fff8;border-radius:10px;height:16px;margin:6px 0;overflow:hidden;box-shadow:inset 0 0 0 2px #ffffffaa}
  .fill{height:100%;border-radius:10px;transition:width .3s}
  #hungerFill{background:#ff9f43}
  #funFill{background:#54a0ff}
  .row{display:flex;gap:10px;margin-top:6px}
  button.act{background:#fff;padding:12px 18px;font-size:22px;box-shadow:0 4px 0 #d9832e}
  button.act:active{transform:translateY(3px);box-shadow:0 1px 0 #d9832e}
  #msg{min-height:24px;font-weight:bold;color:#7a4a1e}
  h1{color:#7a4a1e;margin:4px}
</style>
<h1>🐶 הכלב שלי — ריקסי</h1>
<div id="dog">🐶</div>
<div id="msg">רקסי שמח לראות אותך!</div>
<div class="bars">
  <div>🍖 רעב</div><div class="bar"><div class="fill" id="hungerFill" style="width:70%"></div></div>
  <div>🎾 כיף</div><div class="bar"><div class="fill" id="funFill" style="width:70%"></div></div>
</div>
<div class="row">
  <button class="act" onclick="feed()">🍖 האכל</button>
  <button class="act" onclick="play()">🎾 שחק</button>
  <button class="act" onclick="pet()">🤗 ליטוף</button>
</div>
<script>
let hunger=70, fun=70;
const dog=document.getElementById('dog'), msg=document.getElementById('msg');
function clamp(v){return Math.max(0,Math.min(100,v));}
function render(){
  document.getElementById('hungerFill').style.width=hunger+'%';
  document.getElementById('funFill').style.width=fun+'%';
}
function bounce(emoji,text){
  dog.textContent=emoji; dog.classList.add('bounce'); msg.textContent=text;
  setTimeout(()=>{dog.classList.remove('bounce'); dog.textContent='🐶';},250);
}
function feed(){ hunger=clamp(hunger+20); render(); bounce('🐕','מממ, טעים! תודה!'); }
function play(){ fun=clamp(fun+20); hunger=clamp(hunger-5); render(); bounce('🐾','וואו, איזה כיף!'); }
function pet(){ fun=clamp(fun+8); render(); bounce('🥰','רקסי אוהב אותך!'); }
setInterval(()=>{ hunger=clamp(hunger-3); fun=clamp(fun-2); render();
  if(hunger<25) msg.textContent='רקסי רעב... 🍖';
  else if(fun<25) msg.textContent='רקסי משועמם... בואו נשחק! 🎾';
}, 4000);
render();
</script>`);

const zombieEscape = page('בריחה מזומבים', `
<style>
  body{background:linear-gradient(160deg,#1b2a1b,#0e1a0e);color:#c9ffca}
  h1{color:#8dff8d}
  #track{position:relative;width:min(340px,88vw);height:70px;background:#0a140a;border-radius:14px;overflow:hidden;box-shadow:inset 0 0 0 3px #234d23;margin:10px 0}
  #hero{position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:34px}
  #zombie{position:absolute;left:-40px;top:50%;transform:translateY(-50%);font-size:34px;transition:left .12s linear}
  #time{font-size:30px;font-weight:bold}
  #score{color:#8dff8d}
  button{background:#3ddc3d;color:#06230a;font-weight:bold;font-size:20px;padding:14px 26px;box-shadow:0 4px 0 #1d7a1d}
  button:active{transform:translateY(3px);box-shadow:0 1px 0 #1d7a1d}
  #status{min-height:22px;font-weight:bold}
</style>
<h1>🧟 בריחה מזומבים</h1>
<div id="time">10</div>
<div id="track"><div id="zombie">🧟</div><div id="hero">🏃</div></div>
<div id="status">לחץ מהר על "ברח!" לפני שהזומבי יתפוס אותך!</div>
<button onclick="flee()">🏃 ברח!</button>
<div id="score">ניקוד: 0</div>
<script>
let score=0, distance=0, timeLeft=10, over=false;
const zEl=document.getElementById('zombie'), tEl=document.getElementById('time'),
      sEl=document.getElementById('score'), stEl=document.getElementById('status');
function flee(){
  if(over) return;
  score++; distance=Math.min(distance+6,80);
  sEl.textContent='ניקוד: '+score;
  zEl.style.left = (-40 + distance*3.2) + 'px';
}
const timer=setInterval(()=>{
  if(over) return;
  timeLeft--; tEl.textContent=timeLeft;
  distance=Math.max(0,distance-2);
  zEl.style.left = (-40 + distance*3.2) + 'px';
  if(distance>=78){ endGame(false); }
  if(timeLeft<=0){ endGame(true); }
},1000);
function endGame(won){
  over=true; clearInterval(timer);
  stEl.textContent = won ? '🎉 ברחת בהצלחה! ניקוד סופי: '+score : '💀 הזומבי תפס אותך! נסה שוב';
}
</script>`);

const mathBattle = page('קרב מתמטיקה', `
<style>
  body{background:linear-gradient(160deg,#eef2ff,#dbe4ff)}
  h1{color:#3949ab}
  #q{font-size:42px;font-weight:bold;color:#283593;margin:10px}
  .opts{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(320px,85vw)}
  .opt{background:#fff;padding:16px;font-size:24px;font-weight:bold;color:#3949ab;box-shadow:0 4px 0 #9fa8da}
  .opt:active{transform:translateY(3px);box-shadow:0 1px 0 #9fa8da}
  .opt.correct{background:#a5d6a7}
  .opt.wrong{background:#ef9a9a}
  #stats{margin-top:12px;font-weight:bold;color:#3949ab}
</style>
<h1>🧮 קרב מתמטיקה</h1>
<div id="q">?</div>
<div class="opts" id="opts"></div>
<div id="stats">ניקוד: 0 · רצף: 0</div>
<script>
let score=0, streak=0, answer=0;
const qEl=document.getElementById('q'), optsEl=document.getElementById('opts'), stEl=document.getElementById('stats');
function newQuestion(){
  const ops=['+','-','×'];
  const op=ops[Math.floor(Math.random()*ops.length)];
  let a=Math.floor(Math.random()*12)+1, b=Math.floor(Math.random()*12)+1;
  if(op==='-' && b>a){ [a,b]=[b,a]; }
  answer = op==='+'?a+b: op==='-'?a-b: a*b;
  qEl.textContent = a+' '+op+' '+b+' = ?';
  const opts=new Set([answer]);
  while(opts.size<4){ opts.add(Math.max(0,answer + Math.floor(Math.random()*11)-5)); }
  const arr=[...opts].sort(()=>Math.random()-0.5);
  optsEl.innerHTML='';
  arr.forEach(v=>{
    const b2=document.createElement('button');
    b2.className='opt'; b2.textContent=v;
    b2.onclick=()=>choose(v,b2);
    optsEl.appendChild(b2);
  });
}
function choose(v,btn){
  if(v===answer){ btn.classList.add('correct'); score+=10; streak++; }
  else{ btn.classList.add('wrong'); streak=0; }
  stEl.textContent='ניקוד: '+score+' · רצף: '+streak;
  setTimeout(newQuestion,500);
}
newQuestion();
</script>`);

const racingChallenge = page('מרוץ מהיר', `
<style>
  body{background:#1a1a2e;color:#fff}
  h1{color:#f9c74f}
  canvas{background:#333;border-radius:12px;touch-action:none}
  #score{font-weight:bold;margin-top:8px}
  #hint{opacity:.7;font-size:14px}
</style>
<h1>🏎️ מרוץ מהיר</h1>
<canvas id="c" width="240" height="360"></canvas>
<div id="score">ניקוד: 0</div>
<div id="hint">גע/י בצד ימין או שמאל של המסך כדי לזוז, או חצים ⬅️➡️</div>
<script>
const cv=document.getElementById('c'), ctx=cv.getContext('2d');
const laneW=cv.width/3;
let carLane=1, obstacles=[], score=0, over=false, frame=0;
function drawRoad(){
  ctx.fillStyle='#333'; ctx.fillRect(0,0,cv.width,cv.height);
  ctx.strokeStyle='#555'; ctx.setLineDash([10,14]);
  for(let i=1;i<3;i++){ ctx.beginPath(); ctx.moveTo(laneW*i,0); ctx.lineTo(laneW*i,cv.height); ctx.stroke(); }
}
function loop(){
  if(over) return;
  frame++;
  drawRoad();
  if(frame%40===0){ obstacles.push({lane:Math.floor(Math.random()*3), y:-30}); }
  ctx.font='34px serif';
  obstacles.forEach(o=>{ o.y+=5; ctx.fillText('🚧', laneW*o.lane+laneW/2-17, o.y); });
  obstacles = obstacles.filter(o=>o.y<cv.height+40);
  const carY=cv.height-50;
  ctx.fillText('🚗', laneW*carLane+laneW/2-17, carY);
  obstacles.forEach(o=>{
    if(o.lane===carLane && Math.abs(o.y-carY)<28){ over=true; }
  });
  if(!over){ score++; document.getElementById('score').textContent='ניקוד: '+score;
    requestAnimationFrame(loop);
  } else {
    ctx.fillStyle='#fff'; ctx.font='bold 22px sans-serif'; ctx.textAlign='center';
    ctx.fillText('התרסקת! 💥', cv.width/2, cv.height/2);
    document.getElementById('score').textContent='ניקוד סופי: '+score+' — גע/י כדי לנסות שוב';
  }
}
function moveLeft(){ carLane=Math.max(0,carLane-1); }
function moveRight(){ carLane=Math.min(2,carLane+1); }
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft') moveLeft();
  if(e.key==='ArrowRight') moveRight();
});
cv.addEventListener('pointerdown',e=>{
  if(over){ obstacles=[]; score=0; over=false; frame=0; loop(); return; }
  const rect=cv.getBoundingClientRect();
  if(e.clientX-rect.left < cv.width/2) moveLeft(); else moveRight();
});
loop();
</script>`);

const savePlanet = page('להציל את כדור הארץ', `
<style>
  body{background:linear-gradient(160deg,#e0f7ec,#bdeecb)}
  h1{color:#2e7d32}
  #earth{font-size:90px}
  #time,#score{font-weight:bold;color:#2e7d32}
  #items{position:relative;width:min(300px,85vw);height:150px}
  .item{position:absolute;font-size:32px;cursor:pointer;animation:pop .25s}
  @keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
  #status{min-height:22px;font-weight:bold;color:#2e7d32}
</style>
<h1>🌍 להציל את כדור הארץ</h1>
<div id="earth">🌍</div>
<div id="time">זמן: 20</div>
<div id="items"></div>
<div id="score">ניקוד: 0</div>
<div id="status">לחץ/י על הפסולת ♻️ ועל הנביטים 🌱 לפני שהזמן נגמר!</div>
<script>
let score=0, timeLeft=20, over=false;
const itemsEl=document.getElementById('items');
const goodEmojis=['♻️','🌱','💧'];
const badEmojis=['🏭','🔥'];
function spawn(){
  if(over) return;
  itemsEl.innerHTML='';
  const isGood = Math.random()<0.75;
  const emoji = isGood ? goodEmojis[Math.floor(Math.random()*goodEmojis.length)]
                        : badEmojis[Math.floor(Math.random()*badEmojis.length)];
  const el=document.createElement('div');
  el.className='item'; el.textContent=emoji;
  el.style.left = Math.random()*80+'%';
  el.style.top = Math.random()*70+'%';
  el.onclick=()=>{
    score += isGood ? 10 : -5;
    document.getElementById('score').textContent='ניקוד: '+Math.max(0,score);
    spawn();
  };
  itemsEl.appendChild(el);
}
const timer=setInterval(()=>{
  timeLeft--; document.getElementById('time').textContent='זמן: '+timeLeft;
  if(timeLeft<=0){
    over=true; clearInterval(timer); itemsEl.innerHTML='';
    document.getElementById('status').textContent =
      score>=80 ? '🎉 הצלת את כדור הארץ! ניקוד: '+score : 'סיימת עם ניקוד '+Math.max(0,score)+' — נסה שוב!';
  }
},1000);
spawn();
</script>`);

export const seedApps = [
  {
    title: 'הכלב הווירטואלי שלי',
    emoji: '🐶',
    category: 'game',
    prompt: 'אני רוצה אפליקציה בה אני מטפל בכלב וירטואלי - מאכיל אותו, משחק איתו ומלטף אותו.',
    html: virtualDog,
    creator: 'צוות המפעל',
    remixOf: null,
    remixCount: 2,
    likes: 341,
    plays: 1290,
  },
  {
    title: 'בריחה מזומבים',
    emoji: '🧟',
    category: 'game',
    prompt: 'משחק שבו צריך לברוח מזומבים שרודפים אחריי, עם טיימר וניקוד.',
    html: zombieEscape,
    creator: 'צוות המפעל',
    remixOf: null,
    remixCount: 1,
    likes: 298,
    plays: 1010,
  },
  {
    title: 'קרב מתמטיקה',
    emoji: '🧮',
    category: 'quiz',
    prompt: 'אפליקציה שתעזור לי להתאמן במתמטיקה עם שאלות מהירות של חיבור, חיסור וכפל.',
    html: mathBattle,
    creator: 'צוות המפעל',
    remixOf: null,
    remixCount: 0,
    likes: 254,
    plays: 980,
  },
  {
    title: 'מרוץ מהיר',
    emoji: '🏎️',
    category: 'game',
    prompt: 'משחק מרוצים קטן שבו צריך להתחמק ממכשולים על הכביש.',
    html: racingChallenge,
    creator: 'צוות המפעל',
    remixOf: null,
    remixCount: 0,
    likes: 187,
    plays: 760,
  },
  {
    title: 'להציל את כדור הארץ',
    emoji: '🌍',
    category: 'game',
    prompt: 'אני רוצה משחק שבו צריך להציל את כדור הארץ - לאסוף פסולת למחזור ולנטוע עצים, ולהימנע ממפעלים מזהמים.',
    html: savePlanet,
    creator: 'צוות המפעל',
    remixOf: null,
    remixCount: 3,
    likes: 412,
    plays: 1560,
  },
];
