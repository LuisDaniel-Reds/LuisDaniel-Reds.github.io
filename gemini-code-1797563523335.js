(function(){
  window.__ok=true;
  var d=document,root=d.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  d.querySelectorAll('.app-icon-box img').forEach(function(img){
    function markMissing(){
      var box=img.closest('.app-icon-box');
      if(box)box.classList.add('no-img');
    }
    img.addEventListener('error',markMissing,{once:true});
    if(img.complete&&img.naturalWidth===0)markMissing();
  });

  var track=d.querySelector('.certs-track');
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

  var themeBtn=d.getElementById('themeToggle');
  function syncThemeBtn(){
    if(!themeBtn)return;
    var isLight=root.getAttribute('data-theme')==='light';
    themeBtn.textContent=isLight?'Modo oscuro':'Modo claro';
    themeBtn.setAttribute('aria-pressed',isLight?'true':'false');
    themeBtn.setAttribute('aria-label',isLight?'Cambiar a modo oscuro':'Cambiar a modo claro');
  }
  syncThemeBtn();
  if(themeBtn){
    themeBtn.addEventListener('click',function(){
      var nextLight=root.getAttribute('data-theme')!=='light';
      if(nextLight){root.setAttribute('data-theme','light');}
      else{root.removeAttribute('data-theme');}
      try{localStorage.setItem('portfolio-theme',nextLight?'light':'dark');}catch(e){}
      syncThemeBtn();
      place();
    });
  }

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
  if(!sp||reduce){if(sp)sp.remove();startReveals();}
  else{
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
      setTimeout(startReveals,350);
    }
    setTimeout(close,4300);
    sp.addEventListener('click',close);
    d.addEventListener('keydown',close,{once:true});
  }

  var nav=d.querySelector('nav');
  var navWrap=nav.querySelector('.wrap');
  var links=[].slice.call(navWrap.querySelectorAll('a'));
  var bar=d.createElement('span');bar.className='navline';navWrap.appendChild(bar);
  var cur=null,manualScroll=false;

  function place(){
    if(!cur){bar.style.opacity=0;return;}
    bar.style.opacity=1;bar.style.width=cur.offsetWidth+'px';
    bar.style.transform='translate('+cur.offsetLeft+'px,'+(cur.offsetTop+cur.offsetHeight+2)+'px)';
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