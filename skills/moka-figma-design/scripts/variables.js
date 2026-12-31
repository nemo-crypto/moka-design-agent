const collections=await figma.variables.getLocalVariableCollectionsAsync();
if(collections.some(c=>c.name==="Moka / Light"))return {status:"already exists"};
const c=figma.variables.createVariableCollection("Moka / Light");
c.renameMode(c.defaultModeId,"Light");
const vars={};
for(const [key,val] of Object.entries(tokens)){
 const color=typeof val==="object";
 const v=figma.variables.createVariable(key,c,color?"COLOR":"FLOAT");
 v.scopes=color?["ALL_FILLS","STROKE_COLOR"]:key.startsWith("radius")?["CORNER_RADIUS"]:["GAP"];
 v.setVariableCodeSyntax("WEB","var(--"+key+")");
 const alias=key==="color-bt1"?"color-p1":key==="color-t1"?"color-black":null;
 vars[key]=v;
 if(!alias)v.setValueForMode(c.defaultModeId,val);
}
for(const [key,target] of [["color-bt1","color-p1"],["color-t1","color-black"]]){
 vars[key].setValueForMode(c.defaultModeId,figma.variables.createVariableAlias(vars[target]));
}
return {id:c.id,ids:c.variableIds,count:c.variableIds.length};
