(() => {
  const reduced = () => document.documentElement.classList.contains('reduced') || document.hidden
  const format = cents => (cents < 0n ? '−' : '') + '$' +
    (cents < 0n ? -cents : cents).toString().padStart(3,'0')
      .replace(/(..)$/,'.$1').replace(/\B(?=(\d{3})+\.)/g,',')
  function parse(value) {
    const clean = value.trim().replace(/^−/,'-')
    if (!/^[+-]?(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,2})?$/.test(clean)) return null
    const [whole, fraction = ''] = clean.replace(/,/g,'').split('.')
    return BigInt(whole + fraction.padEnd(2,'0'))
  }

  function roller(root) {
    const digits = root.querySelector('.digits')
    let frame, previous, positions = [], finish = () => {}
    function fit() {
      digits.style.fontSize = Math.min(54, root.clientWidth / (digits.children.length * .67 + .1)) + 'px'
    }
    new ResizeObserver(fit).observe(root)
    function set(value) {
      cancelAnimationFrame(frame)
      const text = value === null ? '••••••' : format(value)
      root.querySelector('.sr').textContent = value === null ? '金额已隐藏' : text
      const instant = reduced() || previous == null || value == null
      const direction = value < previous ? -1 : 1
      previous = value
      digits.replaceChildren()
      const wheels = []
      for (const c of [...text].reverse()) {
        const cell = document.createElement('span')
        digits.prepend(cell)
        if (!/\d/.test(c)) {
          cell.textContent = c
          continue
        }
        const i = wheels.length
        const start = positions[i] ?? 0
        const distance = direction * ((direction * (+c - start) % 10 + 10) % 10)
        cell.className = 'digit'
        const track = document.createElement('span')
        cell.append(track)
        wheels.push({track,start,distance,end:+c})
      }
      positions.length = wheels.length
      fit()
      const begin = performance.now()
      function draw(elapsed) {
        wheels.forEach(({track,start,distance,end},i) => {
          const t = Math.min(1, elapsed / (430 + i * 14))
          // 保留中断时的滚轮位置，下一次从这个小数位置继续。
          const x = positions[i] = t === 1 ? end : start + distance * (1 - (1-t)**3)
          const n = Math.floor(x)
          const pair = ((n%10+10)%10) + '\n' + ((n+1)%10+10)%10
          if (track.textContent !== pair) track.textContent = pair
          track.style.transform = 'translateY(' + (n-x) + 'em)'
        })
      }
      finish = () => { cancelAnimationFrame(frame); draw(Infinity) }
      function step(now) {
        draw(Math.max(0,now-begin))
        if (now-begin < 430 + wheels.length*14) frame = requestAnimationFrame(step)
      }
      if (instant) finish()
      else step(begin)
    }
    return {set, finish: () => finish()}
  }

  function move(container, change, skipMotion = false) {
    const before = new Map([...container.children].map(el => [el,el.getBoundingClientRect().top]))
    change()
    if (skipMotion) return
    let delay = 0
    for (const el of container.children) {
      if (reduced()) continue
      const y = before.get(el) - el.getBoundingClientRect().top
      if (y === 0) continue
      el.getAnimations().forEach(a => a.cancel())
      el.animate([Number.isFinite(y) ? {transform:'translateY('+y+'px)'} :
        {opacity:0,transform:'translateY(12px) scale(.97)'}, {opacity:1,transform:'none'}],
        {duration:320,delay:Number.isFinite(y)?0:delay,fill:'backwards',easing:'cubic-bezier(.2,.85,.22,1)'})
      if (!Number.isFinite(y)) delay += 65
    }
  }

  function notifications(stack, update, announce, options = {}) {
    const items = []
    const skipMotion = () => reduced() || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    function remove(item) {
      const index = items.indexOf(item)
      if (index < 0) return
      const focused = item.node?.contains(document.activeElement)
      clearTimeout(item.timer)
      if (!skipMotion() && item.node) {
        const rect = item.node.getBoundingClientRect()
        const ghost = item.node.cloneNode(true)
        ghost.inert = true
        ghost.setAttribute('aria-hidden','true')
        ghost.classList.add('leaving')
        Object.assign(ghost.style,{position:'fixed',pointerEvents:'none',translate:'none',
          top:rect.top+'px',left:rect.left+'px',width:rect.width+'px'})
        const host = options.exitHost || document.body
        host.append(ghost)
        const exit = ghost.animate([{opacity:.85},{opacity:0,transform:'scale(.96)'}],{duration:145})
        exit.onfinish = exit.oncancel = () => ghost.remove()
      }
      items.splice(index,1)
      render()
      if (focused) (items[index]?.node || items[index-1]?.node || stack).focus()
    }
    function mount(item) {
      const node = item.node = document.createElement('div')
      node.tabIndex = -1
      node.className = 'toast ' + item.kind
      node.innerHTML = '<i aria-hidden="true"></i><strong></strong><button aria-label="关闭通知">×</button><span class="life"></span>'
      node.querySelector('i').textContent = {success:'✓',info:'i',warning:'!',error:'×'}[item.kind]
      const close = node.querySelector('button')
      if (options.closeLabel) close.setAttribute('aria-label', options.closeLabel)
      close.onclick = () => remove(item)
      if (item.undo) {
        const button = document.createElement('button')
        button.textContent = '撤销'
        button.onclick = () => { remove(item); item.undo() }
        close.before(button)
      }
      stack.append(node)
      const bar = node.querySelector('.life')
      let remaining, start, drag, hover = false
      const duration = options.duration?.[item.kind] ?? (item.kind === 'error' ? 0 : item.undo ? 9000 : 5000)
      bar.hidden = !duration
      function schedule(reset = false) {
        if (!duration) return
        if (start != null) remaining -= performance.now() - start
        clearTimeout(item.timer)
        start = null
        if (reset) remaining = duration
        const paused = hover || drag || node.contains(document.activeElement) || document.hidden
        bar.style.transition = 'none'
        bar.style.transform = 'scaleX('+ Math.max(0,remaining/duration) +')'
        if (paused) return
        start = performance.now()
        item.timer = setTimeout(() => remove(item),remaining)
        if (!skipMotion()) {
          bar.getBoundingClientRect()
          bar.style.transition = 'transform '+Math.max(0,remaining)+'ms linear'
          bar.style.transform = 'scaleX(0)'
        }
      }
      item.refresh = schedule
      node.onpointerenter = e => { hover = e.pointerType === 'mouse'; schedule() }
      node.onpointerleave = () => { hover = false; schedule() }
      node.onfocusin = () => schedule()
      node.onfocusout = () => queueMicrotask(() => { if (node.isConnected) schedule() })
      node.onpointerdown = e => {
        if (!e.isPrimary || e.button || e.target.closest('button')) return
        e.preventDefault()
        drag = {x:e.clientX,id:e.pointerId}
        node.setPointerCapture(e.pointerId)
        schedule()
      }
      node.onpointermove = e => {
        if (drag?.id === e.pointerId && !skipMotion()) node.style.translate = (e.clientX-drag.x)+'px'
      }
      node.onlostpointercapture = node.onpointercancel = node.onpointerup = e => {
        if (drag?.id !== e.pointerId) return
        const dismiss = e.type === 'pointerup' && Math.abs(e.clientX-drag.x) > Math.min(80,node.clientWidth*.3)
        drag = null
        node.style.translate = ''
        if (dismiss) remove(item)
        else schedule()
      }
      schedule(true)
    }
    function render() {
      const visible = items.slice(0,3)
      const messages = []
      move(stack, () => {
        for (const node of [...stack.children]) if (!visible.some(i => i.node === node)) node.remove()
        for (const item of visible) {
          if (!item.node) { mount(item); messages.push(item.text) }
          item.node.querySelector('strong').textContent = item.text + (item.count > 1 ? ' ×'+item.count : '')
        }
      }, skipMotion())
      update(visible.length, items.length-visible.length)
      if (messages.length) announce(messages.join('，'))
    }
    function push(key,kind,text,undo) {
      const found = items.find(i => i.key === key)
      if (found) {
        found.count++
        found.refresh?.(true)
        if (found.node) announce(text+'，共'+found.count+'次')
      } else {
        const index = kind === 'error' ? Math.min(3,items.length) : items.length
        items.splice(index,0,{key,kind,text,undo,count:1})
      }
      render()
    }
    function clear() {
      (options.exitHost || document).querySelectorAll('.toast.leaving').forEach(el => el.remove())
      items.splice(0).forEach(i => clearTimeout(i.timer))
      render()
      announce('')
    }
    render()
    return {push,clear,refresh: () => items.forEach(i => i.refresh?.())}
  }
  window.MokaFeedback = {parse,format,roller,notifications,move,reduced}
})()
