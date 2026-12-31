const page=figma.currentPage;
const collection=(await figma.variables.getLocalVariableCollectionsAsync()).find(c=>c.name==="Moka / Light");
const vars=Object.fromEntries((await figma.variables.getLocalVariablesAsync()).filter(v=>v.variableCollectionId===collection.id).map(v=>[v.name,v]));
const ids=[];
const fonts=[{family:"Noto Sans SC",style:"Regular"},{family:"Noto Sans SC",style:"Bold"},{family:"Inter",style:"Bold"}];
await Promise.all(fonts.map(f=>figma.loadFontAsync(f)));
function add(n,parent,name){
 if(parent)parent.appendChild(n);
 n.name=name;ids.push(n.id);return n;
}
function paint(n,key){
 n.fills=key?[figma.variables.setBoundVariableForPaint({type:"SOLID",color:{r:0,g:0,b:0}},"color",vars["color-"+key])]:[];
}
function layout(n,dir,pad,gap,bg,radius){
 n.layoutMode=dir;
 n.primaryAxisSizingMode="AUTO";n.counterAxisSizingMode="AUTO";
 n.counterAxisAlignItems=dir==="HORIZONTAL"?"CENTER":"MIN";
 n.itemSpacing=gap;
 for(const prop of ["paddingLeft","paddingRight","paddingTop","paddingBottom"]){
  n[prop]=pad;
  const v=Object.values(vars).find(v=>v.name.startsWith("spacing-")&&v.name.endsWith("-"+pad));
  if(v)n.setBoundVariable(prop,v);
 }
 if(radius)n.setBoundVariable("cornerRadius",vars[radius===8?"radius-r3-8":"radius-r4-12"]);
 paint(n,bg);return n;
}
function box(parent,name,dir="VERTICAL",pad=0,gap=8,bg=null,r=0){
 return layout(add(figma.createAutoLayout(dir),parent,name),dir,pad,gap,bg,r);
}
function label(parent,s,size=14,font=0,color="t1",name="Label"){
 const t=add(figma.createText(),parent,name);
 t.fontName=fonts[font];t.fontSize=size;t.characters=s;t.textAutoResize="WIDTH_AND_HEIGHT";
 paint(t,color);return t;
}
const boardName="Moka UI / Controls";
const board=page.children.find(n=>n.name===boardName);
