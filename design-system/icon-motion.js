// 在本地图标上按部件编排动效。预览与无脚本 SVG 导出使用相同的关键帧。
window.mokaIconMotion=(()=>{
 const catalog=new Map(`bell|ring|通知 铃铛
download|down|下载
upload|up|上传
wallet|clasp|钱包
chart-no-axes-column|bars|柱状图 行情
clock|tick|时钟 时间
heart|beat|心跳 喜欢
check|draw|完成 确认
arrow-right-left|swap|兑换 划转
refresh-cw|turn|刷新 同步
eye|blink|查看 余额
coins|flip|代币 金币
lock|unlock|锁 安全
mail|letter|邮件
activity|draw|趋势 心电
search|scan|搜索
trending-up|rise|上涨 价格
trending-down|rise|下跌 价格
chart-line|line|走势 折线图
bitcoin|flip|比特币
shield-check|draw|验证 安全
fingerprint-pattern|draw|指纹
key-round|twist|密钥
settings|turn|设置
loader-circle|turn|加载
compass|twist|指南针
sun|turn|日间
moon|tilt|夜间
star|pop|收藏
bookmark|drop|书签
copy|nudge|复制
clipboard-check|draw|已复制
send|send|发送
rocket|send|发射
arrow-up-right|send|转出
arrow-down-left|receive|转入
arrow-right|right|下一步
arrow-left|left|上一步
chevron-down|drop|展开
chevron-up|lift|收起
plus|quarter|添加
x|quarter|关闭
menu|menu|菜单
ellipsis|dots|更多
message-circle|pop|消息
alarm-clock|ring|闹钟
bell-ring|ring|提醒
volume-2|pulse|声音
wifi|pulse|网络
zap|flash|闪电
battery-charging|flash|充电
triangle-exclamation-point|shake|警告
circle-exclamation-point|shake|异常
circle-check|draw|成功
circle-x|shake|失败
trash|tilt|删除
pencil|tilt|编辑
qr-code|pulse|二维码
scan-line|sweep|扫码
link|nudge|链接`.split('\n').map(line=>{
  const [name,effect,words]=line.split('|')
  return ['lucide:'+name,{effect,words}]
 }))
 const license="ISC License\n\nCopyright (c) 2026 Lucide Icons and Contributors\n\nPermission to use, copy, modify, and/or distribute this software for any\npurpose with or without fee is hereby granted, provided that the above\ncopyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES\nWITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF\nMERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR\nANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES\nWHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN\nACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF\nOR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.\n\n---\n\nThe following Lucide icons are derived from the Feather project:\n\nairplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out\n\nThe MIT License (MIT) (for the icons listed above)\n\nCopyright (c) 2013-present Cole Bemis\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n"
 const frames={
  ring:'20%{transform:rotate(-15deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-7deg)}80%{transform:rotate(4deg)}',
  down:'0%{transform:translateY(-2px);opacity:.2}55%{transform:translateY(3px)}80%{transform:translateY(-1px)}',
  up:'0%{transform:translateY(3px);opacity:.2}60%{transform:translateY(-2px)}',
  clasp:'40%{transform:translateX(1.6px) scaleX(.7)}70%{transform:translateX(-1px)}',
  bars:'0%{transform:scaleY(.08)}65%{transform:scaleY(1.06)}',
  tick:'0%{transform:rotate(-180deg)}80%{transform:rotate(8deg)}',
  beat:'20%,65%{transform:scale(.8)}35%,78%{transform:scale(1.04)}',
  draw:'0%{stroke-dashoffset:1;opacity:0}15%{opacity:1}100%{stroke-dashoffset:0}',
  swap:'0%{transform:translateX(-4px);opacity:.1}70%{transform:translateX(1px)}',
  reverse:'0%{transform:translateX(4px);opacity:.1}70%{transform:translateX(-1px)}',
  turn:'from{transform:rotate(-360deg)}to{transform:rotate(0deg)}',
  blink:'35%{transform:scaleY(.07)}60%{transform:scaleY(1.04)}',
  flip:'0%,100%{transform:scaleX(1)}25%,75%{transform:scaleX(.07)}50%{transform:scaleX(-1)}',
  unlock:'30%,55%{transform:translateY(-.8px) skewX(-18deg)}80%{transform:translateY(.8px)}',
  letter:'45%{transform:scaleY(-.62)}75%{transform:scaleY(1.1)}',
  scan:'20%{transform:translate(-1px,-1px)}55%{transform:translate(1px,-1px)}80%{transform:translate(1px,1px)}',
  rise:'0%{stroke-dashoffset:-1;opacity:0}100%{stroke-dashoffset:0}',
  twist:'32%{transform:rotate(-34deg) scale(.88)}66%{transform:rotate(13deg)}',
  tilt:'35%{transform:rotate(-13deg) scale(.92)}65%{transform:rotate(7deg)}',
  pop:'0%{transform:scale(.55);opacity:.3}58%{transform:scale(1.05)}80%{transform:scale(.94)}',
  drop:'42%{transform:translateY(2px)}72%{transform:translateY(-1px)}',
  lift:'42%{transform:translateY(-2px)}72%{transform:translateY(1px)}',
  nudge:'35%{transform:translate(1px,-1px) scale(.89)}70%{transform:translate(-1px,1px)}',
  send:'40%{transform:translate(3px,-3px) scale(.7);opacity:0}41%{transform:translate(-3px,3px) scale(.7);opacity:0}',
  receive:'0%{transform:translate(3px,-3px) scale(.7);opacity:.1}62%{transform:translate(-1px,1px)}',
  right:'40%{transform:translateX(2.5px)}75%{transform:translateX(-1px)}',
  left:'40%{transform:translateX(-2.5px)}75%{transform:translateX(1px)}',
  quarter:'0%{transform:rotate(-90deg) scale(.8)}75%{transform:rotate(7deg)}',
  menu:'45%{transform:scaleX(.38)}',
  dots:'40%{transform:translateY(-4px)}65%{transform:translateY(1px)}',
  pulse:'30%{transform:scale(.8);opacity:.35}70%{transform:scale(1)}',
  flash:'20%,52%{opacity:.12}36%,68%{opacity:1}',
  shake:'20%,60%{transform:translateX(-1px)}40%,80%{transform:translateX(1px)}',
  sweep:'0%{transform:translateY(-6px)}65%{transform:translateY(6px)}'
 }
 const pieces={
  down:['M3 15v4q0 2 2 2h14q2 0 2-2v-4','M12 3v12m-5-5 5 5 5-5'],
  up:['M3 15v4q0 2 2 2h14q2 0 2-2v-4','M12 15V3m-5 5 5-5 5 5'],
  clasp:['M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5','M21 12h-3a2 2 0 0 0 0 4h3'],
  swap:['M4 7h16l-4-4m4 4-4 4','M20 17H4l4-4m-4 4 4 4'],
  bars:['M5 21v-6','M12 21V3','M19 21V9'],
  menu:['M4 5h16','M4 12h16','M4 19h16'],
  sweep:['M3 7V5q0-2 2-2h2m10 0h2q2 0 2 2v2m0 10v2q0 2-2 2h-2M7 21H5q-2 0-2-2v-2','M7 12h10']
 }
 function prepare(svg,id){
  const {effect}=catalog.get(id)
  const original=svg.firstElementChild
  if(pieces[effect]){
   const paths=pieces[effect].map(d=>'<path d="'+d+'"/>').join('')
   const stroke=original.getAttribute('stroke'),width=original.getAttribute('stroke-width')
   svg.innerHTML='<g fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round">'+paths+'</g>'
  }
  const all=[...svg.querySelectorAll('path,rect,circle')]
  const last=all.at(-1)
  const targets=({
   down:[last],up:[last],clasp:[last],sweep:[last],tick:[last],unlock:[last],letter:[all[0]],
   bars:all,menu:all,swap:all,dots:all.sort((a,b)=>+a.getAttribute('cx')-b.getAttribute('cx')),
   draw:all,rise:all,line:[last]
  })[effect]||[svg.firstElementChild]
  targets.forEach((el,i)=>{
   const key=effect==='line'?'draw':effect==='swap'&&i?'reverse':effect
   el.setAttribute('data-mk-part',key)
   if(key==='draw'||key==='rise'){
    el.setAttribute('pathLength','1')
    el.style.strokeDasharray='1 1'
   }
   if(targets.length>1)el.style.animationDelay=(effect==='rise'?(1-i)*160:i*75)+'ms'
  })
  svg.dataset.mkEffect=effect
  return svg
 }
 function rules(key,exported){
  const origin=({bars:'12px 21px',ring:'12px 4px',unlock:'12px 11px',letter:'12px 7px',menu:'4px 12px',clasp:'21px 14px'})[key]||'12px 12px'
  const selector=(exported?'svg[data-mk-file]':'svg[data-mk-run]')+' [data-mk-part="'+key+'"]'
  const name='mokaIcon_'+key
  const anim='transform-box:view-box;transform-origin:'+origin+';animation:'+name+' .72s cubic-bezier(.23,.72,.3,1) both'
  return '@keyframes '+name+'{'+frames[key]+'}@media (prefers-reduced-motion:no-preference){'+selector+'{'+anim+'}}'
 }
 const sheet=document.createElement('style')
 sheet.textContent=Object.keys(frames).map(key=>rules(key,false)).join('\n')
 document.head.append(sheet)
 function play(svg){
  if(!svg||!svg.dataset.mkEffect)return
  svg.removeAttribute('data-mk-run')
  svg.getBoundingClientRect()
  svg.setAttribute('data-mk-run','')
 }
 function file(svg){
  const clone=svg.cloneNode(true)
  clone.removeAttribute('data-mk-run')
  clone.setAttribute('data-mk-file','')
  const keys=new Set([...clone.querySelectorAll('[data-mk-part]')].map(el=>el.dataset.mkPart))
  const css=[...keys].map(k=>rules(k,true)).join('\n')
  const style=document.createElementNS(clone.namespaceURI,'style')
  style.textContent=css
  clone.prepend(style)
  const meta=document.createElementNS(clone.namespaceURI,'metadata')
  meta.textContent=license;clone.prepend(meta)
  return new XMLSerializer().serializeToString(clone)
 }
 return {catalog,prepare,play,file}
})()
