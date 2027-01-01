'use strict'
;(()=>{
  const result=$('result'),save=$('saveReport'),status=$('compareStatus')
  const types={shot:'截图',board:'画板 JSON',review:'评审 JSON'}
  let generation=0
  function invalidate(){
    generation++
    result.replaceChildren()
    status.textContent=''
    save.disabled=true
    $('snapshot').disabled=true
  }
  const joint=setupJointReview(invalidate)
  function resetEvidence(material=false){
    quality.reset()
    joint.scopeChanged(material)
  }
  for(const side of ['A','B']){
    const box=element('article','')
    box.append(element('h2',side==='A'?'A · 修改前':'B · 修改后'))
    for(const [key,title] of Object.entries(types)){
      const input=element('input','')
      input.type='file'
      input.accept=key==='shot'?'image/png,image/jpeg':'.json'
      input.id=side+key
      input.onchange=()=>{if(side==='B')resetEvidence(true);else invalidate()}
      const label=element('label',title)
      label.append(input)
      box.append(label)
    }
    $('inputs').append(box)
  }
  const threshold=()=>Number($('targetSize').value)
  $('targetSize').onchange=()=>resetEvidence()
  $('context').oninput=()=>resetEvidence()
  $('special').oninput=invalidate
  $('previousShot').onchange=invalidate
  $('previousBoard').onchange=invalidate
  $('clearInputs').onclick=()=>{
    if(!joint.clear())return
    $('previousShot').value=''
    $('previousBoard').value=''
    for(const input of $('inputs').querySelectorAll('input'))input.value=''
    $('context').value=''
    resetEvidence()
  }
  function review(data){
    if(typeof data.includeStyle!=='boolean'||typeof data.subject!=='string'||!data.subject.trim()||!Array.isArray(data.rows))throw Error('评审缺少对象、维度配置或记录')
    const expected=data.includeStyle?[...dimensions,aesthetic]:dimensions
    if(data.rows.length!==expected.length)throw Error('维度数量不符')
    const rows=expected.map(([name])=>{
      const row=data.rows.find(r=>r?.name===name)
      if(!row||typeof row.note!=='string'||typeof row.state!=='string'||!Object.hasOwn(states,row.state))throw Error('无效维度或状态 · '+name)
      return {name,state:row.state,note:row.note}
    })
    const visual=data.visual
    if(visual!==undefined&&(!data.includeStyle||!Array.isArray(visual)||visual.length!==visualAxes.length||
        visual.some((v,i)=>v?.name!==visualAxes[i][0]||![null,0,1,2].includes(v.level))))
      throw Error('视觉参考分项与当前量表不匹配')
    return {subject:data.subject,rows,visual,...assess(rows,data.includeStyle)}
  }
  function canvas(w,h){
    if(!w||!h||w*h>12000000||Math.max(w,h)>16384)throw Error('图片尺寸超限，请按画板切分')
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    return c
  }
  async function decode(file){
    if(!['image/png','image/jpeg'].includes(file.type)||file.size>12*1024*1024)throw Error('仅支持 12 MB 内 PNG 或 JPEG')
    const image=await createImageBitmap(file)
    try{
      const c=canvas(image.width,image.height)
      c.getContext('2d').drawImage(image,0,0)
      return c
    }finally{image.close()}
  }
  async function read(side){
    const out={}
    const prior=side==='上版'
    for(const key of prior?['board','shot']:Object.keys(types)){
      const id=prior?({board:'previousBoard',shot:'previousShot'})[key]:side+key
      const file=$(id).files[0]
      if(!file)continue
      try{
        if(key==='shot')out.shot=await decode(file)
        else{
          if(file.size>2000000)throw Error('JSON 超过 2 MB')
          const data=JSON.parse(await file.text())
          if(key==='board'){
            out.board=inspect(data,threshold())
            out.raw=data
          }else out.review=review(data)
        }
      }catch(e){throw Error(side+' '+types[key]+' · '+(e instanceof SyntaxError?'JSON 格式错误':e.message))}
    }
    return out
  }
  function percentage(count,total){
    if(count===0)return '0%'
    if(count===total)return '100%'
    const value=(100*count/total).toFixed(3)
    return value==='100.000'?'>99.999%':value==='0.000'?'<0.001%':value+'%'
  }
  function diff(a,b,prior){
    const {width:w,height:h}=a
    const c=canvas(w,h),ctx=c.getContext('2d')
    let count=0,left=w,top=h,right=0,bottom=0
    const tile=64,columns=Math.ceil(w/tile)
    const tileCount=columns*Math.ceil(h/tile)
    const categories=[
      {name:'新增差异',color:[224,30,80,255],label:'红色',hint:'优先复核本次改动和动态内容'},
      {name:'仍有差异',color:[219,139,0,255],label:'橙色',hint:'对照设计稿核对字体、颜色与布局'},
      {name:'已恢复',color:[0,145,123,255],label:'绿色',hint:'确认当前内容与基准属于同一场景'}
    ].map(item=>({...item,total:0,tiles:new Uint32Array(tileCount)}))
    // 三图共用分片和差异画布，按坐标判定是否偏离同一基准。
    for(let y=0;y<h;y+=128){
      const rows=Math.min(h-y,128)
      const first=a.getContext('2d').getImageData(0,y,w,rows)
      const second=b.getContext('2d').getImageData(0,y,w,rows)
      const src=new Uint32Array(first.data.buffer),dst=new Uint32Array(second.data.buffer)
      const old=prior&&new Uint32Array(prior.getContext('2d').getImageData(0,y,w,rows).data.buffer)
      for(let i=0;i<src.length;i++){
        const changed=src[i]!==dst[i],wasChanged=old&&src[i]!==old[i]
        if(!changed&&!wasChanged){second.data[i*4+3]>>=2;continue}
        const x=i%w,line=y+Math.floor(i/w)
        const index=Math.floor(line/tile)*columns+Math.floor(x/tile)
        const category=categories[!changed?2:wasChanged?1:0]
        category.total++
        category.tiles[index]++
        second.data.set(category.color,i*4)
        if(!changed)continue
        left=Math.min(x,left);top=Math.min(line,top)
        right=Math.max(x,right);bottom=Math.max(line,bottom)
        count++
      }
      ctx.putImageData(second,0,y)
    }
    function hotspots(tiles){
      const areas=[]
      tiles.forEach((pixels,i)=>{
        if(!pixels)return
        const x=i%columns*tile,y=Math.floor(i/columns)*tile
        areas.push({x,y,pixels,width:Math.min(tile,w-x),height:Math.min(tile,h-y)})
      })
      return areas.sort((a,b)=>b.pixels-a.pixels).slice(0,3)
    }
    const summary=categories.map(({tiles,...item})=>({...item,areas:hotspots(tiles)}))
    return {c,count,categories:summary,bounds:count?[left,top,right,bottom].join(', '):'无'}
  }
  function showAreas(box,areas){
    for(const {x,y,pixels,width,height} of areas){
      box.append(element('p','左上角 ('+x+', '+y+') · '+width+' × '+height+' · '+pixels+' 个变化像素'))
    }
  }
  function picture(c,title){
    const group=element('div','')
    const img=element('img','')
    img.alt=title;img.src=c.toDataURL()
    if(img.getAttribute('src')==='data:,')throw Error('画布过大，请缩小后重试')
    group.append(element('h3',title+' · '+c.width+' × '+c.height),img)
    return group
  }
  function section(title){
    const box=element('article','')
    box.append(element('h2',title))
    result.append(box)
    return box
  }
  function render(a,b,context,demo,previous,previousShot){
    if(!Object.keys(b).length)throw Error('请至少提供一项修改后 B 的材料。')
    result.append(element('h2',demo?'合成演示 · 非真实验收':'设计验收记录'),element('p',context+' · '+new Date().toLocaleString('zh-CN')))
    const scores=section('评审结果')
    if(!demo){
      const checks=quality.read()
      const failed=checks.filter(row=>row.state==='失败')
      const untested=checks.filter(row=>row.state==='未测').length
      const blockers=b.review?.rows.filter(row=>row.state==='block')||[]
      scores.append(element('strong','B 版优先处理 · '+(b.review?'阻断 '+blockers.length:'缺少评审')+
        ' · 专项失败 '+failed.length+' · 专项未测 '+untested))
      for(const row of blockers)scores.append(element('p','阻断 · '+row.name+' · '+(row.note.trim()||'请补充依据')))
      for(const row of failed)scores.append(element('p','专项失败 · '+row.suite+' / '+row.item))
      if(blockers.length||failed.length)scores.append(element('p','先复核阻断与失败场景，评分不能抵消这些问题。'))
    }
    for(const [side,record] of [['A',a.review],['B',b.review]]){
      scores.append(element('p',record?side+' · '+record.subject+' · '+(record.score===null?'未计分':record.score+' 分')+' · 阻断 '+record.blockers+' · 待补 '+record.pending:side+' · 未提供评审'))
    }
    if(a.review&&b.review){
      const eligible=r=>r.rows.filter(x=>x.state!=='na').map(x=>x.name).join('/')
      const compatible=a.review.rows.length===b.review.rows.length&&eligible(a.review)===eligible(b.review)
      if(compatible&&a.review.visual&&b.review.visual&&a.review.rows.at(-1).state!=='na'){
        const changes=section('视觉参考变化 · 不计入正式分差')
        a.review.visual.forEach(({name,level},i)=>{
          const next=b.review.visual[i].level
          const message=level===null||next===null?'缺少观察，不比较':
            level+' → '+next+(next<level?' · 优先复核':'')
          changes.append(element('p',name+' · '+message))
        })
      }
      const delta=b.review.score-a.review.score
      if(compatible&&a.review.score!==null&&b.review.score!==null&&delta<0){
        scores.append(element('p','评分下降，请逐项核对变更维度与评审证据。'))
      }
      scores.append(element('strong',!compatible?'维度或适用范围不同，不计算分差':
        [a.review.score,b.review.score].includes(null)?'存在未计分版本，不计算分差':
        '同范围分差 '+(delta>0?'+':'')+delta+' 分'))
    }
    for(const [side,record] of [['A',a.review],['B',b.review]]){
      if(!record)continue
      const details=section(side+' · 维度与依据')
      record.visual?.forEach(({name,level},i)=>{
        const note=level===null?'未观察':level+' · '+visualAxes[i][level+1]
        details.append(element('p','视觉参考 · '+name+' · '+note))
      })
      for(const row of record.rows)details.append(element('p',row.name+' / '+states[row.state]+' · '+(row.note.trim()||'缺少证据')))
    }
    if(a.raw&&b.raw)showRecheck(section,a.raw,b.raw,previous)
    const comparison=section('画板与优化建议 · 触控参考 '+threshold())
    for(const [side,items] of [['A',a.board],['B',b.board]]){
      comparison.append(element('strong',side+' · '+(items?'待核实 '+items.length+' 项':'未提供画板')))
      for(const f of items||[])comparison.append(element('p',f.id+' · '+f.issue+' · '+f.fix))
    }
    if(b.raw?.nodes&&!b.raw.checkedFrames){
      const advice=element('div','')
      pageReview.render(b.raw,advice,false)
      result.append(advice)
    }
    if(a.raw&&b.raw){
      const warnings=pageReview.compare(a.raw,b.raw)
      if(warnings.length){
        const group=section('新增风险 · '+warnings.length+' 项')
        group.append(element('p','仅列出两版都有测量依据且从正常变为异常的项目。请核对主题、文字倍率和组件用途。'))
        for(const warning of warnings.slice(0,100))group.append(element('p',warning))
        if(warnings.length>100)group.append(element('p','仅列出前 100 项。'))
      }
      const diffSection=section('节点偏差 · A 基准 → B 实现')
      for(const change of implementationDiff(a.raw,b.raw))diffSection.append(element('p',change))
    }
    if(!demo)joint.render(section,scores)
    quality.render(section,demo)
    const images=section('像素对比')
    const pair=element('div','')
    pair.className='pair'
    images.append(pair)
    if(a.shot)pair.append(picture(a.shot,'A'))
    if(b.shot)pair.append(picture(b.shot,'B'))
    if(previousShot&&(!a.shot||!b.shot))images.append(element('p','上版截图复验需要 A 基准和 B 实现截图。'))
    if(!a.shot||!b.shot)images.append(element('p','缺少配对截图，未比较像素。'))
    else if(a.shot.width!==b.shot.width||a.shot.height!==b.shot.height)images.append(element('p','截图尺寸不同，未拉伸比较。请核对视口和像素倍率。'))
    else{
      const comparable=previousShot&&previousShot.width===a.shot.width&&previousShot.height===a.shot.height
      if(previousShot&&!comparable)images.append(element('p','上版截图尺寸不同，仅比较 A 与 B。'))
      const {c,count,bounds,categories}=diff(a.shot,b.shot,comparable?previousShot:null)
      const total=c.width*c.height
      images.append(element('p','变化 '+count+' 像素 · '+percentage(count,total)+' · 左上至右下坐标 '+bounds))
      if(comparable){
        const priorCount=categories[1].total+categories[2].total
        images.append(element('h3','相对 A 的像素一致率 · 上版 '+percentage(total-priorCount,total)+' → 本次 '+percentage(total-count,total)))
        if(count||priorCount)images.append(picture(c,'新增差异（红色） · 仍有差异（橙色） · 已恢复（绿色）'))
        for(const item of categories){
          images.append(element('h3',item.name+' · '+item.total+' 像素'))
          if(item.total){
            images.append(element('p',item.label+' · '+item.hint+'。下方最多列出三个差异集中的网格。'))
            showAreas(images,item.areas)
          }
        }
      }else{
        images.append(element('p','A 与 B 像素一致率 '+percentage(total-count,total)))
        if(count){
          images.append(picture(c,'变化区域（红色）'),element('h3','差异最多的网格 · 按变化像素数排序'))
          showAreas(images,categories[0].areas)
        }
      }
    }
    result.append(element('p','按解码后的 RGBA 逐像素比较。差异可能来自字体、动态内容或数据变化。分数由人工评审记录复算，未验证证据真实性。真机、读屏、触觉与接口行为需另行复核。本报告不作发布批准。'))
  }
  function synthetic(bad){
    const shot=canvas(740,240),ctx=shot.getContext('2d')
    ctx.fillStyle='#ebf2ee';ctx.fillRect(0,0,740,240)
    ctx.fillStyle='#154c39';ctx.fillRect(32,32,164,16)
    ctx.fillRect(bad?300:420,145,180,bad?30:48)
    ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.fillText('核对报价',bad?350:470,bad?166:175)
    ctx.fillStyle='#848e89';ctx.fillRect(360,0,20,240)
    const board=inspect({width:740,height:240,hinge:{x:360,y:0,width:20,height:240},nodes:[
      {id:'confirm',role:'button',x:bad?300:420,y:145,width:180,height:bad?30:48}
    ]},threshold())
    const rows=dimensions.map(([name],i)=>({name,state:[0,3].includes(i)?(bad?'1':'2'):'na',note:i===0||i===3?(bad?'按钮被中缝遮挡且过小':'按钮位于右侧，尚待真机验证'):'合成案例只对照层级与适配'}))
    return {shot,board,review:review({subject:bad?'原稿':'调整稿',rows,includeStyle:false})}
  }
  async function compare(demo){
    invalidate()
    const token=generation
    status.textContent='正在比对…'
    try{
      const context=demo?'双屏模拟 · 740 × 240':$('context').value.trim()
      if(!context)throw Error('请填写验收范围与环境。')
      const [a,b,prior]=demo?[synthetic(true),synthetic(false)]:await Promise.all([read('A'),read('B'),read('上版')])
      if(token!==generation)return
      if(prior?.raw&&(!a.raw||!b.raw))throw Error('提供上版实现时，请同时导入 A 基准和 B 实现画板。')
      render(a,b,context,demo,prior?.raw,prior?.shot)
      status.textContent=demo?'当前展示合成数据，未使用导入文件。':'报告已生成，请复核差异和未测项。'
      save.disabled=false
      if(!demo)prepareSnapshot(context,b)
    }catch(error){
      if(token!==generation)return
      result.replaceChildren()
      status.textContent=error.message
    }
  }
  $('run').onclick=()=>compare(false)
  $('example').onclick=()=>compare(true)
  function prepareSnapshot(context,b){
    const snapshot={
      format:'moka-quality-1',context,time:new Date().toISOString(),target:threshold(),
      version:b.review?.subject||$('Bboard').files[0]?.name||$('Bshot').files[0]?.name,
      ratings:b.review?.rows.map(r=>r.note.trim()?r.state:'pending')??null,
      findings:b.board?.length??null,
      checks:quality.read().map(r=>r.state)
    }
    const button=$('snapshot')
    button.disabled=false
    button.onclick=()=>{
      const link=element('a','')
      link.download='moka-quality-'+Date.now()+'.json'
      link.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}))
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    }
  }
  async function loadRecord(file){
    if(file.size>65536)throw Error('单份记录不能超过 64 KB')
    const r=JSON.parse(await file.text())
    if(!r||r.format!=='moka-quality-1'||typeof r.context!=='string'||!r.context.trim()||
      typeof r.version!=='string'||!r.version.trim()||typeof r.time!=='string'||!Number.isFinite(Date.parse(r.time))||
      ![44,48].includes(r.target)||!(r.findings===null||Number.isSafeInteger(r.findings)&&r.findings>=0)||
      !Array.isArray(r.checks)||r.checks.length!==quality.read().length||
      !r.checks.every(v=>['未测','通过','失败','不适用'].includes(v)))throw Error('质量记录格式错误')
    let score=null,scope=null
    if(r.ratings!==null){
      if(!Array.isArray(r.ratings)||![6,7].includes(r.ratings.length)||
        !r.ratings.every(v=>['pending','0','1','2','na','block'].includes(v)))throw Error('评分格式错误')
      const rows=r.ratings.map(state=>({state,note:state==='pending'?'':'已记录'}))
      score=assess(rows,rows.length===7).score
      scope=r.ratings.map(v=>v==='na'?'0':'1').join('')
    }
    return {...r,score,scope}
  }
  let batch=0
  $('records').onchange=async event=>{
    const request=++batch,trend=$('trend'),files=Array.from(event.target.files)
    trend.replaceChildren()
    if(!files.length)return
    try{
      if(files.length>100)throw Error('每次最多 100 个版本')
      const records=await Promise.all(files.map(loadRecord))
      if(request!==batch)return
      if(records.some(r=>r.context!==records[0].context||r.target!==records[0].target))
        throw Error('验收范围或触控参考不同，请分组导入。')
      records.sort((a,b)=>Date.parse(a.time)-Date.parse(b.time))
      trend.append(element('strong',records[0].context+' · '+records.length+' 个版本'))
      records.forEach((r,i)=>{
        const prev=records[i-1],card=element('article','')
        let label=r.score===null?'未计分':r.score+' 分'
        if(prev&&prev.scope===r.scope&&prev.score!==null&&r.score!==null){
          const delta=r.score-prev.score
          label+=' · 较上版 '+(delta>0?'+':'')+delta+' 分'
        }
        card.append(element('strong',r.version+'　'+label),element('small',new Date(r.time).toLocaleString('zh-CN')))
        if(r.score!==null){
          const bar=document.createElement('meter')
          bar.max=100
          bar.value=r.score
          bar.setAttribute('aria-label',r.version+' 评分')
          card.append(bar)
        }
        const count=state=>r.checks.filter(v=>v===state).length
        card.append(element('p','画板提示 '+(r.findings??'未检')+' · 专项通过 '+count('通过')+' · 失败 '+count('失败')+' · 未测 '+count('未测')+' · 不适用 '+count('不适用')))
        trend.append(card)
      })
    }catch(e){
      if(request===batch)trend.textContent=e instanceof SyntaxError?'请检查 JSON 格式':e.message
    }
  }
  save.onclick=()=>{
    const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>设计验收记录</title><style>body{font:16px/1.6 system-ui;color:#183329;max-width:960px;margin:auto;padding:24px;overflow-wrap:anywhere}article{border-top:1px solid #bacdc0}img{max-width:100%;max-height:600px}h2,h3{break-after:avoid}p{white-space:pre-wrap}</style><main>'+result.innerHTML+'</main></html>'
    const link=element('a','')
    link.download='moka-acceptance.html'
    link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
})()
