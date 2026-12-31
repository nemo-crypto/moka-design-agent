function searchExample(host,variant='playground'){
 const node=(parent,tag,cls,text='')=>{
  const item=document.createElement(tag);
  item.className=cls;item.textContent=text;parent.append(item);
  return item;
 };
 function card(title,description,layout){
  const panel=node(host,'div','search-card');
  node(panel,'div','search-title',title);
  node(panel,'div','search-description',description);
  return node(panel,'div','search-examples '+layout);
 }
 function field(parent,label,{line=false,size=48,state='Default',submit}={}){
  const item=node(parent,'div','search-item');
  if(label)node(item,'div','search-label',label);
  const box=node(item,'div','search-control'+(line?' is-line':''));
  box.dataset.size=size;
  box.dataset.state=state;
  box.innerHTML=mokaIcon('search');
  const input=node(box,'input','search-entry');
  input.type='search';input.placeholder='Search';input.autocomplete='off';
  input.setAttribute('aria-label',label||'Search');
  input.disabled=state==='Disable';
  if(state==='Error')input.setAttribute('aria-invalid','true');
  if(!input.disabled&&state!=='Default')input.value='Search';
  const clear=node(box,'button','search-clear');
  clear.type='button';clear.setAttribute('aria-label','清空搜索');
  clear.innerHTML='<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.3" fill="currentColor"/><path d="M7 7l6 6m0-6l-6 6" stroke="var(--color-bg1)" stroke-width="1.5" stroke-linecap="round"/></svg>';
  clear.onmousedown=e=>e.preventDefault();
  clear.onclick=()=>{
   input.value='';input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)submit?.(input.value);
  };
 }
 if(variant==='type'){
  const grid=card('Type','General 使用 Bg2 填充，Line 使用透明背景与 L1 描边','types');
  field(grid,'General · L 48px');field(grid,'Line · L 48px',{line:true});
 }else if(variant==='size'){
  const grid=card('Size','搜索框提供 S、M、L 三档尺寸，默认使用 L。','sizes');
  for(const [name,size] of [['S',32],['M',40],['L',48]]){
   field(grid,name+' · '+size+'px · Icon '+(size===48?20:16)+'px · BM '+(size===48?16:14),{size});
  }
 }else if(variant==='state'){
  const states=['Default','Inputting','Error','Filled','Disable'];
  for(const line of [false,true]){
   const grid=card((line?'Line':'General')+' States','依次展示默认、输入中、错误、已填写和禁用状态。','states');
   for(const state of states)field(grid,state,{line,state});
  }
 }else{
  const grid=card('Interactive Search','默认尺寸为 L / 48px；输入内容后按 Enter 触发 onSearch','playground');
  const prefix='Press Enter to search · Last query: ';
  field(grid,'',{submit:value=>result.textContent=prefix+(value||'Not searched yet')});
  const result=node(grid,'div','search-result',prefix+'Not searched yet');
  result.setAttribute('role','status');
 }
}

function createMokaDemos(root){
const demo=root.querySelector('#demo'), dlg=root.querySelector('dialog');
const $=selector=>demo.querySelector(selector)||root.querySelector(selector);
let timeout;
function feedback(text){$('#result').textContent=text}
function clear(){
 clearTimeout(timeout);
 $('#toast').textContent='';
 dlg.close();dlg.replaceChildren();dlg.className='';
 feedback('');demo.replaceChildren();
}
let active;
function draw(key){
 if(typeof key==='string') active=key;
 clear();
 demos[active]();
}
const demos={},notes={};
function register(key,note,run){demos[key]=run;notes[key]=note}
function html(s){demo.innerHTML=s}
function button(name,fn,target=demo){
 const el=document.createElement('button');el.type='button';el.textContent=name;el.onclick=event=>{
  // WebKit 点按按钮时可能仍聚焦其他控件，打开模态框前先确定返回点。
  if(['Dialog','Drawer','SelectMobile','Popconfirm'].includes(active)&&!dlg.contains(el)){
   el.focus({preventScroll:true});
  }
  fn(event);
 };target.append(el);return el;
}
function choices(labels,onPick){
 const nodes=labels.map((label,i)=>button(label,()=>{nodes.forEach((n,j)=>n.setAttribute('aria-pressed',j===i));onPick(label,i)}));
 nodes[0].click();
}
const pairs=['BTC/USDT','ETH/USDT','SOL/USDT','BTC/USDC'];
function virtualRows(back){
 html('<div tabindex="0" class="mk-window" role="table" aria-rowcount="10000" aria-label="万行数据"><div role="rowgroup"></div></div>');
 const viewport=$('.mk-window'),body=viewport.firstElementChild;
 const total=10000,offset=[0];
 for(let i=0;i<total;i++)offset.push(offset[i]+(i%5===0?72:48));
 body.style.height=offset[total]+'px';
 let previous=-1;
 function scroll(){
  let low=0,high=total;
  while(low+1<high){
   const mid=(low+high)>>1;
   if(offset[mid]<=viewport.scrollTop)low=mid;else high=mid;
  }
  const first=Math.max(0,low-3);
  if(first===previous)return;
  previous=first;
  const rows=document.createDocumentFragment();
  for(let i=first;i<Math.min(total,first+14);i++){
   const row=document.createElement('div');
   row.setAttribute('role','row');row.setAttribute('aria-rowindex',i+1);
   row.style.top=offset[i]+'px';row.style.height=(offset[i+1]-offset[i])+'px';
   for(const text of [i+1,pairs[i%4],(i+1)*31%71]){
    const cell=document.createElement('span');cell.setAttribute('role','cell');cell.textContent=text;row.append(cell);
   }
   rows.append(row);
  }
  body.replaceChildren(rows);
 }
 viewport.onscroll=scroll;scroll();
 button('定位末项',()=>{viewport.scrollTop=viewport.scrollHeight;scroll()});
 button('返回分页',back);
 feedback('共 10,000 条模拟记录，仅渲染当前窗口及相邻行');
}
function rows(advanced){
 let asc=false,page=0,showPair=true,colWidth=110;
 const selected=new Set();
 let undoMarks=[];
 const data=Array.from({length:advanced?25:4},(_,i)=>[i+1,pairs[i%4],(i+1)*31%71]);
 function paint(){
  html('<div class="scroll"><table><thead><tr><th>订单</th><th>交易对</th><th><button>金额 '+(asc?'↑':'↓')+'</button></th></tr></thead><tbody></tbody></table></div>');
  $('th:last-child').setAttribute('aria-sort',asc?'ascending':'descending');
  $('.scroll').tabIndex=0;
  $('#demo button').onclick=()=>{asc=!asc;page=0;paint();$('th button').focus()};
  data.sort((a,b)=>asc?a[2]-b[2]:b[2]-a[2]);
  for(const row of data.slice(page*10,page*10+10)){
   const tr=$('tbody').insertRow();row.forEach(x=>tr.insertCell().textContent=x);
  }
  const foot=$('table').createTFoot().insertRow();
  foot.insertCell().textContent='本页合计';
  foot.insertCell().textContent=data.slice(page*10,page*10+10).reduce((sum,r)=>sum+r[2],0).toFixed(2);
  foot.cells[0].colSpan=showPair?2:1;
  if(!showPair)demo.querySelectorAll('tr>*:nth-child(2):not(tfoot *)').forEach(el=>el.hidden=true);
  if(advanced){
   for(const tr of demo.querySelectorAll('tbody tr')){
    const id=tr.cells[0].textContent;tr.dataset.order=id;
    const check=document.createElement('input');
    check.type='checkbox';check.checked=selected.has(id);
    check.setAttribute('aria-label','选择订单 '+id);
    check.onchange=()=>{if(check.checked)selected.add(id);else selected.delete(id);feedback('已选 '+selected.size+' 笔')};
    tr.cells[0].prepend(check);
   }
   button('上一页',()=>{page--;paint()}).disabled=!page;
   button('下一页',()=>{page++;paint()}).disabled=page===2;
   button(showPair?'隐藏交易对':'显示交易对',()=>{showPair=!showPair;paint()});
   const width=document.createElement('input');
   width.type='range';width.min=90;width.max=280;width.value=colWidth;width.setAttribute('aria-label','金额列宽');
   demo.append(width);
   width.oninput=()=>{colWidth=width.valueAsNumber;$('thead th:last-child').style.minWidth=colWidth+'px'};
   width.oninput();
   button('万行滚动',()=>virtualRows(paint));
   button('编辑金额',()=>{
    for(const tr of $('tbody').rows){
     const id=Number(tr.dataset.order),field=document.createElement('input');
     const target=data.find(v=>v[0]===id);
     field.type='number';field.min=0;field.step='0.01';field.required=true;
     field.setAttribute('aria-label','金额 '+id);field.value=target[2];
     field.onchange=()=>{
      if(!field.checkValidity()){field.reportValidity();return}
      target[2]=field.valueAsNumber;paint();
     };
     tr.cells[2].replaceChildren(field);
    }
   });
   button('批量标记',()=>{
    if(!selected.size){feedback('请先选择订单');return}
    undoMarks=data.filter(item=>!item.marked&&selected.has(String(item[0])));
    for(const item of undoMarks)item.marked=true;
    selected.clear();paint();feedback('已标记 '+data.filter(r=>r.marked).length+' 笔');
   });
   for(const tr of $('tbody').rows){
    if(data.find(r=>r[0]===Number(tr.dataset.order))?.marked){
     const badge=document.createElement('strong');badge.textContent=' 已标记';
     tr.cells[0].append(badge);
     tr.querySelector('input').setAttribute('aria-label','选择订单 '+tr.dataset.order+'，已标记');
    }
   }
   if(undoMarks.length)button('撤销标记',()=>{
    for(const item of undoMarks)item.marked=false;
    undoMarks=[];paint();feedback('已撤销本次标记');
   });
   const grip=$('thead th:last-child');
   grip.style.cursor='ew-resize';
   grip.style.touchAction='pan-y';
   grip.onpointerdown=e=>{
    if(e.target!==grip||e.button!==0||!e.isPrimary||grip.onpointermove)return;
    const x=e.clientX,initial=colWidth;grip.setPointerCapture(e.pointerId);
    grip.onpointermove=ev=>{if(ev.pointerId!==e.pointerId)return;width.value=initial+(ev.clientX-x)*(getComputedStyle(grip).direction==='rtl'?-1:1);width.oninput()};
    grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=ev=>{
     if(ev.pointerId!==e.pointerId)return;
     if(ev.type!=='pointerup'){width.value=initial;width.oninput()}
     grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null;
     if(grip.hasPointerCapture(e.pointerId))grip.releasePointerCapture(e.pointerId);
    };
   };
   button('模拟异步翻页',()=>{
    const token=$('table');feedback('加载中');
    setTimeout(()=>{if(token.isConnected){page=(page+1)%3;paint()}},400);
   });
   button('清空选择',()=>{selected.clear();paint()});
   feedback('第 '+(page+1)+' / 3 页 · 共 25 笔 · 已选 '+selected.size+' 笔');
  }
 }
 paint();
}
register('AdvancedTable','点击金额切换全量排序。翻页到末页，验证剩余行数和固定表头。',()=>rows(true));
register('Table','点击列头按数值排序，检查交易对与订单号随整行移动。',()=>rows(false));
register('Pagination','调整每页数量，跳页时自动限制范围。',()=>{
 html('<label>每页<select><option>10</option><option>20</option><option>50</option></select></label><label>页码<input type="number" min="1" value="1"></label>');
 const size=$('#demo select'),page=$('#demo input');
 const prev=button('上一页',()=>show(-1)),next=button('下一页',()=>show(1));
 function show(delta=0){
  const count=+size.value,max=Math.ceil(33/count);
  const n=Math.min(max,Math.max(1,(Math.trunc(page.valueAsNumber)||1)+delta));
  page.max=max;page.value=n;prev.disabled=n===1;next.disabled=n===max;
  feedback('第 '+n+' / '+max+' 页 · '+Math.min(count,33-(n-1)*count)+' 条');
 }
 size.onchange=()=>{page.value=1;show()};page.onchange=()=>show();show();
});
register('Calendar','原生日历限制可选月份，检查起止日期。',()=>{
 html('<label>结算日<input type="date" min="2026-12-01" max="2026-12-31" value="2026-12-18"></label>');
 $('#demo input').onchange=e=>feedback(e.target.validity.valid?e.target.value:'请选择 12 月内日期');
});
function range(){
 html('<label>开始<input type="date" id="from"></label><label>结束<input type="date" id="to"></label>');
 function update(){const a=$('#from').value,b=$('#to').value;feedback(!a||!b?'请选择完整日期':a>b?'结束日不能早于开始日':a+' 至 '+b)}
 demo.querySelectorAll('input').forEach(el=>el.onchange=update);
 const zone=document.createElement('select');zone.setAttribute('aria-label','快捷日期时区');
 for(const z of ['UTC','Asia/Shanghai','America/New_York'])zone.add(new Option(z,z));
 demo.append(zone);
 button('最近七天',()=>{
  const date=new Date().toLocaleDateString('sv-SE',{timeZone:zone.value});
  const end=new Date(date+'T12:00:00'),start=new Date(end);start.setDate(end.getDate()-6);
  for(const [id,d] of [['#from',start],['#to',end]])$(id).value=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  update();
 });
 button('清除',()=>{$('#from').value=$('#to').value='';update();$('#from').focus()});
}
register('PureDateRange','比较起止顺序，允许同一天，清除后回到未选择。',range);
register('DatePicker','切换单日和范围，避免带入旧查询条件。',()=>{
 button('单日',()=>{demos.Calendar();button('返回',draw)});
 button('日期范围',()=>{range();button('返回',draw)});
});
register('Slider','设置区间，支持键盘步进和数字联动。',()=>{
 html(['下限','上限'].map((name,i)=>'<label>'+name+'<input type="range" min="0" max="100" step="5" value="'+(i?75:25)+'"></label><input aria-label="'+name+'数值" type="number" min="0" max="100" step="5">').join(''));
 const [a,x,b,y]=demo.querySelectorAll('input');
 function sync(which){
  if(+a.value>+b.value){if(which===a)a.value=b.value;else b.value=a.value}
  x.value=a.value;y.value=b.value;feedback(a.value+'% – '+b.value+'%');
 }
 for(const [slider,field] of [[a,x],[b,y]]){
  slider.oninput=()=>sync(slider);
  field.onchange=()=>{if(field.value)slider.value=field.value;sync(slider)};
 }
 sync();
});
register('ProgressVS','拖动查看多空比例，合计始终为 100%。',()=>{
 html('<input type="range" aria-label="多方比例" value="60"><div style="height:12px;width:100%" id="vs"></div>');
 const el=$('#demo input');el.oninput=()=>{
  $('#vs').style.background='linear-gradient(to right,var(--up) '+el.value+'%,var(--down) '+el.value+'%)';
  feedback('多 '+el.value+'% / 空 '+(100-el.value)+'%');
 };el.oninput();
});
function progress(step){
 let n=0;html('<progress aria-label="进度" max="3"></progress>');
 const b=button('推进',()=>{n++;update()});
 function update(){$('progress').value=n;b.disabled=n===3;feedback(step?['准备资料','提交','审核中','审核完成'][n]:Math.round(n*100/3)+'%')}
 update();
}
register('Progress','模拟任务完成后禁用推进。',()=>progress(false));
register('ProgressStep','展示身份审核阶段，检查当前步骤。',()=>progress(true));
function searchSelect(){
 html('<label>交易对<input type="search" placeholder="输入 BTC"></label><div id="matches"></div>');
 const input=$('#demo input'),matches=$('#matches');
 function update(){
  const items=pairs.filter(x=>x.includes(input.value.trim().toUpperCase()));
  matches.replaceChildren();feedback(items.length?'匹配 '+items.length+' 项':'暂无结果');
  for(const x of items){
   const b=button(x,()=>{input.value=x;matches.replaceChildren();input.focus();feedback('已选择 '+x)},matches);
   b.onkeydown=e=>{
    if(e.key==='Escape'){matches.replaceChildren();input.focus()}
    else moveFocus(e,[...matches.children],items.indexOf(x),true);
   };
  }
 }
 let epoch=0;
 function cancel(){epoch++;clearTimeout(timeout)}
 input.oncompositionstart=cancel;
 input.oninput=e=>{
  cancel();
  matches.replaceChildren();
  if(e.isComposing)return;
  const request=epoch,query=input.value;
  timeout=setTimeout(()=>{
   // 故意让短查询较慢，验证旧响应不会覆盖新结果。
   setTimeout(()=>{
    if(matches.isConnected&&request===epoch&&input.value===query)update();
   },query.length===1?320:30);
  },180);
 };
 input.oncompositionend=()=>input.oninput({isComposing:false});
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='ArrowDown'){e.preventDefault();cancel();update();matches.firstElementChild?.focus()}
  if(e.key==='Escape'){cancel();matches.replaceChildren()}
 };
 update();
}
register('Search','按 Enter 提交搜索，输入时可清空，最近一次提交的关键词显示在下方。',()=>searchExample(demo));
register('SearchSelect','搜索后点击选择，核对输入框回填。',searchSelect);
register('Select','分组选择计价币，禁用不可用选项。',()=>{
 html('<select aria-label="交易对"><optgroup label="USDT"><option>BTC/USDT</option><option>ETH/USDT</option></optgroup><optgroup label="USDC"><option>BTC/USDC</option><option disabled>SOL/USDC</option></optgroup></select>');
 const select=$('#demo select');
 select.onchange=()=>feedback([...select.selectedOptions].map(o=>o.value).join(' / ')||'未选择');
 button('单选 / 多选',()=>{select.multiple=!select.multiple;select.onchange()});
});
register('SelectMobile','在底部选单暂选，确认后回填，取消时保留当前选择。',()=>{
 const field=document.createElement('select')
 field.dataset.sheet='';field.dataset.placeholder='选择交易对'
 field.setAttribute('aria-label','选择交易对')
 pairs.forEach(x=>field.add(new Option(x,x)))
 field.selectedIndex=-1
 field.onchange=()=>feedback(field.value)
 demo.append(field)
});
register('Input','模拟六位验证码。仅校验格式，不发送短信。',()=>{
 html('<label>验证码<input inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="code-hint"></label><span id="code-hint">请输入六位数字</span>');
 button('清空',()=>{const input=$('#demo input');input.value='';input.removeAttribute('aria-invalid');input.focus();feedback('')});
 $('#demo input').oninput=e=>{const ok=/^\d{6}$/.test(e.target.value);e.target.setAttribute('aria-invalid',!ok);feedback(ok?'格式正确':'请输入六位数字')};
});
register('Checkbox','两项协议全部勾选后才可继续。',()=>{
 html('<label><input type="checkbox">用户协议</label><label><input type="checkbox">风险说明</label>');
 const b=button('继续',()=>feedback('已确认'));b.disabled=true;
 demo.querySelectorAll('input').forEach(el=>el.onchange=()=>{b.disabled=!!$('#demo input:not(:checked)');feedback('')});
});
register('Radio','验证组内互斥和不可用渠道。',()=>{
 html(['邮箱','短信','语音'].map((x,i)=>'<label><input name="channel" type="radio" '+(i===2?'disabled':'')+'>'+x+'</label>').join(''));
 demo.querySelectorAll('input').forEach(el=>el.onchange=()=>feedback(el.parentNode.textContent));
});
register('Switch','切换通知偏好，仅影响本地演示。',()=>{
 const b=button('成交通知 · 关',()=>{const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v);b.textContent='成交通知 · '+(v?'开':'关')});
 b.setAttribute('role','switch');b.setAttribute('aria-checked','false');
});
register('Upload','选择或拖入多张 PNG、JPEG，每张上限 2 MiB。仅本地校验，进度为模拟。',()=>{
 html('<label>拖入或选择图片<input type="file" multiple accept="image/png,image/jpeg"></label><div class="files"></div>');
 const zone=$('#demo label'),files=$('.files');
 function add(list){
  for(const file of [...list].slice(0,10)){
   const row=document.createElement('div');
   const id=JSON.stringify([file.name,file.size,file.lastModified]);
   if([...files.children].some(el=>el.dataset.id===id)){
    row.textContent=file.name+' 已添加';files.append(row);continue;
   }
   row.dataset.id=id;
   const error=!file.size?'空文件':!['image/jpeg','image/png'].includes(file.type)?'格式不支持':file.size>2097152?'超过 2 MiB':'';
   row.textContent=file.name+' '+error;
   files.append(row);
   if(!error){
    const img=new Image();img.alt='预览';img.width=60;
    const url=URL.createObjectURL(file);
    row.append(img);
    const bar=document.createElement('progress');bar.max=100;bar.value=0;bar.setAttribute('aria-label','模拟进度');row.append(bar);
    const play=button('开始',()=>{
     timerVersion++;
     if(play.textContent==='暂停'){play.textContent='继续';return}
     if(bar.value===100){bar.value=0;bar.dataset.offset=0}
     play.textContent='暂停';
     const chunk=65536;
     async function tick(){
      if(!row.isConnected||play.textContent!=='暂停')return;
      const start=Number(bar.dataset.offset||0);
      const end=Math.min(start+chunk,file.size);
      const version=timerVersion;
      try{await file.slice(start,end).arrayBuffer()}
      catch{play.textContent='继续';feedback('读取失败，点击继续重试');return}
      if(version!==timerVersion||!row.isConnected||play.textContent!=='暂停')return;
      bar.dataset.offset=end;
      bar.value=end===file.size?100:100*end/file.size;
      if(bar.value===100)play.textContent='重试';
      else timer=setTimeout(tick,100);
     }
     clearTimeout(timer);tick();
    },row);
    let timer,timerVersion=0;
    play.disabled=true;
    img.onload=()=>{URL.revokeObjectURL(url);play.disabled=false};
    img.onerror=()=>{
     URL.revokeObjectURL(url);img.remove();bar.remove();play.remove();
     delete row.dataset.id;
     row.append('图片损坏或无法解码，请重新选择');
     if(row.isConnected)feedback('图片解码失败');
    };
    img.src=url;
   }
   button('移除',()=>row.remove(),row);
  }
  feedback(list.length>10?'本次仅处理前 10 项':'仅本地预览');
 }
 const input=$('#demo input');input.onchange=()=>{add(input.files);input.value=''};
 zone.ondragover=e=>e.preventDefault();zone.ondrop=e=>{e.preventDefault();add(e.dataTransfer.files)};
});
register('Dialog','测试确认、取消、Esc 和焦点返回。',()=>button('查看确认',()=>{
 dlg.innerHTML='<h2>确认更新提醒？</h2>';
 button('取消',()=>dlg.close(),dlg);button('确认',()=>{feedback('已更新');dlg.close()},dlg);
 button('查看说明',e=>{
  const sub=document.createElement('dialog');sub.setAttribute('aria-label','说明');
  const origin=e.currentTarget;origin.focus();sub.textContent='仅用于当前示例。';dlg.append(sub);
  button('返回确认',()=>sub.close(),sub);
  sub.onclose=()=>{sub.remove();origin.focus()};sub.showModal();
 },dlg);
 dlg.showModal();
}));
register('Drawer','在侧栏筛选订单，点击应用后回填。',()=>button('筛选订单',()=>{
 dlg.className='drawer';dlg.innerHTML='<h2>订单状态</h2><select aria-label="状态"><option>已完成</option><option>已取消</option></select>';
 button('关闭',()=>dlg.close(),dlg);button('应用',()=>{feedback($('dialog select').value);dlg.close()},dlg);dlg.showModal();
}));
register('Popconfirm','二次确认，取消不改变数据。',()=>{
 if(!('showPopover' in HTMLElement.prototype)){
  button('移除自选',()=>{
   dlg.textContent='确认移除？';
   button('取消',()=>dlg.close(),dlg);
   button('移除',()=>{dlg.close();feedback('已移除');$('#demo button').disabled=true},dlg);
   dlg.showModal();
  });return;
 }
 const b=button('移除自选',()=>$('#confirmBox').showPopover());
 const box=document.createElement('div');box.popover='auto';box.id='confirmBox';box.textContent='确认移除？';demo.append(box);
 button('取消',()=>box.hidePopover(),box);button('移除',()=>{box.hidePopover();b.disabled=true;feedback('已移除')},box);
});
register('Popover','点击打开费用说明，点击外部关闭。',()=>html(!('showPopover' in HTMLElement.prototype)?'<details><summary>费用说明</summary>示例费率 0.1%，仅供演示。</details>':'<button popovertarget="fee">费用说明</button><div id="fee" popover>示例费率 0.1%，仅供演示。</div>'));
register('Tooltip','悬停或键盘聚焦显示说明，Esc 收起。',()=>{
 html('<button aria-describedby="hint">可用余额 ⓘ</button><span id="hint" role="tooltip" hidden>总额扣除冻结部分</span>');
 const b=$('#demo button');b.onclick=b.onfocus=b.onmouseenter=()=>$('#hint').hidden=false;
 b.onblur=()=>$('#hint').hidden=true;
 b.onmouseleave=()=>{if(!b.matches(':focus')&&matchMedia('(hover:hover)').matches)$('#hint').hidden=true};b.onkeydown=e=>{if(e.key==='Escape')$('#hint').hidden=true};
});
function moveFocus(event,items,index,vertical=false){
 const rtl=getComputedStyle(items[index]).direction==='rtl';
 const forward=vertical?'ArrowDown':rtl?'ArrowLeft':'ArrowRight';
 const back=vertical?'ArrowUp':rtl?'ArrowRight':'ArrowLeft';
 const next={Home:0,End:items.length-1,[forward]:(index+1)%items.length,[back]:(index+items.length-1)%items.length};
 if(!Object.hasOwn(next,event.key))return;
 event.preventDefault();
 items[next[event.key]].focus();
}
register('DropdownMenu','用上下键选择排序，Esc 取消，关闭后返回触发按钮。',()=>{
 const trigger=button('排序方式',()=>menu.hidden?open(0):close());
 trigger.setAttribute('aria-haspopup','menu');
 trigger.setAttribute('aria-expanded','false');
 trigger.setAttribute('aria-controls','sort-menu');
 const menu=document.createElement('div');
 menu.id='sort-menu';menu.hidden=true;menu.setAttribute('role','menu');menu.setAttribute('aria-label','排序方式');
 const wrap=document.createElement('div');wrap.className='sort-anchor';wrap.append(trigger,menu);demo.append(wrap);
 function close(restore=true){
  menu.hidden=true;trigger.setAttribute('aria-expanded','false');
  if(restore)trigger.focus();
 }
 function open(index){
  menu.hidden=false;trigger.setAttribute('aria-expanded','true');items[index].focus();
 }
 const items=['价格','涨幅','成交量'].map((name,i)=>{
  const item=button(name,()=>{feedback('按'+name+'排序');close()},menu);
  item.setAttribute('role','menuitem');item.tabIndex=-1;
  item.onkeydown=e=>e.key==='Escape'?close():moveFocus(e,items,i,true);
  return item;
 });
 trigger.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open(e.key==='ArrowDown'?0:items.length-1)}
  if(e.key==='Escape')close();
 };
 menu.onfocusout=e=>{
  if(e.relatedTarget!==trigger&&!menu.contains(e.relatedTarget))close(false);
 };
});
register('Tabs','用左右键、Home、End 切换订单列表，焦点与内容同步。',()=>{
 html('<div role="tablist" aria-label="订单分类"></div><div role="tabpanel" id="orders-panel" tabindex="0"></div>');
 const list=$('#demo [role=tablist]'),panel=$('#orders-panel');
 const content=['BTC · 等待成交','ETH · 已撤销','SOL · 成交 2 笔'];
 function select(i){
  items.forEach((item,j)=>{item.tabIndex=i===j?0:-1;item.setAttribute('aria-selected',i===j)});
  panel.setAttribute('aria-labelledby',items[i].id);panel.textContent=content[i];
 }
 const items=['当前订单','历史订单','成交记录'].map((name,i)=>{
  const tab=button(name,()=>select(i),list);
  tab.id='orders-tab-'+i;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panel.id);
  tab.onfocus=()=>select(i);tab.onkeydown=e=>moveFocus(e,items,i);
  return tab;
 });
 select(0);

});

register('Tag','多选过滤标签，再次点击取消。',()=>{
 ['现货','合约','自选'].forEach(x=>{const b=button(x,()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');feedback([...demo.querySelectorAll('[aria-pressed=true]')].map(el=>el.textContent).join(' / ')||'全部')});b.setAttribute('aria-pressed','false')});
});
register('Button','主操作、次操作、禁用和短时加载。',()=>{
 const b=button('保存',()=>{b.disabled=true;b.textContent='保存中';timeout=setTimeout(()=>{b.disabled=false;b.textContent='保存';feedback('已保存')},800)});
 b.className='primary';button('取消',draw);button('不可用',()=>{}).disabled=true;
});
register('Badge','点击清空未读数。',()=>{const b=button('通知 ● 12',()=>b.textContent='通知 · 已读')});
register('Alert','切换风险信息，避免仅用颜色表达状态。',()=>choices(['提示','警告','失败'],(_,i)=>feedback(['订单已创建','余额不足，请调整数量','网络中断，请重试'][i])));
register('Toast','同类提示去重，不同提示按顺序展示。',()=>{
 const queue=[],toast=$('#toast');
 function show(){
  toast.textContent=queue[0]||'';
  if(queue.length)timeout=setTimeout(()=>{queue.shift();show()},1800);
 }
 for(const text of ['偏好已保存','连接已恢复','提交未完成，请先查看处理记录'])button(text,()=>{
  if(queue.includes(text))return;
  if(text.startsWith('提交未完成'))queue.splice(Math.min(1,queue.length),0,text);
  else queue.push(text);
  queue.length=Math.min(queue.length,3);
  if(queue.length===1)show()
 });
});
register('Spin','开始加载后自动恢复。',()=>button('刷新数据',()=>{html('<progress aria-label="加载中"></progress>');timeout=setTimeout(()=>{draw();feedback('刷新完成')},1000)}));
register('Empty','区分首次访问、筛选无结果和加载失败。',()=>{
 const states=[['还没有内容','创建'],['没有匹配项','重置筛选'],['暂时无法获取数据','重试']];
 const cta=button('创建',()=>{html('');feedback('已恢复');demos.List()});
 choices(['初次访问','无结果','请求失败'],(_,i)=>{feedback(states[i][0]);cta.textContent=states[i][1]});
});
register('List','选择资产查看模拟持有量。',()=>['BTC','ETH','SOL'].forEach((x,i)=>button(x,()=>feedback((i+1)*2+' '+x))));
register('ScrollArea','切换方向后聚焦内容区，用方向键或触控滚动。短内容不占用额外高度。',()=>{
 const area=document.createElement('div');
 area.className='scroll mk-scroll';area.tabIndex=0;
 area.setAttribute('role','region');
 choices(['纵向','横向','双向','短内容'],(mode,i)=>{
  area.dataset.axis=['y','x','both','short'][i];
  area.setAttribute('aria-label',mode+'示例列表');
  const list=document.createElement('ol');
  for(let n=1;n<=(i===3?2:32);n++){
   const item=document.createElement('li');
   item.textContent='示例记录 '+n+' · '+pairs[(n-1)%4];
   list.append(item);
  }
  area.replaceChildren(list);area.scrollTop=area.scrollLeft=0;
  feedback(mode+' · 共 '+list.children.length+' 条');
 });
 demo.append(area);
});
register('Collapsible','展开说明再次收起。',()=>html('<details><summary>如何撤单？</summary>在当前委托中选择尚未成交的挂单。</details>'));
register('Carousel','首尾循环切换活动。',()=>{
 html('<div class="banner" aria-live="polite" aria-atomic="true"></div>');let n=0;
 function step(d){n=(n+d+3)%3;$('.banner').textContent=(n+1)+' / 3 · '+['新手任务','模拟交易赛','邀请奖励'][n]}
 button('上一张',()=>step(-1));button('下一张',()=>step(1));step(0);
});
register('Breadcrumb','沿层级返回组件目录。',()=>html('<a href="../index.html">Moka</a> / <a href="#Button">组件</a> / 面包屑'));
register('Icons','点击查看本地图标名称，前往图标库复制 SVG。',()=>{
 Object.keys(mokaIcons).forEach(x=>{const b=button('',()=>feedback(x));b.innerHTML=mokaIcon(x);b.setAttribute('aria-label',x)});
 demo.insertAdjacentHTML('beforeend','<a href="../index.html#icons">图标库</a>');
});
register('ThemeVariables','跟随页面主题查看语义色和实际色值。',()=>{
 for(const name of ['bg','bg1','t1','p1','trade-up','trade-down']){
  const chip=button('--color-'+name,()=>feedback(getComputedStyle(chip).getPropertyValue('--color-'+name).trim()));
  chip.style.borderInlineStart='16px solid var(--color-'+name+')';
 }
});
register('CHANGELOG','原站版本记录见下方 Overview。',()=>html('<a href="../index.html">返回 Moka 首页</a>'));

return {demos,notes,register,html,feedback,draw,clear};
}

// 每个实例使用自己的 DOM、交互状态和计时器，复用目录的同一份示例。
(()=>{
 const base=new URL('.',document.currentScript.src);
 class MokaSample extends HTMLElement{
  connectedCallback(){
   const root=this.shadowRoot||this.attachShadow({mode:'open'});
   root.innerHTML='<style>:host{display:block;background:var(--color-bg1);min-width:0;max-width:100%;color:var(--color-t1);--gap:12px;--up:var(--color-trade-up);--down:var(--color-trade-down)}</style><div id="demo"></div><output id="result" role="status"></output><dialog aria-label="操作确认"></dialog><div id="toast" role="status"></div>';
   for(const file of ['base.css','catalog.css','search.css']){
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=new URL(file,base);root.append(link);
   }
   window.MokaSelect?.install(root);
   this.instance=createMokaDemos(root);
   this.render();
  }
  static get observedAttributes(){return ['component']}
  attributeChangedCallback(){if(this.instance)this.render()}
  render(){
   const key=this.getAttribute('component');
   if(!Object.prototype.hasOwnProperty.call(this.instance.demos,key)){
    this.instance.clear();this.instance.feedback('组件名称无效');return;
   }
   this.instance.draw(key);
   for(const link of this.shadowRoot.querySelectorAll('a')){
    link.href=new URL(link.getAttribute('href'),new URL('index.html',base));
   }
  }
  disconnectedCallback(){this.instance?.clear();this.instance=null}
 }
 if(!customElements.get('moka-sample'))customElements.define('moka-sample',MokaSample);
})();
