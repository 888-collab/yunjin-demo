(function(){
  'use strict';
  if(document.querySelector('.jinbao-dock'))return;

  var mascot='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="31" r="25" fill="#0b0d11" stroke="#c5a667" stroke-width="1.2"/><path d="M15 31c3-8 8-12 17-12s14 4 17 12c-3 1-5 0-6-3-3 5-7 7-11 7s-8-2-11-7c-1 3-3 4-6 3Z" fill="#c5a667"/><path d="M20 28c4-4 8-6 12-6s8 2 12 6M25 34c2 2 4 3 7 3s5-1 7-3" fill="none" stroke="#0b0d11" stroke-width="1.5"/><circle cx="26" cy="29" r="1.3" fill="#0b0d11"/><circle cx="38" cy="29" r="1.3" fill="#0b0d11"/><path d="M29 38c2 1 4 1 6 0M32 7v6M29 8h6" stroke="#c5a667" stroke-width="1.2"/><path d="m32 47-3 6 3-2 3 2-3-6Z" fill="#a64134"/></svg>';
  var guideTitle=document.body.dataset.guideTitle||'首页导览';
  var guideLead=document.body.dataset.guideLead||'跟随锦宝，从锦史、锦艺、锦藏、锦承与价值五个部分阅读南京云锦。';
  var guideSteps=(document.body.dataset.guideSteps||'先看锦史：了解云锦从古代宫廷织造到当代非遗的脉络|再逛四厅：依次体验技艺、藏品、传承与价值|继续探索：从首页进入任意二级展厅').split('|');
  var guideFoot=document.body.dataset.guideFoot||'锦宝会陪你慢慢看。遇到感兴趣的内容，可以随时回到首页继续探索。';

  var button=document.createElement('button');
  button.type='button';button.className='jinbao-dock';button.setAttribute('aria-label','打开锦宝导览');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','jinbaoDialog');
  button.innerHTML=mascot+'<span class="dock-label">锦宝导览</span><span class="dock-dot" aria-hidden="true"></span>';
  document.body.appendChild(button);

  var dialog=document.createElement('dialog');
  dialog.className='jinbao-dialog';dialog.id='jinbaoDialog';dialog.setAttribute('aria-labelledby','guideTitle');dialog.setAttribute('closedby','any');
  dialog.innerHTML='<div class="guide-head">'+mascot+'<div><h2 id="guideTitle">'+guideTitle+'</h2><p>JINBAO · YOUR CURATOR</p></div><form method="dialog"><button class="guide-close" aria-label="关闭导览">×</button></form></div><div class="guide-body"><p class="guide-lead" id="guideLead"></p><ol class="guide-steps" id="guideSteps"></ol><p class="guide-foot"></p></div>';
  document.body.appendChild(dialog);

  document.getElementById('guideLead').textContent=guideLead;
  var stepList=document.getElementById('guideSteps');
  guideSteps.forEach(function(step,index){var li=document.createElement('li');var no=document.createElement('span');no.textContent=String(index+1).padStart(2,'0');var text=document.createElement('div');text.textContent=step;li.append(no,text);stepList.appendChild(li)});
  dialog.querySelector('.guide-foot').textContent=guideFoot;

  function closeGuide(){
    if(dialog.open){
      if(typeof dialog.close==='function')dialog.close();
      else{dialog.removeAttribute('open');document.body.classList.remove('menu-open')}
    }
  }
  button.addEventListener('click',function(){
    if(typeof dialog.showModal==='function')dialog.showModal();
    else{dialog.setAttribute('open','');document.body.classList.add('menu-open')}
  });
  dialog.addEventListener('close',function(){button.focus()});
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
