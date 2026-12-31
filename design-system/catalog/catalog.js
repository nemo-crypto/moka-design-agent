const requestedOrigin=new URLSearchParams(location.search).get('storybook')||'';
const storybookOrigin=/^https:\/\/[a-z0-9.-]+$/i.test(requestedOrigin)?requestedOrigin:'';
const names={
 AdvancedTable:'高级表格',Alert:'警示条',Badge:'徽标',Breadcrumb:'面包屑',Button:'按钮',Calendar:'日历',Carousel:'轮播',CHANGELOG:'更新日志',Checkbox:'复选框',Collapsible:'折叠面板',DatePicker:'日期选择',Dialog:'对话框',Drawer:'抽屉',DropdownMenu:'下拉菜单',Icons:'图标',Input:'输入框',List:'列表',Pagination:'分页',Popconfirm:'气泡确认',Popover:'信息浮层',Progress:'进度条',ProgressStep:'步骤条',ProgressVS:'比例对比',PureDateRange:'日期范围',Radio:'单选框',ScrollArea:'滚动区域',Search:'搜索',SearchSelect:'搜索选择',Select:'选择器',SelectMobile:'移动选择',Slider:'滑块',Spin:'加载',Switch:'开关',Table:'表格',Tabs:'选项卡',Tag:'标签',ThemeVariables:'主题变量',Toast:'轻提示',Tooltip:'提示框',Upload:'上传',Empty:'空状态'
};
const scenes={
 '输入与选择':'Input InputNumber Textarea PasswordInput Checkbox Radio Segmented Switch Slider Select SelectMobile Search SearchSelect Upload',
 '日期与时间':'Calendar DatePicker PureDateRange',
 '布局与展示':'Avatar Card Divider Descriptions Kbd Tree Accordion List ScrollArea Collapsible Carousel Badge Tag Table AdvancedTable',
 '导航与操作':'Button Breadcrumb DropdownMenu Tabs Pagination',
 '弹层与反馈':'Dialog Drawer Popconfirm Popover Tooltip Toast Alert Empty Skeleton Spin Progress ProgressStep ProgressVS',
 '图标与规范':'Icons ThemeVariables CHANGELOG'
};
for(const [name,keys] of Object.entries(extensionGroups))scenes[name]=[scenes[name],keys].filter(Boolean).join(' ');
const runtime=createMokaDemos(document);
const {register,html,feedback,notes}=runtime;
const entries={...stories};
for(const [key,[title,note,markup]] of Object.entries(commonExamples)){
 names[key]=title;
 entries[key]=[];
 register(key,note,()=>{html(markup);MokaCommon.init(demo)});
}
const $=s=>document.querySelector(s);
const nav=$('nav'), demo=$('#demo');
let current;
for(const scene of Object.keys(scenes))$('#scene').add(new Option(scene,scene));
function draw(){runtime.draw(current)}
function closeOnline(){
 $('#frame').replaceChildren();
 $('#online').hidden=true;
}
function loadOnline(){
 if(!storybookOrigin)return;
 const frame=document.createElement('iframe');
 const id=$('#variant').value;
 frame.title=$('#variant').selectedOptions[0].text;
 frame.referrerPolicy='no-referrer';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin');
 frame.src=storybookOrigin+'/iframe.html?viewMode=story&id='+encodeURIComponent(id);
 $('#external').href=storybookOrigin+'/?path=/story/'+id;
 $('#frame').replaceChildren(frame);
 $('#online').hidden=false;
}
$('#load').onclick=loadOnline;
$('#close').onclick=closeOnline;
$('#variant').onchange=()=>{if(!$('#online').hidden)loadOnline()};
$('#width').onclick=e=>{
 const mobile=$('#frame').classList.toggle('mobile');
 e.target.textContent=mobile?'恢复宽度':'手机宽度';
};
function render(requested){
 closeOnline();
 const q=$('#query').value.toLowerCase().trim(),scene=$('#scene').value;
 const keys=Object.keys(entries).filter(k=>(!scene||scenes[scene].split(' ').includes(k))&&
 [k,names[k],...(usageCases[k]||[]),...entries[k].map(x=>x[0])].join(' ').toLowerCase().includes(q));
 const target=typeof requested==='string'?requested:location.hash.slice(1).split('/')[0];
 current=keys.includes(target)?target:keys[0];
 $('#counts').textContent=keys.filter(k=>k!=='CHANGELOG').length+' 个组件'+(keys.includes('CHANGELOG')?' · 1 份更新日志':'');
 nav.replaceChildren();$('#page').hidden=!current;
 $('#chapters').replaceChildren();
 $('#page').classList.remove('single');
 const local=Object.hasOwn(commonExamples,current);
 const template=commonExamples[current];
 const spec=specs[current]||(template&&[...extensionSpec[current],template[1]]);
 $('#snippet').hidden=!local&&!spec;
 $('#spec').hidden=!spec;
 if(spec){
  const fields=['宽高与约束','桌面 1440','iPad 1024','H5 768 → 320','异常与验收'];
  $('#rules').replaceChildren(...spec.map((value,i)=>{
   const row=document.createElement('div');
   const label=document.createElement('dt'),body=document.createElement('dd');
   label.textContent=fields[i];body.textContent=value+(i===4?' 重点回归 · '+acceptance[current]:'');row.append(label,body);return row;
  }));
  $('#deps').textContent='从 design-system/ 引入依赖，每页一次。复制下方实例可独立运行，示例数据仅供原型使用。';
  $('#snippet textarea').value='<link rel="stylesheet" href="library/tokens.css">\n<script src="icons.js"></script>\n<script src="select.js"></script>\n<script src="catalog/demos.js"></script>\n<moka-sample component="'+current+'"></moka-sample>';
 }
 $('#remote').hidden=local||!storybookOrigin;
 if(local){
  const js=Object.values(extensionGroups).some(g=>g.split(' ').includes(current))||['PasswordInput','Textarea','InputNumber'].includes(current);
  $('#deps').textContent='依次引入 library/tokens.css 和 catalog/common.css。'+(js?'加载 catalog/common.js 后调用 MokaCommon.init()。':'使用原生 HTML，无需脚本。');
  const needsSelect=current==='Cascader'
  if(needsSelect)$('#deps').textContent+=' 级联菜单需引入 select.js。'
  $('#snippet textarea').value=(needsSelect?'<script src="select.js"></script>\n':'')+commonExamples[current][2];
 }
 if(spec) $('#deps').textContent+=' 在 html 设置 data-theme="light" 或 "dark"，宿主使用 background:var(--color-bg1) 和 color:var(--color-t1)。';
 if(!current){$('#counts').textContent='暂无匹配，请更换关键词';return}
 keys.forEach(k=>{
  const a=document.createElement('a');a.href='#'+k;a.textContent=k;a.title=names[k];a.lang='en';
  if(k===current)a.setAttribute('aria-current','page');
  nav.append(a);
 });
 $('#category').textContent=Object.keys(scenes).filter(s=>scenes[s].split(' ').includes(current)).join(' / ');
 $('h1').textContent=current;
 $('#note').textContent=current==='AdvancedTable'?'处理大批量记录，支持排序、分页、虚拟滚动和固定列。窄屏可切换卡片布局，或在表格内部横向滚动。':notes[current];
 buildDocs(current,entries[current],spec,q);
 $('#links').replaceChildren();
 $('#variant').replaceChildren();
 const variants=entries[current].filter(x=>x[1]==='story');
 variants.forEach(([name,,id])=>$('#variant').add(new Option(name,id)));
 const match=variants.find(([name])=>name.toLowerCase().includes(q));
 if(match)$('#variant').value=match[2];
 $('.previewActions').hidden=!variants.length;
 if(storybookOrigin) for(const [name,type,id] of entries[current]){
  const a=document.createElement('a');
  a.textContent=(type==='docs'?'文档 · ':'')+name+' ↗';
  a.href=storybookOrigin+'/?path=/'+type+'/'+id;
  a.target='_blank';a.rel='noopener noreferrer';$('#links').append(a);
 }
 draw();
}
$('#copy').onclick=async()=>{
 const text=$('#snippet textarea');
 try{await navigator.clipboard.writeText(text.value);feedback('已复制组件 HTML')}
 catch{text.select();feedback('已选中代码，请手动复制')}
};
$('#query').oninput=render;
$('#scene').onchange=render;
$('#reset').onclick=draw;
$('#wide').onclick=()=>document.body.classList.toggle('wide');
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault();document.body.classList.remove('wide');$('#query').focus();$('#query').select();
 }
 if(e.key==='Escape')document.body.classList.remove('wide');
});
$('#theme').onclick=e=>{
 const r=document.documentElement;
 r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';
 syncDocs();
 e.currentTarget.textContent=r.dataset.theme==='dark'?'Dark':'Light';
};
window.onhashchange=()=>{
 if(location.hash.slice(1).split('/')[0]!==current)render();
 jumpToStory();
};
render();

jumpToStory();
