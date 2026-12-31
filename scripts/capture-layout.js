// 在受控测试页调用，使用脱敏、稳定的节点标识。只返回布局与有限样式。
function captureLayout(root){
  if(!root?.getBoundingClientRect)throw Error('请指定画板根元素')
  const box=root.getBoundingClientRect()
  if(!box.width||!box.height)throw Error('画板没有可见尺寸')
  const nodes=[],ids=new Set()
  for(const el of root.querySelectorAll('[data-moka-id]')){
    const rect=el.getBoundingClientRect(),style=getComputedStyle(el)
    if(!rect.width||!rect.height||style.visibility==='hidden')continue
    const id=el.dataset.mokaId.trim(),role=el.dataset.mokaRole
    if(!id||ids.has(id)||!['button','input','text','image','decoration'].includes(role))
      throw Error('需要唯一的 data-moka-id 和有效的 data-moka-role')
    ids.add(id)
    const node={id,role,x:rect.left-box.left,y:rect.top-box.top,width:rect.width,height:rect.height,
      color:style.color,background:style.backgroundColor,fontFamily:style.fontFamily}
    for(const [key,value] of Object.entries({fontSize:style.fontSize,fontWeight:style.fontWeight,
      radius:style.borderRadius,lineHeight:style.lineHeight})){
      node[key]=/^-?\d+(\.\d+)?(px)?$/.test(value)?parseFloat(value):value
    }
    if(role==='text'&&el.clientWidth&&el.scrollWidth>el.clientWidth)
      node.contentWidth=rect.width+el.scrollWidth-el.clientWidth
    nodes.push(node)
  }
  if(!nodes.length)throw Error('没有可采集的可见标记节点')
  return {width:box.width,height:box.height,nodes}
}
