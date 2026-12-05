(function(){
  'use strict';

  function initCompare(){
    var stage=document.getElementById('compareStage');
    if(!stage)return;
    var reset=document.getElementById('compareReset');
    var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* better-motion 拖拽规范：关闭 dragMomentum，限制两端 dragConstraints，dragElastic=0.05，松手 spring(0.3s, bounce:0) 停靠 */
    var dragConfig={dragMomentum:false,dragConstraints:{min:0,max:100},dragElastic:0.05,snapPoints:[0,25,50,75,100],springDuration:300,springBounce:0};
    var split=50;
    var dragging=false;
    var springRaf=null;

    function stopSpring(){
      if(springRaf){cancelAnimationFrame(springRaf);springRaf=null}
      stage.classList.remove('is-settling');
    }

    function applyElastic(raw){
      if(raw<dragConfig.dragConstraints.min){
        return dragConfig.dragConstraints.min+(raw-dragConfig.dragConstraints.min)*dragConfig.dragElastic;
      }
      if(raw>dragConfig.dragConstraints.max){
        return dragConfig.dragConstraints.max+(raw-dragConfig.dragConstraints.max)*dragConfig.dragElastic;
      }
      return raw;
    }

    function render(value){
      var v=value!==undefined?value:split;
      var clamped=Math.max(0,Math.min(100,v));
      stage.style.setProperty('--split',v.toFixed(2)+'%');
      stage.setAttribute('aria-valuenow',String(Math.round(clamped)));
      stage.setAttribute('aria-valuetext','传统纹样显示 '+Math.round(100-clamped)+'%，当代转译显示 '+Math.round(clamped)+'%');
    }

    function nearestSnap(val){
      var clamped=Math.max(0,Math.min(100,val));
      var best=dragConfig.snapPoints[0],dist=Infinity;
      for(var i=0;i<dragConfig.snapPoints.length;i++){
        var d=Math.abs(dragConfig.snapPoints[i]-clamped);
        if(d<dist){dist=d;best=dragConfig.snapPoints[i]}
      }
      return best;
    }

    function springTo(target){
      stopSpring();
      var start=split;
      if(reducedMotion||Math.abs(target-start)<0.05){
        split=target;render(split);return;
      }
      stage.classList.add('is-settling');
      var t0=performance.now(),dur=dragConfig.springDuration;
      function step(now){
        var p=Math.min(1,(now-t0)/dur);
        /* 临界阻尼弹簧 (bounce: 0): 1 - (1 + k*p)*e^(-k*p)，并在 p=1 精确收敛到 1 */
        var k=6.5;
        var norm=1-(1+k*p)*Math.exp(-k*p);
        var normEnd=1-(1+k)*Math.exp(-k);
        var eased=p>=1?1:norm/normEnd;
        split=start+(target-start)*eased;
        render(split);
        if(p<1){springRaf=requestAnimationFrame(step)}
        else{split=target;render(split);springRaf=null;stage.classList.remove('is-settling')}
      }
      springRaf=requestAnimationFrame(step);
    }

    function updateFromPointer(event){
      var rect=stage.getBoundingClientRect();
      var raw=(event.clientX-rect.left)/rect.width*100;
      split=applyElastic(raw);
      render(split);
    }

    stage.addEventListener('pointerdown',function(event){
      if(event.button!==0)return;
      stopSpring();
      dragging=true;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(event.pointerId);
      updateFromPointer(event);
    });
    stage.addEventListener('pointermove',function(event){
      if(!dragging)return;
      updateFromPointer(event);
    });
    function endDrag(event){
      if(!dragging)return;
      dragging=false;
      stage.classList.remove('is-dragging');
      if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
      springTo(nearestSnap(split));
    }
    stage.addEventListener('pointerup',endDrag);
    stage.addEventListener('pointercancel',endDrag);
    stage.addEventListener('keydown',function(event){
      var key=event.key;
      if(key==='ArrowLeft'||key==='ArrowDown')split=Math.max(0,split-5);
      else if(key==='ArrowRight'||key==='ArrowUp')split=Math.min(100,split+5);
      else if(key==='Home')split=0;
      else if(key==='End')split=100;
      else return;
      event.preventDefault();
      stopSpring();
      render(split);
    });
    reset.addEventListener('click',function(){
      stopSpring();
      split=50;
      render(50);
      stage.focus();
    });
    render(50);
  }

  function initKeepsake(){
    var form=document.getElementById('keepsakeForm');
    if(!form)return;
    var message=document.getElementById('keepsakeMessage');
    var counter=document.getElementById('keepsakeCount');
    var generate=document.getElementById('keepsakeGenerate');
    var save=document.getElementById('keepsakeSave');
    var status=document.getElementById('keepsakeStatus');
    var canvas=document.getElementById('bookplateCanvas');
    var storageKey='jinheng-yunjin-keepsake-v1';
    var storageAvailable=true;

    function setStatus(text){status.textContent=text}
    function updateCounter(){counter.textContent=message.value.length+' / 120'}
    function persist(){
      try{localStorage.setItem(storageKey,message.value);storageAvailable=true}
      catch(error){storageAvailable=false}
      if(!storageAvailable)setStatus('当前浏览器无法持久保存，寄语仍可用于生成图片。');
      else if(message.value.trim())setStatus('寄语已自动保存在本机。');
      else setStatus('已清空本机保存的寄语。');
    }

    try{message.value=localStorage.getItem(storageKey)||''}
    catch(error){storageAvailable=false}
    updateCounter();
    if(!storageAvailable)setStatus('当前浏览器无法持久保存，寄语仍可用于生成图片。');

    message.addEventListener('input',function(){updateCounter();persist()});
    form.addEventListener('submit',function(event){event.preventDefault();drawBookplate()});
    save.addEventListener('click',downloadBookplate);

    function pad(value){return String(value).padStart(2,'0')}
    function dateParts(){
      var now=new Date();
      return {
        iso:now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate()),
        display:now.getFullYear()+'.'+pad(now.getMonth()+1)+'.'+pad(now.getDate()),
        file:now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())
      };
    }

    function wrapText(ctx,text,maxWidth){
      var lines=[],line='',chars=Array.from(text);
      for(var i=0;i<chars.length;i++){
        var char=chars[i];
        if(char==='\n'){
          lines.push(line);line='';continue;
        }
        var test=line+char;
        if(ctx.measureText(test).width>maxWidth&&line){
          lines.push(line);line=char;
        }else{
          line=test;
        }
      }
      if(line)lines.push(line);
      return lines;
    }

    function drawSeal(ctx,x,y,radius){
      ctx.save();
      ctx.translate(x,y);
      ctx.strokeStyle='#b94b3d';
      ctx.fillStyle='#b94b3d';
      ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
      ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(0,0,radius-12,0,Math.PI*2);ctx.stroke();
      for(var i=0;i<8;i++){
        var angle=i*Math.PI/4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle)*(radius-25),Math.sin(angle)*(radius-25));
        ctx.lineTo(Math.cos(angle)*(radius-17),Math.sin(angle)*(radius-17));
        ctx.stroke();
      }
      ctx.font='600 '+Math.round(radius*.9)+'px "Noto Serif SC", "Songti SC", serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('锦',0,2);
      ctx.restore();
    }

    function drawCorner(ctx,x,y,dx,dy){
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(dx,dy);
      ctx.strokeStyle='#c5a667';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,44);ctx.lineTo(0,0);ctx.lineTo(44,0);ctx.stroke();
      ctx.beginPath();ctx.moveTo(10,26);ctx.lineTo(10,10);ctx.lineTo(26,10);ctx.stroke();
      ctx.restore();
    }

    function drawEmptyPreview(){
      if(!canvas.getContext)return;
      var ctx=canvas.getContext('2d');
      canvas.width=1200;canvas.height=1600;
      ctx.fillStyle='#0b0d11';ctx.fillRect(0,0,1200,1600);
      ctx.strokeStyle='rgba(197,166,103,.32)';ctx.lineWidth=2;ctx.setLineDash([10,10]);
      ctx.strokeRect(58,58,1084,1484);ctx.setLineDash([]);
      drawSeal(ctx,600,680,108);
      ctx.textAlign='center';ctx.fillStyle='#c5a667';ctx.font='400 26px Cinzel, Georgia, serif';
      ctx.fillText('JINCHENG · DIGITAL COLLECTION',600,860);
      ctx.fillStyle='#f2ead8';ctx.font='500 42px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText('输入观展寄语 · 生成专属藏书票',600,930);
    }
    drawEmptyPreview();

    function drawBookplate(){
      var text=message.value.trim();
      if(!text){setStatus('请先写下一句观展寄语，再生成藏书票。');message.focus();return}
      if(!canvas.getContext){setStatus('当前浏览器不支持图片生成，请更换现代浏览器后重试。');return}
      var ctx=canvas.getContext('2d');
      if(!ctx){setStatus('当前浏览器无法创建画布，请更换现代浏览器后重试。');return}
      var dates=dateParts();
      canvas.width=1200;canvas.height=1600;
      var layout=null,sizes=[43,40,37,34,31,28,25,23];
      for(var i=0;i<sizes.length;i++){
        var fontSize=sizes[i],lineHeight=Math.round(fontSize*1.62);
        ctx.font='400 '+fontSize+'px "Noto Serif SC", "Songti SC", serif';
        var wrapped=wrapText(ctx,text,840);
        if(wrapped.length*lineHeight<=520){layout={lines:wrapped,lineHeight:lineHeight,fontSize:fontSize};break}
      }
      if(!layout){save.disabled=true;setStatus('寄语换行较多，请合并为约 7 行后再生成。');return}
      ctx.fillStyle='#0b0d11';ctx.fillRect(0,0,1200,1600);
      var glow=ctx.createRadialGradient(920,210,20,920,210,520);
      glow.addColorStop(0,'rgba(197,166,103,.16)');glow.addColorStop(1,'rgba(197,166,103,0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,1200,1600);
      ctx.strokeStyle='#c5a667';ctx.lineWidth=2;ctx.strokeRect(58,58,1084,1484);
      ctx.strokeStyle='rgba(197,166,103,.45)';ctx.lineWidth=1;ctx.strokeRect(78,78,1044,1444);
      drawCorner(ctx,58,58,1,1);drawCorner(ctx,1142,58,-1,1);drawCorner(ctx,58,1542,1,-1);drawCorner(ctx,1142,1542,-1,-1);
      drawSeal(ctx,1010,205,92);

      ctx.textAlign='left';ctx.textBaseline='alphabetic';
      ctx.fillStyle='#c5a667';ctx.font='400 26px Cinzel, Georgia, serif';ctx.fillText('JINCHENG · DIGITAL COLLECTION',150,185);
      ctx.fillStyle='#f2ead8';ctx.font='600 74px "Noto Serif SC", "Songti SC", serif';ctx.fillText('云锦数字藏书票',150,300);
      ctx.fillStyle='#a8a294';ctx.font='400 27px "Noto Serif SC", "Songti SC", serif';ctx.fillText('南京云锦数字博物馆 · 观众观展印记',152,355);
      ctx.strokeStyle='rgba(197,166,103,.45)';ctx.beginPath();ctx.moveTo(150,410);ctx.lineTo(1050,410);ctx.stroke();

      ctx.fillStyle='#c5a667';ctx.font='400 23px Cinzel, Georgia, serif';ctx.fillText('A NOTE FOR THE SILK',150,490);
      ctx.fillStyle='#f2ead8';ctx.font='400 '+layout.fontSize+'px "Noto Serif SC", "Songti SC", serif';
      var y=575;
      layout.lines.forEach(function(line,index){ctx.fillText((index===0?'“':'')+line+(index===layout.lines.length-1?'”':''),150,y);y+=layout.lineHeight});

      ctx.strokeStyle='rgba(197,166,103,.35)';ctx.beginPath();ctx.moveTo(150,1130);ctx.lineTo(1050,1130);ctx.stroke();
      ctx.fillStyle='#c5a667';ctx.font='400 25px Cinzel, Georgia, serif';ctx.fillText('DATE',150,1200);
      ctx.fillStyle='#f2ead8';ctx.font='400 34px Cinzel, Georgia, serif';ctx.fillText(dates.display,150,1250);
      ctx.fillStyle='#c5a667';ctx.font='400 25px Cinzel, Georgia, serif';ctx.fillText('MOTIF SEAL',510,1200);
      ctx.fillStyle='#f2ead8';ctx.font='400 34px "Noto Serif SC", "Songti SC", serif';ctx.fillText('如意云纹 · 数字印记',510,1250);
      ctx.fillStyle='#c5a667';ctx.font='400 25px Cinzel, Georgia, serif';ctx.fillText('EDITION',885,1200);
      ctx.fillStyle='#f2ead8';ctx.font='400 34px Cinzel, Georgia, serif';ctx.fillText('NO. '+dates.file.slice(2),885,1250);

      ctx.fillStyle='#a8a294';ctx.font='400 24px "Noto Serif SC", "Songti SC", serif';ctx.fillText('寸锦寸金，经纬传薪。',150,1420);
      ctx.textAlign='right';ctx.font='400 20px Cinzel, Georgia, serif';ctx.fillText('KEEP THE THREAD, KEEP THE MEMORY.',1050,1420);
      canvas.setAttribute('aria-label','云锦数字藏书票，日期 '+dates.iso+'，寄语：'+text);
      save.disabled=false;
      setStatus('藏书票已生成，可点击“保存图片”下载到本机。');
    }

    function downloadBookplate(){
      if(save.disabled)return;
      var dates=dateParts();
      function triggerDownload(url){
        var link=document.createElement('a');
        link.href=url;link.download='锦承-云锦数字藏书票-'+dates.file+'.png';
        document.body.appendChild(link);link.click();link.remove();
        setStatus('图片已开始下载。');
      }
      if(canvas.toBlob){
        canvas.toBlob(function(blob){
          if(!blob){triggerDownload(canvas.toDataURL('image/png'));return}
          var url=URL.createObjectURL(blob);
          triggerDownload(url);
          setTimeout(function(){URL.revokeObjectURL(url)},1000);
        },'image/png');
      }else{
        triggerDownload(canvas.toDataURL('image/png'));
      }
    }
  }

  initCompare();
  initKeepsake();
})();
