const localReact=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('react')==='1';
function syncPreview(frame){
 const {theme,tradeColor}=document.documentElement.dataset;
 const direction=document.querySelector('#direction').textContent.toLowerCase();
 if(localReact&&frame.dataset.react&&frame.contentDocument){
  const page=frame.contentDocument.documentElement;
  Object.assign(page.dataset,{theme,tradeColor});
  page.dir=direction;
  return;
 }
 // file: 在 WebKit 中使用不透明来源，仅传递展示偏好。
 frame.contentWindow?.postMessage({kind:'moka-view',theme,tradeColor,direction},location.protocol==='file:'?'*':location.origin);
}
function syncDocs(){
 document.querySelectorAll('#chapters iframe').forEach(syncPreview);
}
window.addEventListener('message',event=>{
 const {kind,height}=event.data||{};
 if(kind!=='moka-search-height'||!Number.isSafeInteger(height)||height<1||height>10000)return;
 if(event.origin!==location.origin||!event.source)return;
 const frame=Array.from(document.querySelectorAll('#chapters iframe[data-fit]')).find(el=>el.contentWindow===event.source);
 if(frame)frame.style.height=height+'px';
});
function jumpToStory(){
 const id=location.hash.split('/')[1];
 const section=document.getElementById('case-'+id);
 $('#page').classList.toggle('single',!!section);
 document.querySelectorAll('#chapters article').forEach(x=>x.hidden=!!section&&x!==section);
 window.scrollTo(0,0);
 document.querySelectorAll('.branch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.story===(section?id:''))));
 const active=nav.querySelector('[aria-pressed=true]');
 if(active){
  const area=nav.getBoundingClientRect(),row=active.getBoundingClientRect();
  if(row.top<area.top||row.bottom>area.bottom)nav.scrollTop+=row.top-area.top-48;
 }
}
function element(tag,text,parent){
 const e=document.createElement(tag);
 e.textContent=text;
 parent.append(e);
 return e;
}
function previewCase(key,name,id){
 const box=element('article','',$('#chapters'));
 box.id='case-'+id;
 const bar=element('div','',box);bar.className='row';
 element('h2',name,bar);
 const actions=element('div','',bar);
 const react=localReact&&(!['Icons','ThemeVariables'].includes(key)||id.startsWith('usage--'));
 const url=(react?'../../react-ui/index.html':'preview.html')+'?story='+id;
 const frame=element('iframe','',box);
 frame.loading='lazy';frame.title=key+' / '+name;
 if(react)frame.dataset.react='true';
 if(!react&&key==='Search')frame.dataset.fit='search';
 frame.onload=()=>syncPreview(frame);
 frame.src=url;
 frame.height=react?540:/table|calendar|date|drawer|dialog|scroll|upload|popover|select|tooltip|carousel|popconfirm|dropdown/i.test(key)?430:236;
 const resize=element('button','窄屏',actions);
 resize.onclick=()=>{resize.textContent=frame.classList.toggle('narrow')?'自适应':'窄屏'};
 element('button','重置示例',actions).onclick=()=>{frame.src=url};
 const link=element('a','独立预览 ↗',actions);
 link.href=url;link.target='_blank';link.rel='noopener';
 frame.style.height=frame.height+'px';
 if(react)return;
 const details=element('details','',box);
 element('summary','使用代码',details);
 const code=element('pre','',details);
 code.textContent='<iframe title="'+frame.title+'" src="design-system/catalog/'+url+'" width="100%" height="'+frame.height+'"></iframe>';
 element('a','查看本地实现 ↗',details).href=id.startsWith('usage--')?'usage.js':key==='Search'?'demos.js':/^(AdvancedTable|Table)$/.test(key)?'tables.js':'variants.js';
}
function buildDocs(key,entries,spec,q){
 showRecipes(key);
 const items=entries.filter(x=>x[1]==='story'&&key!=='CHANGELOG');
 for(const n of usageCases[key]||[])items.push([n,'story','usage--'+n]);
 const a=nav.querySelector('[aria-current]');
 const branch=document.createElement('div');branch.className='branch';
 a.after(branch);
 a.setAttribute('aria-expanded','true');
 a.onclick=e=>{
  if(!location.hash.includes('/')){
   e.preventDefault();branch.hidden=!branch.hidden;
   a.setAttribute('aria-expanded',String(!branch.hidden));
  }else{branch.hidden=false;a.setAttribute('aria-expanded','true')}
 };
 const intro=$('#intro');intro.replaceChildren();
 const texts={
  AdvancedTable:['用于展示大批量结构化数据，可组合排序、分页、固定列和虚拟滚动。','在桌面端保留表格结构，移动端可切换为卡片。列较多时，将主键和操作固定在两侧，让中间字段独立滚动。','下方示例使用模拟数据。试试拖动列宽、切换分页位置，或跳转到 Virtual Scroll With Fixed Columns 查看长列表。'],
  DropdownMenu:['在触发器附近展示一组操作。单选用于切换排序或计价单位，多选适合管理列表中可见的字段。','点击触发器打开菜单。用 ↑ 和 ↓ 移动焦点，按 Enter 选择，按 Esc 关闭并返回触发器。'],
  Button:['用于提交、取消或触发页面操作。同一操作区优先保留一个主按钮。','加载期间保持按钮宽度并限制重复提交。长文案在窄屏下应优先保留完整的动作名称。']
 };
 if(texts[key]){
  $('#note').textContent=texts[key][0];
  for(const t of texts[key].slice(1))element('p',t,intro);
 }else if(spec){
  element('p',spec[0]+'。'+spec[3]+'。',intro);
 }
 $('#play').hidden=key==='DropdownMenu';

 for(const [name,,id] of [['Docs','',''],...items]){
  const b=element('button',name,branch);
  b.dataset.story=id;
  b.setAttribute('aria-pressed',String((location.hash.split('/')[1]||'')===id));
  b.onclick=()=>{
   const hash='#'+key+(id?'/'+id:'');
   if(location.hash===hash)jumpToStory();else location.hash=hash;
  };
 }
 $('#total').textContent=items.length?items.length+' 个示例 · '+(localReact?'本地工作台':'Moka UI'):'Moka UI';
 const props=$('#properties');props.replaceChildren();
 if(spec&&componentAPI[key]){
  element('h2','属性一览',props);
  const grid=element('table','',props);
  const header=grid.createTHead().insertRow();
  for(const h of ['属性','说明','默认值'])element('th',h,header);
  const rows=componentAPI[key];
  const body=grid.createTBody();
  for(const [prop,hint,val] of rows){
   const tr=body.insertRow();element('code',prop,tr.insertCell());
   tr.insertCell().textContent=hint;const cell=tr.insertCell();if(!val||val==='-')cell.textContent='—';else element('code',val,cell);
  }
  element('small','参考组件 API · 下方为 Moka 本地交互示例，接入方式见各示例的使用代码。',props);
 }
 for(const [name,,id] of items)previewCase(key,name,id);
 const match=q&&items.find(([name])=>name.toLowerCase().includes(q));
 if(match&& !key.toLowerCase().includes(q))$('#chapters').prepend(document.getElementById('case-'+match[2]));
}
document.getElementById('direction').onclick=e=>{
 e.target.textContent=e.target.textContent==='LTR'?'RTL':'LTR';
 document.getElementById('demo').dir=e.target.textContent.toLowerCase();syncDocs();
};
document.getElementById('trade').onclick=e=>{
 const red=e.target.textContent==='绿涨红跌';
 document.documentElement.dataset.tradeColor=red?'red-green':'green-red';
 e.target.textContent=red?'红涨绿跌':'绿涨红跌';syncDocs();
};
function showRecipes(key){
 const recipes=window.mokaRecipes;
 const target=document.getElementById('recipes');
 if(!target||!recipes)return;
 target.replaceChildren();
 const keys=new Set([key,...(usageCases[key]||[])]);
 for(const k of keys){
  for(const sample of recipes[k]||[]){
   const block=element('details','',target);
   element('summary',k+' · '+sample.label,block);
   element('small','React 用法片段 · 状态、事件和业务数据由宿主提供。',block);
   const code=element('pre',sample.code,block);
   const copy=element('button','复制代码',block);
   copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(code.textContent);copy.textContent='已复制'}
    catch{getSelection().selectAllChildren(code);copy.textContent='已选中代码，请手动复制'}
   };
  }
 }
 if(target.childElementCount){
  const title=document.createElement('h2');title.textContent='组件用法';target.prepend(title);
 }
}
if(localReact){
 const script=document.createElement('script');
 script.src='../../react-ui/recipes.js';
 script.onload=()=>showRecipes(current);
 document.head.append(script);
}
