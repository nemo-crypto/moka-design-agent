'use strict'
const quality=(()=>{
  const suites={
    '金融与 Web3':[
      '极小额、最大额和费用精度，核对最终到账与舍入',
      '报价过期或滑点变化，重新确认前阻止提交',
      '切换链或钱包后，旧授权和余额不得沿用',
      '网络中断或重复点击，核对回执且不重复发送',
      '部分成交、撤单与最终结算状态可区分',
      '授权对象、额度与风险在签名前可读'
    ],
    '国际化':[
      'RTL 阅读顺序与返回方向，地址和交易哈希保持原序',
      '长译文与 200% 字号下，按钮和错误文案可完整阅读',
      '小数点与分组符按地区显示，提交数值不改变',
      '负号、货币符号和资产代码不被截断',
      '时区与跨日记录顺序，时间单位明确',
      '缺少翻译、复数和零值有可读回退'
    ]
  }
  const fields=[]
  for(const [suite,items] of Object.entries(suites)){
    const panel=element('details','')
    panel.append(element('summary',suite+' · '+items.length+' 项'))
    for(const item of items){
      const row=element('article',''),select=element('select',''),note=element('input','')
      select.setAttribute('aria-label',item+' 结论')
      for(const option of ['未测','通过','失败','不适用'])select.add(new Option(option))
      note.placeholder='记录证据或不适用原因'
      note.setAttribute('aria-label',item+' 依据')
      row.append(element('strong',item),select,note)
      panel.append(row)
      fields.push({suite,item,select,note})
    }
    $('special').append(panel)
  }
  function read(){
    return fields.map(({suite,item,select,note})=>({
      suite,item,state:note.value.trim()?select.value:'未测',note:note.value.trim()
    }))
  }
  function reset(){
    for(const f of fields){f.select.selectedIndex=0;f.note.value=''}
  }
  function render(section,demo){
    const rows=read()
    for(const suite of Object.keys(suites)){
      const group=section(suite+' · B 专项验收')
      for(const row of rows.filter(r=>r.suite===suite)){
        group.append(element('p',(demo?'未测':row.state)+'　'+row.item+(demo||!row.note?'':' · '+row.note)))
      }
    }
  }
  return {render,reset,read}
})()
