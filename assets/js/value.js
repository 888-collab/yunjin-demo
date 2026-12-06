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
    var storageKey='jincheng-yunjin-keepsake-v1';
    var legacyStorageKey='jinheng-yunjin-keepsake-v1';
    var storageAvailable=true;
    var sealImage=new Image();
    var sealLoaded=false;
    var hasGenerated=false;
    sealImage.onload=function(){
      sealLoaded=true;
      if(hasGenerated)drawBookplate();
      else drawEmptyPreview();
    };
    sealImage.src='assets/logo-jincheng.png';

    function setStatus(text){status.textContent=text}
    function updateCounter(){counter.textContent=message.value.length+' / 120'}
    function persist(){
      try{localStorage.setItem(storageKey,message.value);storageAvailable=true}
      catch(error){storageAvailable=false}
      if(!storageAvailable)setStatus('当前浏览器无法持久保存，寄语仍可用于生成图片。');
      else if(message.value.trim())setStatus('寄语已自动保存在本机。');
      else setStatus('已清空本机保存的寄语。');
    }

    try{message.value=localStorage.getItem(storageKey)||localStorage.getItem(legacyStorageKey)||''}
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

    function drawSeal(ctx,x,y,radius,forceVector){
      ctx.save();
      ctx.translate(x,y);
      var box=radius*2;
      if(!forceVector&&sealLoaded&&sealImage.naturalWidth>0){
        var pad=radius*0.16;
        var cardW=box*0.92;
        var cardH=box*1.12;
        var plaque=ctx.createRadialGradient(0,-cardH*0.08,10,0,0,cardH*0.7);
        plaque.addColorStop(0,'#FFFDF9');
        plaque.addColorStop(1,'#F6F2E9');
        ctx.fillStyle=plaque;
        ctx.fillRect(-cardW/2,-cardH/2,cardW,cardH);
        ctx.strokeStyle='rgba(198,156,94,0.85)';
        ctx.lineWidth=2.5;
        ctx.strokeRect(-cardW/2,-cardH/2,cardW,cardH);
        ctx.strokeStyle='rgba(74,28,19,0.16)';
        ctx.lineWidth=1;
        ctx.strokeRect(-cardW/2+8,-cardH/2+8,cardW-16,cardH-16);
        var availW=cardW-pad*2;
        var availH=cardH-pad*2;
        var ratio=Math.min(availW/sealImage.naturalWidth,availH/sealImage.naturalHeight);
        var drawW=sealImage.naturalWidth*ratio;
        var drawH=sealImage.naturalHeight*ratio;
        ctx.save();
        ctx.globalCompositeOperation='multiply';
        ctx.drawImage(sealImage,-drawW/2,-drawH/2,drawW,drawH);
        ctx.restore();
        ctx.restore();
        return;
      }
      // 美术馆方形双框印章（矢量降级：深玄黑底衬以暖白反白与香槟流金）
      ctx.fillStyle='#141416';
      ctx.fillRect(-radius,-radius,box,box);
      ctx.strokeStyle='rgba(198,156,94,0.85)';
      ctx.lineWidth=2.5;
      ctx.strokeRect(-radius,-radius,box,box);
      ctx.strokeStyle='rgba(247,245,240,0.22)';
      ctx.lineWidth=1;
      ctx.strokeRect(-radius+10,-radius+10,box-20,box-20);

      // 1:1 还原新版定稿 200x200 织机“承”字矢量徽标
      var scale=(radius*1.28)/172;
      ctx.save();
      ctx.translate(0,-radius*0.12);
      ctx.scale(scale,scale);
      ctx.translate(-100,-102);

      // 主体骨架（暗色背景区域反白为暖白 #F7F5F0）
      ctx.fillStyle='#F7F5F0';
      if(typeof Path2D==='function'){
        ctx.fill(new Path2D('M52 34 H148 L145 39 H55 Z'));
        ctx.fill(new Path2D('M44 33 C64 46, 68 62, 65 82 C60 116, 44 156, 22 186 C32 182, 42 170, 50 154 C62 128, 70 100, 72 80 C74 60, 68 44, 54 34 Z'));
        ctx.fill(new Path2D('M156 33 C136 46, 132 62, 135 82 C140 116, 156 156, 178 186 C168 182, 158 170, 150 154 C138 128, 130 100, 128 80 C126 60, 132 44, 146 34 Z'));
        ctx.fill(new Path2D('M97 21 C97 19, 103 19, 103 21 V158 L110 169 L100 184 L90 169 L97 158 Z M100 164 L95.5 169 L100 174 L104.5 169 Z'),'evenodd');
        ctx.fill(new Path2D('M97 48 L74 68 H133 V73 H68 L97 44 Z'));
        ctx.fillRect(58,114,84,5);

        // 香槟流金色渐变（#B68948 -> #E3C794 -> #C49A5B）
        var goldGrad=ctx.createLinearGradient(30,175,180,18);
        goldGrad.addColorStop(0,'#B68948');
        goldGrad.addColorStop(0.5,'#E3C794');
        goldGrad.addColorStop(1,'#C49A5B');
        ctx.strokeStyle=goldGrad;
        ctx.lineCap='round';

        ctx.lineWidth=1.9;ctx.stroke(new Path2D('M44 168 C74 142, 62 126, 54 114 C44 98, 66 86, 102 78 C132 71, 144 46, 168 16'));
        ctx.lineWidth=1.5;ctx.stroke(new Path2D('M47 165 C77 139, 65 123, 57 111 C47 95, 69 83, 105 75 C134 68, 146 44, 166 18'));
        ctx.lineWidth=1.3;ctx.stroke(new Path2D('M50 162 C80 136, 68 120, 60 108 C50 92, 72 80, 108 72 C136 65, 148 42, 164 20'));
        ctx.lineWidth=1.1;ctx.stroke(new Path2D('M53 159 C83 133, 71 117, 63 105 C53 89, 75 77, 111 69 C138 62, 150 40, 162 22'));

        ctx.lineWidth=1.7;ctx.stroke(new Path2D('M55 116 C72 132, 114 116, 154 120 C172 122, 182 132, 185 144'));
        ctx.lineWidth=1.3;ctx.stroke(new Path2D('M57 113 C74 129, 116 113, 155 117 C171 119, 180 128, 183 139'));
        ctx.lineWidth=1.1;ctx.stroke(new Path2D('M59 110 C76 126, 118 110, 156 114 C170 116, 178 124, 181 134'));
      }
      ctx.restore();

      // 印章底款：锦 ✦ 承
      var fontSize=Math.max(14,Math.round(radius*0.18));
      var baseY=radius*0.74;
      ctx.fillStyle='#F7F5F0';
      ctx.font='700 '+fontSize+'px "Noto Serif SC", "Songti SC", serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('锦',-fontSize*0.92,baseY);
      ctx.fillText('承',fontSize*0.92,baseY);

      // 四芒菱花星点
      var r=fontSize*0.26;
      ctx.fillStyle='#C69C5E';
      ctx.beginPath();
      ctx.moveTo(0,baseY-r);
      ctx.quadraticCurveTo(r*0.25,baseY-r*0.25,r,baseY);
      ctx.quadraticCurveTo(r*0.25,baseY+r*0.25,0,baseY+r);
      ctx.quadraticCurveTo(-r*0.25,baseY+r*0.25,-r,baseY);
      ctx.quadraticCurveTo(-r*0.25,baseY-r*0.25,0,baseY-r);
      ctx.fill();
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
      drawSeal(ctx,600,660,118,false);
      ctx.textAlign='center';ctx.fillStyle='#C69C5E';ctx.font='500 24px "Cormorant Garamond", Cinzel, Georgia, serif';
      ctx.fillText('JIN CHENG · 南京云锦数字博物馆',600,860);
      ctx.fillStyle='#f2ead8';ctx.font='500 42px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText('输入观展寄语 · 生成专属藏书票',600,935);
    }
    drawEmptyPreview();

    function drawBookplate(forceVector){
      var text=message.value.trim();
      if(!text){setStatus('请先写下一句观展寄语，再生成藏书票。');message.focus();return false}
      if(!canvas.getContext){setStatus('当前浏览器不支持图片生成，请更换现代浏览器后重试。');return false}
      var ctx=canvas.getContext('2d');
      if(!ctx){setStatus('当前浏览器无法创建画布，请更换现代浏览器后重试。');return false}
      var dates=dateParts();
      canvas.width=1200;canvas.height=1600;
      var layout=null,sizes=[43,40,37,34,31,28,25,23];
      for(var i=0;i<sizes.length;i++){
        var fontSize=sizes[i],lineHeight=Math.round(fontSize*1.62);
        ctx.font='400 '+fontSize+'px "Noto Serif SC", "Songti SC", serif';
        var wrapped=wrapText(ctx,text,840);
        if(wrapped.length*lineHeight<=520){layout={lines:wrapped,lineHeight:lineHeight,fontSize:fontSize};break}
      }
      if(!layout){save.disabled=true;setStatus('寄语换行较多，请合并为约 7 行后再生成。');return false}
      ctx.fillStyle='#0b0d11';ctx.fillRect(0,0,1200,1600);
      var glow=ctx.createRadialGradient(920,210,20,920,210,520);
      glow.addColorStop(0,'rgba(197,166,103,.16)');glow.addColorStop(1,'rgba(197,166,103,0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,1200,1600);
      ctx.strokeStyle='#c5a667';ctx.lineWidth=2;ctx.strokeRect(58,58,1084,1484);
      ctx.strokeStyle='rgba(197,166,103,.45)';ctx.lineWidth=1;ctx.strokeRect(78,78,1044,1444);
      drawCorner(ctx,58,58,1,1);drawCorner(ctx,1142,58,-1,1);drawCorner(ctx,58,1542,1,-1);drawCorner(ctx,1142,1542,-1,-1);
      drawSeal(ctx,994,218,86,Boolean(forceVector));

      ctx.textAlign='left';ctx.textBaseline='alphabetic';
      ctx.fillStyle='#C69C5E';ctx.font='500 24px "Cormorant Garamond", Cinzel, Georgia, serif';ctx.fillText('JIN CHENG · 南京云锦数字博物馆',150,185);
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
      ctx.fillStyle='#f2ead8';ctx.font='400 34px "Noto Serif SC", "Songti SC", serif';ctx.fillText('锦承 · 数字馆徽',510,1250);
      ctx.fillStyle='#c5a667';ctx.font='400 25px Cinzel, Georgia, serif';ctx.fillText('EDITION',885,1200);
      ctx.fillStyle='#f2ead8';ctx.font='400 34px Cinzel, Georgia, serif';ctx.fillText('NO. '+dates.file.slice(2),885,1250);

      ctx.fillStyle='#a8a294';ctx.font='400 24px "Noto Serif SC", "Songti SC", serif';ctx.fillText('寸锦寸金，经纬传薪。',150,1420);
      ctx.textAlign='right';ctx.font='400 20px Cinzel, Georgia, serif';ctx.fillText('KEEP THE THREAD, KEEP THE MEMORY.',1050,1420);
      canvas.setAttribute('aria-label','云锦数字藏书票，日期 '+dates.iso+'，寄语：'+text);
      hasGenerated=true;
      save.disabled=false;
      setStatus('藏书票已生成，可点击“保存图片”下载到本机。');
      return true;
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
      function exportCanvas(){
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
      try{
        exportCanvas();
      }catch(error){
        drawBookplate(true);
        exportCanvas();
        drawBookplate(false);
      }
    }
  }

  initCompare();
  initKeepsake();
})();
