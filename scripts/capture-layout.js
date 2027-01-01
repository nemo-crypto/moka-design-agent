// 在受控测试页调用，使用脱敏、稳定的节点标识。只返回布局与有限样式。
function captureLayout(root){
  if(!root?.getBoundingClientRect)throw Error('请指定画板根元素')
  const box=root.getBoundingClientRect()
  if(!box.width||!box.height)throw Error('画板没有可见尺寸')
  const nodes=[],ids=new Set()
  const controls={BUTTON:'Button',TEXTAREA:'Textarea',SELECT:'Select'}
  const inputs={password:'PasswordInput',number:'InputNumber',checkbox:'Checkbox',radio:'Radio',
    search:'Search',range:'Slider',file:'Upload',text:'Input',email:'Input',tel:'Input'}
  // 只推断控件种类，不能据此判断组件来源。
  function nativeKind(el){
    if(el.tagName==='INPUT')return inputs[el.type]
    return controls[el.tagName]
  }
  const layers=new WeakMap()
  function blended(el){
    if(!el)return false
    if(!layers.has(el)){
      const css=getComputedStyle(el)
      layers.set(el,css.opacity!=='1'||css.mixBlendMode!=='normal'||css.filter!=='none'||blended(el.parentElement))
    }
    return layers.get(el)
  }
  for(const el of root.querySelectorAll('[data-moka-id]')){
    const rect=el.getBoundingClientRect(),style=getComputedStyle(el)
    if(!rect.width||!rect.height||style.visibility==='hidden')continue
    const id=el.dataset.mokaId.trim(),role=el.dataset.mokaRole
    if(!id||ids.has(id)||!['button','input','text','image','decoration'].includes(role))
      throw Error('需要唯一的 data-moka-id 和有效的 data-moka-role')
    ids.add(id)
    const node={id,role,x:rect.left-box.left,y:rect.top-box.top,width:rect.width,height:rect.height,
      color:style.color,background:style.backgroundColor,fontFamily:style.fontFamily}
    const component=el.dataset.mokaComponent||nativeKind(el)
    if(component){
      node.component=component
      for(const key of ['variant','state','origin','implementation']){
        const value=el.getAttribute('data-moka-'+key)
        if(value!==null)node[key]=value
      }
    }
    if(style.backgroundImage!=='none'||blended(el))node.complexBackground=true
    // 保留已测的零溢出基线，单行输入框的内部横向滚动不作裁切判断。
    if(el.clientHeight&&(['button','text'].includes(role)||el.scrollHeight>el.clientHeight))
      node.contentHeight=rect.height+Math.max(0,el.scrollHeight-el.clientHeight)
    for(const [key,value] of Object.entries({fontSize:style.fontSize,fontWeight:style.fontWeight,
      radius:style.borderRadius,lineHeight:style.lineHeight})){
      node[key]=/^-?\d+(\.\d+)?(px)?$/.test(value)?parseFloat(value):value
    }
    if(['button','text'].includes(role)&&el.clientWidth)
      node.contentWidth=rect.width+Math.max(0,el.scrollWidth-el.clientWidth)
    nodes.push(node)
  }
  if(!nodes.length)throw Error('没有可采集的可见标记节点')
  return {width:box.width,height:box.height,nodes}
}
