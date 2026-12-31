if(!board)throw Error("Missing board");
const sets=board.findAllWithCriteria({types:["COMPONENT_SET"]});
const instances=board.findAllWithCriteria({types:["INSTANCE"]});
const nodes=board.findAll();
return {size:[board.width,board.height],sets:sets.map(s=>[s.id,s.name,s.children.map(c=>c.name)]),instances:instances.map(n=>[n.id,n.findAllWithCriteria({types:["TEXT"]}).map(t=>t.characters)]),unbound:nodes.filter(n=>Array.isArray(n.fills)&&n.fills.some(p=>p.type==="SOLID"&&!p.boundVariables?.color)).map(n=>n.id),overflow:nodes.filter(n=>n.x<-.5||n.y<-.5||n.x+n.width>n.parent.width+.5||n.y+n.height>n.parent.height+.5).map(n=>n.id)};
