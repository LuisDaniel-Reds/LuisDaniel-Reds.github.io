(function(){
  window.__ok=true;
  var d=document,root=d.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Preparar animación letra por letra en elementos con [data-typewriter] */
  var typewriterEls=[].slice.call(d.querySelectorAll('[data-typewriter]'));
  typewriterEls.forEach(function(el){
    var text=(el.textContent||'').trim();
    if(!text)return;
    el.setAttribute('aria-label',text);
    el.textContent='';
    var words=text.split(/\s+/);
    var charIndex=0;
    words.forEach(function(word,wIdx){
      var wordSpan=d.createElement('span');
      wordSpan.className='tw-word';
      wordSpan.setAttribute('aria-hidden','true');
      [].forEach.call(word,function(ch){
        var chSpan=d.createElement('span');
        chSpan.className='tw-char';
        chSpan.style.setProperty('--td',(charIndex*48)+'ms');
        chSpan.textContent=ch;
        wordSpan.appendChild(chSpan);
        charIndex++;
      });
      el.appendChild(wordSpan);
      if(wIdx<words.length-1){
        var space=d.createElement('span');
        space.className='tw-char';
        space.setAttribute('aria-hidden','true');
        space.style.setProperty('--td',(charIndex*48)+'ms');
        space.innerHTML='&nbsp;';
        el.appendChild(space);
        charIndex++;
      }
    });
  });

  function playTypewriters(){
    typewriterEls.forEach(function(el){
      el.classList.add('tw-ready');
    });
  }

  /* Respaldo automático de íconos si falla alguna ruta */
  d.querySelectorAll('.app-icon-box img').forEach(function(img){
    function markMissing(){
      var box=img.closest('.app-icon-box');
      if(box)box.classList.add('no-img');
    }
    img.addEventListener('error',markMissing,{once:true});
    if(img.complete&&img.naturalWidth===0)markMissing();
  });

  /* Clonar tarjetas del carrusel para desplazamiento continuo con controles */
  var viewport=d.getElementById('certsViewport');
  var track=viewport?viewport.querySelector('.certs-track'):null;
  var prevBtn=d.getElementById('certPrev');
  var nextBtn=d.getElementById('certNext');
  var halfWidth=0;
  var paused=false;

  if(track&&!track.dataset.cloned){
    var originals=[].slice.call(track.children);
    originals.forEach(function(card){
      var clone=card.cloneNode(true);
      clone.setAttribute('aria-hidden','true');
      clone.querySelectorAll('a').forEach(function(a){a.setAttribute('tabindex','-1');});
      clone.querySelectorAll('img').forEach(function(img){img.alt='';});
      track.appendChild(clone);
    });
    track.dataset.cloned='1';
  }

  function recalcCarousel(){
    if(!track)return;
    halfWidth=track.scrollWidth/2;
  }
  recalcCarousel();
  window.addEventListener('load',recalcCarousel);
  window.addEventListener('resize',recalcCarousel);

  function moveCarousel(delta){
    if(!viewport)return;
    paused=true;
    var nextLeft=viewport.scrollLeft+delta;
    if(halfWidth>0){
      if(nextLeft<0)viewport.scrollLeft=halfWidth;
      nextLeft=viewport.scrollLeft+delta;
    }
    viewport.scrollTo({left:nextLeft,behavior:reduce?'auto':'smooth'});
  }
  if(prevBtn)prevBtn.addEventListener('click',function(){moveCarousel(-260);});
  if(nextBtn)nextBtn.addEventListener('click',function(){moveCarousel(260);});

  if(viewport&&!reduce){
    var carousel=viewport.closest('.certs-carousel');
    if(carousel){
      carousel.addEventListener('mouseenter',function(){paused=true;});
      carousel.addEventListener('mouseleave',function(){paused=false;});
      carousel.addEventListener('focusin',function(){paused=true;});
      carousel.addEventListener('focusout',function(){paused=false;});
      carousel.addEventListener('pointerdown',function(){paused=true;});
    }
    var lastTs=0;
    function autoSlide(ts){
      if(!lastTs)lastTs=ts;
      var dt=ts-lastTs;
      lastTs=ts;
      if(!paused&&halfWidth>0&&viewport.scrollWidth>viewport.clientWidth){
        viewport.scrollLeft+=dt*0.032;
        if(viewport.scrollLeft>=halfWidth){
          viewport.scrollLeft-=halfWidth;
        }
      }
      requestAnimationFrame(autoSlide);
    }
    requestAnimationFrame(autoSlide);
  }

  /* Barra indicadora de navegación (se crea antes de applyTheme para evitar error) */
  var nav=d.querySelector('nav');
  var navWrap=nav?nav.querySelector('.wrap'):null;
  var links=navWrap?[].slice.call(navWrap.querySelectorAll('a')):[];
  var bar=navWrap?d.createElement('span'):null;
  if(bar&&navWrap){bar.className='navline';navWrap.appendChild(bar);}
  var cur=null,manualScroll=false;

  function place(){
    if(!bar)return;
    if(!cur){bar.style.opacity=0;return;}
    bar.style.opacity=1;bar.style.width=cur.offsetWidth+'px';
    bar.style.transform='translate('+cur.offsetLeft+'px,'+(cur.offsetTop+cur.offsetHeight+2)+'px)';
  }

  /* Selector de sol (claro) y luna (oscuro) */
  var themeBtns=[].slice.call(d.querySelectorAll('[data-theme-choice]'));
  function applyTheme(mode){
    var isLight=mode==='light';
    root.setAttribute('data-theme',isLight?'light':'dark');
    try{localStorage.setItem('portfolio-theme',isLight?'light':'dark');}catch(e){}
    themeBtns.forEach(function(btn){
      var active=btn.getAttribute('data-theme-choice')===(isLight?'light':'dark');
      btn.setAttribute('aria-pressed',active?'true':'false');
    });
    place();
  }
  var initialTheme=root.getAttribute('data-theme')==='light'?'light':'dark';
  applyTheme(initialTheme);
  themeBtns.forEach(function(btn){
    btn.addEventListener('click',function(){
      applyTheme(btn.getAttribute('data-theme-choice'));
    });
  });

  var fxMap={
    'sobre-mi':{duration:600,curve:'easeOut',ledMs:750},
    'experiencia':{duration:720,curve:'easeInOut',ledMs:900},
    'habilidades':{duration:520,curve:'snappy',ledMs:700},
    'laboratorios':{duration:820,curve:'easeInOut',ledMs:1050},
    'formacion':{duration:760,curve:'gentle',ledMs:950},
    'contacto':{duration:640,curve:'easeOut',ledMs:850}
  };

  d.querySelectorAll('main section[id]').forEach(function(sec){
    sec.setAttribute('data-fx',sec.id);
  });

  d.querySelectorAll('section .wrap > *').forEach(function(el){el.classList.add('rv');});
  function startReveals(){
    var els=d.querySelectorAll('.rv');
    if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});return;}
    var io=new IntersectionObserver(function(entries){
      var k=0;
      entries.forEach(function(en){
        if(en.isIntersecting){
          en.target.style.setProperty('--d',Math.min(k*110,660)+'ms');k++;
          en.target.classList.add('in');io.unobserve(en.target);
        }
      });
    },{threshold:.15,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e);});
  }

  var sp=d.getElementById('splash');
  if(!sp||reduce){
    if(sp)sp.remove();
    startReveals();
    playTypewriters();
  }else{
    var t=d.getElementById('spText'),words=t.textContent.trim().split(' '),n=0;
    t.textContent='';
    words.forEach(function(w,wi){
      var ws=d.createElement('span');ws.className='w';
      w.split('').forEach(function(c){var s=d.createElement('span');s.textContent=c;s.style.setProperty('--i',n++);ws.appendChild(s);});
      t.appendChild(ws);
      if(wi<words.length-1)t.appendChild(d.createTextNode(' '));
    });
    root.classList.add('locked');
    var done=false;
    function close(){
      if(done)return;done=true;
      sp.classList.add('out');root.classList.remove('locked');
      setTimeout(function(){sp.remove();},800);
      setTimeout(function(){
        startReveals();
        playTypewriters();
      },220);
    }
    setTimeout(close,4300);
    sp.addEventListener('click',close);
    d.addEventListener('keydown',close,{once:true});
  }

  function setActive(id){
    cur=null;
    links.forEach(function(a){
      var on=id&&a.getAttribute('href')==='#'+id;
      a.classList.toggle('active',!!on);
      if(on){cur=a;a.setAttribute('aria-current','true');}else a.removeAttribute('aria-current');
    });
    place();
  }

  function easeByType(type,t){
    if(type==='easeOut') return 1-Math.pow(1-t,3);
    if(type==='snappy')  return t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
    if(type==='gentle') return 0.5-0.5*Math.cos(Math.PI*t);
    return t<0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  }

  function smoothScrollTo(targetSec,id){
    var cfg=fxMap[id]||{duration:700,curve:'easeInOut',ledMs:850};
    var navH=nav?nav.offsetHeight:0;
    var startY=window.scrollY;
    var targetY=targetSec.getBoundingClientRect().top+startY-navH-8;
    var maxY=d.documentElement.scrollHeight-window.innerHeight;
    if(targetY>maxY)targetY=maxY;
    if(targetY<0)targetY=0;

    if(reduce){window.scrollTo(0,targetY);return;}

    var diff=targetY-startY;
    var startTime=null;
    manualScroll=true;
    setActive(id);

    function step(now){
      if(!startTime)startTime=now;
      var progress=Math.min((now-startTime)/cfg.duration,1);
      window.scrollTo(0,startY+diff*easeByType(cfg.curve,progress));
      if(progress<1){
        requestAnimationFrame(step);
      }else{
        manualScroll=false;
        history.replaceState(null,'','#'+id);
        d.querySelectorAll('main section.arrived').forEach(function(s){s.classList.remove('arrived');});
        targetSec.classList.add('arrived');
        setTimeout(function(){targetSec.classList.remove('arrived');},cfg.ledMs);
      }
    }
    requestAnimationFrame(step);
  }

  links.forEach(function(a){
    a.addEventListener('click',function(e){
      var href=a.getAttribute('href');
      if(!href||href.charAt(0)!=='#')return;
      var id=href.slice(1);
      var targetSec=d.getElementById(id);
      if(!targetSec)return;
      e.preventDefault();
      smoothScrollTo(targetSec,id);
    });
  });

  if('IntersectionObserver' in window){
    var so=new IntersectionObserver(function(es){
      if(manualScroll)return;
      es.forEach(function(e){if(e.isIntersecting)setActive(e.target.id||'');});
    },{rootMargin:'-40% 0px -55% 0px'});
    d.querySelectorAll('main section').forEach(function(sec){so.observe(sec);});
  }
  window.addEventListener('scroll',function(){
    if(manualScroll)return;
    if(window.innerHeight+window.scrollY>=d.body.scrollHeight-4)setActive('contacto');
  },{passive:true});
  window.addEventListener('resize',place);
})();