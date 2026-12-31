(() => {
  const $ = id => document.getElementById(id)
  const {roller, reduced} = MokaFeedback
  const system = matchMedia('(prefers-reduced-motion: reduce)')
  const price = roller($('quote'))
  function preferences() {
    document.documentElement.classList.toggle('reduced',$('reduce').checked)
    if (reduced()) {
      price.finish()
      document.getAnimations().forEach(a => a.cancel())
    }
  }
  system.onchange = () => { $('reduce').checked = system.matches; preferences() }
  system.onchange()
  $('reduce').onchange = preferences
  document.addEventListener('visibilitychange',preferences)
  $('theme').onclick = () => {
    const light = document.documentElement.dataset.theme !== 'light'
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    $('theme').textContent = light ? '深色' : '浅色'
  }
  function enter(el) {
    if (reduced()) return
    el.getAnimations().forEach(a => a.cancel())
    el.animate([{opacity:.25,transform:'translateY(9px)'},{opacity:1,transform:'none'}],
      {duration:340,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
  const stories = [
    ['访客从哪里来？','按渠道查看访问趋势，找到值得投入的入口。',[38,45,35,50,72,64,90]],
    ['哪一步流失最多？','比较每一步的完成量，定位注册流程中的阻力。',[95,88,78,45,40,36,33]],
    ['用户还会回来吗？','观察回访变化，为下一轮活动选择时机。',[50,36,30,64,52,78,68]]
  ]
  let slide = 0
  $('bars').replaceChildren(...stories[0][2].map(()=>document.createElement('i')))
  function show(n) {
    slide = (n+stories.length)%stories.length
    const [title,copy,bars] = stories[slide]
    $('index').textContent = 'MOKA ANALYTICS   /   0'+(slide+1)+' — 03'
    $('title').textContent = title
    $('copy').textContent = copy
    enter($('title').parentElement)
    Array.from($('bars').children).forEach((el,i) => el.style.height = bars[i]+'%')
    $('bars').nextElementSibling.hidden = slide === 1
  }
  $('prev').onclick = () => show(slide-1)
  $('next').onclick = () => show(slide+1)
  show(0)
  $('hero').onpointermove = e => {
    if (reduced() || e.pointerType !== 'mouse') return
    const rect = $('hero').getBoundingClientRect()
    $('hero').style.setProperty('--spot',(e.clientX-rect.left)+'px '+(e.clientY-rect.top)+'px')
  }
  $('hero').onpointerleave = () => $('hero').style.removeProperty('--spot')
  $('divider').oninput = () => {
    $('split').style.setProperty('--cut',$('divider').value+'%')
    $('divider').setAttribute('aria-valuetext',$('divider').value+'%')
  }
  $('divider').oninput()
  let annual = false
  function quote() {
    const count = Number($('seats').value)
    const cents = BigInt(count*(annual?960:1200))
    price.set(cents)
    $('people').textContent = count+' 人'
    $('bill').textContent = annual ? '月均费用 · 每年支付 '+MokaFeedback.format(cents*12n) : '每月支付 · 每人 $12.00'
  }
  Array.from($('plans').children).forEach((button,i) => {
    button.onclick = () => {
      annual = i===1
      for (const el of $('plans').children) el.setAttribute('aria-pressed',String(el===button))
      $('plans').classList.toggle('annual',annual)
      quote()
    }
  })
  $('seats').oninput = quote
  quote()

  const choices = []
  const questions = [['你准备做什么？','搭建官网','运营活动'],['谁会参与？','个人','团队']]
  function quiz(focus = true) {
    const n = choices.length
    const question = questions[n]
    $('step').style.width = n*50+'%'
    $('back').disabled = !n
    $('question').textContent = question ? question[0] :
      '推荐'+choices[1]+'版 · '+(choices[0]==='搭建官网'?'产品展示模板':'邀请有礼模板')
    $('answers').replaceChildren()
    for (const label of question ? question.slice(1) : ['查看示例 ↓']) {
      const button = document.createElement('button')
      button.textContent = label
      button.onclick = () => {
        if (!question) return jump(choices[0]==='搭建官网'?$('show'):$('invite'))
        choices.push(label)
        quiz()
      }
      $('answers').append(button)
    }
    enter($('question'))
    if (focus) $('question').focus({preventScroll:true})
  }
  $('again').onclick = () => { choices.length=0; quiz() }
  $('back').onclick = () => { choices.pop(); quiz() }
  quiz(false)

  let units = 0
  function cart(delta) {
    units += delta
    $('minus').disabled = !units
    $('bag').textContent = '购物袋 '+units
    const sum = units*39
    $('shipping').style.width = Math.min(100,sum)+'%'
    $('total').textContent = '合计 ¥'+sum+(sum>=100?' · 已免运费':' · 再购 ¥'+(100-sum)+' 免运费')
    if (delta<=0 || reduced()) return
    const a = $('product').getBoundingClientRect(), b = $('bag').getBoundingClientRect()
    const x = b.left-a.left+(b.width-a.width)/2
    const y = b.top-a.top+(b.height-a.height)/2
    const flight = document.createElement('i')
    flight.className = 'flight'
    $('product').append(flight)
    const animation = flight.animate([{transform:'scale(1)'},{transform:'translate('+x*.5+'px,-45px) scale(.7)'},
      {transform:'translate('+x+'px,'+y+'px) scale(.15)',opacity:0}],{duration:500,easing:'ease-in-out'})
    animation.onfinish = animation.oncancel = () => flight.remove()
  }
  $('plus').onclick = () => cart(1)
  $('minus').onclick = () => cart(-1)
  cart(0)

  const tasks = Array.from($('steps').children)
  function guide(n) {
    tasks.forEach((button,i) => {
      button.disabled = i!==n
      button.classList.toggle('done',i<n)
      button.onclick = () => { guide(i+1); (tasks[i+1] || $('reset')).focus({preventScroll:true}) }
    })
    $('progress').style.width = n*100/tasks.length+'%'
    $('guide').textContent = tasks[n] ? n+'/3 · 下一步，点击「'+tasks[n].textContent+'」' : '3/3 · 首个预览已发布'
    enter($('guide'))
  }
  $('reset').onclick = () => guide(0)
  guide(0)

  let friends = 0, timer
  function invite(state) {
    const ready = friends===3
    $('join').disabled = ready
    $('claim').disabled = !ready || state==='pending' || state==='done'
    $('fail').disabled = state==='pending' || state==='done'
    $('claim').textContent = ({pending:'领取中…',error:'重新领取',done:'已领取'})[state] || '领取 100 积分'
    $('reward').textContent = ({pending:'正在确认领取资格…',error:'领取失败，积分未发放，可重试。',done:'领取成功 · 已收到 100 模拟积分'})[state] ||
      (ready?'已达标，可以领取奖励。':'再邀请 '+(3-friends)+' 位好友即可领取 100 积分。')
    Array.from($('friends').children).forEach((el,i)=>el.classList.toggle('done',i<friends))
  }
  $('join').onclick = () => { friends++; invite() }
  $('claim').onclick = () => {
    if ($('claim').disabled) return
    const fail = $('fail').checked
    $('fail').checked = false
    invite('pending')
    timer = setTimeout(() => {
      invite(fail?'error':'done')
      if (fail || reduced()) return
      for (let i=0;i<24;i++) {
        const particle = document.createElement('i')
        particle.className = 'particle'
        particle.style.background = ['var(--green)','var(--accent)','var(--blue)','var(--yellow)'][i%4]
        $('invite').append(particle)
        const x = (i-12)*13
        const y = -60-i%5*15
        const burst = particle.animate([{transform:'scale(.5)'},{transform:'translate('+x*.8+'px,'+y+'px) rotate(180deg)',offset:.45},
          {transform:'translate('+x+'px,42px) rotate(440deg)',opacity:0}],{duration:780+i%3*80})
        burst.onfinish = burst.oncancel = () => particle.remove()
      }
    },650)
  }
  $('restart').onclick = () => {
    clearTimeout(timer)
    document.querySelectorAll('.particle').forEach(el=>el.remove())
    friends=0
    $('fail').checked = false
    invite()
  }
  invite()

  const lanes = [...$('lanes').children]
  let dragged
  function transfer(card,target) {
    if (!card || card.parentElement === target) return
    const start = card.getBoundingClientRect()
    target.append(card)
    const end = card.getBoundingClientRect()
    if (!reduced()) card.animate([
      {transform:'translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px)'},
      {transform:'none'}
    ],{duration:300,easing:'ease-out'})
    card.focus({preventScroll:true})
    $('movement').textContent = card.textContent+' → '+target.firstElementChild.textContent
  }
  for (const lane of lanes) {
    lane.ondragover = event => {
      if (!dragged) return
      event.preventDefault()
      lane.classList.add('target')
    }
    lane.ondragleave = event => {
      if (!lane.contains(event.relatedTarget)) lane.classList.remove('target')
    }
    lane.ondrop = event => {
      event.preventDefault()
      transfer(dragged,lane)
      lane.classList.remove('target')
    }
  }
  for (const card of $('lanes').querySelectorAll('button')) {
    card.ondragstart = event => {
      dragged = card
      event.dataTransfer.setData('text/plain',card.textContent)
    }
    card.ondragend = () => {
      dragged = null
      lanes.forEach(el=>el.classList.remove('target'))
    }
    card.onclick = () => transfer(card,lanes.find(el=>el!==card.parentElement))
  }

  const pins = [...$('mock').querySelectorAll('button')]
  const hints = ['项目导航 · 切换空间，查看当前项目。','数据趋势 · 按时间比较新增访客。','分享报告 · 预览访问权限后再发送。']
  pins.forEach((pin,i) => {
    pin.onclick = () => {
      pins.forEach(el=>el.setAttribute('aria-pressed',String(el===pin)))
      $('tip').textContent = hints[i]
      enter($('tip'))
    }
  })
  pins[0].click()
  $('coupon').onclick = () => {
    const open = $('coupon').getAttribute('aria-pressed')!=='true'
    $('coupon').setAttribute('aria-pressed',String(open))
    $('coupon').setAttribute('aria-label',open?'满 150 元减 30 元，限首单使用一次，不可叠加。返回券面':'查看新客 30 元优惠券规则')
  }

  let day, signed
  function checkin() {
    const count = day - (signed ? 0 : 1)
    $('score').textContent = '连续 '+count+' 天 · '+(count*10+(count===7?30:0))+' 模拟积分 · 满 7 天额外加 30'
    $('sign').disabled = signed
    $('sign').textContent = signed ? '已签到' : '今日签到'
    $('tomorrow').disabled = !signed || day===7
    Array.from($('days').children).forEach((el,i) => {
      el.classList.toggle('earned',i<count)
      el.textContent = i<count?'✓':i+1
    })
  }
  $('days').replaceChildren(...Array.from({length:7},()=>document.createElement('b')))
  $('sign').onclick = () => { signed=true; checkin(); enter($('days').children[day-1]) }
  $('tomorrow').onclick = () => { day++; signed=false; checkin() }
  $('fresh').onclick = () => { day=1; signed=false; checkin() }
  $('fresh').click()

  const sources = window.MokaGrowthSources
  const pageSize = 12
  let limit = pageSize
  for (const group of new Set(sources.map(row=>row[1]))) $('category').add(new Option(group,group))
  function catalog() {
    const terms = $('filter').value.toLowerCase().trim().split(/\s+/)
    let matched = 0
    const category = $('category').value
    $('catalog').replaceChildren()
    for (const [repo,group,tech,use,license] of sources) {
      if (category && category!==group) continue
      const keywords = [repo,group,tech,use,license].join(' ').toLowerCase()
      if (!terms.every(term=>keywords.includes(term))) continue
      if (++matched > limit) continue
      const link = document.createElement('a')
      link.href = 'index.html?demo='+encodeURIComponent(repo)
      link.rel = 'noopener noreferrer'
      for (const [tag,label] of [['small',group+' · '+license],['b',repo+' · 体验'],['span',use],['span',tech]]) {
        const node = document.createElement(tag)
        node.textContent = label
        link.append(node)
      }
      $('catalog').append(link)
    }
    const count = $('catalog').childElementCount
    $('more').hidden = matched <= limit
    $('matches').textContent = count ? '已显示 '+count+' / '+matched+' 个匹配项目 · 共 '+sources.length+' 个' : '没有匹配项目，请清空关键词或切换用途。'
  }
  function filter() { limit = pageSize; catalog() }
  $('filter').oninput = $('category').onchange = filter
  $('clearFilters').onclick = () => {
    $('filter').value = $('category').value = ''
    filter()
    $('filter').focus()
  }
  $('more').onclick = () => {
    const first = $('catalog').childElementCount
    limit += pageSize
    catalog()
    $('catalog').children[first]?.focus()
  }
  catalog()

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        if (entry.target.getBoundingClientRect().top > innerHeight*.65) enter(entry.target)
      }
    })
    document.querySelectorAll('section:not(#show)').forEach(el => observer.observe(el))
  }

  const dialog = document.querySelector('dialog')
  function jump(section) {
    if(window.parent!==window) section.dispatchEvent(new Event('moka-jump'))
    if (dialog.open) dialog.close()
    section.tabIndex = -1
    section.focus({preventScroll:true})
    section.scrollIntoView({behavior:reduced()?'instant':'smooth'})
  }
  function search() {
    $('results').replaceChildren()
    for (const el of document.querySelectorAll('section')) {
      const heading = el.querySelector('h2').cloneNode(true)
      heading.querySelector('button')?.remove()
      const name = heading.textContent.trim()
      if (!name.toLowerCase().includes($('query').value.trim().toLowerCase())) continue
      const button = document.createElement('button')
      button.textContent = name
      button.onclick = () => jump(el)
      $('results').append(button)
    }
    if (!$('results').children.length) $('results').textContent = '没有匹配场景'
  }
  $('open').onclick = () => {
    $('query').value = ''
    search()
    dialog.showModal()
    $('query').focus()
  }
  $('query').oninput = search
  $('close').onclick = () => dialog.close()
  document.addEventListener('keydown',e => {
    if (e.isComposing) return
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k') {
      e.preventDefault()
      if (!dialog.open) $('open').click()
    } else if (dialog.open && ['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const options = [$('query'), ...$('results').children]
      const next = options.indexOf(e.target) + (e.key==='ArrowDown'?1:-1)
      options[(next+options.length)%options.length].focus()
    } else if (dialog.open && e.target===$('query') && e.key==='Enter') {
      $('results').firstElementChild?.click()
    }
  })
})()
