if(!board)throw Error("Create board first");
const masters=board.findOne(n=>n.name==="Masters");
const preview=board.findOne(n=>n.name==="Preview");
if(masters.children.some(n=>n.name===spec.name))return {existing:spec.name};
const block=box(masters,spec.name,"VERTICAL",0,12);
label(block,spec.title,13,1,"t2");
const parts=[];
for(const [i,state] of spec.states.entries()){
 const isButton=spec.name==="Button",seg=spec.name==="Segmented";
 const c=layout(add(figma.createComponent(),null,"State="+state),"HORIZONTAL",seg?4:12,4,isButton&&!i?"bt1":"bg2",8);
 c.resize(376,48);c.primaryAxisSizingMode="FIXED";c.counterAxisSizingMode="FIXED";
 c.primaryAxisAlignItems=isButton?"CENTER":"MIN";
 if(seg){
  for(const [j,s] of spec.labels.entries()){
   const tab=box(c,"Option "+j,"HORIZONTAL",0,0,i===j?"bg":null,8);
   tab.layoutSizingHorizontal="FILL";tab.layoutSizingVertical="FILL";tab.primaryAxisAlignItems="CENTER";
   label(tab,s,14,i===j?1:0,i===j?"t1":"t2");
  }
 }else{
  label(c,spec.labels[i],14,isButton?1:0,(isButton?i:!i)?"t2":"t1");
 }
 parts.push(c);
}
const set=add(figma.combineAsVariants(parts,block),block,"Moka / "+spec.name);
layout(set,"VERTICAL",0,8,null,0);
set.strokes=[];set.clipsContent=false;
parts.forEach(c=>{c.layoutSizingHorizontal="FIXED";c.layoutSizingVertical="FIXED"});
if(spec.name==="Input"){
 const placeholder=set.addComponentProperty("Placeholder","TEXT",spec.labels[0]);
 const value=set.addComponentProperty("Value","TEXT",spec.labels[1]);
 parts[0].children[0].componentPropertyReferences={characters:placeholder};
 parts[1].children[0].componentPropertyReferences={characters:value};
}else if(spec.name==="Button"){
 const key=set.addComponentProperty("Label","TEXT",spec.labels[0]);
 for(const c of parts)c.children[0].componentPropertyReferences={characters:key};
}
const group=box(preview,spec.name+" example","VERTICAL",0,8);
label(group,spec.caption,14,1);
const instance=add(parts[spec.selected].createInstance(),group,"Example / "+spec.name);
label(group,spec.hint,12,0,"t2");
return {ids,changed:[masters.id,preview.id,board.id],set:set.id,instance:instance.id,size:[set.width,set.height]};
