'use strict'
;(()=>{
  const host=$('panels'),panels=[...host.children]
  const prompts=['视觉重心 · 第一眼看见的数值与任务是否一致？','留白 · 哪两组信息容易被误读成一组？','比例 · 放大字号后哪些单位或操作被挤出？','层次 · 异常状态是否压过次要装饰？','品牌 · 去掉标志后哪些细节仍有辨识度？']
  const notes={}
  choices('looks',[
    ['极简','弱化卡片边界，用留白分组。检查价格与单位是否仍紧邻。'],
    ['瑞士网格','以粗分隔线和标题建立阅读顺序。检查大字是否抢过关键价格。'],
    ['玻璃拟态','适用于低密度概览。切换明暗主题核对透明背景上的说明文字。'],
    ['科技金融','等宽数字和紧凑间距适合连续扫读。不要压缩操作热区。'],
    ['精致典雅','衬线数字与金色细线适合资产概览。检查小数点和负号辨识度。'],
    ['专业交易终端','用表格数字和分栏标题区分持仓、订单和市场数据。检查连续刷新时小数点与状态是否保持稳定。']
  ],([name,hint])=>{
    host.dataset.look=[...$('looks').children].findIndex(b=>b.getAttribute('aria-pressed')==='true')
    $('lookHint').textContent=hint
    notes[name]??={}
    $('critique').replaceChildren()
    for(const question of prompts){
      const label=element('label',question),input=element('textarea','')
      input.rows=3
      input.value=notes[name][question]||''
      input.oninput=()=>{notes[name][question]=input.value}
      label.append(input)
      $('critique').append(label)
    }
  })
  $('saveNotes').onclick=()=>{
    const a=element('a','')
    a.download='moka-critique.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(notes,null,2)],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function reorder(list){
    host.replaceChildren(...list)
    list.forEach((panel,i)=>{
      const [prev,next]=panel.querySelectorAll('.move')
      prev.disabled=i===0
      next.disabled=i===list.length-1
    })
    $('deskStatus').textContent=list.map(p=>p.querySelector('h2').textContent).join(' → ')
  }
  let dragged
  for(const panel of panels){
    const title=panel.querySelector('h2'),row=element('div','')
    row.className='bar'
    title.draggable=true
    title.ondragstart=e=>{dragged=panel;e.dataTransfer.setData('text/plain',title.textContent)}
    title.ondragend=()=>{dragged=null}
    panel.ondragover=e=>{if(dragged)e.preventDefault()}
    panel.ondrop=e=>{
      if(!dragged)return
      e.preventDefault()
      const list=[...host.children],index=list.indexOf(panel)
      list.splice(list.indexOf(dragged),1)
      list.splice(index,0,dragged)
      dragged=null
      reorder(list)
    }
    row.append(title)
    for(const dir of [-1,1]){
      const button=element('button',dir<0?'前移':'后移')
      button.className='move'
      button.setAttribute('aria-label',title.textContent+button.textContent)
      button.onclick=()=>{
        const list=[...host.children],index=list.indexOf(panel)
        list.splice(index,1)
        list.splice(index+dir,0,panel)
        reorder(list)
        const focus=button.disabled?row.querySelector('.move:enabled'):button
        focus.focus()
      }
      row.append(button)
    }
    panel.prepend(row)
  }
  $('density').onchange=()=>{host.dataset.columns=$('density').selectedIndex}
  $('defaultDesk').onclick=()=>{
    $('density').selectedIndex=0
    $('density').onchange()
    reorder(panels)
  }
  reorder(panels)
  const candles=[[2500,2512,2496,2508],[2508,2510,2492,2498],[2498,2515,2497,2512],[2512,2525,2508,2519],[2519,2520,2501,2506],[2506,2519,2505,2515]]
  const depth=[[2512,8],[2513,5],[2514,2],[2516,3],[2517,7],[2518,11]]
  const portfolio=[['ETH',5030],['BTC',2680],['USDC',1530],['SOL',820],['其他',240]]
  const series=[
    ['K 线','按分钟显示开、高、低、收。空心上涨，实心下跌，影线标示极值。',candles],
    ['深度图','横轴为价格，纵轴为累计 ETH。左买右卖，中间保留价差。',depth],
    ['资产曲线','每分钟按收盘价估算 2 ETH 的 USDC 市值，纵轴局部放大。',candles.map(c=>c[3]*2)],
    ['盈亏','持仓 2 ETH，每枚成本 2,500 USDC，零线上方为盈利，下方为亏损，单位 USDC。',candles.map(c=>(c[3]-2500)*2)],
    ['资产分布','合成组合按 USDC 估值。条长表示占总资产的比例，百分比独立四舍五入。',portfolio]
  ]
  choices('plots',series,row=>{
    const [name,hint,data]=row,index=series.indexOf(row)
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 360 210')
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',name+' · '+hint)
    function draw(tag,attrs,text){
      const node=document.createElementNS(svg.namespaceURI,tag)
      for(const [key,val] of Object.entries(attrs))node.setAttribute(key,val)
      if(text!==undefined)node.textContent=text
      svg.append(node)
    }
    if(data===portfolio){
      const total=data.reduce((sum,[,amount])=>sum+amount,0)
      const text=(x,y,value,end=false)=>draw('text',{x,y,fill:'currentColor','font-size':14,
        'text-anchor':end?'end':'start'},value)
      const heading='总估值 '+total.toLocaleString('en-US')+' USDC'
      text(8,18,heading)
      $('chartData').replaceChildren(element('p',heading))
      data.forEach(([asset,amount],i)=>{
        const top=36+i*36,ratio=amount/total
        const value=amount.toLocaleString('en-US')+' USDC · '+(ratio*100).toFixed(1)+'%'
        text(8,top+5,asset)
        text(352,top+5,value,true)
        draw('rect',{x:8,y:top+12,width:344,height:6,rx:3,fill:'var(--line)'})
        draw('rect',{x:8,y:top+12,width:344*ratio,height:6,rx:3,fill:'var(--accent)'})
        $('chartData').append(element('p',asset+' · '+value))
      })
      $('graph').replaceChildren(svg)
      $('chartHint').textContent=hint
      return
    }
    const [low,high]=[[2490,2530],[0,12],[4990,5050],[-10,40]][index]
    const y=v=>175-150*(v-low)/(high-low)
    const x=i=>index===1?70+(depth[i][0]-2512)*44:76+i*50
    const line=(x1,y1,x2,y2,stroke)=>draw('line',{x1,y1,x2,y2,stroke,'stroke-width':1.5})
    for(const tick of [high,index===3?0:(low+high)/2,low]){
      line(50,y(tick),350,y(tick),tick===0?'currentColor':'var(--line)')
      draw('text',{x:2,y:y(tick)+4,fill:'currentColor','font-size':13},tick)
    }
    $('chartData').replaceChildren()
    data.forEach((v,i)=>{
      const label=index===1?v[0]:'10:0'+i
      if(index!==1||[0,2,3,5].includes(i))draw('text',{x:x(i),y:197,fill:'currentColor','text-anchor':'middle','font-size':12},label)
      $('chartData').append(element('p',index===1?(i<3?'买 ':'卖 ')+label+' USDC · '+v[1]+' ETH':label+'　'+(index===0?v.join(' / '):v)+' USDC'))
      const accent='var(--accent)'
      if(index===0){
        const [open,h,l,close]=v
        line(x(i),y(h),x(i),y(l),accent)
        draw('rect',{x:x(i)-10,y:y(Math.max(open,close)),width:20,height:Math.abs(y(open)-y(close)),fill:open>close?accent:'var(--surface)',stroke:accent,'stroke-width':2})
      }else if(index===1){
        const color=i<3?accent:'var(--error)'
        if(i!==2&&i!==5){
          const step=i<3?x(i):x(i+1)
          line(x(i),y(v[1]),step,y(v[1]),color)
          line(step,y(v[1]),step,y(data[i+1][1]),color)
          line(step,y(data[i+1][1]),x(i+1),y(data[i+1][1]),color)
        }
        draw('circle',{cx:x(i),cy:y(v[1]),r:3,fill:color})
      }else if(index===2){
        if(i)line(x(i-1),y(data[i-1]),x(i),y(v),accent)
        draw('circle',{cx:x(i),cy:y(v),r:3,fill:accent})
      }else draw('rect',{x:x(i)-12,y:y(Math.max(v,0)),width:24,height:Math.abs(y(v)-y(0)),fill:v<0?'var(--error)':accent})
    })
    $('graph').replaceChildren(svg)
    $('chartHint').textContent=hint
  })
})()
