// 供 Figma MCP 在指定文件内只读执行。返回待判断线索。
const findings=[],skipped=[],seen=new Set();
function inspectClip(node,note){
 let points=[[0,0],[node.width,0],[0,node.height],[node.width,node.height]];
 for(let child=node;child.parent;child=child.parent){
  const p=child.parent;
  if(p.type==='PAGE'||p.type==='DOCUMENT')break;
  const matrix=child.relativeTransform;
  if(!matrix){
   skipped.push({node:node.id,ancestor:p.id,reason:'缺少相对变换'});
   return;
  }
  const [[a,b,c],[d,e,f]]=matrix;
  points=points.map(([x,y])=>[a*x+b*y+c,d*x+e*y+f]);
  if(!p.clipsContent)continue;
  if(p.overflowDirection&&p.overflowDirection!=='NONE'){
   skipped.push({node:node.id,ancestor:p.id,reason:'滚动容器，人工检查滚动终点'});
   return;
  }
  if(points.some(([x,y])=>x<-.5||y<-.5||x>p.width+.5||y>p.height+.5)){
   note('裁剪区域外有内容',{clipAncestor:p.id,clipSize:[p.width,p.height],corners:points});
   return;
  }
 }
}
const tips={'图层命名':'按角色及状态命名','缺失字体':'确认字体授权和回退字形','固定文本框需验证长译文':'切换为自适应高度或说明截断策略','纯色未引用变量或样式':'关联当前模式的语义变量','裁剪区域外有内容':'核对约束、装饰出血与滚动设置'};
// 只导出几何与节点 ID，不带文本内容。显式角色优先，避免把装饰矩形当成按钮。
const frames=[];
function collectGeometry(frame,nodes){
 if(frame.type!=='FRAME')return;
 const result={id:frame.id,width:frame.width,height:frame.height,nodes:[]};
 for(const n of nodes){
  if(n===frame)continue;
  const marker=n.name.trim()==='#hinge';
  const role=/^#(button|input|image|text)(?:\s|$)/i.exec(n.name)?.[1].toLowerCase()||
    (n.type==='TEXT'?'text':/^(button|按钮)(?:[ /_-]|$)/i.test(n.name)?'button':null);
  if(!role&&!marker)continue;
  let x=0,y=0,child=n,reason='';
  while(child&&child!==frame){
   if(child.visible===false)break;
   const m=child.relativeTransform;
   if(!m||m[0][0]!==1||m[1][1]!==1||m[0][1]!==0||m[1][0]!==0){
    reason='缺少平移坐标或包含旋转、缩放，人工复核';break;
   }
   x+=m[0][2];y+=m[1][2];
   child=child.parent;
   if(child?.overflowDirection&&child.overflowDirection!=='NONE'){
    reason='滚动内容需核对可见范围';break;
   }
  }
  if(child?.visible===false)continue;
  if(reason||!(n.width>0&&n.height>0)){
   skipped.push({node:n.id,reason:reason||'空尺寸'});continue;
  }
  if(child!==frame)continue;
  const bounds={x,y,width:n.width,height:n.height};
  if(marker){
   if(result.hinge)skipped.push({node:n.id,reason:'重复的 #hinge，当前仅使用第一处'});
   else result.hinge=bounds;
  }else result.nodes.push({id:n.id,role,...bounds});
 }
 if(result.nodes.length)frames.push(result);

}
const roots=figma.currentPage.selection;
if(!roots.length)return {error:'请选择目标画板'};
for(const frame of roots){
 const nodes=[frame,...('findAll' in frame?frame.findAll(()=>true):[])];
 let visibleFrame=frame;
 while(visibleFrame&&visibleFrame.visible!==false)visibleFrame=visibleFrame.parent;
 if(!visibleFrame)collectGeometry(frame,nodes);
 for(const n of nodes){
  if(seen.has(n.id))continue;
  seen.add(n.id);
  let ancestor=n;
  while(ancestor&&ancestor.visible!==false)ancestor=ancestor.parent;
  if(ancestor)continue;
  const pBounds=n.parent?{width:n.parent.width,height:n.parent.height}:null;
  const note=(rule,info={})=>findings.push({...info,node:n.id,name:n.name,rule,actual:{x:n.x,y:n.y,width:n.width,height:n.height},parent:pBounds,fix:tips[rule]});
  if(!n.name.trim()||/^(Frame|Group|Rectangle) \d+$/.test(n.name))note('图层命名');
  if(n.type==='TEXT'){
   if(n.hasMissingFont)note('缺失字体');
   if(n.textAutoResize==='NONE'&&n.characters.length)note('固定文本框需验证长译文');
  }
  if(Array.isArray(n.fills)&&n.fills.some(f=>f.visible!==false&&f.type==='SOLID'&&!f.boundVariables?.color)&&!n.fillStyleId)note('纯色未引用变量或样式');
  inspectClip(n,note);
 }
}
return {checkedFrames:roots.length,findings,skipped,frames};
