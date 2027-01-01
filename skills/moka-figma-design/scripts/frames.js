// 在选中的画板范围内回读，不改动文件。
const frames=figma.currentPage.selection.filter(n=>n.type==='FRAME');
const local=figma.variables?await figma.variables.getLocalVariableCollectionsAsync():[];
const colors=local.filter(c=>c.name==='Moka Library / Color');
// 长名仅在同一页面、同一场景内比较，保留旧版短名。
const longNames=new Map();
const scopes=new Set();
for(const frame of frames){
 const parts=frame.name.split('/').map(part=>part.trim());
 if(parts.length!==4||!parts.every(Boolean))continue;
 const size=parts[1].match(/^(.+)-(\d+)[×x](\d+)$/i);
 if(!size)continue;
 const device=Object.keys(config.screens).find(key=>key.toLowerCase()===size[1].toLowerCase());
 const theme=parts[2].toLowerCase();
 if(!device||!config.themes.includes(theme))continue;
 scopes.add(JSON.stringify([parts[0],parts[3]]));
 longNames.set(frame,{name:device+'-'+theme,width:Number(size[2]),height:Number(size[3])});
}
const results=[];
for(const [device,[width,height]] of Object.entries(config.screens)){
 for(const theme of config.themes){
  const name=device+'-'+theme;
  if(scopes.size>1){
   results.push({name,error:'请按同一页面和场景分别选择画板'});continue;
  }
  const matches=frames.filter(f=>f.name===name||longNames.get(f)?.name===name);
  if(matches.length!==1){
   results.push({name,error:matches.length?'画板重名':'缺少画板'});continue;
  }
  const f=matches[0],declared=longNames.get(f);
  if(declared&&(declared.width!==width||declared.height!==height)){
   results.push({name,error:'画板名称中的尺寸与验收范围不符'});continue;
  }
  const nodes=f.findAll(()=>true);
  const instances=nodes.filter(n=>n.type==='INSTANCE');
  const broken=[],unreadable=[],references=[];
  const mode=colors.length===1?colors[0].modes.find(m=>m.modeId===f.resolvedVariableModes?.[colors[0].id]):null;
  for(const instance of instances){
   let main;
   try{main=await instance.getMainComponentAsync()}
   catch{unreadable.push(instance.id);continue}
   if(!main)broken.push(instance.id);
   else references.push({instance:instance.id,component:main.id,key:main.key});
  }
  results.push({themeStatus:!mode?'未确认':mode.name.toLowerCase()===theme?'匹配':'主题不符',
   references,unreadable,name,id:f.id,expected:[width,height],actual:[f.width,f.height],
   sizeMatches:f.width===width&&f.height===height,layout:f.layoutMode,
   modes:f.resolvedVariableModes,children:nodes.length,instances:instances.length,broken,
   bindings:nodes.filter(n=>Object.keys(n.boundVariables||{}).length).length,
   missingFonts:nodes.filter(n=>n.type==='TEXT'&&n.hasMissingFont).map(n=>n.id)});
 }
}
return results;
