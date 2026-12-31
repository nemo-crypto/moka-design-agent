'use strict';
const main=document.querySelector('main');
const story=new URLSearchParams(location.search).get('story');
const extra=Object.values(usageCases).flat().find(x=>'usage--'+x===story);
const key=extra||Object.keys(stories).find(k=>stories[k].some(([,type,id])=>type==='story'&&id===story));
const v=story?.split('--')[1]||'';
const has=part=>v.includes(part);
const data=['BTC / USDT','ETH / USDT','SOL / USDT','AVAX / USDT','ADA / USDT'];
function el(tag,text,parent=main){
 const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
}
function btn(text,fn,parent=main){
 const button=el('button',text,parent);button.onclick=fn;return button;
}
function hint(text){el('div',text).className='note'}
function say(text){document.querySelector('output').textContent=text}
function choices(labels,fn,parent=main){
 const row=el('div','',parent);row.className='row';
 const buttons=labels.map((text,i)=>btn(text,()=>{
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));fn(i,text);
 },row));
 return buttons;
}
function input(type,name,parent=main){
 const field=el('input','',parent);field.type=type;field.setAttribute('aria-label',name);field.placeholder=name;
 return field;
}
function slider(min,max,value,onChange,label='数值'){
 const s=input('range',label);
 Object.assign(s,{min,max,value});s.oninput=()=>onChange(+s.value);return s;
}
function modal(title,text,parent=document.querySelector('dialog')){
 parent.replaceChildren();el('h3',title,parent);if(text)el('p',text,parent);
 btn('关闭',()=>parent.close(),parent);parent.showModal();return parent;
}
function checks(){
 const radio=key==='Radio',toggle=key==='Switch';
 const list=has('agreement')?['我已阅读并同意服务条款']:has('group')?['限价','市价','止盈止损']:has('states')||has('sizes')||has('web')?['默认','开启','禁用']:['价格提醒'];
 const fields=list.map((text,i)=>{
  const l=el('label','');const f=input(radio?'radio':'checkbox',text,l);f.name=radio?'group':text;
  f.checked=i===1;f.disabled=has('disabled')||(has('states')&&i===2);
  if(toggle)f.setAttribute('role','switch');
  if(has('sizes')||has('web'))f.style.transform='scale('+(.8+i*.15)+')';
  el('span',text,l);f.onchange=()=>say(fields.filter(x=>x.checked).map(x=>x.placeholder).join('、')||'未选择');
  return f;
 });
 if(has('agreement')){
  const next=btn('继续',()=>say('已同意'));next.disabled=true;fields[0].onchange=()=>next.disabled=!fields[0].checked;
 }
 if(has('controlled'))btn('切换选中状态',()=>{fields[0].checked=!fields[0].checked;fields[0].onchange()});
}
function textFields(){
 if(has('otp')||key==='OTPInput'){
  const fields=Array.from({length:6},(_,i)=>{
   const f=input('text','第 '+(i+1)+' 位');f.className='otp';f.inputMode='numeric';f.maxLength=1;
   f.oninput=()=>{f.value=f.value.replace(/\D/g,'');if(f.value)fields[i+1]?.focus()};
   f.onkeydown=e=>{if(e.key==='Backspace'&&!f.value)fields[i-1]?.focus()};
   f.onpaste=e=>{e.preventDefault();const chars=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);Array.from(chars).forEach((x,j)=>fields[j].value=x);fields[Math.min(chars.length,5)].focus()};
   return f;
  });return;
 }
 const modes=has('state')&&!has('error')?['默认','只读','禁用']:has('size')?['小','中','大']:has('type')?['text','password','number']:['默认'];
 modes.forEach((m,i)=>{
  const row=el('div','');row.className='row';
  const f=input(has('type')?m:'text','请输入内容',row);
  if(m==='只读'){f.readOnly=true;f.value=m}
  if(m==='禁用'){f.disabled=true;f.placeholder=m}
  if(has('size'))f.style.height=(32+i*10)+'px';
  if(has('error')){f.setAttribute('aria-invalid','true');say('该字段不能为空')}
  f.oninput=()=>{
   if(has('error')){f.setAttribute('aria-invalid',!f.value.trim());say(f.value.trim()?'':'该字段不能为空')}
  };
  if(!f.disabled&&!f.readOnly)btn('清空',()=>{f.value='';f.oninput();f.focus()},row);
 });
}
function dateFields(){
 const range=key==='DateRangePicker'||key==='PureDateRange'||has('range')||has('order');
 const now=new Date();let month=new Date(now.getFullYear(),now.getMonth(),1),values=[];
 let locale='zh-CN';
 const surface=has('drawer')?el('dialog',''):main;
 if(surface!==main){surface.className='sheet';btn('设置日期范围',()=>surface.showModal());btn('关闭',()=>surface.close(),surface)}
 const host=el('div','',surface);host.className='calendar';
 function paint(){
  host.replaceChildren();
  const row=el('div','',host);row.className='row';
  function move(n){month.setMonth(month.getMonth()+n);paint()}
  btn('‹',()=>move(-1),row).ariaLabel='上个月';
  el('b',month.toLocaleDateString(locale,{year:'numeric',month:'long'}),row);
  btn('›',()=>move(1),row).ariaLabel='下个月';
  const grid=el('div','',host);grid.className='days';
  for(let i=0;i<7;i++)el('small',new Date(2024,8,i+1).toLocaleDateString(locale,{weekday:'short'}),grid);
  for(let i=0;i<month.getDay();i++)el('span','',grid);
  for(let d=1;d<=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();d++){
   const date=new Date(month.getFullYear(),month.getMonth(),d);
   const b=btn(d,()=>{
    if(!range||values.length!==1)values=[date];else values=[values[0],date].sort((a,b)=>a-b);
    paint();
   },grid);
   b.disabled=has('past')?date<new Date(now.getFullYear(),now.getMonth(),now.getDate()):/weekend|disabled/.test(v)&&[0,6].includes(date.getDay());
   if(values.some(x=>+x===+date))b.setAttribute('aria-pressed',true);
   else if(date>values[0]&&date<values[1])b.className='soft';
  }
  el('small',values.map(x=>x.toLocaleDateString(locale)).join(' – ')||(range?'选择起止日期':'选择日期'),host);
  if(has('clear')||has('order'))btn('清空',()=>{values=[];paint()},host);
  if(has('language'))btn('中 / EN',()=>{locale=locale==='zh-CN'?'en-US':'zh-CN';paint()},host);
  if(has('order'))btn('最近 7 天',()=>{values=[new Date(now.getFullYear(),now.getMonth(),now.getDate()-6),now];month=new Date(now.getFullYear(),now.getMonth(),1);paint()},host);
 }
 paint();
}
function dropdown(){
 main.className='placements';
 for(const side of ['Left','Center','Right']){
  const card=el('section','');
  card.dataset.side=side.toLowerCase();
  el('b',side,card);el('small','align="'+card.dataset.side+'"',card);
  createDropdown(card,side);
 }
}
function createDropdown(card,side){
 const multi=has('checkbox'),single=has('radio'),hover=has('trigger');
 const options=has('token')?['BTC · Bitcoin','ETH · Ethereum','SOL · Solana']:multi?['价格','涨幅','成交量']:single?['默认排序','从高到低','从低到高']:['复制链接','编辑名称','下载记录'];
 const selected=new Set(multi?[0,1]:single?[0]:[1]);
 const anchor=el('div','',card);anchor.className='dropdown';
 const name=has('token')?'选择币种':multi?'显示字段':single?'排序方式':hover?'悬停或点击':'更多操作';
 const trigger=btn(name,()=>menu.hidden?open(0):close(),anchor);
 trigger.setAttribute('aria-haspopup','menu');
 trigger.setAttribute('aria-expanded','false');
 const menu=el('div','',anchor);
 menu.setAttribute('role','menu');menu.hidden=true;
 menu.setAttribute('aria-label',name);
 function close(restore=true){
  menu.hidden=true;trigger.setAttribute('aria-expanded','false');
  if(restore)trigger.focus();
 }
 function open(i,focus=true){
  menu.hidden=false;trigger.setAttribute('aria-expanded','true');
  if(focus)items[i].focus();
 }
 function sync(){
  items.forEach((b,i)=>b.setAttribute('aria-checked',String(selected.has(i))));
 }
 const items=options.map((option,i)=>{
  const b=btn(option,()=>{
   if(multi||single){
    if(single)selected.clear();
    if(selected.has(i))selected.delete(i);else selected.add(i);
    sync();say([...selected].map(j=>options[j]).join(' · ')||'未选择');
   }else{selected.clear();selected.add(i);sync();say('已选择 · '+option)}
   if(has('token')||single)trigger.textContent=option;
   if(!multi)close();
  },menu);
  b.setAttribute('role',multi?'menuitemcheckbox':single?'menuitemradio':'menuitem');
  b.tabIndex=-1;
  b.onkeydown=e=>{
   const next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1};
   if(e.key in next){e.preventDefault();items[next[e.key]].focus()}
  };
  return b;
 });
 sync();
 const disabled=btn('不可用',()=>{},menu);disabled.disabled=true;disabled.setAttribute('role','menuitem');
 trigger.onkeydown=e=>{
  if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();open(e.key==='ArrowUp'?items.length-1:0)}
 };
 anchor.onkeydown=e=>{if(e.key==='Escape')close()};
 anchor.onfocusout=e=>{if(!anchor.contains(e.relatedTarget))close(false)};
 document.addEventListener('pointerdown',e=>{if(!anchor.contains(e.target))close(false)});
 if(hover){
  anchor.onpointerenter=e=>{if(e.pointerType==='mouse')open(0,false)};
  anchor.onpointerleave=()=>{if(!anchor.contains(document.activeElement))close(false)};
 }
}
function selectExample(){
 const mobile=key==='SelectMobile',multiple=has('multiple')||has('checkbox'),search=key==='SearchSelect'||mobile||has('search');
 const labels=has('flag')?['🇸🇬 Singapore','🇯🇵 Japan','🇫🇷 France']:has('language')?['简体中文','English','Deutsch','العربية']:has('large')||has('long')?Array.from({length:1000},(_,i)=>'Market '+(i+1)):data;
 const holder=el('div','');holder.className='picker';
 const selected=new Set();
 const start=has('icon')?'◈ 选择资产':has('token')?'₿ BTC':has('language')?'Language':has('text')?'交易市场':'选择交易对';
 const trigger=btn(start+'  ▾',open,holder);
 trigger.disabled=has('disabled');trigger.setAttribute('aria-expanded','false');
 const list=el(mobile?'dialog':'div','',holder);list.className=mobile?'sheet':'menu';list.hidden=true;
 let field;
 function update(){trigger.textContent=([...selected].join('、')||start)+'  ▾';say([...selected].join('、'))}
 function close(){if(mobile&&list.open)list.close();list.hidden=true;trigger.setAttribute('aria-expanded','false')}
 function open(){
  if(!list.hidden){close();return}
  list.hidden=false;list.replaceChildren();trigger.setAttribute('aria-expanded','true');
  if(mobile){list.showModal();btn('关闭',close,list);list.onclose=close}
  if(search){field=input('search',has('custom-search')?'代码或别名':'搜索',list);if(has('no-results'))field.value='XYZ';field.focus()}
  const options=el('div','',list);options.className='options';
  function filter(){
   options.replaceChildren();
   const q=field?.value.toLowerCase()||'';
   const items=labels.filter(x=>x.toLowerCase().includes(q)||(has('custom-search')&&x===data[0]&&'比特币'.includes(q)));
   if(!items.length)el('p','没有匹配项',options);
   for(const [i,x] of items.entries()){
    if(has('group')&&(i===0||i===2))el('small',i?'其他':'热门',options);
    const option=btn((selected.has(x)?'✓ ':'')+x,()=>{
     if(!multiple)selected.clear();
     if(selected.has(x))selected.delete(x);else selected.add(x);
     update();if(!multiple){close();trigger.focus()}else filter();
    },options);
    option.setAttribute('aria-pressed',selected.has(x));
   }
  }
  if(field)field.oninput=filter;filter();
  if(!field)options.querySelector('button')?.focus();
 }
 holder.onkeydown=e=>{
  const buttons=[...list.querySelectorAll('.options button')];
  if(e.key==='Escape'){close();trigger.focus()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();buttons[Math.max(0,buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1))]?.focus()}
 };
 document.addEventListener('pointerdown',e=>{if(!holder.contains(e.target))close()});
 if(has('controlled'))btn('选中 ETH',()=>{selected.clear();selected.add(data[1]);update();close()});
 if(has('sizes'))choices(['小','中','大'],i=>trigger.style.height=[34,44,54][i]+'px');
 if(has('states'))btn('切换禁用',()=>trigger.disabled=!trigger.disabled);
 if(has('trigger'))trigger.onmouseenter=()=>{if(list.hidden)open()};
 if(has('custom-styles'))trigger.className='soft';
 if(has('active')||has('no-results'))open();
}
function sliders(){
 const many=has('multiple')||has('range');
 const fields=[];
 function update(){
  const values=fields.map(s=>+s.value);
  say((has('event')?'input · ':'')+values.sort((a,b)=>a-b).join(' – ')+'%');
 }
 for(let i=0;i<(many?2:1);i++){
  const s=slider(0,100,i?75:25,update,'比例 '+(i+1));fields.push(s);
  if(has('hover'))s.onpointermove=()=>s.title=s.value+'%';
  if(has('event'))s.onchange=()=>say('change · '+s.value+'%');
 }
 if(has('controlled'))btn('重置到 50%',()=>{fields[0].value=50;update()});
 if(has('display-modes')||has('mark')&&!has('without')||has('compatibility'))choices(['0%','25%','50%','75%','100%'],i=>{fields[0].value=25*i;update()});
 update();
}
function overlays(){
 const drawer=key==='Drawer';
 function open(title,i){
  const box=document.querySelector('dialog');
  box.replaceChildren();box.className=drawer?'drawer':'';
  if(has('size'))box.style.width=[280,420,620][i]+'px';
  if(has('title'))el('small','ACCOUNT / 01',box);
  el('h3',title,box);el('p','修改后将用于当前设备的行情展示。',box);
  if(!has('hidden-footer')){
   btn('取消',()=>box.close(),box);
   btn('确定',()=>{box.close();say('偏好已保存')},box).className='main';
  }else btn('关闭抽屉',()=>box.close(),box);
  if(has('nested'))btn('二级设置',()=>modal('显示精度','跟随交易对精度',el('dialog','',box)),box);
  box.showModal();
 }
 const labels=has('size')?['小','标准','大']:has('types')?['偏好设置','风险提示','切换账户']:[drawer?'打开抽屉':'打开对话框'];
 labels.forEach((text,i)=>btn(text,()=>open(text,i)));
}
function floating(){
 const confirm=key==='Popconfirm';
 const labels=has('placement')?['top','right','bottom','left']:has('multiple')?['买入','卖出','持仓']:has('types')?['删除','保存']:['查看说明'];
 for(const side of labels){
  const control=btn(confirm&&!has('placement')&&labels.length===1?'删除记录':side,()=>box.togglePopover());
  const box=el('div','');box.popover='auto';box.className='bubble';
  if(has('primary'))control.className='main';
  const copy=confirm?'确定要执行此操作吗？':has('long')?'可用余额不包含冻结资产。挂单撤销后，冻结金额会释放到可用余额。':'按最新成交价折算';
  el('span',copy,box);
  if(has('custom-content'))input('text','备注',box);
  if(confirm){
   btn('取消',()=>box.hidePopover(),box);
   btn('确认',()=>{say('操作已确认');box.hidePopover()},box).className='main';
  }
  box.onbeforetoggle=e=>{if(e.newState==='open')requestAnimationFrame(()=>{
   const r=control.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
   const x=side==='right'?r.right+6:side==='left'?r.left-w-6:r.left+(r.width-w)/2;
   const y=side==='bottom'?r.bottom+6:side==='top'||labels.length===1?r.top-h-6:r.top+(r.height-h)/2;
   box.style.left=Math.max(4,Math.min(innerWidth-w-4,x))+'px';
   box.style.top=Math.max(4,Math.min(innerHeight-h-4,y))+'px';
  })};
  if((key==='Tooltip'&&!has('click'))||has('hover')){
   control.onclick=()=>box.showPopover();
   control.onfocus=control.onmouseenter=()=>box.showPopover();
   control.onblur=control.onmouseleave=()=>box.hidePopover();
  }
 }
}
function carousel(){
 const slides=[['01','现货行情'],['02','账户安全'],['03','交易策略']];
 const card=el('div','');card.className='slide';
 let index=0,timer;
 const show=n=>{
  index=(n+slides.length)%slides.length;card.replaceChildren();
  el('small',slides[index][0]+' / 03',card);el('h2',slides[index][1],card);
  card.style.background=['var(--soft)','var(--color-bg6)','var(--color-bg5)'][index];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{transform:has('vertical')?'translateY(15px)':'translateX(15px)',opacity:.4},{}],230);
  if(has('inside'))slides.forEach((s,i)=>btn(i===index?'●':'○',()=>show(i),card));
 };
 show(0);
 if(has('single'))return;
 const prev=btn(has('vertical')?'↑':'←',()=>show(index-1)),next=btn(has('vertical')?'↓':'→',()=>show(index+1));
 if(has('arrow'))prev.disabled=true;
 if(has('autoplay')){
  const pause=btn('播放',()=>{if(timer){clearInterval(timer);timer=null;pause.textContent='播放'}else{timer=setInterval(()=>show(index+1),2400);pause.textContent='暂停'}});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pause.click();
 }
 let start;card.onpointerdown=e=>{start=e.clientX;card.setPointerCapture(e.pointerId)};
 card.onpointerup=e=>{if(Math.abs(e.clientX-start)>30)show(index+(e.clientX<start?1:-1))};
}
function pagination(){
 let page=has('last')?20:has('first')?1:has('threshold')?6:3;
 const row=el('div','');row.className='row';
 function draw(){
  row.replaceChildren();
  btn(has('text')?'上一页':'‹',()=>{page--;draw()},row).disabled=page===1;
  if(has('simple')||has('text'))el('span',page+(has('unknown')?'':' / 20'),row);
  else for(let i=Math.max(1,page-2);i<=Math.min(20,page+2);i++)btn(i,()=>{page=i;draw()},row).setAttribute('aria-pressed',i===page);
  btn(has('text')?'下一页':'›',()=>{page++;draw()},row).disabled=page===20;
  if(has('directions'))row.dir='rtl';
 }
 draw();
 if(has('page-size'))choices(['10 条','20 条','50 条'],(_,x)=>{page=1;draw();say(x+' / 页')});
}
function feedbackDemo(){
 const toast=key==='Toast';
 const box=el('div','');let timer;
 function draw(i,name){
  clearTimeout(timer);box.replaceChildren();box.className='notice tone'+i;
  el('strong',name,box);
  if(!toast||has('description'))el('span',['偏好已保存','请核对网络','请求失败，请重试'][i],box);
  if(has('action'))btn('撤销',()=>{box.replaceChildren();box.className='';say('已撤销')},box);
  if(has('radius'))box.style.borderRadius='28px';
  if(has('sizes'))box.style.padding=[8,14,20][i]+'px';
  btn('×',()=>{box.replaceChildren();box.className=''},box).ariaLabel='关闭提示';
  if(toast)timer=setTimeout(()=>{box.className='';box.replaceChildren()},3500);
 }
 const controls=choices(has('sizes')?['小','标准','大']:['成功','警告','错误'],draw);
 if(!toast)controls[0].click();
}
function buttons(){
 const tag=key==='Tag',badge=key==='Badge';
 const labels=has('size')?['小','标准','大']:has('trade')?['买入','卖出']:badge?['消息','提醒','更新']:tag?['现货','合约','跟单']:['确认','取消','了解更多'];
 labels.forEach((label,i)=>{
  const b=btn((has('icon')?'◆  ':'')+label+(has('interactive')?' ×':''),()=>{
   if(has('interactive'))b.remove();
   else if(badge){b.querySelector('sup')?.remove();say('标为已读')}
   else if(tag)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
   else{b.disabled=true;b.textContent='处理中…';setTimeout(()=>{b.disabled=false;b.textContent=label;say(label+' · 完成')},700)}
  });
  if(tag)b.className='tag';
  if(badge){const count=el('sup',[2,9,'99+'][i],b);if(has('corner'))count.className='corner'}
  if(has('size'))b.style.padding=[5,10,14][i]+'px '+[10,16,22][i]+'px';
  if(has('trade'))b.style.background=i?'var(--color-trade-down)':'var(--color-trade-up)';
  else if(has('colors'))b.style.background=['var(--soft)','var(--color-bg6)','var(--color-bg5)'][i];
  else if(!tag&&!badge&&!i)b.className='main';
  if(has('text')||has('link')||i===2&&!tag&&!badge)b.className='link';
  if(has('web')&&i===0)b.style.width='100%';
 });
}
function navigation(){
 const trail=key==='Breadcrumb';
 const labels=trail?['首页','资产','资金记录']:has('overflow')?['全部','现货','合约','跟单','理财','借贷','活动','奖励']:['概览','订单','历史记录'];
 const buttons=choices(labels,(i,t)=>say(t+' · '+(i+1)));
 buttons.forEach((b,i)=>{
  if(trail||has('text')||has('playground'))b.className='link';
  if(trail&&i)b.before(document.createTextNode(has('type')?'/':'›'));
  if(has('size'))b.style.fontSize=has('small')?'12px':[12,14,16][i]+'px';
  if(has('square'))b.style.borderRadius='0';
  if(has('capsule'))b.style.borderRadius='22px';
  if(has('fixed'))b.style.width='96px';
  if(has('status')&&i===2)b.disabled=true;
 });
 if(has('overflow'))buttons[0].parentElement.className='overflow';
 buttons[0].click();
}
function metrics(){
 const steps=key==='ProgressStep',vs=key==='ProgressVS';
 const bar=el('div','');bar.className='meter';const fill=el('div','',bar);
 if(vs){bar.style.background='var(--color-trade-down)';fill.style.background='var(--color-trade-up)'}
 function set(n){fill.style.width=n+'%';say(steps?['创建','确认','完成'][n/50]:vs?n+'% / '+(100-n)+'%':n+'%')}
 if(steps)choices(['创建','确认','完成'],i=>set(i*50));else slider(0,100,60,set);
 set(steps?0:60);
}
function misc(){
 if(key==='List'||key==='ScrollArea'){
  const list=el('div','');list.className='list';list.tabIndex=0;
  for(let i=0;i<(key==='List'?4:40);i++){
   const row=el('div','',list);
   if(!has('without-left'))el('b',data[i%5],row);
   if(!has('without-right'))btn('第 '+(i+1)+' 项  ›',()=>say(data[i%5]),row);
  }
 }else if(key==='Upload'){
  const f=input('file','上传文件');f.multiple=has('interactive');f.accept=has('type')?'image/*':'';
  f.onchange=()=>say(Array.from(f.files,x=>x.name+' · '+x.size+' B').join('、')||'未选择');
  if(has('state'))hint('上传失败，请重新选择文件');
  btn('清空',()=>{f.value='';say('已清空')});
 }else if(key==='Spin'){
  if(has('dark'))document.body.style.background='#171820';
  for(const size of has('general')?[18,28,40]:[32]){
   const ring=el('div','');ring.className='spin';ring.style.width=size+'px';ring.setAttribute('aria-label','加载中');
  }
  if(has('global'))hint('正在加载页面…');
 }else if(key==='Collapsible'){
  const d=el('details','');d.open=has('open');el('summary','手续费明细',d);el('p','网络费用　0.0004 ETH',d);
  if(has('custom'))btn('查看计费规则',()=>say('以网络实际费用为准'),d);
 }else if(key==='Empty'){
  hint(has('size')?'暂无记录':'没有符合条件的订单');btn('重置筛选',()=>say('筛选条件已清空'));
 }else if(key==='Icons'){
  for(const [name,path] of Object.entries(window.mokaIcons).slice(0,24)){
   const b=btn('',()=>say(name));b.ariaLabel=name;
   b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="'+path+'"/></svg>';
  }
 }else if(key==='ThemeVariables'){
  const css=getComputedStyle(document.documentElement);
  const re=({colors:'color-p',typography:'font',spacing:'spacing','border-radius':'radius',shadows:'shadow',breakpoints:'breakpoint',animations:'duration','responsive-typography':'text'})[v];
  const vars=Array.from(css).filter(k=>k.startsWith('--'+(re||''))).sort().slice(0,12);
  for(const name of vars){
   const b=btn(name,()=>say(name+' · '+css.getPropertyValue(name)));if(name.includes('color'))b.style.borderBottom='8px solid var('+name+')';
  }
  const link=el('a','查看变量库 ↗');link.href='../library/';link.target='_blank';
 }
}
const families=[
 ['Table AdvancedTable',tableExample],['Checkbox Radio Switch',checks],['Search',v=>searchExample(main,v)],['Input',textFields],
 ['Calendar PureDateRange DatePicker',dateFields],['Select SelectMobile SearchSelect',selectExample],['DropdownMenu',dropdown],
 ['Slider',sliders],['Drawer Dialog',overlays],['Tooltip Popover Popconfirm',floating],
 ['Carousel',carousel],['Pagination',pagination],['Alert Toast',feedbackDemo],['Button Tag Badge',buttons],
 ['Tabs Breadcrumb',navigation],['Progress ProgressVS ProgressStep',metrics],
 ['List ScrollArea Upload Spin Collapsible Empty Icons ThemeVariables',misc]
];
const renderCase=families.find(([group])=>group.split(' ').includes(key))?.[1];
if(extra){webUsage(extra)}else if(renderCase){
 document.title=key+' · '+v;main.dataset.variant=v;
 renderCase(v);
}else hint('未找到示例，请返回目录重新选择。');
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.kind!=='moka-view')return;
 const root=document.documentElement;
 root.dataset.theme=e.data.theme==='dark'?'dark':'light';
 root.dataset.tradeColor=e.data.tradeColor==='red-green'?'red-green':'green-red';
 root.dir=e.data.direction==='rtl'?'rtl':'ltr';
});
if(key==='Search'&&parent!==window){
 const resize=new ResizeObserver(()=>{
  const pad=parseFloat(getComputedStyle(main.parentElement).paddingTop);
  const height=Math.ceil(main.offsetHeight+2*pad+2);
  parent.postMessage({kind:'moka-search-height',height},location.protocol==='file:'?'*':location.origin);
 });
 resize.observe(main);
}
