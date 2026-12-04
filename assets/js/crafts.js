(function(){
  'use strict';

  function setText(id,value){var el=document.getElementById(id);if(el)el.textContent=value}

  function initLoom(){
    var viewport=document.getElementById('loomViewport');
    if(!viewport)return;
    var parts=[
      {name:'花楼',en:'PATTERN TOWER',description:'花楼高耸于织机上方，既是拽花工的操作平台，也是花本悬挂与提花信息读取的空间。它将纹样次序转化为对经线组的逐次选择。',structure:'高大木框架承托花本与拽花工位，绳索把上方动作传递到下方综框。',force:'利用高度差和绳索方向改变拉力，使局部提拉能够驱动整组经线开口。',relation:'拽花工在楼上读取花本，织手在楼下等待相应开口。'},
      {name:'拽花工位',en:'PATTERN READER',description:'拽花工依花本次序提起对应脚子线，使指定经线组抬升。坐姿与悬垂操作为双手提供稳定、连续的动作范围。',structure:'花楼平台悬于织机上部，脚子线、耳子线按纹样次序编结。',force:'向下提拉绳索，经滑轮与木构件改变方向，带动综框和经线升起。',relation:'上方给出提经指令，下方织手必须同步投梭，否则无法形成有效开口。'},
      {name:'织手位',en:'WEAVER STATION',description:'织手位于机下织口附近，手足并用：脚控制提综与开口，手负责投梭、挖花和引纬。每一次动作都要与上方节奏衔接。',structure:'织口、筘、梭管与卷取机构集中在便于双手操作的高度。',force:'手脚交替发力，维持经线张力，同时把纬线引入并推紧到织口。',relation:'与拽花工形成“上提下织”的闭环，任何一步提前或延迟都会影响织造。'},
      {name:'经轴',en:'WARP BEAM',description:'经轴储存并供给纵向经线，是织物的起点。轴心转动与卷布轴协调，使已完成锦面向前卷取，新经线持续进入织口。',structure:'经线按次序平行卷绕在木轴上，经筘与综框分配至织口。',force:'轴面摩擦与配重共同维持经线张力，避免松经或过紧影响开口。',relation:'经轴供经、卷布轴收布，两端速度共同决定织造连续性。'},
      {name:'卷布轴',en:'CLOTH BEAM',description:'卷布轴位于织机前下方，把织成的锦面缓慢卷起。它让工匠始终在固定织口工作，而不必随着布长移动操作位置。',structure:'卷轴与摇柄、棘轮相连，织成的织物沿锦面方向卷入轴面。',force:'均匀卷取产生适度拉力，使织口附近的纬线保持稳定间距。',relation:'配合经轴放送和打纬动作，形成“供经—织造—卷取”的连续循环。'},
      {name:'综框',en:'HEALD FRAME',description:'综框按经线分组升降，决定哪些经线抬起、哪些留在下方，从而形成梭口。复杂花本需要多组经线按不同次序变化。',structure:'多片木框排列综丝，每组综丝穿入相应经线，并与提花绳连接。',force:'上下位移改变经线高度，打开可供梭子穿行的空间。',relation:'把花楼上的提拉转换为机下可投梭的开口，是信息与动作之间的桥梁。'},
      {name:'脚踏竹竿',en:'TREADLES',description:'脚踏竹竿把脚部动作传递给综框，织手可在双手操作时继续控制开口。踩踏次序必须与提花和投梭准确配合。',structure:'竹竿以支点连接绳索，脚踏端与提升端形成杠杆关系。',force:'脚踩下压，通过杠杆和绳路牵引综框升降，放大人体动作的作用范围。',relation:'与花楼提经共同控制开口，双脚节奏决定投梭与打纬能否连贯进行。'}
    ];
    var steps=[
      {role:'上 · 拽花工',description:'拽花工读取花本，提起本层需要的经线组；机下织手保持准备，等待梭口形成。此时的变化发生在花楼、绳索与综框之间。'},
      {role:'下 · 织手',description:'经线形成开口后，织手甩动梭管，让彩纬或金线穿过梭口。脚部控制与手上投梭同时进行，图中金色梭管演示横向运动。'},
      {role:'上下 · 协同',description:'在需要逐花异色的区域，织手用小梭和手指局部挖织、盘绕彩纬。上方继续管理提花次序，下方负责色区边界与纬线走向。'},
      {role:'下 · 织手',description:'织手用筘把新织入的纬线推向织口并打紧，随后卷布轴缓慢前进。一次循环完成，下一轮提经随即开始。'}
    ];
    var hotspots=Array.prototype.slice.call(document.querySelectorAll('.loom-hotspot'));
    var hotspotCoords=[{x:.33,y:.24},{x:.77,y:.31},{x:.17,y:.74},{x:.82,y:.68},{x:.50,y:.86},{x:.43,y:.43},{x:.29,y:.91}];
    var loomImage=viewport.querySelector('img');
    function positionHotspots(){
      if(!loomImage||!loomImage.naturalWidth)return;
      var vw=viewport.clientWidth,vh=viewport.clientHeight;
      var scale=Math.max(vw/loomImage.naturalWidth,vh/loomImage.naturalHeight);
      var rw=loomImage.naturalWidth*scale,rh=loomImage.naturalHeight*scale;
      var ox=(vw-rw)/2,oy=(vh-rh)/2;
      hotspots.forEach(function(button,index){var point=hotspotCoords[index];button.style.left=Math.max(20,Math.min(vw-20,ox+rw*point.x))+'px';button.style.top=Math.max(20,Math.min(vh-20,oy+rh*point.y))+'px'});
    }
    if(loomImage){loomImage.addEventListener('load',positionHotspots);if('ResizeObserver' in window)new ResizeObserver(positionHotspots).observe(viewport);else window.addEventListener('resize',positionHotspots)}
    var picker=document.getElementById('partPicker');
    var partButtons=[];
    parts.forEach(function(part,index){
      var button=document.createElement('button');button.type='button';button.textContent=String(index+1).padStart(2,'0');button.setAttribute('aria-label','查看部件 '+part.name);button.setAttribute('aria-pressed',String(index===0));button.addEventListener('click',function(){selectPart(index)});picker.appendChild(button);partButtons.push(button);
    });
    function selectPart(index){
      var part=parts[index];setText('partIndex',String(index+1).padStart(2,'0'));setText('partName',part.name);setText('partEn',part.en);setText('partDescription',part.description);setText('partStructure',part.structure);setText('partForce',part.force);setText('partRelation',part.relation);
      hotspots.forEach(function(button,i){button.setAttribute('aria-pressed',String(i===index))});partButtons.forEach(function(button,i){button.setAttribute('aria-pressed',String(i===index))});
    }
    hotspots.forEach(function(button,index){button.addEventListener('click',function(){selectPart(index)});button.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var next=(index+(e.key==='ArrowRight'?1:-1)+hotspots.length)%hotspots.length;selectPart(next);hotspots[next].focus()}})});
    var stepButtons=Array.prototype.slice.call(document.querySelectorAll('.collab-step'));
    function selectStep(index){
      viewport.dataset.step=String(index);setText('collabRole',steps[index].role);setText('collabDescription',steps[index].description);stepButtons.forEach(function(button,i){button.setAttribute('aria-pressed',String(i===index))});
    }
    stepButtons.forEach(function(button,index){button.addEventListener('click',function(){selectStep(index)});button.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var next=(index+(e.key==='ArrowRight'?1:-1)+stepButtons.length)%stepButtons.length;selectStep(next);stepButtons[next].focus()}})});
    selectPart(0);selectStep(0);positionHotspots();
  }

  function initPattern(){
    var grid=document.getElementById('yizhangGrid');
    if(!grid)return;
    var size=12,total=size*size,cells=Array(total).fill(0),selectedColor=1,painting=false,activePointerId=null,focusedIndex=0;
    var names={0:'空',1:'赤金',2:'朱红',3:'石青',4:'墨色'};
    var buttons=[];
    for(var index=0;index<total;index++){
      var cell=document.createElement('button');cell.type='button';cell.className='yizhang-cell';cell.dataset.color='0';cell.dataset.index=String(index);cell.setAttribute('aria-pressed','false');cell.tabIndex=index===0?0:-1;
      cell.addEventListener('click',function(){paint(Number(this.dataset.index))});
      cell.addEventListener('focus',function(){focusedIndex=Number(this.dataset.index);buttons.forEach(function(button,i){button.tabIndex=i===focusedIndex?0:-1})});
      cell.addEventListener('keydown',function(e){var key=e.key,next=focusedIndex,row=Math.floor(focusedIndex/size),col=focusedIndex%size;if(key==='Enter'||key===' '){e.preventDefault();paint(focusedIndex);return}if(key==='ArrowRight')next=row*size+Math.min(size-1,col+1);else if(key==='ArrowLeft')next=row*size+Math.max(0,col-1);else if(key==='ArrowDown')next=Math.min(size-1,row+1)*size+col;else if(key==='ArrowUp')next=Math.max(0,row-1)*size+col;else if(key==='Home')next=row*size;else if(key==='End')next=row*size+size-1;else return;e.preventDefault();buttons[next].focus()});
      grid.appendChild(cell);buttons.push(cell);
    }
    function paintAtPoint(x,y){var target=document.elementFromPoint(x,y);var cell=target&&target.closest?target.closest('.yizhang-cell'):null;if(cell&&grid.contains(cell))paint(Number(cell.dataset.index))}
    grid.addEventListener('pointerdown',function(e){if(e.button!==0)return;var cell=e.target.closest('.yizhang-cell');if(!cell)return;e.preventDefault();painting=true;activePointerId=e.pointerId;grid.setPointerCapture(e.pointerId);cell.focus({preventScroll:true});paint(Number(cell.dataset.index))});
    grid.addEventListener('pointermove',function(e){if(!painting||e.pointerId!==activePointerId)return;paintAtPoint(e.clientX,e.clientY)});
    function endPaint(e){if(e.pointerId!==activePointerId)return;painting=false;activePointerId=null;if(grid.hasPointerCapture(e.pointerId))grid.releasePointerCapture(e.pointerId)}
    grid.addEventListener('pointerup',endPaint);grid.addEventListener('pointercancel',endPaint);
    window.addEventListener('pointerup',function(){painting=false;activePointerId=null});window.addEventListener('pointercancel',function(){painting=false;activePointerId=null});
    function paint(index){cells[index]=selectedColor;render()}
    function render(){
      var painted=0,used={};
      buttons.forEach(function(button,index){var color=cells[index];button.dataset.color=String(color);button.setAttribute('aria-pressed',String(color!==0));button.setAttribute('aria-label','第'+(Math.floor(index/size)+1)+'行第'+(index%size+1)+'列，'+names[color]);if(color){painted++;used[color]=true}});
      setText('paintedCount',String(painted));setText('colorCount',String(Object.keys(used).length));
      var output=document.getElementById('codeOutput');output.replaceChildren();
      for(var row=0;row<size;row++){
        var line=document.createElement('span');line.className='code-row';var label=document.createElement('span');label.className='code-label';label.textContent='W'+String(row+1).padStart(2,'0')+'  ';line.appendChild(label);
        for(var col=0;col<size;col++){if(col)line.appendChild(document.createTextNode(' '));var bit=document.createElement('span');bit.className='code-bit';bit.textContent=cells[row*size+col].toString(2).padStart(2,'0');line.appendChild(bit)}
        output.appendChild(line);
      }
      setText('encodingStatus',painted?'PATTERN ACTIVE':'READY');setText('patternAnnouncement','当前使用'+names[selectedColor]+'，已绘制'+painted+'格。');
    }
    document.getElementById('threadPalette').addEventListener('click',function(e){var button=e.target.closest('.thread-color');if(!button)return;selectedColor=Number(button.dataset.color);Array.prototype.slice.call(this.querySelectorAll('.thread-color')).forEach(function(item){item.setAttribute('aria-pressed',String(item===button))});render()});
    document.getElementById('clearPattern').addEventListener('click',function(){cells=Array(total).fill(0);render();buttons[0].focus()});
    document.getElementById('loadPreset').addEventListener('click',function(){
      var preset=['000000000000','000011111000','000110001100','001100000110','011000000010','110000111110','110001100000','011011003000','001110003000','000111111200','000000000000','000000000000'];
      cells=preset.join('').split('').map(Number);render();setText('patternAnnouncement','已载入经典云纹预设，共绘制'+cells.filter(Boolean).length+'格。');
    });
    render();
  }

  function initWeaving(){
    var visual=document.getElementById('weaveVisual');
    if(!visual)return;
    var warpGroup=document.getElementById('warpLines'),svgNamespace='http://www.w3.org/2000/svg';
    for(var x=70;x<=630;x+=28){var line=document.createElementNS(svgNamespace,'line');line.setAttribute('x1',String(x));line.setAttribute('x2',String(x));line.setAttribute('y1','78');line.setAttribute('y2','386');line.setAttribute('class',(x-70)%112===0?'warp-line warp-highlight':'warp-line');warpGroup.appendChild(line)}
    var tabs=Array.prototype.slice.call(document.querySelectorAll('.weave-tab')),mode='zhuanghua',progress=100,playing=false,raf=null,last=0;
    var modes={
      ordinary:{en:'FULL-WIDTH WEFT',title:'纬线横贯全幅',description:'普通组织中，一根纬线通常从布幅一侧贯穿到另一侧。色彩变化受整体组织与纬序控制，图中彩色纬线均横贯同一宽度。',ruleTitle:'通幅纬 · 连续的组织',ruleDescription:'纬线沿布幅依次贯穿，在两侧交替回转，形成稳定的基础组织。',label:'普通提花织物 · 通幅纬线',svg:'纬线从一侧贯穿至另一侧'},
      zhuanghua:{en:'LOCAL WEFT',title:'纬线不必贯穿全幅',description:'彩纬依照花纹色区，在局部区域往返盘织，并在边界回转。不同色区各自成纬，因此能够灵活换色、逐花异色。',ruleTitle:'断纬 · 自由的色彩',ruleDescription:'纬线按色区终止并回转，不必横贯全幅；挖花使各色沿纹样边界准确衔接。',label:'云锦 · 通经断纬',svg:'彩纬在花纹局部回转'}
    };
    function selectMode(next,focusTab){mode=next;visual.dataset.mode=mode;var data=modes[mode];tabs.forEach(function(tab){var selected=tab.dataset.mode===mode;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;if(selected)document.getElementById('weavePanel').setAttribute('aria-labelledby',tab.id)});document.getElementById('ordinaryWeft').hidden=mode!=='ordinary';document.getElementById('localWeft').hidden=mode!=='zhuanghua';setText('weaveModeEn',data.en);setText('weaveModeTitle',data.title);setText('weaveModeDescription',data.description);setText('weaveRuleTitle',data.ruleTitle);setText('weaveRuleDescription',data.ruleDescription);setText('weaveModeLabel',data.label);setText('weftSvgLabel',data.svg);setText('weaveSvgDesc',mode==='ordinary'?'纵向经线贯通全幅，彩色纬线从布幅一侧贯穿到另一侧。':'纵向经线贯通全幅，彩色纬线在局部区域回转织入，不横贯整个布幅。');if(focusTab)tabs.filter(function(tab){return tab.dataset.mode===mode})[0].focus()}
    tabs.forEach(function(tab,index){tab.addEventListener('click',function(){selectMode(tab.dataset.mode,false)});tab.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selectMode(tabs[(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].dataset.mode,true)}})});
    var range=document.getElementById('weaveProgress'),playButton=document.getElementById('weavePlay');
    function setProgress(value){progress=Math.max(0,Math.min(100,value));range.value=String(Math.round(progress));visual.style.setProperty('--weft-progress',String(progress/100));setText('weaveProgressOutput',Math.round(progress)+'%')}
    function stop(){playing=false;if(raf)cancelAnimationFrame(raf);raf=null;playButton.textContent='播放织入';playButton.setAttribute('aria-pressed','false')}
    function tick(time){if(!playing)return;if(!last)last=time;var delta=time-last;last=time;setProgress(progress+delta/70);if(progress>=100){stop();playButton.textContent='重新播放';return}raf=requestAnimationFrame(tick)}
    playButton.addEventListener('click',function(){if(playing){stop();return}if(progress>=100)setProgress(0);playing=true;last=0;playButton.textContent='暂停织入';playButton.setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick)});
    document.getElementById('weaveRestart').addEventListener('click',function(){stop();setProgress(0)});
    range.addEventListener('input',function(){stop();setProgress(Number(range.value))});
    document.addEventListener('visibilitychange',function(){if(document.hidden)stop()});
    var actions=[
      {name:'配色管',description:'织造前按纹样配色备齐梭管与丝线。每个色区使用对应彩纬，金线另备专用梭管。配色的次序与数量直接影响换色频次和织造时间。'},
      {name:'挖花',description:'织手在局部花纹区域用小梭引纬，用手指控制彩纬走向，使其沿纹样边界盘绕。挖花使色纬只在需要的地方加入，而不必贯穿全幅。'},
      {name:'妆金',description:'将金线按设计织入指定纹样。金线可形成轮廓、铺地或局部装饰，与彩纬交错时呈现不同角度下的明暗变化。'},
      {name:'敷彩',description:'彩纬依花纹层次逐段敷入，通过不同色区相邻、叠压或退晕形成丰富色层。这里的“敷”是织入组织，不是覆盖在成品表面的涂绘。'},
      {name:'打纬',description:'纬线引入后，织手用筘将其推紧到织口，使经纬交织牢固。打纬力度与间距需要保持均匀，才能保证锦面平整、纹样清晰。'}
    ];
    var actionButtons=Array.prototype.slice.call(document.querySelectorAll('.weave-action'));
    function selectAction(index){setText('actionName',actions[index].name);setText('actionDescription',actions[index].description);actionButtons.forEach(function(button,i){button.setAttribute('aria-pressed',String(i===index))})}
    actionButtons.forEach(function(button,index){button.addEventListener('click',function(){selectAction(index)});button.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var next=(index+(e.key==='ArrowRight'?1:-1)+actionButtons.length)%actionButtons.length;selectAction(next);actionButtons[next].focus()}})});
    selectMode('zhuanghua',false);setProgress(100);selectAction(0);
  }

  initLoom();initPattern();initWeaving();
})();
