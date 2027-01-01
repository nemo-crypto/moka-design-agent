'use strict'
// 只比较显式标记的同规格实例。目录候选不代表项目已经安装对应组件。
const pageReview=(()=>{
  const catalog=new Set([...Object.keys(stories),...Object.keys(commonExamples)])
  catalog.delete('CHANGELOG')
  function luminance(color){
    const rgb=opaqueRGB(color)
    if(!rgb)return null
    const [r,g,b]=rgb.map(value=>{
      const v=value/255
      return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4
    })
    return .2126*r+.7152*g+.0722*b
  }
  function analyze(board,measure=()=>{}){
    const groups=new Map(),issues=[]
    const label=v=>typeof v==='string'&&v.trim()&&v.length<=100
    const stats={measured:0,skipped:0,marked:0,unmarked:0}
    function add(ids,title,fix,component){
      issues.push({ids,title,fix,component})
    }
    for(const node of board.nodes){
      if(node.visible===false||node.role==='decoration')continue
      const {id,role,component,variant,state,origin}=node
      if(node.contentHeight!==undefined&&(!Number.isFinite(node.contentHeight)||node.contentHeight<0))
        throw Error(id+' 内容高度无效')
      if(role==='button'||role==='input'||role==='text'){
        const fg=luminance(node.color),bg=luminance(node.background)
        if(fg===null||bg===null||node.complexBackground===true)stats.skipped++
        else{
          stats.measured++
          const ratio=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
          const large=node.fontSize>=24||(node.fontSize>=18.67&&node.fontWeight>=700)
          const minimum=large?3:4.5
          measure([id,role,'文字对比度'],ratio<minimum,ratio.toFixed(2)+' ∶ 1（参考 '+minimum+'）')
          if(ratio<minimum)add([id],'文字对比度 '+ratio.toFixed(2)+' ∶ 1',
            '核对文字与底色 Token，参考 '+minimum+' ∶ 1。请确认是否为禁用态或纯图形控件。')
        }
        for(const [key,size,title] of [['contentWidth','width','横向溢出'],['contentHeight','height','纵向溢出']]){
          if(!Number.isFinite(node[key]))continue
          const excess=Math.max(0,node[key]-node[size])
          measure([id,role,title],excess>0,excess+' px')
        }
        if(Number.isFinite(node.contentHeight)&&node.contentHeight>node.height){
          add([id],'内容超高 '+(node.contentHeight-node.height)+' px','核对行高、换行和容器最小高度，确认滚动或省略是否符合预期。')
        }
      }
      if(component===undefined){
        if(['button','input'].includes(role))stats.unmarked++
        continue
      }
      if(!label(component)||[variant,state,node.implementation].some(v=>v!==undefined&&!label(v))||
         (origin!==undefined&&!['custom','library','unknown'].includes(origin)))throw Error(id+' 的组件名称、变体、状态或来源无效')
      stats.marked++
      const key=JSON.stringify([component,variant,state,role])
      if(!groups.has(key))groups.set(key,[])
      groups.get(key).push(node)
    }
    for(const nodes of groups.values()){
      const {component,variant,state,role}=nodes[0]
      const link=catalog.has(component)?component:null
      const custom=nodes.filter(n=>n.origin==='custom')
      const name=[component,variant,state].filter(Boolean).join(' / ')
      const implementations=new Set(nodes.map(n=>n.implementation).filter(Boolean))
      if(variant&&state&&nodes.length>1&&nodes.every(n=>n.implementation&&['custom','library'].includes(n.origin))){
        measure([name,component,variant,state,role,nodes.map(n=>n.id).sort(),'同规格多实现'],
          implementations.size>1,implementations.size+' 个实现')
      }
      if(variant&&state&&implementations.size>1&&custom.length){
        add(nodes.map(n=>n.id),name+' · '+implementations.size+' 个实现标识',
          [...implementations].slice(0,5).join('、')+'。对照属性、事件和键盘行为，确认职责相同后再合并。',link)
      }else if(custom.length&&link){
        add(custom.map(n=>n.id),name+' · 可对照公共组件',
          '目录有同名分组，先核对功能与平台差异。使用次数不代表重复实现。',link)
      }
      if(nodes.length<2||!variant||!state)continue
      for(const key of styleKeys){
        const values=nodes.filter(n=>n[key]!==undefined)
        if(values.length<2)continue
        const first=values[0]
        const differences=values.filter(n=>!sameStyle(key,first[key],n[key]))
        if(!differences.length)continue
        add([first.id,...differences.map(n=>n.id)],name+' · '+key+' 不一致',
          first.id+' 为 '+first[key]+'，'+differences[0].id+' 为 '+differences[0][key]+'。核对主题绑定、组件默认值及局部覆盖。',link)
      }
    }
    return {stats,issues}
  }
  function render(board,host,links=true){
    if(!Array.isArray(board?.nodes)||board.checkedFrames!==undefined)return
    const {stats,issues}=analyze(board)
    host.append(element('h3','组件复用与视觉复核 · '+issues.length+' 条建议'))
    host.append(element('p','组件标记 '+stats.marked+' · 未标记控件 '+stats.unmarked+
      ' · 对比度已算 '+stats.measured+' · 待人工核对 '+stats.skipped))
    if(stats.unmarked)host.append(element('p','请为需要比较的控件补充组件名称、变体、状态和来源。'))
    if(stats.skipped)host.append(element('p','部分颜色缺失、透明或背景复杂，请在实际画面核对。'))
    for(const {ids,title,fix,component} of issues.slice(0,100)){
      const box=element('article','')
      box.append(element('strong',title),element('small',ids.slice(0,8).join(' · ')+(ids.length>8?' 等 '+ids.length+' 项':'')),element('p',fix))
      if(component&&links){
        const a=element('a','查看 '+component+' 组件 ↗')
        a.href='../catalog/index.html#'+encodeURIComponent(component)
        a.target='_blank'
        a.rel='noopener'
        box.append(a)
      }
      host.append(box)
    }
    if(issues.length>100)host.append(element('p','仅展示前 100 条建议，请拆分画板后复核。'))
  }
  function compare(a,b){
    if(!a?.nodes||!b?.nodes||a.checkedFrames!==undefined||b.checkedFrames!==undefined||
       a.width!==b.width||a.height!==b.height)return []
    const baseline=new Map(),warnings=[]
    analyze(a,(key,failed,value)=>baseline.set(JSON.stringify(key),{failed,value}))
    analyze(b,(key,failed,value)=>{
      const prior=baseline.get(JSON.stringify(key))
      if(failed&&prior&&!prior.failed)
        warnings.push(key[0]+' · '+key.at(-1)+' · '+prior.value+' → '+value)
    })
    return warnings
  }
  return {analyze,render,compare}
})()
