if(board)return {existing:board.id};
const root=box(null,boardName,"VERTICAL",32,24,"bg2",12);
root.x=Math.max(80,...page.children.filter(n=>n.id!==root.id).map(n=>n.x+n.width+120));root.y=80;
const head=box(root,"Header","HORIZONTAL",24,24,"black",12);
head.resize(872,136);head.primaryAxisSizingMode="FIXED";head.counterAxisSizingMode="FIXED";
head.primaryAxisAlignItems="SPACE_BETWEEN";
const text=box(head,"Title","VERTICAL",0,6);
label(text,"Moka UI",40,2,"p1");label(text,"公共组件  /  交互状态",16,1,"bg");
label(head,"01   /   CONTROLS",14,2,"p1");
const body=box(root,"Columns","HORIZONTAL",0,24);
body.counterAxisAlignItems="MIN";
for(const [name,title] of [["Masters","01    主组件"],["Preview","02    实例预览"]]){
 const col=box(body,name,"VERTICAL",24,24,"bg",12);
 col.resize(424,100);col.counterAxisSizingMode="FIXED";col.primaryAxisSizingMode="AUTO";
 label(col,title,18,1);
}
return {board:root.id,ids,missing:Object.values(vars).filter(v=>!v.codeSyntax.WEB).map(v=>v.name)};
