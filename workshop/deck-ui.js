/* أزرار جانبية + قائمة أقسام + مؤثرات صوتية (WebAudio، بدون ملفات خارجية) */
(function(){
  var cs=document.currentScript,D=window.__deck;if(!D||!cs)return;
  var cfg={toc:cs.dataset.toc||'',home:cs.dataset.home||'',homeLabel:cs.dataset.homeLabel||'الرئيسية',sound:cs.dataset.sound||'none',key:cs.dataset.key||'deck'};
  var $=function(s){return document.querySelector(s)};
  /* ---------- الصوت ---------- */
  var ctx=null,on=false;
  try{var sv=localStorage.getItem('snd_'+cfg.key);on=(sv||cfg.sound)==='on'}catch(e){on=cfg.sound==='on'}
  function ac(){if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
    if(ctx.state==='suspended')ctx.resume();return ctx}
  function tone(f,d,type,v,when,f2){if(!on)return;var c=ac();if(!c)return;var t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.06,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}
  function whoosh(){if(!on)return;var c=ac();if(!c)return;var d=.38,n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
    for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
    var s=c.createBufferSource();s.buffer=b;var f=c.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;
    var t=c.currentTime;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2600,t+d);
    var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(f);f.connect(g);g.connect(c.destination);s.start(t)}
  var sfx=window.__sfx={
    click:function(){tone(700,.06,'triangle',.045)},
    pop:function(){tone(480,.12,'sine',.07,0,900)},
    nav:whoosh,
    ok:function(){[523,659,784].forEach(function(f,i){tone(f,.2,'sine',.07,i*.09)})},
    no:function(){tone(240,.28,'sawtooth',.035,0,150)},
    chime:function(){[784,988,1175,1568].forEach(function(f,i){tone(f,.35,'sine',.06,i*.1)})},
    get enabled(){return on}
  };
  /* ---------- الأيقونات ---------- */
  var I={
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    toc:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    cover:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    snd:'<path d="M5 9v6h3l5 4V5L8 9z"/><g class="w"><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></g><g class="x"><path d="M16 9l5 6M21 9l-5 6"/></g>',
    full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    home:'<path d="M14 5l-7 7 7 7"/><path d="M7 12h13"/>',
    cl:'<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
  /* ---------- الأزرار الجانبية ---------- */
  var rail=document.createElement('nav');rail.className='rail';rail.setAttribute('aria-label','أزرار سريعة');
  function btn(k,label,fn,extra){var b=document.createElement(fn?'button':'a');b.className='rb'+(extra||'');b.type='button';b.innerHTML=svg(k)+'<span>'+label+'</span>';b.setAttribute('aria-label',label);if(fn)b.addEventListener('click',fn);return b}
  var tg=btn('menu','القائمة',function(){rail.classList.toggle('open')},' rtg');rail.appendChild(tg);
  rail.appendChild(btn('menu','الأقسام',function(){openDrawer(true)}));
  if(cfg.toc)rail.appendChild(btn('toc','الفهرس',function(){D.goId(cfg.toc);rail.classList.remove('open')}));
  rail.appendChild(btn('cover','الغلاف',function(){D.go(0);rail.classList.remove('open')}));
  var sb=null;
  if(cfg.sound!=='none'){sb=btn('snd','الصوت',function(){on=!on;try{localStorage.setItem('snd_'+cfg.key,on?'on':'off')}catch(e){}sb.classList.toggle('off',!on);if(on){ac();sfx.pop()}});sb.classList.toggle('off',!on);rail.appendChild(sb)}
  rail.appendChild(btn('full','ملء الشاشة',function(){document.fullscreenElement?document.exitFullscreen():(document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen())}));
  if(cfg.home){var h=btn('home',cfg.homeLabel);h.href=cfg.home;rail.appendChild(h)}
  document.body.appendChild(rail);
  /* ---------- قائمة الأقسام ---------- */
  var back=document.createElement('div');back.className='dback';
  var dr=document.createElement('aside');dr.className='drawer';dr.setAttribute('aria-label','أقسام العرض');
  dr.innerHTML='<header><b>أقسام العرض</b><button class="dx" aria-label="إغلاق">✕</button></header><div class="dlist"></div>';
  document.body.appendChild(back);document.body.appendChild(dr);
  var list=dr.querySelector('.dlist'),items=[];
  var last='';
  D.sl.forEach(function(s,i){
    if(s.dataset.sec!==last){last=s.dataset.sec;var g=document.createElement('div');g.className='dg';g.textContent=last;list.appendChild(g)}
    var h2=s.querySelector('h2,h1'),t=(h2?h2.textContent:(s.dataset.sec||'')).replace(/\s+/g,' ').trim()||s.dataset.sec;
    var b=document.createElement('button');b.className='di';b.innerHTML='<i>'+(i+1)+'</i><span></span>';b.querySelector('span').textContent=t;
    b.addEventListener('click',function(){D.go(i);openDrawer(false)});list.appendChild(b);items.push(b)});
  function openDrawer(v){document.body.classList.toggle('dopen',v);if(v){var a=items[D.cur];if(a)a.scrollIntoView({block:'center'})}}
  back.addEventListener('click',function(){openDrawer(false)});dr.querySelector('.dx').addEventListener('click',function(){openDrawer(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape')openDrawer(false)});
  /* ---------- ربط التنقل ---------- */
  var prev=-1;
  D.onChange=function(i){items.forEach(function(b,k){b.classList.toggle('on',k===i)});if(prev>=0&&prev!==i)sfx.nav();prev=i};
  D.onChange(D.cur);prev=D.cur;
  document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
    if(t.closest('#next,#prev,[data-go],.di,.rb,.opt,.cplay'))return;
    if(t.closest('button,a'))sfx.click()},true);
})();
