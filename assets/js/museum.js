(function(){
  'use strict';
  document.documentElement.classList.replace('no-js','js');

  var preloader=document.getElementById('sitePreloader');
  if(preloader){
    var dismissed=false;
    var dismissPreloader=function(){
      if(dismissed)return;
      dismissed=true;
      preloader.classList.add('is-leaving');
      setTimeout(function(){
        document.documentElement.classList.remove('has-preloader');
        if(preloader.parentNode)preloader.parentNode.removeChild(preloader);
      },440);
    };
    preloader.addEventListener('click',dismissPreloader);
    document.addEventListener('keydown',function onEsc(e){
      if(e.key==='Escape'){dismissPreloader();document.removeEventListener('keydown',onEsc)}
    });
    if(document.readyState==='complete'){setTimeout(dismissPreloader,720)}
    else{
      window.addEventListener('load',function(){setTimeout(dismissPreloader,520)},{once:true});
      setTimeout(dismissPreloader,1350);
    }
  }

  document.addEventListener('error',function(event){
    var image=event.target;
    if(!(image instanceof HTMLImageElement)||image.dataset.fallbackApplied)return;
    image.dataset.fallbackApplied='true';
    image.src='assets/placeholder-brocade.svg';
    image.classList.add('is-missing');
  },true);

  var navbar=document.getElementById('navbar');
  var menuToggle=document.getElementById('menuToggle');
  var navLinks=document.getElementById('navLinks');
  function closeMenu(returnFocus){
    if(!menuToggle||!navLinks)return;
    var wasOpen=menuToggle.getAttribute('aria-expanded')==='true';
    navLinks.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','打开导航菜单');
    document.body.classList.remove('menu-open');
    if(returnFocus&&wasOpen)menuToggle.focus();
  }
  if(menuToggle&&navLinks){
    menuToggle.addEventListener('click',function(){
      var open=menuToggle.getAttribute('aria-expanded')==='true';
      if(open){closeMenu(false);return}
      navLinks.classList.add('is-open');
      menuToggle.setAttribute('aria-expanded','true');
      menuToggle.setAttribute('aria-label','关闭导航菜单');
      document.body.classList.add('menu-open');
    });
    navLinks.querySelectorAll('a').forEach(function(link){link.addEventListener('click',function(){closeMenu(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu(true)});
    window.addEventListener('resize',function(){if(window.innerWidth>900)closeMenu(false)});
  }
  function updateNav(){if(navbar)navbar.classList.toggle('scrolled',window.scrollY>40)}
  window.addEventListener('scroll',updateNav,{passive:true});
  updateNav();

  var reveals=Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function revealVisible(){
    var cutoff=window.innerHeight*0.96;
    reveals=reveals.filter(function(el){
      if(el.classList.contains('is-visible'))return false;
      if(el.getBoundingClientRect().top<=cutoff){el.classList.add('is-visible');return false}
      return true;
    });
  }
  if('IntersectionObserver' in window){
    var revealObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
      });
    },{threshold:.05,rootMargin:'0px 0px -3% 0px'});
    reveals.forEach(function(el){revealObserver.observe(el)});
    var revealRaf=null;
    window.addEventListener('scroll',function(){
      if(!reveals.length||revealRaf)return;
      revealRaf=requestAnimationFrame(function(){revealRaf=null;revealVisible()});
    },{passive:true});
    revealVisible();
  }else{
    reveals.forEach(function(el){el.classList.add('is-visible')});
  }

  function createGilt(config){
    var el=config.el,surface=config.surface||el,tiltEl=config.tilt||null,maxTilt=config.maxTilt||0;
    surface.classList.add('gilt-surface');
    var light=document.createElement('div');light.className='gilt-light';light.setAttribute('aria-hidden','true');surface.appendChild(light);
    var glint=document.createElement('div');glint.className='gilt-glint';glint.setAttribute('aria-hidden','true');
    var core=document.createElement('div');core.className='gilt-glint-core';glint.appendChild(core);surface.appendChild(glint);
    var s={x:.5,y:.5,o:0,a:0,g:1,rx:0,ry:0},t={x:.5,y:.5,o:0,a:0,g:1,rx:0,ry:0},raf=null,inside=false;
    function apply(){
      surface.style.setProperty('--gilt-x',(s.x*100).toFixed(2)+'%');
      surface.style.setProperty('--gilt-y',(s.y*100).toFixed(2)+'%');
      surface.style.setProperty('--gilt-o',s.o.toFixed(3));
      surface.style.setProperty('--gilt-a',s.a.toFixed(1)+'deg');
      surface.style.setProperty('--gilt-g',s.g.toFixed(3));
      if(tiltEl){tiltEl.style.setProperty('--gilt-rx',s.rx.toFixed(2)+'deg');tiltEl.style.setProperty('--gilt-ry',s.ry.toFixed(2)+'deg')}
    }
    function tick(){
      var speed=.14,fade=.1;
      s.x+=(t.x-s.x)*speed;s.y+=(t.y-s.y)*speed;s.o+=(t.o-s.o)*fade;s.g+=(t.g-s.g)*speed;
      s.rx+=(t.rx-s.rx)*speed;s.ry+=(t.ry-s.ry)*speed;
      var da=((t.a-s.a+540)%360)-180;s.a+=da*speed;
      apply();
      var settled=Math.abs(t.x-s.x)<.002&&Math.abs(t.y-s.y)<.002&&Math.abs(t.o-s.o)<.004&&Math.abs(t.rx-s.rx)<.03&&Math.abs(t.ry-s.ry)<.03&&Math.abs(da)<.3;
      if(!settled){raf=requestAnimationFrame(tick);return}
      raf=null;
      if(!inside){s.o=0;s.rx=0;s.ry=0;apply();el.classList.remove('is-gilt')}
    }
    function kick(){if(!raf)raf=requestAnimationFrame(tick)}
    function leave(){inside=false;t.o=0;t.rx=0;t.ry=0;kick()}
    function onMove(e){
      if(e.pointerType==='touch')return;
      if(config.gate&&!config.gate()){if(inside)leave();return}
      var r=el.getBoundingClientRect();
      var nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;
      if(nx<0||nx>1||ny<0||ny>1){if(inside)leave();return}
      if(!inside){inside=true;el.classList.add('is-gilt')}
      t.x=nx;t.y=ny;t.o=1;
      var dx=nx-.5,dy=ny-.5;
      t.a=Math.atan2(dy,dx)*180/Math.PI;
      t.g=.62+.38*Math.abs(Math.cos(2*t.a*Math.PI/180));
      if(tiltEl){t.ry=dx*2*maxTilt;t.rx=-dy*2*maxTilt}
      kick();
    }
    el.addEventListener('pointermove',onMove);
    el.addEventListener('pointerleave',leave);
    el.addEventListener('pointercancel',leave);
    return {sync:function(){if(config.gate&&!config.gate()&&inside)leave()}};
  }
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelectorAll('[data-gilt]').forEach(function(el){
      createGilt({el:el,surface:el.querySelector('[data-gilt-surface]')||el,tilt:el.hasAttribute('data-gilt-tilt')?el:null,maxTilt:Number(el.getAttribute('data-gilt-tilt'))||0,gate:el.hasAttribute('data-gilt-gate')?function(){return el.getAttribute('data-gilt-gate')!=='false'}:null});
    });
  }

  var mascot='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="31" r="25" fill="#0b0d11" stroke="#c5a667" stroke-width="1.2"/><path d="M15 31c3-8 8-12 17-12s14 4 17 12c-3 1-5 0-6-3-3 5-7 7-11 7s-8-2-11-7c-1 3-3 4-6 3Z" fill="#c5a667"/><path d="M20 28c4-4 8-6 12-6s8 2 12 6M25 34c2 2 4 3 7 3s5-1 7-3" fill="none" stroke="#0b0d11" stroke-width="1.5"/><circle cx="26" cy="29" r="1.3" fill="#0b0d11"/><circle cx="38" cy="29" r="1.3" fill="#0b0d11"/><path d="M29 38c2 1 4 1 6 0M32 7v6M29 8h6" stroke="#c5a667" stroke-width="1.2"/><path d="m32 47-3 6 3-2 3 2-3-6Z" fill="#a64134"/></svg>';
  var guideButton=document.createElement('button');
  guideButton.type='button';guideButton.className='jinbao-dock';guideButton.setAttribute('aria-label','打开锦宝导览');guideButton.setAttribute('aria-haspopup','dialog');guideButton.setAttribute('aria-controls','jinbaoDialog');
  guideButton.innerHTML=mascot+'<span class="dock-label">锦宝导览</span><span class="dock-dot" aria-hidden="true"></span>';
  document.body.appendChild(guideButton);
  var dialog=document.createElement('dialog');
  dialog.className='jinbao-dialog';dialog.id='jinbaoDialog';dialog.setAttribute('aria-labelledby','guideTitle');dialog.setAttribute('closedby','any');
  dialog.innerHTML='<div class="guide-head">'+mascot+'<div><h2 id="guideTitle">锦宝导览</h2><p>JINBAO · YOUR CURATOR</p></div><form method="dialog"><button class="guide-close" aria-label="关闭导览">×</button></form></div><div class="guide-body"><p class="guide-lead" id="guideLead"></p><ol class="guide-steps" id="guideSteps"></ol><p class="guide-foot">移动鼠标掠过织金大图，观察金线随角度变化的光泽。</p></div>';
  document.body.appendChild(dialog);
  var guideTitle=document.body.dataset.guideTitle||'本页导览';
  var guideLead=document.body.dataset.guideLead||'跟随锦宝，从纹样、制度与工艺三个维度阅读云锦。';
  var guideSteps=(document.body.dataset.guideSteps||'先阅读策展引言|再选择感兴趣的纹样或材质|最后前往下一专题继续参观').split('|');
  var guideFoot=document.body.dataset.guideFoot||'移动鼠标掠过织金大图，观察金线随角度变化的光泽。';
  document.getElementById('guideTitle').textContent=guideTitle;
  document.getElementById('guideLead').textContent=guideLead;
  var stepList=document.getElementById('guideSteps');
  guideSteps.forEach(function(step,index){var li=document.createElement('li');var no=document.createElement('span');no.textContent=String(index+1).padStart(2,'0');var text=document.createElement('div');text.textContent=step;li.append(no,text);stepList.appendChild(li)});
  dialog.querySelector('.guide-foot').textContent=guideFoot;
  function closeGuide(){if(dialog.open){if(typeof dialog.close==='function'){dialog.close()}else{dialog.removeAttribute('open');document.body.classList.remove('menu-open')}}}
  guideButton.addEventListener('click',function(){
    if(typeof dialog.showModal==='function'){dialog.showModal()}else{dialog.setAttribute('open','');document.body.classList.add('menu-open')}
  });
  dialog.addEventListener('close',function(){guideButton.focus()});
  dialog.addEventListener('wheel',function(e){
    if(e.target===dialog){e.preventDefault();return}
    var st=dialog.scrollTop,max=dialog.scrollHeight-dialog.clientHeight;
    if(max<=0||(e.deltaY<0&&st<=0)||(e.deltaY>0&&st>=max))e.preventDefault();
  },{passive:false});
  if(!('closedBy' in HTMLDialogElement.prototype)){
    var outside=function(e){var r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
    var pressedOutside=false;
    dialog.addEventListener('pointerdown',function(e){pressedOutside=outside(e)});
    dialog.addEventListener('pointerup',function(e){if(pressedOutside&&outside(e))closeGuide()});
  }
})();
