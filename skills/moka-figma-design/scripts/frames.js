// 在选中的画板范围内回读，不改动文件。
const frames=figma.currentPage.selection.filter(n=>n.type==='FRAME');
const local=figma.variables?await figma.variables.getLocalVariableCollectionsAsync():[];
const colors=local.filter(c=>c.name==='Moka Library / Color');
const results=[];
for(const [device,[width,height]] of Object.entries(config.screens)){
 for(const theme of config.themes){
  const name=device+'-'+theme;
  const matches=frames.filter(f=>f.name===name);
  if(matches.length!==1){
   results.push({name,error:matches.length?'画板重名':'缺少画板'});continue;
  }
  const f=matches[0],nodes=f.findAll(()=>true);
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
