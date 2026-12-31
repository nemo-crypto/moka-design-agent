const $ = s => document.querySelector(s);
const root = document.documentElement;
const groups = {colors:'颜色',trade:'涨跌偏好',typography:'固定排版','typography-responsive':'响应排版',spacing:'间距与边框',radius:'圆角',shadow:'阴影',breakpoints:'断点'};
for(const [key,name] of Object.entries(groups)) $('#group').add(new Option(name,key));
const narrow = matchMedia('(max-width:768px)');
let timer;
async function copy(text){
  try {
    await navigator.clipboard.writeText(text);
    $('output').textContent='已复制';
    clearTimeout(timer);
    timer=setTimeout(()=>$('output').textContent='',1600);
  } catch {
    $('textarea').value=text;
    $('dialog').showModal();
    $('textarea').select();
  }
}
function element(tag,text=''){
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
function preview(key,group,value){
  const box=element('div'), shape=element('div');
  box.className='preview';
  box.append(shape);
  if(key==='--rgb-t') shape.style.backgroundColor='rgb('+value+')';
  else if(CSS.supports('color',value)) shape.style.backgroundColor=value;
  else if(key.startsWith('--font-size')) {
    box.textContent='Aa 字 09';
    box.style.fontSize=value;
  } else if(group==='shadow'||group==='radius'){
    Object.assign(shape.style,{width:'60%',height:'36px',background:'var(--color-p1)'});
    shape.style[group==='radius'?'borderRadius':'boxShadow']=value;
  } else if(group==='breakpoints') box.textContent=innerWidth+'px / '+value;
  else if(value.endsWith('px')) Object.assign(shape.style,{width:value,height:'12px',background:'var(--color-p1)'});
  else box.textContent=groups[group];
  return box;
}
// 在首次绘制前读取两个主题的最终值，兼容跨层别名和透明色。
function palette(){
  const initial=root.dataset.theme;
  const colors={};
  for(const mode of ['light','dark']){
    root.dataset.theme=mode;
    const computed=getComputedStyle(root);
    for(const [key,item] of Object.entries(library)){
      if(item.group==='colors')(colors[key]??=[]).push(computed.getPropertyValue(key).trim());
    }
  }
  root.dataset.theme=initial;
  return colors;
}
const palettes=palette();
function colorPair(key,values){
  const pair=element('div');
  pair.className='color-pair';
  values.forEach((value,index)=>{
    const slot=element('button'),chip=element('div');
    const label=index?'深色':'浅色';
    slot.setAttribute('aria-label','复制 '+key+' '+label+' '+value);
    chip.style.setProperty('--chip',key==='--rgb-t'?'rgb('+value+')':value);
    slot.append(chip,element('small',label),element('code',value));
    slot.onclick=()=>copy(value);
    pair.append(slot);
  });
  return pair;
}
function render(){
  const q=$('[type=search]').value.trim().toLowerCase();
  const group=$('#group').value;
  const css=getComputedStyle(root);
  const frag=document.createDocumentFragment();
  for(const [key,item] of Object.entries(library)){
    if(group && item.group!==group) continue;
    const pair=palettes[key];
    if($('#changed').checked && (!pair||pair[0]===pair[1])) continue;
    const rules=Object.entries(item.rules);
    if($('[type=checkbox]').checked && !rules.some(([s])=>s!==':root')) continue;
    const value=css.getPropertyValue(key).trim();
    if(![key,value,...(pair||[]),groups[item.group],...Object.values(item.rules)].join(' ').toLowerCase().includes(q)) continue;
    const card=element('article');
    const name=element('button',key), current=element('button',value);
    name.onclick=()=>copy('var('+key+')');
    current.onclick=()=>copy(value);
    const detail=element('details');
    detail.append(element('summary',groups[item.group]+' · '+rules.length+' 条声明'));
    for(const [selector,raw] of rules) detail.append(element('code',selector+' → '+raw));
    if(pair)card.append(name,colorPair(key,pair),detail);
    else card.append(preview(key,item.group,value),name,current,detail);
    frag.append(card);
  }
  $('#count').textContent=frag.childElementCount+' / 354';
  $('#list').replaceChildren(frag);
  if(!$('#list').childElementCount) $('#list').textContent='没有匹配项，请清空搜索或切换分类。';
}
$('#mode').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  $('#mode').textContent=root.dataset.theme==='dark'?'切换浅色':'切换深色';
  render();
};
$('#trade').onchange=e=>{root.dataset.tradeColor=e.target.value;render()};
$('#group').onchange=()=>{if($('#group').value!=='colors')$('#changed').checked=false;render()};
$('#changed').onchange=()=>{if($('#changed').checked)$('#group').value='colors';render()};
$('[type=checkbox]').onchange=render;
$('[type=search]').oninput=render;
$('#json').onclick=()=>{
  const link=element('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(library,null,2)],{type:'application/json'}));
  link.download='moka-library.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1500);
};
narrow.onchange=render;
window.onresize=()=>document.querySelectorAll('article .preview').forEach(el=>{
  if(el.nextElementSibling.textContent.startsWith('--breakpoint-')) el.textContent=innerWidth+'px / '+el.parentNode.querySelector('button+button').textContent;
});
render();
