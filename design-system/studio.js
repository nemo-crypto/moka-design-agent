const root=document.documentElement;
const $=selector=>document.querySelector(selector);
const main=$('main');
const sections=[
 ['overview','grid','系统概览'],['color','palette','色彩规范'],['type','type','字体排版'],
 ['layout','layout','布局间距'],['components','layers','组件状态'],['icons','shapes','图标库']
];
const colors=['canvas','surface','ink','muted','accent','on-accent','line','error','warning','success','poster','print'];
const roles=['页面背景','内容表面','主文字','辅助文字','主操作','操作文字','分隔线','错误','提醒','成功','海报背景','海报文字'];
const types=['display','title','body','caption','data'];
const spaces=Array.from({length:8},(_,i)=>'s'+(i+1));
const value=k=>getComputedStyle(root).getPropertyValue('--'+k).trim();
const mode=matchMedia('(prefers-color-scheme:dark)');
function dark(){return root.dataset.mode ? root.dataset.mode==='dark':mode.matches}
function color(k){
 const pair=value(k).match(/#[\da-f]{6}/gi);
 return pair[dark()&&pair.length>1?1:0];
}
let timer;
function notify(text){
 $('#notice').textContent=text;
 clearTimeout(timer);
 timer=setTimeout(()=>$('#notice').textContent='',2300);
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);notify('已复制')}
 catch{const d=$('#fallback');const area=d.querySelector('textarea');area.value=text;d.showModal();area.select()}
}
function download(){
 const keys=[...colors,'sans','serif','mono',...types,...spaces,'space','radius','control','pad','duration','ease','columns','gutter'];
 const css=keys.map(k=>'  --'+k+': '+(colors.includes(k)?color(k):value(k))+';').join('\n');
 const url=URL.createObjectURL(new Blob([':root {\n  color-scheme: '+(dark()?'dark':'light')+';\n'+css+'\n}\n'],{type:'text/css'}));
 const a=document.createElement('a');
 a.download='moka-'+$('#style').value+'-'+(dark()?'dark':'light')+'.css';
 a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);notify('已导出当前主题快照');
}
$('#export').insertAdjacentHTML('afterbegin',mokaIcon('download'));
$('#export').onclick=download;
function title(name,note){return '<h1>'+name+'</h1><p>'+note+'</p>'}
function poster(){
 const paths=Array.from({length:21},(_,i)=>{
  const dy=i-10;
  return '<ellipse cx="245" cy="'+(225+dy*15)+'" rx="'+Math.sqrt(1-(dy/10.15)**2)*215+'" ry="55" fill="currentColor" stroke="var(--poster)" stroke-width="4"/>';
 });
 return '<svg class="art" viewBox="0 0 490 450" aria-hidden="true"><g transform="rotate(-32 245 225)">'+paths.join('')+'</g></svg>';
}
function card(key,name,contents){
 return '<a href="#'+key+'" class="mk-card"><div class="row"><h3>'+name+'</h3>'+mokaIcon('external')+'</div>'+contents+'</a>';
}
function overview(){
 const bars=['print','accent','muted','line','poster'].map(k=>'<i style="background:var(--'+k+')"></i>').join('');
 main.innerHTML='<div class="hero">'+poster()+'<small>DESIGN SYSTEM　 /　 V.02</small><div><h1>Moka.</h1><h3>界面设计系统</h3></div><small>01 — 05　 /　 '+$('#style').value.toUpperCase()+'</small></div>'+
 '<a class="mk-card row catalog-link" href="catalog/index.html"><div><h3>组件库 ↗</h3><p>99 个组件分组 · HTML 示例 · Storybook 场景索引</p></div></a>'+
 '<a class="mk-card row catalog-link" href="trading/index.html"><div><h3>现货交易工作台 ↗</h3><p>K 线 · 盘口 · 模拟挂单与资产冻结</p></div></a>'+
 '<a class="mk-card row library-link" href="library/index.html"><div><h3>原始 Token 库 ↗</h3><p>354 个变量 · 交易涨跌色 · 明暗主题 · CSS / JSON</p></div></a>'+
 '<div class="row section"><h2>基础规范</h2><small>FOUNDATIONS</small></div><div class="panels">'+
 card('color','色彩规范','<p>12 个语义色 · 明暗模式</p><div class="preview">'+bars+'</div>')+
 card('type','字体排版','<p>5 种文字角色 · 中英文混排</p><div class="demo-type">Aa 09</div>')+
 card('layout','布局间距','<p>响应式栅格 · 8 档间距</p>')+
 card('icons','图标库','<p>原创与开源图标 · 搜索、预览与导出</p>')+'</div>'+
 '<div class="row section"><h2>交互示例</h2><a class="link" href="#components">全部组件 '+mokaIcon('arrow')+'</a></div>'+
 '<div class="mk-card"><div class="row"><h3>Moka Wallet</h3><span class="mk-badge" data-tone="success">模拟数据</span></div><p>体验转账拒签、延迟与原单查询。</p><div class="wrap"><a class="mk-btn primary" href="../examples/wallet/index.html">打开原型 '+mokaIcon('external')+'</a></div></div>';
}
function palette(){
 main.innerHTML=title('色彩规范','点击色块复制 CSS 变量引用，切换主题可查看实际色值。')+
 '<div class="chips">'+colors.map((k,i)=>'<button data-key="'+k+'"><i style="background:var(--'+k+')"></i>'+roles[i]+'<small>--'+k+'<br>'+color(k).toUpperCase()+'</small></button>').join('')+'</div>';
 main.querySelectorAll('button').forEach(b=>b.onclick=()=>copy('var(--'+b.dataset.key+')'));
}
let sample='Moka Pay · 交易明细 123.45';
function typography(){
 main.innerHTML=title('字体排版','使用系统字体栈。输入自己的内容，比较字号、字重和换行。')+
 '<input id="spec" class="mk-field" aria-label="试排文字" maxlength="120">'+
 types.map(k=>'<div class="type-row"><small>--'+k+'</small><div class="sample" style="font:var(--'+k+')"></div></div>').join('');
 const input=$('#spec');input.value=sample;
 input.oninput=()=>{sample=input.value;main.querySelectorAll('.sample').forEach(el=>el.textContent=sample||'Aa');};
 input.oninput();
}
function layout(){
 main.innerHTML=title('布局间距','小于 700px 用 4 列，700px 起用 8 列，1100px 起用 12 列。调整窗口查看变化。')+
 '<div class="grid"></div><p id="size"></p><h2 class="section">间距刻度</h2>'+
 spaces.map(k=>'<div class="scale"><small>--'+k+'</small><i style="width:var(--'+k+')"></i>'+value(k)+'</div>').join('');
 updateGrid();
}
function updateGrid(){
 if(!$('.grid'))return;
 $('.grid').innerHTML=Array.from({length:Number(value('columns'))},(_,i)=>'<i>'+(i+1)+'</i>').join('');
 $('#size').textContent=innerWidth+'px 视口 · '+value('columns')+' 列 · 栏间距 '+value('gutter');
}
function components(){
 main.innerHTML=title('组件状态','使用组件样式表 components.css。下方表单只进行本地校验。')+
 '<h2 class="section">按钮与标签</h2><div class="mk-card"><div class="wrap"><button class="mk-btn primary" id="add">'+mokaIcon('plus')+'新建</button><button class="mk-btn" id="clear">清空</button><button class="mk-btn" disabled>不可用</button></div><div class="wrap"><span class="mk-badge" data-tone="success">已完成</span><span class="mk-badge" data-tone="warning">待确认</span><span class="mk-badge" data-tone="error">已失败</span></div></div>'+
 '<h2 class="section">输入与反馈</h2><form class="mk-card"><label for="amount">金额（元）</label><input class="mk-field" id="amount" inputmode="decimal" placeholder="0.00" aria-describedby="msg"><div id="msg" class="mk-alert" role="status">请输入正数，最多两位小数。</div><div class="wrap"><button class="mk-btn primary">验证金额</button><button class="mk-btn" type="reset">重置</button></div></form>';
 const input=$('#amount'),msg=$('#msg'),form=main.querySelector('form');
 function reset(){input.removeAttribute('aria-invalid');delete msg.dataset.tone;msg.textContent='请输入正数，最多两位小数。'}
 input.oninput=reset;form.onreset=reset;
 $('#add').onclick=()=>{form.reset();input.focus()};
 $('#clear').onclick=()=>{form.reset();notify('已清空金额')};
 form.onsubmit=e=>{
  e.preventDefault();
  const valid=/^\d{1,12}(\.\d{1,2})?$/.test(input.value)&&Number(input.value)>0;
  input.setAttribute('aria-invalid',String(!valid));msg.dataset.tone=valid?'success':'error';
  msg.textContent=valid?'金额格式正确，未发起交易。':'请输入大于零的金额，整数最多 12 位，小数最多 2 位。';
  if(!valid)input.focus();
 };
}
function icons(){
 if(!main.querySelector('#icon-center')) mountIconCenter(main, copy, notify);
}
$('nav').innerHTML=sections.map(([id,icon,name])=>'<a href="#'+id+'">'+mokaIcon(icon)+name+'</a>').join('');
function render(){
 const key=sections.find(s=>s[0]===location.hash.slice(1))?.[0]||'overview';
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#mode').innerHTML=mokaIcon(dark()?'sun':'moon');
 root.dataset.style=$('#style').value;
 if(key!=='components'||!$('#amount'))({overview,color:palette,type:typography,layout,components,icons})[key]();
 const params=new URLSearchParams({style:root.dataset.style,mode:dark()?'dark':'light'});
 document.querySelectorAll('a[href^="../examples/wallet/"]').forEach(a=>a.search=params.toString());
}
$('#mode').onclick=()=>{root.dataset.mode=dark()?'light':'dark';render()};
$('#style').onchange=render;
mode.onchange=render;
window.addEventListener('resize',updateGrid);
window.onhashchange=()=>{render();main.focus({preventScroll:true});scrollTo(0,0)};
render();
