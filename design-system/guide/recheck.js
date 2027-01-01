'use strict'
// 对两个实现使用同一基准。只对有测量依据的属性判断偏差是否消失。
function recheckLayout(base,current,previous){
  const result={conflicts:[],rows:[],notice:''}
  const boards=[base,current,...(previous?[previous]:[])]
  if(boards.some(b=>!Array.isArray(b.nodes)||b.checkedFrames!==undefined)){
    result.notice='复验需要单画板，请逐个导入。'
    return result
  }
  if(boards.some(b=>b.width!==base.width||b.height!==base.height)){
    result.notice='画板尺寸不同，无法复验。请统一视口与单位。'
    return result
  }
  const index=b=>new Map(b.nodes.filter(n=>n.visible!==false&&n.role!=='decoration').map(n=>[n.id,n]))
  const design=index(base),now=index(current),old=previous?index(previous):null
  if(!design.size){
    result.notice='基准没有可见节点，无法复验。'
    return result
  }
  const aligned=new Map()
  function compare(id,key,expected,read,action){
    const value=read(now),before=old?read(old):undefined
    const changed=!sameStyle(key,expected,value)
    const existed=old&&before!==undefined&&!sameStyle(key,expected,before)
    if(!changed&&!existed)return
    let state='待调整'
    if(value===undefined)state=old?'无法复验':'缺少数据'
    else if(old){
      if(before===undefined)state='缺少上版数据'
      else if(!changed)state='本次未检出'
      else state=existed?'仍存在':'新增'
    }
    if(value===undefined)action='核对可见性、角色和采集字段，补齐后重新比较。'
    else if(!changed)action='在相同视口复核实际效果后再关闭。'
    const category=value===undefined?'补齐数据':!changed?'待确认恢复':
      key==='role'||key==='横向溢出'||key==='纵向溢出'?'内容与操作':
      styleKeys.includes(key)?'视觉样式':'布局'
    result.rows.push({id,key,state,expected,value,before,action,category})
  }
  const advice={
    fontFamily:'确认字体已加载，核对回退字体与语言。',
    fontSize:'核对字号、根字号和系统文字缩放。',
    fontWeight:'核对字重映射与实际加载的字体文件。',
    lineHeight:'核对行高单位及换行后的末行。',
    radius:'核对组件圆角与父容器裁切。',
    color:'核对前景色、交互状态与实际背景上的对比度。',
    background:'核对表面层级、透明度与叠加背景。'
  }
  for(const [id,node] of design){
    const get=map=>map.get(id)?.role===node.role?map.get(id):undefined
    const conflict=(key,message)=>result.conflicts.push(id+' · '+key+' · '+message)
    const geometry=new Set()
    if(node.alignLeft){
      if(!aligned.has(node.alignLeft))aligned.set(node.alignLeft,node.x)
      const x=aligned.get(node.alignLeft)
      if(x!==node.x){
        conflict('x','基准 '+node.x+' 与同组首项 '+x+' 不一致')
        geometry.add('x')
      }
    }
    if(node.after!==undefined){
      const anchor=design.get(node.after)
      const gap=verticalGap(node,anchor,node.gap)
      if(gap!==node.gap){
        conflict('y','基准间距 '+gap+' 与声明间距 '+node.gap+' 不一致')
        geometry.add('y')
      }else{
        compare(id,'垂直间距',node.gap,map=>{
          const target=get(map),prev=map.get(node.after)
          if(!target||prev?.role!==anchor.role)return undefined
          return verticalGap(target,prev,node.gap)
        },'相对 '+node.after+' 的底边核对间距，先检查前项高度和换行，再调整容器间距。')
      }
    }
    const styles=new Map()
    for(const key of styleKeys){
      const token=node.bindings?.[key]
      let expected=node[key]
      if(token){
        const val=Object.hasOwn(base.tokens||{},token)?base.tokens[token]:undefined
        if(!Number.isFinite(val)&&!(typeof val==='string'&&val.trim())){
          conflict(key,'缺少有效的 '+token)
          continue
        }
        if(expected!==undefined&&!sameStyle(key,expected,val)){
          conflict(key,'基准 '+expected+' 与 '+token+' 的 '+val+' 不一致')
          continue
        }
        expected=val
      }
      if(expected!==undefined)styles.set(key,expected)
    }
    compare(id,'role',node.role,map=>map.get(id)?.role,'检查语义角色和交互状态。')
    // 节点消失时仅保留上版已发现的偏差，不能据此判定已修复。
    const actual=get(now),prior=old&&get(old)
    if(!actual&&!prior)continue
    const field=(key,expected,action)=>{
      if(!actual&&(prior[key]===undefined||sameStyle(key,prior[key],expected)))return
      compare(id,key,expected,map=>get(map)?.[key],action)
    }
    for(const key of ['x','y','width','height']){
      if(!geometry.has(key))field(key,node[key],key==='x'||key==='y'?'核对父容器内边距、对齐和相邻间距。':'核对容器约束及内容换行。')
    }
    for(const [key,expected] of styles){
      const token=node.bindings?.[key]
      field(key,expected,(token?'复用 '+token+'，检查当前主题和局部覆盖。':'')+advice[key])
    }
    for(const [key,content,size,action] of [
      ['横向溢出','contentWidth','width','复核长文案、数字完整性和允许滚动的范围。'],
      ['纵向溢出','contentHeight','height','复核放大文字后的末行、容器高度和可滚动范围。']
    ]){
      if(![actual,prior].some(n=>n&&n[content]>n[size]))continue
      compare(id,key,0,map=>{
        const n=get(map)
        return n?.[content]===undefined?undefined:Math.max(0,n[content]-n[size])
      },action)
    }
  }
  return result
}

function showRecheck(section,base,current,previous){
  const {rows,conflicts,notice}=recheckLayout(base,current,previous)
  const box=section(previous?'同基准复验':'实现修正清单')
  if(notice){box.append(element('p',notice));return}
  if(conflicts.length){
    box.append(element('strong','先确认基准冲突 · '+conflicts.length+' 项'))
    for(const message of conflicts)box.append(element('p',message))
    box.append(element('p','暂停上述属性的修正建议，请先确认基准版本和主题。'))
  }
  if(!rows.length){
    box.append(element('p',conflicts.length?'其他已比较属性未发现偏差。':'可比较属性未发现偏差。请另行复核新增节点和专项。'))
    return
  }
  const groups=new Map()
  for(const row of rows){
    if(!groups.has(row.state))groups.set(row.state,[])
    groups.get(row.state).push(row)
  }
  box.append(element('strong',Array.from(groups,([state,items])=>state+' '+items.length).join(' · ')))
  const order=['内容与操作','布局','视觉样式','补齐数据','待确认恢复']
  const summary=order.map(name=>[name,rows.filter(r=>r.category===name).length])
  box.append(element('p','复核顺序 · '+summary.filter(([,count])=>count).map(([name,count])=>name+' '+count).join(' · ')))
  box.append(element('p','按节点和属性统计，位置与间距可来自同一改动。请根据实际影响判断严重程度，不参与人工评分。缺失节点按角色项标记。'))
  for(const [state,items] of groups){
    const group=element('details','')
    group.open=state!=='本次未检出'
    group.append(element('summary',state+' · '+items.length+' 项'))
    items.sort((a,b)=>order.indexOf(a.category)-order.indexOf(b.category))
    for(const r of items){
      const line=element('p','')
      const history=previous?'上版 '+(r.before??'未采集')+' → ':''
      line.append(element('strong',r.id+' / '+r.key+' · '+r.category),element('br',''),
        history+'当前 '+(r.value??'未采集')+' · 预期 '+r.expected+'。'+r.action)
      group.append(line)
    }
    box.append(group)
  }
}
