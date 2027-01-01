'use strict'

function setupJointReview(invalidate){
  const dimensions=Object.keys(jointDimensions)
  const states=['未测','通过','失败','不适用']
  const groups=new Map()
  const format='moka-joint-1'
  let revision=0,bound=null,materialChanged=false,prior=null
  const status=$('jointStatus')
  function picker(id,label,options){
    const field=element('label',label)
    const select=element('select','')
    select.id='joint-'+id
    for(const [key,[title]] of Object.entries(options))select.add(new Option(title,key))
    field.append(select)
    $('jointPickers').append(field)
    return select
  }
  const scenario=picker('scenario','业务场景',jointChecks)
  const selectors=dimensions.map(key=>picker(key,...jointDimensions[key]))
  function describe(keys){
    const options=dimensions.map((key,i)=>jointDimensions[key][1][keys[i+1]])
    const [name,cases]=jointChecks[keys[0]]
    return {title:[name,...options.map(opt=>opt[0])].join(' · '),
      instructions:options.map(opt=>opt[1]).join(' '),cases}
  }
  function read(){
    return Array.from(groups.values(),group=>({
      keys:group.keys,
      records:group.rows.map(({id,select,note})=>({id,state:select.value,note:note.value.trim()}))
    }))
  }
  function effective(row){
    return row.note?row.state:'未测'
  }
  function summary(data){
    const totals=Object.fromEntries(states.map(state=>[state,0]))
    for(const group of data)for(const row of group.records)totals[effective(row)]++
    return states.map(state=>state+' '+totals[state]).join(' · ')
  }
  function changed(){
    revision++
    invalidate()
    if(!groups.size){bound=null;materialChanged=false;prior=null}
    const stale=Boolean(isStale())
    status.textContent=stale?'材料或范围已变更。请保存原记录并清空联合记录，再继续。':''
    if($('jointAdd').disabled!==stale){
      $('jointAdd').disabled=stale
      for(const el of $('jointGroups').querySelectorAll('textarea,select,button'))el.disabled=stale
    }
    $('jointPrior').disabled=!groups.size||stale
    $('priorClear').disabled=!prior
    $('priorLabel').textContent=prior?'上版 · '+prior.context:''
    $('jointClear').disabled=!groups.size
    $('jointSummary').textContent=groups.size?groups.size+' 组 · '+summary(read()):'尚未添加验收组合'
    $('jointSave').disabled=!groups.size
  }
  function add(keys,records){
    const uid=keys.join('/')
    const existing=groups.get(uid)
    if(existing){
      existing.panel.open=true
      existing.panel.querySelector('summary').focus()
      status.textContent='该组合已存在，已定位到原记录。'
      return
    }
    const {title,instructions,cases}=describe(keys)
    const panel=element('details','')
    panel.open=!records
    panel.append(element('summary',title),element('p',instructions))
    const rows=cases.map(([id,trigger,expected],index)=>{
      const row=element('article','')
      const select=element('select',''),note=element('textarea','')
      for(const state of states)select.add(new Option(state))
      select.setAttribute('aria-label',trigger+' · 结论')
      note.setAttribute('aria-label',trigger+' · 证据')
      note.rows=2
      note.maxLength=500
      note.placeholder='记录环境、实际表现和脱敏证据位置，或不适用原因'
      const hint=element('small','')
      function update(){
        hint.textContent=select.value!=='未测'&&!note.value.trim()?'缺少依据，按未测统计。':''
      }
      if(records){
        select.value=records[index].state
        note.value=records[index].note
      }
      update()
      row.oninput=()=>{update();changed()}
      row.append(element('strong',trigger),element('p',expected),select,note,hint)
      panel.append(row)
      return {id,select,note}
    })
    const remove=element('button','移除此组')
    remove.onclick=()=>{
      if(rows.some(r=>r.note.value||r.select.selectedIndex)&&!confirm('移除此组及填写的记录？'))return
      panel.remove()
      groups.delete(uid)
      changed()
      $('jointAdd').focus()
    }
    panel.append(remove)
    $('jointGroups').append(panel)
    groups.set(uid,{keys,rows,panel})
  }
  $('jointAdd').onclick=()=>{
    if(!scope().context){
      status.textContent='请先填写验收范围与版本。'
      $('context').focus()
      return
    }
    bound??=scope()
    const keys=[scenario.value,...selectors.map(s=>s.value)]
    const size=groups.size
    if(size>=100&&!groups.has(keys.join('/'))){status.textContent='每份记录最多 100 组，请分批保存。';return}
    add(keys)
    if(groups.size!==size)changed()
  }
  function scope(){
    return {context:$('context').value.trim(),target:Number($('targetSize').value)}
  }
  $('jointSave').onclick=()=>{
    const data={format,...bound,groups:read()}
    if(!data.context){status.textContent='请先填写验收范围与版本。';return}
    const link=element('a','')
    link.download='moka-joint-'+Date.now()+'.json'
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  function validate(data,compare=false){
    const current=scope()
    if(data?.format!==format||!Array.isArray(data.groups)||!data.groups.length||data.groups.length>100)return false
    if(compare){
      if(typeof data.context!=='string'||!data.context.trim()||data.context.length>500)return false
      if(data.target!==current.target)throw Error('触控参考不同，不能直接对照。')
    }else if(!current.context||data.context!==current.context||data.target!==current.target)
      throw Error('请核对验收范围、版本和触控参考，必须与原记录一致。')
    const seen=new Set()
    return data.groups.every(group=>{
      const keys=group?.keys,records=group?.records
      if(!Array.isArray(keys)||keys.length!==dimensions.length+1||!keys.every(k=>typeof k==='string'))return false
      if(!Object.hasOwn(jointChecks,keys[0])||seen.has(keys.join('/')))return false
      seen.add(keys.join('/'))
      if(!dimensions.every((k,i)=>Object.hasOwn(jointDimensions[k][1],keys[i+1])))return false
      const cases=jointChecks[keys[0]][1]
      return Array.isArray(records)&&records.length===cases.length&&records.every((r,i)=>
        r?.id===cases[i][0]&&states.includes(r.state)&&typeof r.note==='string'&&r.note.length<=500)
    })
  }
  $('priorClear').onclick=()=>{prior=null;changed()}
  async function load(event){
    const compare=event.target.id==='jointPrior'
    const file=event.target.files[0]
    if(!file)return
    event.target.value=''
    const request=++revision
    try{
      if(file.size>2000000)throw Error('记录超过 2 MB，请分批导入。')
      const data=JSON.parse(await file.text())
      if(request!==revision)return
      if(!validate(data,compare))throw Error('联合验收记录格式错误，请检查重复组、场景编号与结论。')
      if(compare){
        if(!groups.size||isStale())return
        if(!confirm('请确认两版属于同一业务与测试环境。\n上版 · '+data.context+'\n本次 · '+scope().context))return
        prior=data
        changed()
        return
      }
      if(groups.size)throw Error('已存在验收组合，请先保存并移除，避免覆盖。')
      bound=scope()
      for(const group of data.groups)add(group.keys,group.records)
      changed()
      status.textContent='已恢复联合验收记录，请核对 B 版材料。'
    }catch(e){
      if(request===revision){
        const message=e instanceof SyntaxError?'JSON 格式错误':e.message
        status.textContent=message+(compare&&prior?' 仍使用原对照记录。':'')
      }
    }
  }
  $('jointImport').onchange=$('jointPrior').onchange=load
  function isStale(){
    const current=scope()
    return bound&&(materialChanged||bound.context!==current.context||bound.target!==current.target)
  }
  function scopeChanged(material){
    if(groups.size&&material)materialChanged=true
    changed()
    if(isStale())$('joint').open=true
  }
  function clear(){
    if(groups.size&&!confirm('清空所有联合验收记录？未导出的内容将丢失。'))return false
    groups.clear()
    $('jointGroups').replaceChildren()
    changed()
    return true
  }
  $('jointClear').onclick=clear
  // 按完整组合匹配，不能用模拟结果关闭真机失败。
  function followUp(data,section){
    const previous=new Map((prior?.groups||[]).map(group=>[group.keys.join('/'),group]))
    const rows=[[],[],[],[]]
    const critical=new Set(['wallet/account','wallet/expiry','approval/spender','spot/duplicate',
      'swap/route','withdraw/network','bridge/return','financial/precision','financial/confirm',
      'localization/decimal','recovery/resume'])
    function collect(keys,old,current){
      const {title,cases}=describe(keys)
      cases.forEach(([id,trigger,expected],i)=>{
        const before=old?effective(old[i]):null
        const now=current?effective(current[i]):null
        let rank,label
        if(now==='失败'){
          rank=critical.has(keys[0]+'/'+id)?0:1
          label=before==='失败'?'持续失败':before==='通过'?'新增失败':'本次失败'
        }else if(before==='失败'){
          rank=now==='通过'?3:2
          label=rank===3?'复测通过':'未复验'
        }else return
        rows[rank].push({title,trigger,expected,label,old:old?.[i],current:current?.[i]})
      })
    }
    for(const group of data){
      const key=group.keys.join('/')
      collect(group.keys,previous.get(key)?.records,group.records)
      previous.delete(key)
    }
    for(const group of previous.values())collect(group.keys,group.records,null)
    const panel=section('问题清单与复验')
    if(prior)panel.append(element('p','上版 · '+prior.context+' → 本次 · '+bound.context))
    const labels=['建议 P0','建议 P1','待核对','复测通过']
    panel.append(element('strong',rows.map((items,i)=>labels[i]+' '+items.length).join(' · ')),
      element('p','优先级按场景预设，需结合实际影响核定。未测与不适用不关闭上版失败。'))
    rows.forEach((items,i)=>{
      for(const item of items){
        const heading=i<2?labels[i]+' · '+item.label:item.label
        panel.append(element('h3',heading+' · '+item.trigger),element('p',item.title),element('p',item.expected))
        if(!item.current)panel.append(element('p','本次未覆盖该组合，请按上版条件补测。'))
        for(const [side,row] of [['上版',item.old],['本次',item.current]]){
          if(row)panel.append(element('p',side+' · '+effective(row)+' · '+(row.note||'缺少依据')))
        }
      }
    })
  }
  function render(section,scores){
    if(!groups.size)return
    if(isStale())throw Error('联合验收材料或范围已变更，请保存并清空原记录。')
    const data=read()
    followUp(data,section)
    scores.append(element('strong','联合验收 · '+summary(data)))
    for(const {keys,records} of data){
      const {title,instructions,cases}=describe(keys)
      const panel=section(title)
      panel.append(element('p',instructions))
      records.forEach((row,i)=>{
        const [,trigger,expected]=cases[i]
        if(effective(row)==='失败')scores.append(element('p','联合失败 · '+title+' · '+trigger))
        panel.append(element('strong',effective(row)+' · '+trigger),
          element('p',expected),element('p',row.note||'缺少依据'))
      })
    }
  }
  return {scopeChanged,clear,render}
}
