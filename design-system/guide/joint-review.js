'use strict'

function setupJointReview(invalidate){
  const dimensions=Object.keys(jointDimensions)
  const states=['未测','通过','失败','不适用']
  const groups=new Map()
  const format='moka-joint-1'
  let revision=0,bound=null,materialChanged=false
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
    if(!groups.size){bound=null;materialChanged=false}
    const stale=Boolean(isStale())
    status.textContent=stale?'材料或范围已变更。请保存原记录并清空联合记录，再继续。':''
    if($('jointAdd').disabled!==stale){
      $('jointAdd').disabled=stale
      for(const el of $('jointGroups').querySelectorAll('textarea,select,button'))el.disabled=stale
    }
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
  function validate(data){
    const current=scope()
    if(data?.format!==format||!Array.isArray(data.groups)||!data.groups.length||data.groups.length>100)return false
    if(!current.context||data.context!==current.context||data.target!==current.target)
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
  $('jointImport').onchange=async event=>{
    const file=event.target.files[0]
    if(!file)return
    event.target.value=''
    const request=++revision
    try{
      if(file.size>2000000)throw Error('记录超过 2 MB，请分批导入。')
      const data=JSON.parse(await file.text())
      if(request!==revision)return
      if(!validate(data))throw Error('联合验收记录格式错误，请检查重复组、场景编号与结论。')
      if(groups.size)throw Error('已存在验收组合，请先保存并移除，避免覆盖。')
      bound=scope()
      for(const group of data.groups)add(group.keys,group.records)
      changed()
      status.textContent='已恢复联合验收记录，请核对 B 版材料。'
    }catch(e){
      if(request===revision)status.textContent=e instanceof SyntaxError?'JSON 格式错误':e.message
    }
  }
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
  function render(section,scores){
    if(!groups.size)return
    if(isStale())throw Error('联合验收材料或范围已变更，请保存并清空原记录。')
    const data=read()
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
