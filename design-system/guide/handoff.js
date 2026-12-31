'use strict'
;(()=>{
  const sample={
  "project":"合成案例 · 兑换确认",
  "version":"v2",
  "owner":"设计演示",
  "route":"/demo/quote",
  "rollback":"恢复 v1 组件清单与页面快照",
  "previous":[{"name":"Quote","version":"1"},{"name":"Submit","version":"1"},{"name":"OldBadge","version":"1"}],
  "current":[{"name":"Quote","version":"2"},{"name":"Submit","version":"1","deprecated":true,"replacement":"Confirm"},{"name":"Confirm","version":"1"}],
  "board":{"width":390,"height":844,"tokens":{"text.primary":"#182d27"},"nodes":[
    {"id":"price","component":"Quote","role":"text","x":24,"y":88,"width":342,"height":40,"color":"#182d27","bindings":{"color":"text.primary"},"copyKey":"quote.price","constraint":"左右 24，金额过长换行"},
    {"id":"submit","component":"Submit","role":"button","x":24,"y":200,"width":342,"height":48,"constraint":"左右 24，最小高度 48","copyKey":"quote.confirm","event":"点击、回车或空格核对报价","expected":"打开确认层并将焦点移入","failure":"报价失效","recovery":"保留金额，聚焦重新报价按钮"}
  ]}
}

  const result=$('deliveryResult'),save=$('exportDelivery'),message=$('deliveryMsg')
  const valid=v=>typeof v==='string'&&v.trim().length>0
  const value=v=>valid(v)?v:'待确认'
  function inventory(rows){
    if(!Array.isArray(rows))throw Error('需要 previous 和 current 两份组件清单')
    const map=new Map()
    for(const item of rows){
      if(!valid(item?.name)||!valid(item.version)||map.has(item.name)||
         (item.deprecated!==undefined&&typeof item.deprecated!=='boolean'))throw Error('组件名称必须唯一，版本必须为非空字符串，废弃标记应为布尔值')
      map.set(item.name,item)
    }
    return map
  }
  function section(title){
    const card=element('article','')
    card.append(element('h2',title))
    result.append(card)
    return text=>card.append(element('p',text))
  }
  function generate(data){
    const old=inventory(data.previous),current=inventory(data.current)
    const board=data.board
    if(!Array.isArray(board?.nodes)||board.frames||board.findings)throw Error('需要单个画板 board')
    const findings=inspect(board,data.minimum??44)
    const impact=new Map(),issues=[]
    const meta=section(value(data.project)+' · '+value(data.version))
    meta('负责人 '+value(data.owner)+'　路由 '+value(data.route)+'　回退 '+value(data.rollback))
    meta('画板 '+board.width+' × '+board.height+'　触控参考 '+(data.minimum??44))
    for(const key of ['project','version','owner','route','rollback'])if(!valid(data[key]))issues.push(key+' 未填写')
    for(const n of board.nodes){
      if(!valid(n.component)){
        if(n.role!=='decoration')issues.push(n.id+' 缺少组件映射')
        continue
      }
      if(!impact.has(n.component))impact.set(n.component,[])
      impact.get(n.component).push(n.id)
      if(!current.has(n.component))issues.push(n.id+' 引用未登记或已移除组件 '+n.component)
    }
    const change=section('变更影响 · 限当前画板直接引用')
    let count=0
    for(const name of new Set([...old.keys(),...current.keys()])){
      const a=old.get(name),b=current.get(name),changes=[]
      if(!a)changes.push('新增')
      else if(!b)changes.push('移除')
      else if(a.version!==b.version)changes.push('改版')
      if(b?.deprecated){
        const to=b.replacement
        changes.push('废弃 → '+value(to))
        if(!current.has(to)||current.get(to).deprecated)issues.push(name+' 缺少可用替代组件')
        if(impact.has(name))issues.push(name+' 仍有引用，请安排迁移')
      }else if(b&&a?.deprecated)changes.push('恢复使用')
      if(!changes.length)continue
      count++
      change(name+'　'+(a?.version??'—')+' → '+(b?.version??'—')+'　'+changes.join(' / ')+'　影响 '+(impact.get(name)?.join('、')||'当前画板无直接引用'))
    }
    if(!count)change('清单无版本或状态变化。')
    const spec=section('研发标注 · 逻辑单位')
    const test=section('交互说明与待执行用例')
    let cases=0
    for(const n of board.nodes){
      if(n.role==='decoration')continue
      const tokens=Object.entries(n.bindings||{}).map(([k,v])=>k+'='+v).join('、')
      spec(n.id+' · '+value(n.component)+'　位置 ('+n.x+', '+n.y+')　'+n.width+' × '+n.height+'　'+value(n.constraint)+'　文案键 '+value(n.copyKey)+'　Token '+(tokens||'未提供'))
      if(!valid(n.constraint))issues.push(n.id+' 缺少尺寸约束')
      if(!['button','input'].includes(n.role)&&!n.event)continue
      cases++
      if(![n.event,n.expected,n.failure,n.recovery].every(valid))issues.push(n.id+' 交互或恢复说明不完整')
      test(n.id+'-01　'+value(n.event)+' → '+value(n.expected))
      test(n.id+'-02　'+value(n.failure)+' → '+value(n.recovery))
      test(n.id+'-03　使用键盘与触屏分别操作，核对焦点、重复触发与取消后的状态。')
    }
    if(!cases)test('未提供可生成交互用例的节点。')
    const review=section('待确认 '+issues.length+' 项 · 画板提示 '+findings.length+' 项')
    for(const issue of issues)review(issue)
    for(const f of findings)review(f.id+'　'+f.issue+'　'+f.fix)
    review('以上为输入数据生成的交付草稿。用例尚未执行，跨页面依赖、真实接口及真机行为需另行核实。')
  }
  let generation=0
  async function load(file){
    const id=++generation
    save.disabled=true
    result.replaceChildren()
    message.textContent=''
    try{
      if(file?.size>2000000)throw Error('请选择 2 MB 以内的 JSON')
      const data=file?JSON.parse(await file.text()):sample
      if(id!==generation)return
      generate(data)
      message.textContent=file?'已生成交付草稿，请核对待确认项。':'当前为合成演示。'
      save.disabled=false
    }catch(e){
      if(id!==generation)return
      result.replaceChildren()
      message.textContent=e instanceof SyntaxError?'JSON 格式错误':e.message
    }
  }
  $('demoDelivery').onclick=()=>{$('deliveryFile').value='';load()}
  $('deliveryFile').onchange=e=>{
    const file=e.target.files[0]
    if(file)load(file)
    else{generation++;result.replaceChildren();message.textContent='';save.disabled=true}
  }
  save.onclick=()=>{
    const a=element('a','')
    const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>设计交付草稿</title><style>body{font:16px/1.65 system-ui;margin:auto;max-width:960px;padding:24px;overflow-wrap:anywhere;color:#183329}article{border-bottom:1px solid #bacdc0}h2{break-after:avoid}</style><main>'+result.innerHTML+'</main></html>'
    a.download='moka-delivery.html'
    a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
})()
