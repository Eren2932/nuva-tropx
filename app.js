// Year in footer
document.getElementById('y').textContent = new Date().getFullYear();

// Smooth reveal on scroll
const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  }
}, { threshold: .15 });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Active nav link on scroll
const sections = Array.from(document.querySelectorAll('main section[id]'));
const navLinks = Array.from(document.querySelectorAll('.nav-link'));

const setActive = () => {
  const offset = 120;
  const y = window.scrollY + offset;
  let current = sections[0]?.id;
  for (const s of sections) {
    if (s.offsetTop <= y) current = s.id;
  }
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
};
window.addEventListener('scroll', setActive, { passive: true });
window.addEventListener('load', setActive);

// FAQ toggles
document.querySelectorAll('.faq-item .faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.closest('.faq-item');
    item.classList.toggle('open');
  });
});

// Background snowflakes canvas (white dots)
const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
let flakes = [];
const DPR = Math.min(window.devicePixelRatio || 1, 2);

function resize(){
  canvas.width = Math.floor(innerWidth * DPR);
  canvas.height = Math.floor(innerHeight * DPR);
  generate();
}
function generate(){
  const density = Math.max(60, Math.floor((innerWidth * innerHeight) / 9000));
  flakes = Array.from({length: density}, () => newFlake());
}
function newFlake(){
  const baseSpeed = Math.random() * 0.6 + 0.2; // px/frame base
  const size = Math.random() * 1.8 + 0.6; // radius
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: size,
    vy: baseSpeed * DPR,
    vx: (Math.random() * 0.3 + 0.05) * DPR,
    phase: Math.random() * Math.PI * 2,
    sway: Math.random() * 18 + 6
  };
}
function step(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const f of flakes){
    // update
    f.phase += 0.01 + f.vx * 0.002;
    f.y += f.vy;
    f.x += Math.sin(f.phase) * (f.sway * 0.02) * DPR;
    // wrap
    if (f.y - f.r > canvas.height) {
      f.y = -f.r;
      f.x = Math.random() * canvas.width;
    }
    if (f.x < -10) f.x = canvas.width + 10;
    if (f.x > canvas.width + 10) f.x = -10;
    // draw
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r * DPR, 0, Math.PI*2);
    ctx.fill();
  }
  requestAnimationFrame(step);
}
resize();
step();
addEventListener('resize', resize);

// Typed hero tagline
(function(){
  const target = document.getElementById('typed');
  if(!target) return;
  const phrases = [
    'Пространство для честного разговора, где слышат только адресаты',
    'Сквозное шифрование по умолчанию и ничего лишнего в метаданных',
    'Мгновенная доставка сообщений и оффлайн‑очередь без потерь',
    'Дизайн без шума: фокус на смысле, не на интерфейсе',
    'Ваши устройства — ваши ключи. Никаких компромиссов с приватностью'
  ];
  let i = 0, text = '', mode = 'type';
  function loop(){
    const p = phrases[i % phrases.length];
    if(mode==='type'){
      text = p.slice(0, text.length + 1);
      if(text.length === p.length){
        mode = 'hold';
        setTimeout(()=>{mode='erase';}, 1600);
      }
    } else if(mode==='erase'){
      text = p.slice(0, text.length - 1);
      if(text.length === 0){
        i++; mode = 'type';
      }
    }
    target.textContent = text;
    const jitter = 10 + Math.random()*30;
    const speed = mode==='type' ? 52 + jitter : 36 + jitter;
    setTimeout(loop, speed);
  }
  loop();
})();

// Conversational demo: two-person chat (clean reset each load)
(function(){
  const chat = document.getElementById('demo-chat');
  if(!chat) return;

  const conversation = [
    { who:'in',  text:'Привет! Как ты? Давно не виделись. Я сейчас тестирую Nuva.' },
    { who:'out', text:'Привет! Круто звучит. Это правда мессенджер, где приватность по умолчанию?' },
    { who:'in',  text:'Да. Ключи живут только на устройствах. Сервер знает минимум — он просто доставляет.' },
    { who:'out', text:'Если уйду в оффлайн — сообщения не потеряются?' },
    { who:'in',  text:'Нет. Есть оффлайн‑очередь. Всё синхронизируется, как только появится сеть.' },
    { who:'out', text:'И можно, чтобы всё исчезало без следов?' },
    { who:'in',  text:'Да. Эфемерные чаты и исчезающие медиа: по таймеру или событию — как тебе удобно.' },
    { who:'out', text:'Нравится. Дай знать, когда будет публичная бета.' },
    { who:'in',  text:'Конечно. Ты будешь в первых пригласительных.' }
  ];

  // Ensure pristine state on load
  chat.innerHTML = '';

  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  function appendTyping(who){
    // allow only one typing indicator
    const prev = chat.querySelector('.typing');
    if(prev) prev.remove();
    const el = document.createElement('div');
    el.className = `typing ${who}`;
    el.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    return el;
  }

  async function typeBubble(who, text){
    const typing = appendTyping(who);
    await wait(500 + Math.random()*500);
    typing.remove();

    const bubble = document.createElement('div');
    bubble.className = `msg ${who} with-tail`;
    const span = document.createElement('span');
    bubble.appendChild(span);
    if (who === 'in'){
      const av = document.createElement('span');
      av.className = 'avatar';
      av.textContent = 'N';
      bubble.appendChild(av);
    }
    chat.appendChild(bubble);
    chat.scrollTop = chat.scrollHeight;

    for (let i=1;i<=text.length;i++){
      span.textContent = text.slice(0,i);
      chat.scrollTop = chat.scrollHeight;
      await wait(18 + Math.random()*28);
    }
    await wait(Math.min(1400, 500 + text.length*10));
  }

  async function play(){
    for (const line of conversation){
      await typeBubble(line.who, line.text);
    }
    // restart fresh after a pause
    await wait(1800);
    chat.innerHTML = '';
    play();
  }

  play();
})();

// Network canvas (animated graph)
const net = document.getElementById('network');
if (net){
  const nctx = net.getContext('2d');
  const DPRN = Math.min(window.devicePixelRatio || 1, 2);
  let nodes = [];
  function nresize(){
    net.width = Math.floor(net.clientWidth * DPRN);
    net.height = Math.floor(net.clientHeight * DPRN);
    const count = Math.floor(net.clientWidth / 14);
    nodes = Array.from({length: count}, () => ({
      x: Math.random()*net.width,
      y: Math.random()*net.height,
      vx: (Math.random()-.5)*.4*DPRN,
      vy: (Math.random()-.5)*.4*DPRN,
      r: Math.random()*1.8+0.8
    }));
  }
  function draw(){
    nctx.clearRect(0,0,net.width,net.height);
    // links
    for (let i=0;i<nodes.length;i++){
      for (let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        const dx=a.x-b.x, dy=a.y-b.y;
        const d = Math.hypot(dx,dy);
        if (d<120*DPRN){
          const o = 1 - d/(120*DPRN);
          nctx.strokeStyle = `rgba(255,255,255,${0.12*o})`;
          nctx.lineWidth = 1*DPRN;
          nctx.beginPath();
          nctx.moveTo(a.x,a.y); nctx.lineTo(b.x,b.y); nctx.stroke();
        }
      }
    }
    // nodes
    for (const p of nodes){
      p.x += p.vx; p.y += p.vy;
      if (p.x<0||p.x>net.width) p.vx*=-1;
      if (p.y<0||p.y>net.height) p.vy*=-1;
      nctx.beginPath();
      nctx.fillStyle='rgba(255,255,255,.8)';
      nctx.arc(p.x,p.y,p.r*DPRN,0,Math.PI*2); nctx.fill();
    }
    requestAnimationFrame(draw);
  }
  nresize(); draw();
  addEventListener('resize', nresize);
}

// Privacy orbits (rotating rings)
const orbits = document.getElementById('orbits');
if (orbits){
  const octx = orbits.getContext('2d');
  const DPRO = Math.min(window.devicePixelRatio || 1, 2);
  let t = 0;
  function oresize(){
    orbits.width = Math.floor(orbits.clientWidth * DPRO);
    orbits.height = Math.floor(orbits.clientHeight * DPRO);
  }
  function odraw(){
    octx.clearRect(0,0,orbits.width,orbits.height);
    const cx = orbits.width/2, cy = orbits.height/2;
    const rings = [60, 90, 120].map(r => r*DPRO);
    octx.save();
    octx.translate(cx, cy);
    rings.forEach((r, i) => {
      octx.rotate(((i+1)*0.003 + 0.002)*t);
      octx.strokeStyle = 'rgba(255,255,255,.18)';
      octx.lineWidth = 2*DPRO;
      octx.beginPath(); octx.arc(0,0,r,0,Math.PI*2); octx.stroke();
      // moving particles on ring
      const count = 3+i;
      for (let k=0;k<count;k++){
        const a = (t*0.01*(i+1) + (k/count)*Math.PI*2);
        const x = Math.cos(a)*r, y = Math.sin(a)*r;
        octx.beginPath(); octx.fillStyle='rgba(255,255,255,.9)';
        octx.arc(x,y,2.2*DPRO,0,Math.PI*2); octx.fill();
      }
    });
    // center lock mark
    octx.fillStyle='rgba(255,255,255,.85)';
    octx.fillRect(-6*DPRO,-8*DPRO,12*DPRO,16*DPRO);
    octx.fillRect(-12*DPRO,-4*DPRO,24*DPRO,8*DPRO);
    octx.restore();
    t++;
    requestAnimationFrame(odraw);
  }
  oresize(); odraw();
  addEventListener('resize', oresize);
}

// Tilt effect for elements with data-tilt
document.querySelectorAll('[data-tilt]').forEach(el => {
  const strength = 10;
  el.addEventListener('mousemove', (e) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width/2, cy = r.top + r.height/2;
    const dx = (e.clientX - cx) / (r.width/2);
    const dy = (e.clientY - cy) / (r.height/2);
    el.style.transform = `rotateX(${(-dy*strength).toFixed(2)}deg) rotateY(${(dx*strength).toFixed(2)}deg)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = '';
  });
});

// Scroll progress bar
let bar = document.createElement('div');
bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#fff,#888);width:0;z-index:9999;opacity:.7';
document.body.appendChild(bar);
addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
  bar.style.width = (p*100) + '%';
}, { passive:true });

// Count-up KPIs
document.querySelectorAll('[data-count]')?.forEach(el => {
  const target = Number(el.getAttribute('data-count')) || 0;
  const duration = 1200;
  const start = performance.now();
  function tick(now){
    const t = Math.min(1, (now - start) / duration);
    const val = Math.floor(target * (0.2 + 0.8 * (t*t*(3-2*t))));
    el.textContent = val.toLocaleString('ru-RU');
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
});


