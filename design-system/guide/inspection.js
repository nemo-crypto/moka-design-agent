'use strict'
// 单画板按逻辑坐标检查。来自 Figma 的已有结果保留人工复核项。
function inspect(data,min=44){
  if(!Number.isFinite(min)||min<1||min>200)throw Error('触控边长请填写 1 至 200。')
  const findings=[]
  const add=(id,issue,fix)=>findings.push({id,issue,fix})
  if(!data||typeof data!=='object')throw Error('请选择有效的画板对象。')
  if(data.error)throw Error(String(data.error))
  if(Array.isArray(data.findings)&&Array.isArray(data.skipped)&&Number.isInteger(data.checkedFrames)&&data.checkedFrames>0){
    for(const f of data.findings)add(f.node,f.rule,f.fix)
    for(const f of data.skipped)add(f.node,'未检 · '+f.reason,'请人工核实该节点。')
    if(Array.isArray(data.frames)&&data.frames.length)for(const frame of data.frames){
      for(const f of inspect(frame,min))add(frame.id+' / '+f.id,f.issue,f.fix)
    }
    else add('范围','缺少画板几何数据','仅显示已有检查，无法检查触控和遮挡。')
    return findings
  }
  const {width,height,nodes,hinge}=data
  const positive=n=>Number.isFinite(n)&&n>0
  const rect=r=>r&&Number.isFinite(r.x)&&Number.isFinite(r.y)&&positive(r.width)&&positive(r.height)
  if(!positive(width)||!positive(height)||!Array.isArray(nodes)||!nodes.length)throw Error('需要有效的画板宽高和非空 nodes 列表。')
  const outside=r=>r.x<0||r.y<0||r.x+r.width>width||r.y+r.height>height
  if(hinge!=null&&(!rect(hinge)||outside(hinge)))throw Error('遮挡区域尺寸或位置无效。')
  const seen=new Set()
  for(const n of nodes){
    if(!rect(n)||typeof n.id!=='string'||!n.id.trim()||seen.has(n.id))throw Error('节点必须有唯一 ID、有效坐标和正数宽高。')
    seen.add(n.id)
    if(n.visible===false||n.role==='decoration')continue
    if(!['text','input','button','image'].includes(n.role))throw Error('未知节点类型 '+n.id)
    if(outside(n))add(n.id,'超出画板 '+width+' × '+height,'检查父级约束、换行和滚动终点。')
    if(hinge&&n.x<hinge.x+hinge.width&&n.x+n.width>hinge.x&&n.y<hinge.y+hinge.height&&n.y+n.height>hinge.y)
      add(n.id,'与遮挡区相交','将完整对象移至'+(hinge.height>hinge.width?'左侧或右侧':'上方或下方')+'可用区域。')
    if(['button','input'].includes(n.role)&&Math.min(n.width,n.height)<min)
      add(n.id,'触控候选区 '+n.width+' × '+n.height,'检查实际热区，必要时扩展至 '+min+' × '+min+'，避免相邻操作重叠。')
  }
  checkIntent(data,add)
  if(!nodes.some(n=>n.visible!==false&&n.role!=='decoration'))add('范围','没有可检查的节点','补充可见文字或交互节点。')
  return findings
}

// 只使用画板显式声明的样式与布局意图。
const styleKeys=['fontSize','fontWeight','lineHeight','radius','color','background','fontFamily']
function opaqueRGB(value){
  if(typeof value!=='string')return null
  const hex=value.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if(hex){
    const digits=hex[1].length===3?hex[1].replace(/./g,'$&$&'):hex[1]
    return digits.match(/../g).map(x=>parseInt(x,16))
  }
  const match=value.trim().match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i)
  return match&&match.slice(1).every(v=>Number(v)<=255)?match.slice(1).map(Number):null
}
function sameStyle(key,a,b){
  if(a===b)return true
  if(!['color','background'].includes(key))return false
  const left=opaqueRGB(a),right=opaqueRGB(b)
  return !!left&&!!right&&left.every((v,i)=>v===right[i])
}
// 只吸收坐标相减产生的浮点舍入误差，保留亚像素偏差。
function verticalGap(node,anchor,expected){
  const gap=node.y-anchor.y-anchor.height
  const tolerance=4*Number.EPSILON*Math.max(1,Math.abs(node.y),Math.abs(anchor.y),anchor.height)
  return Math.abs(gap-expected)<=tolerance?expected:gap
}
function checkIntent(board,add){
  const {nodes,tokens={}}=board
  const visible=nodes.filter(n=>n.visible!==false&&n.role!=='decoration')
  const byId=new Map(visible.map(n=>[n.id,n]))
  const groups=new Map()
  const validValue=v=>typeof v==='string'?!!v.trim():Number.isFinite(v)
  if(!tokens||typeof tokens!=='object'||Array.isArray(tokens))throw Error('tokens 应为键值表')
  for(const n of visible){
    for(const key of styleKeys){
      if(n[key]!==undefined&&!validValue(n[key]))throw Error(n.id+' 样式无效 '+key)
    }
    if(n.bindings!==undefined){
      if(!n.bindings||typeof n.bindings!=='object'||Array.isArray(n.bindings))throw Error(n.id+' 绑定格式错误')
      for(const [key,name] of Object.entries(n.bindings)){
        if(!styleKeys.includes(key)||typeof name!=='string'||!name.trim())throw Error(n.id+' 绑定属性错误 '+key)
        if(!Object.hasOwn(tokens,name)||!validValue(tokens[name]))add(n.id,'未知 Token '+name,'补充该主题的基准值。')
        else if(!sameStyle(key,n[key],tokens[name]))add(n.id,key+' 与 '+name+' 不一致','当前 '+(n[key]??'未提供')+'，预期 '+tokens[name])
      }
    }
    if(n.alignLeft!==undefined){
      if(typeof n.alignLeft!=='string'||!n.alignLeft.trim())throw Error('左对齐组名无效')
      if(!groups.has(n.alignLeft))groups.set(n.alignLeft,n.x)
      const dx=n.x-groups.get(n.alignLeft)
      if(dx)add(n.id,'左边缘偏移 '+dx,'与组内首项对齐至 x = '+groups.get(n.alignLeft))
    }
    if(n.after!==undefined){
      const prev=byId.get(n.after)
      if(!prev||prev===n||!Number.isFinite(n.gap))throw Error(n.id+' 缺少可见前项或有效间距')
      const gap=verticalGap(n,prev,n.gap)
      if(gap!==n.gap)add(n.id,'垂直间距 '+gap,'相对 '+prev.id+' 调整为 '+n.gap)
    }
    if(n.contentHeight!==undefined){
      if(!Number.isFinite(n.contentHeight)||n.contentHeight<0)throw Error('内容高度无效')
      if(n.contentHeight>n.height){
        const fix=n.role==='button'?'检查操作名末行、固定高度和点击区。':
          n.role==='input'?'复核输入光标、内部滚动和失焦后的完整值。':'核对行高、行数限制和末行，确认是否允许滚动。'
        add(n.id,'内容高度超出 '+(n.contentHeight-n.height),'可用 '+n.height+'，内容 '+n.contentHeight+'。'+fix)
      }
    }
    if(n.contentWidth!==undefined){
      if(!Number.isFinite(n.contentWidth)||n.contentWidth<0)throw Error('内容宽度无效')
      if(n.contentWidth>n.width){
        const fix=n.role==='button'?'允许操作名换行并随内容撑高，复核点击区和相邻控件。':
          n.role==='input'?'核对输入时的光标滚动和失焦后的完整值。':'允许长词换行，金额需保留符号与单位，必要时提供完整值入口。'
        add(n.id,'内容宽度超出 '+(n.contentWidth-n.width),'可用 '+n.width+'，内容 '+n.contentWidth+'。'+fix)
      }
    }
  }
}

function implementationDiff(a,b){
  if(!a.nodes||!b.nodes)return ['多画板请分别导出单个画板后再核对节点。']
  if(a.width!==b.width||a.height!==b.height)return ['画板尺寸不同，跳过节点对比。']
  const index=board=>new Map(board.nodes.filter(n=>n.visible!==false&&n.role!=='decoration').map(n=>[n.id,n]))
  const design=index(a),actual=index(b),changes=[]
  for(const [id,n] of design){
    const m=actual.get(id)
    if(!m){changes.push(id+' · B 缺少可见节点');continue}
    for(const key of ['role','x','y','width','height',...styleKeys]){
      if(n[key]!==undefined&&!sameStyle(key,n[key],m[key]))changes.push(id+' · '+key+'　'+n[key]+' → '+(m[key]??'未提供'))
    }
  }
  for(const id of actual.keys())if(!design.has(id))changes.push(id+' · B 新增可见节点')
  if(!design.size)return ['A 无可核对的可见节点。']
  return changes.length?changes:['已提供的基准属性一致，共 '+design.size+' 个节点。']
}
