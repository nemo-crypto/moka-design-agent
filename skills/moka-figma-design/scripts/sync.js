// 默认只读。写入前拒绝同名异型变量，不删除设计师其他变量。
const existing=await figma.variables.getLocalVariableCollectionsAsync();
const all=await figma.variables.getLocalVariablesAsync();
const collections={},variables={},plan={unchanged:[],changes:[],modes:[],create:[],update:[],collections:[],conflicts:[]};
for(const [key,spec] of Object.entries(library)){
 const name='Moka Library / '+spec.collection;
 const matches=existing.filter(c=>c.name===name);
 if(matches.length>1)plan.conflicts.push(name);
 const c=matches[0];
 if(!c&&!plan.collections.includes(name))plan.collections.push(name);
 const found=all.filter(v=>v.name===key&&v.variableCollectionId===c?.id);
 if(found.length>1||found[0]&&found[0].resolvedType!==spec.type)plan.conflicts.push(key);
 if(!found.length)plan.create.push(key);
 variables[key]=found[0];
}
const equal=(a,b)=>{
 if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<1e-6;
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return a===b;
 return Object.keys(b).every(k=>equal(a[k],b[k]))&&Object.keys(a).every(k=>k in b||k==='a'&&a[k]===1);
};
for(const [key,spec] of Object.entries(library)){
 const v=variables[key], name='Moka Library / '+spec.collection;
 const c=existing.find(item=>item.name===name);
 const changes=[];
 for(const [mode,value] of Object.entries(spec.values)){
  const modes=c?.modes.filter(m=>m.name===mode)||[];
  if(modes.length>1)plan.conflicts.push(name+'/'+mode);
  if(!modes.length&&!plan.modes.includes(name+'/'+mode))plan.modes.push(name+'/'+mode);
  if(!v)continue;
  const old=v.valuesByMode[modes[0]?.modeId];
  const next=value?.ref?{type:'VARIABLE_ALIAS',id:variables[value.ref]?.id}:value;
  if(!equal(old,next))changes.push({mode,old:old??null,next:value});
 }
 if(!v)continue;
 const syntax='var(--'+key+')';
 if(v.codeSyntax?.WEB!==syntax)changes.push({syntax:true,old:v.codeSyntax?.WEB??null,next:syntax});
 if(changes.length){plan.update.push(key);plan.changes.push({key,changes})}
 else plan.unchanged.push(key);
}
// 只列出本地库多余项，保留旧变量供人工迁移。
const managed=new Set(existing.filter(c=>c.name.startsWith('Moka Library / ')).map(c=>c.id));
plan.legacy=all.filter(v=>managed.has(v.variableCollectionId)&&variables[v.name]?.id!==v.id)
 .map(v=>({name:v.name,id:v.id}));
const dependents=new Map();
for(const [key,spec] of Object.entries(library)){
 for(const value of Object.values(spec.values)){
  if(!value?.ref)continue;
  if(!dependents.has(value.ref))dependents.set(value.ref,new Set());
  dependents.get(value.ref).add(key);
 }
}
for(const change of plan.changes){
 const affected=new Set([change.key]);
 for(const key of affected)for(const next of dependents.get(key)||[])affected.add(next);
 affected.delete(change.key);
 change.dependents=[...affected];
}
if(!apply||plan.conflicts.length)return plan;
for(const [key,spec] of Object.entries(library)){
 if(plan.unchanged.includes(key))continue;
 const name='Moka Library / '+spec.collection;
 if(!collections[name]){
  const c=existing.find(v=>v.name===name)||figma.variables.createVariableCollection(name);
  const modes=Object.keys(spec.values);
  if(!existing.some(v=>v.id===c.id))c.renameMode(c.defaultModeId,modes[0]);
  for(const mode of modes)if(!c.modes.some(v=>v.name===mode))c.addMode(mode);
  collections[name]=c;
 }
 const v=variables[key]??=figma.variables.createVariable(key,collections[name],spec.type);
 v.setVariableCodeSyntax('WEB','var(--'+key+')');
}
for(const [key,spec] of Object.entries(library)){
 if(plan.unchanged.includes(key))continue;
 const c=collections['Moka Library / '+spec.collection];
 for(const [mode,value] of Object.entries(spec.values)){
  const id=c.modes.find(m=>m.name===mode).modeId;
  variables[key].setValueForMode(id,value?.ref?figma.variables.createVariableAlias(variables[value.ref]):value);
 }
}
return plan;
