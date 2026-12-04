(function(){
  'use strict';
  var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setText(id,value){var el=document.getElementById(id);if(el)el.textContent=value}

  function initTimeline(){
    var flow=document.getElementById('timelineFlow');
    if(!flow)return;
    var chapters=Array.prototype.slice.call(flow.querySelectorAll('.timeline-chapter'));
    var links=Array.prototype.slice.call(document.querySelectorAll('.timeline-nav a'));
    var current=0;
    function activate(index){
      if(index===current&&links[index].getAttribute('aria-current')==='true')return;
      current=index;
      links.forEach(function(link,i){
        if(i===index)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
      });
      chapters.forEach(function(chapter,i){chapter.dataset.current=String(i===index)});
    }
    links.forEach(function(link,index){
      link.addEventListener('click',function(e){
        e.preventDefault();
        var target=document.getElementById(link.getAttribute('href').slice(1));
        if(target)target.scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'start'});
        if(history.replaceState)history.replaceState(null,'',link.getAttribute('href'));
      });
    });
    var ticking=false;
    function update(){
      ticking=false;
      var marker=window.innerHeight*.34,nearest=0,distance=Infinity;
      chapters.forEach(function(chapter,index){
        var rect=chapter.getBoundingClientRect();
        var d=rect.top<=marker?Math.abs(rect.top-marker):marker+rect.height;
        if(d<distance){distance=d;nearest=index}
      });
      activate(nearest);
      if(!reducedMotion){
        chapters.forEach(function(chapter){
          var image=chapter.querySelector('.timeline-visual img');
          if(!image)return;
          var rect=chapter.getBoundingClientRect();
          if(rect.bottom>-100&&rect.top<window.innerHeight+100){
            var offset=Math.max(-24,Math.min(24,(window.innerHeight*.5-(rect.top+rect.height*.5))*.035));
            image.style.transform='translate3d(0,'+offset.toFixed(2)+'px,0) scale(1.025)';
          }
        });
      }
    }
    function requestUpdate(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
    window.addEventListener('scroll',requestUpdate,{passive:true});
    window.addEventListener('resize',requestUpdate);
    update();
    var hash=location.hash.slice(1);
    if(hash){var initial=document.getElementById(hash);if(initial&&initial.classList.contains('timeline-chapter'))requestAnimationFrame(function(){initial.scrollIntoView({block:'start'});activate(chapters.indexOf(initial))})}
  }

  function initArtisans(){
    var tablist=document.getElementById('artisanTabs');
    if(!tablist)return;
    var tabs=Array.prototype.slice.call(tablist.querySelectorAll('.artisan-tab'));
    var records={
      zhou:{name:'周双喜',subtitle:'ZHOU SHUANGXI · MASTER WEAVER',level:'国家级非遗代表性传承人',portrait:'assets/artisans/zhou-shuangxi.jpg',alt:'周双喜手持织金花卉纹云锦作品',caption:'周双喜与织金花卉纹作品 · 新华社记者李博摄',description:'1973 年进入南京云锦行业学徒，师从顾惠源。他精通云锦织造全部工序，长期参与珍贵文物复制与传统技法研究，让复杂纹样在当代织机上重新显现。',years:'1973 年入行',craft:'织造全工序 · 文物复制',works:'《万寿中华》《丹顶合鸣》',specialties:['大花楼木织机','妆花织造','龙袍料复制'],source:'https://www.ihchina.cn/ccr_detail/3055.html',sourceLabel:'中国非物质文化遗产网 · 周双喜',lines:['云锦的珍贵，不只在繁复的纹样，也在每一次提经与投纬之间。','从学徒到织造，几十年里，手上记住的是次序，心里守住的是分寸。','复制一件古代作品，要先读懂它的结构，再让经纬重新说话。']},
      jin:{name:'金文',subtitle:'JIN WEN · RESEARCHER & MASTER',level:'国家级非遗代表性传承人',portrait:'assets/artisans/jin-wen.jpg',alt:'金文站在云锦长城纹作品前',caption:'金文与云锦长城纹作品 · 紫牛新闻资料图',description:'1973 年进入工艺美术行业，曾向仅存的十余位云锦老艺人学习。他擅长古织锦复制与传统工艺研究，以设计、研究与织造实践连接历史文本和当代锦面。',years:'1973 年入行',craft:'古织锦复制 · 工艺研究',works:'云锦长城纹等传统题材作品',specialties:['纹样研究','古织锦复制','织金工艺'],source:'https://www.ihchina.cn/ccr_detail/3056.html',sourceLabel:'中国非物质文化遗产网 · 金文',lines:['老艺人留下的不只是图案，更是判断经纬、处理色彩的方法。','研究古织锦，要把文献、残片和织造经验放在一起读。','传统不是静止的标本，它仍然可以在今天被重新理解。']},
      dai:{name:'戴健',subtitle:'DAI JIAN · CONSERVATION WEAVER',level:'江苏省级非遗代表性传承人',portrait:'assets/artisans/dai-jian.jpg',alt:'戴健在修复桌前检查云锦丝织品',caption:'戴健研究、修复丝织品 · 江苏广电《传承人》专题',description:'1982 年毕业于苏州丝绸工学院丝织专业，长期从事云锦研究与文物复制。他参与故宫倦勤斋丝织品修复，并投入失传妆花绒工艺的研究与复制。',years:'1982 年入行',craft:'文物修复 · 失传工艺复原',works:'倦勤斋丝织品修复 · 妆花绒研究',specialties:['丝织品修复','妆花绒','工艺复原'],source:'https://www.thepaper.cn/newsDetail_forward_23704713',sourceLabel:'江苏广电《传承人》 · 戴健',lines:['云锦是一门以年为单位的手艺，急不得。','修复不是把旧布变新，而是尽量读懂它原来的结构与次序。','面对失传工艺，实验、比对和耐心，比速度更重要。']},
      chen:{name:'陈诚',subtitle:'CHEN CHENG · YOUNG INHERITOR',level:'南京市级非遗代表性传承人',portrait:'assets/artisans/chen-cheng.jpg',alt:'陈诚在云锦大花楼木织机织手位投梭织纬',caption:'陈诚在大花楼木织机前织造 · 南京人大公开报道',description:'2009 年加入南京云锦研究所，师从杨建顺。他推动织机改造、云锦衍生设计与青年传承班，让传统技艺进入更广阔的当代生活，也吸引更多年轻从业者。',years:'2009 年入行',craft:'织机改良 · 当代设计',works:'云锦衍生设计 · 青年传承实践',specialties:['大花楼织机','青年传承','云锦＋设计'],source:'https://www.njrd.gov.cn/dbfc/202512/t20251216_5713680.html',sourceLabel:'南京市人大 · 青年传承人陈诚',lines:['这么美的东西，为何不能走进生活？','传统不是枷锁，而是创新的源头活水。','非遗传承不能只靠情怀，更要让年轻人看到职业价值。']}
    };
    var selected=0,playing=false,progress=0,raf=null,last=0,activeLine=-1,imageRequest=0;
    var duration=24;
    function renderRecord(record,index){
      setText('artisanName',record.name);setText('artisanSubtitle',record.subtitle);setText('artisanLevel',record.level);setText('artisanDescription',record.description);
      setText('artisanYears',record.years);setText('artisanCraft',record.craft);setText('artisanWorks',record.works);
      var image=document.getElementById('artisanRecordImage'),request=++imageRequest;image.classList.add('is-changing');
      window.setTimeout(function(){if(request!==imageRequest)return;image.src=record.portrait;image.alt=record.alt;image.classList.remove('is-changing')},reducedMotion?0:160);
      setText('artisanCaption',record.caption);
      var specialties=document.getElementById('artisanSpecialties');specialties.replaceChildren();
      record.specialties.forEach(function(item){var span=document.createElement('span');span.textContent=item;specialties.appendChild(span)});
      var source=document.getElementById('artisanSource');source.replaceChildren();source.appendChild(document.createTextNode('资料与图片来源：'));var link=document.createElement('a');link.href=record.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent=record.sourceLabel;source.appendChild(link);
      var captions=document.getElementById('oralCaptions');captions.replaceChildren();
      record.lines.forEach(function(line,i){var p=document.createElement('p');p.className='oral-line';p.id='oralLine'+i;p.textContent=line;captions.appendChild(p)});
      progress=0;playing=false;activeLine=-1;stopAnimation();updatePlayer();setText('oralAnnouncement','已选择'+record.name+'档案。模拟文字声景已复位。');
    }
    function selectArtisan(index,focus){
      selected=index;tabs.forEach(function(tab,i){tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1});document.getElementById('artisanPanel').setAttribute('aria-labelledby','tab-'+tabs[index].dataset.artisan);
      renderRecord(records[tabs[index].dataset.artisan],index);
      if(focus)tabs[index].focus();
    }
    tabs.forEach(function(tab,index){
      tab.addEventListener('click',function(){selectArtisan(index,false)});
      tab.addEventListener('keydown',function(e){var next=index;if(e.key==='ArrowRight')next=(index+1)%tabs.length;else if(e.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();selectArtisan(next,true)});
    });
    var wave=document.getElementById('oralWave');
    var heights=[18,32,46,28,54,38,22,48,62,35,50,26,44,58,30,52,68,40,24,56,46,32,60,38,50,22,44,64,34,54,26,48,58,36,20,46,62,30,52,42,24,56,44,34,64,48,26,58,40,22,50,66,36,54,28,46,60,32,44,52,20];
    heights.forEach(function(height){var bar=document.createElement('i');bar.style.setProperty('--height',height+'px');wave.appendChild(bar)});
    var range=document.getElementById('oralRange');range.max=String(duration);
    function stopAnimation(){if(raf){cancelAnimationFrame(raf);raf=null}}
    function updatePlayer(){
      var button=document.getElementById('oralPlay');button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',playing?'暂停模拟文字声景':'播放模拟文字声景');button.textContent=playing?'Ⅱ':'▶';
      setText('oralState',playing?'PLAYING':'PAUSED');range.value=String(progress);document.querySelector('.oral-player').style.setProperty('--oral-progress',(progress/duration).toFixed(4));
      var seconds=Math.floor(progress);setText('oralTime','00:'+String(seconds).padStart(2,'0')+' / 00:24');
      var bars=wave.querySelectorAll('i'),past=progress/duration*bars.length;
      bars.forEach(function(bar,index){bar.classList.toggle('is-past',index<past);bar.classList.toggle('is-current',index===Math.floor(past)&&playing)});
      var lines=Array.prototype.slice.call(document.querySelectorAll('.oral-line'));
      var next=Math.min(lines.length-1,Math.floor(progress/(duration/lines.length)));
      if(next!==activeLine){
        activeLine=next;lines.forEach(function(line,index){line.classList.toggle('is-active',index===activeLine)});
        var active=lines[activeLine],windowEl=document.getElementById('oralCaptions');
        if(active&&windowEl){var top=active.offsetTop-windowEl.offsetTop;windowEl.scrollTo({top:Math.max(0,top-28),behavior:reducedMotion?'auto':'smooth'})}
      }
    }
    function tick(time){
      if(!playing){raf=null;return}
      if(!last)last=time;
      progress=Math.min(duration,progress+(time-last)/1000);last=time;updatePlayer();
      if(progress>=duration){playing=false;stopAnimation();updatePlayer();setText('oralAnnouncement','模拟文字声景播放完毕。');return}
      raf=requestAnimationFrame(tick);
    }
    function togglePlay(){
      if(progress>=duration)progress=0;
      playing=!playing;last=0;stopAnimation();updatePlayer();setText('oralAnnouncement',playing?'正在播放模拟文字声景。':'模拟文字声景已暂停。');
      if(playing)raf=requestAnimationFrame(tick);
    }
    document.getElementById('oralPlay').addEventListener('click',togglePlay);
    range.addEventListener('input',function(){progress=Number(range.value);activeLine=-1;last=0;updatePlayer()});
    range.addEventListener('change',function(){setText('oralAnnouncement','已定位到第'+Math.floor(progress)+'秒。')});
    wave.addEventListener('pointerdown',function(e){if(e.button!==0)return;var rect=wave.getBoundingClientRect();progress=Math.max(0,Math.min(duration,(e.clientX-rect.left)/rect.width*duration));last=0;activeLine=-1;updatePlayer();wave.setPointerCapture(e.pointerId)});
    wave.addEventListener('pointermove',function(e){if(!wave.hasPointerCapture(e.pointerId))return;var rect=wave.getBoundingClientRect();progress=Math.max(0,Math.min(duration,(e.clientX-rect.left)/rect.width*duration));activeLine=-1;last=0;updatePlayer()});
    document.addEventListener('visibilitychange',function(){if(document.hidden&&playing){playing=false;stopAnimation();updatePlayer()}});
    selectArtisan(0,false);
  }

  initTimeline();
  initArtisans();
})();
