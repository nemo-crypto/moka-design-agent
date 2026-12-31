// 在目标 Figma 文件当前页执行。输入 sourceId、darkTokens，一次处理一对。
// 遇到不完整的已有副本停止，保留现场供回读修复。
const source=await figma.getNodeByIdAsync(sourceId);
const page=figma.currentPage;
if(!source || source.type!=='FRAME'||source.parent.id!==page.id||!source.name.startsWith('登录 / '))throw Error('检查目标画板与当前页');
const destName=source.name+' · Dark';
const existing=page.children.find(n=>n.name===destName);
if(existing)return {status:'inspect-existing',light:source.id,dark:existing.id};
const header=n=>n.findOne(x=>x.name===(n.width>900?'语言':'Header'));
if(!header(source)||header(source).children.some(n=>n.name.startsWith('主题 /')))throw Error('检查页头或重复的切换按钮');
const created=[],changed=[];
const collections=await figma.variables.getLocalVariableCollectionsAsync();
let c=collections.find(x=>x.name==='Moka / Dark');
if(!c){
 c=figma.variables.createVariableCollection('Moka / Dark');
 c.renameMode(c.defaultModeId,'Dark');created.push(c.id);
}
const all=await figma.variables.getLocalVariablesAsync();
const old=Object.fromEntries(all.map(v=>[v.id,v.name]));
const colors={};
for(const [key,value] of Object.entries(darkTokens)){
 let v=all.find(x=>x.variableCollectionId===c.id&&x.name===key);
 if(!v){
  v=figma.variables.createVariable(key,c,'COLOR');created.push(v.id);
  v.scopes=['ALL_FILLS','STROKE_COLOR'];v.setVariableCodeSyntax('WEB','var(--'+key+')');
  v.setValueForMode(c.defaultModeId,value);
 }
 if(v.resolvedType!=='COLOR')throw Error(key);
 colors[key]=v;
}
function bind(paint,key){
 return figma.variables.setBoundVariableForPaint(paint,'color',colors[key]);
}
const dark=source.clone();
dark.name=destName;
dark.x=source.x;
dark.y=Math.max(...page.children.filter(n=>n.id!==dark.id&&n.x<source.x+source.width&&n.x+n.width>source.x).map(n=>n.y+n.height))+100;
for(const node of [dark,...dark.findAll()]){
 created.push(node.id);
 let parent=node,brand=false,eye=false,button=false;
 while(parent&&parent!==dark){
  brand=brand||parent.name==='Orbit / 品牌画面';
  eye=eye||parent.name==='显示密码'||parent.name==='Mark';
  button=button||(parent.type==='INSTANCE'&&parent.name==='登录'&&parent.children[0].characters==='登录');
  parent=parent.parent;
 }
 if(brand)continue;
 for(const prop of ['fills','strokes']){
  if(!Array.isArray(node[prop]))continue;
  let update=false;
  const paints=node[prop].map(p=>{
   if(p.type!=='SOLID')return p;
   let key=old[p.boundVariables?.color?.id];
   if(node.name==='错误提示'||(prop==='strokes'&&p.color.r>p.color.g+.35))key='color-p3';
   if(eye)key='color-t2';
   if(button&&node.type==='TEXT')key='color-black';
   if(!colors[key])return p;
   update=true;return bind(p,key);
  });
  if(update)node[prop]=paints;
 }
}
async function toggle(frame,target,isDark){
 const head=header(frame);
 if(head.height<44)head.resize(head.width,44);
 const b=figma.createAutoLayout('HORIZONTAL');
 head.appendChild(b);
 if(frame.width<=900){
  head.primaryAxisAlignItems='MIN';
  head.children[0].layoutSizingHorizontal='FILL';
 }
 b.name=isDark?'主题 / 切换到浅色':'主题 / 切换到深色';
 b.resize(44,44);b.primaryAxisAlignItems='CENTER';b.counterAxisAlignItems='CENTER';b.cornerRadius=22;
 const bg={type:'SOLID',color:{r:.96,g:.96,b:.96}};
 b.fills=[isDark?bind(bg,'color-bg2'):bg];
 const icon=figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="'+(isDark?'#ffffff':'#080808')+'" stroke-width="1.7" stroke-linecap="round">'+(isDark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/>')+'</svg>');
 b.appendChild(icon);
 await b.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId:target.id,navigation:'NAVIGATE',transition:null}]}]);
 created.push(b.id,...b.findAll().map(n=>n.id));changed.push(head.id,frame.id);
 return b.reactions[0].actions[0].destinationId;
}
const back=await toggle(dark,source,true);
const forward=await toggle(source,dark,false);
return {created,changed,light:source.id,dark:dark.id,linked:back===source.id&&forward===dark.id};
