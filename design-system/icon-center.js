async function mountIconCenter(main, copy, notify) {
  const motion=window.mokaIconMotion
  let animated=new URLSearchParams(location.search).get('animated')==='1'
  main.innerHTML = `<div id="icon-center">
    <div class="ic-head"><h1>图标库</h1><span class="mk-badge" id="ic-total">读取索引中…</span></div>
    <div class="ic-mode">
      <button id="ic-static" aria-pressed="true">全部图标</button>
      <button id="ic-exchange" aria-pressed="false">交易所 / Web3</button>
      <button id="ic-motion" aria-pressed="false">▷ 动效图标 <span>${motion.catalog.size}</span></button>
      <small id="ic-hint" hidden>悬停、聚焦或点击播放</small>
    </div>
    <div class="ic-search">
      <label>${mokaIcon('search')}<input type="search" aria-label="搜索图标" placeholder="搜索图标，例如 钱包、arrow、ETH"></label>
      <select id="ic-source" aria-label="图标来源"><option value="">全部图标库</option></select>
      <select id="ic-kind" aria-label="图标分类"><option value="">全部分类</option></select>
    </div>
    <div class="ic-toolbar">
      <div id="ic-tabs"><button value="" aria-pressed="true">全部</button><button value="stars">收藏</button><button value="recent">最近使用</button></div>
      <select id="ic-weight" aria-label="图标风格"><option value="">所有风格</option><option value="stroke">线性</option><option value="solid">填充</option><option value="duotone">双色</option><option value="color">多色 / 原色</option><option value="thin">极细</option><option value="light">细体</option><option value="bold">粗体</option></select>
      <button id="ic-multi" aria-pressed="false">多选</button>
    </div>
    <div class="ic-layout">
      <div class="ic-results">
        <div class="ic-info"><span id="ic-count" role="status"></span><button id="ic-clear">重置筛选</button></div>
        <div class="icons"></div>
        <div class="ic-pages"><button class="mk-btn" id="ic-prev">上一页</button><span></span><button class="mk-btn" id="ic-next">下一页</button></div>
      </div>
      <section id="ic-detail" aria-label="图标详情">
        <div class="ic-preview"><div></div><button id="ic-star" aria-label="收藏当前图标">☆</button></div>
        <strong id="ic-name"></strong><div id="ic-meta"></div>
        <button id="ic-expand" aria-expanded="false" aria-controls="ic-settings">调整与导出 ＋</button>
        <div id="ic-animate-tools" hidden>
          <button class="mk-btn" id="ic-replay">重播</button>
          <button class="mk-btn" id="ic-copy-motion">复制动效</button>
          <button class="mk-btn primary" id="ic-download-motion">下载动效 SVG</button>
        </div>
        <div id="ic-settings">
        <div class="ic-sizes" aria-label="图标尺寸">${[16,20,24,32,48].map(n=>'<button value="'+n+'" aria-pressed="'+(n===24)+'">'+n+'</button>').join('')}</div>
        <label>描边<select id="ic-stroke"><option value="">原始</option>${[1,1.5,1.7,2,2.5,3].map(n=>'<option>'+n+'</option>').join('')}</select></label>
        <label>颜色<select id="ic-tone"><option value="currentColor">跟随文字</option><option value="var(--accent)">主题色</option><option value="var(--success)">成功</option><option value="var(--error)">错误</option><option value="custom">自定义</option></select><input type="color" aria-label="自定义颜色" value="#165c45" hidden></label>
        <div class="ic-action"><button class="mk-btn primary" id="ic-copy">复制 SVG</button><button class="mk-btn" id="ic-save">下载</button></div>
        <button class="mk-btn" id="ic-component" aria-haspopup="dialog">React 组件与安装命令</button>
        <div class="ic-links"><button id="ic-compare">查找同名</button><button id="ic-react">复制 JSX</button><button id="ic-vue">复制 Vue</button></div>
        <a href="icon-packs/README.md" target="_blank" rel="noopener">来源与授权说明 ↗</a>
        </div>
      </section>
    </div>
    <dialog id="ic-code" aria-labelledby="ic-code-title">
      <form method="dialog" class="ic-info"><strong>React 组件</strong><button aria-label="关闭代码预览">关闭</button></form>
      <h2 id="ic-code-title"></h2>
      <select id="ic-package" aria-label="React 组件库"></select>
      <p id="ic-note"></p>
      <a id="ic-animated" target="_blank" rel="noopener" hidden>查看 Lucide Animated 源码 ↗</a>
      <div class="ic-info">安装命令<button data-copy="#ic-install">复制命令</button></div>
      <pre id="ic-install" tabindex="0"></pre>
      <div class="ic-info">组件代码 · TSX<button data-copy="#ic-snippet">复制代码</button></div>
      <pre id="ic-snippet" tabindex="0"></pre>
      <div class="ic-links"><a id="ic-attribution" target="_blank" rel="noopener"></a><span id="ic-feedback" role="status"></span></div>
    </dialog>
  </div>`;
  const center = main.firstElementChild;
  const find = query => center.querySelector(query);
  const grid = find('.icons'), query = find('input[type=search]');
  const source = find('#ic-source'), kind = find('#ic-kind'), weight = find('#ic-weight');
  const tone = find('#ic-tone'), stroke = find('#ic-stroke'), custom = find('input[type=color]');
  const detail = find('#ic-detail'), star = find('#ic-star'), multi = find('#ic-multi');
  const expand=find('#ic-expand');
  expand.onclick=()=>{
    const open=expand.getAttribute('aria-expanded')!=='true';
    expand.setAttribute('aria-expanded',String(open));
    expand.textContent=open?'收起设置 −':animated?'调整样式 ＋':'调整与导出 ＋';
  };
  const library = window.mokaIconLibrary;
  let sources;
  try { sources = await library.catalog(); }
  catch {
    find('#ic-total').textContent = '索引读取失败';
    grid.innerHTML = '<button>重新加载</button>';
    grid.firstChild.onclick = () => mountIconCenter(main, copy, notify);
    return;
  }
  if (!center.isConnected) return;
  const groups = {
    '界面操作':'search|plus|minus|copy|trash|edit|close|check|filter|settings|menu|upload|download',
    '导航方向':'arrow|chevron|caret|direction|compass|home|navigation',
    '金融交易':'wallet|bank|credit|cash|coin|payment|chart|trend|trade|currency|finance|money|dollar|exchange',
    '安全身份':'lock|shield|key|password|verify|fingerprint|security|user|auth',
    '数据文件':'table|folder|file|document|database|graph|report|analytics',
    '品牌':'@simple-icons', 'AI 模型':'@lobe', 'Web3':'@web3', '国家和地区':'@flag'
  };
  const terms = {
    钱包:'wallet',搜索:'search',放大镜:'search|zoom',复制:'copy',下载:'download',上传:'upload',关闭:'close|x|dismiss',
    确认:'check|confirm',勾选:'check',添加:'add|plus',删除:'delete|trash',编辑:'edit|pencil',设置:'settings|gear',
    用户:'user|person',账户:'account|user',首页:'home|house',菜单:'menu|list',通知:'bell|notification',
    箭头:'arrow|chevron',左:'left',右:'right',上:'up',下:'down',返回:'back|left',刷新:'refresh|reload',
    交易:'trade|exchange|swap|transfer',转账:'transfer|send|swap',收款:'receive|qr',图表:'chart|graph',行情:'chart|trend',
    银行:'bank',安全:'shield|lock|security',密码:'key|password',锁:'lock',收藏:'heart|star|bookmark',时间:'time|clock',
    邮件:'mail|envelope',手机:'phone|mobile',文件:'file|document',图片:'image|photo',相机:'camera',日历:'calendar',
    太阳:'sun',月亮:'moon',暗色:'moon',亮色:'sun',帮助:'help|question',提示:'info|alert',警告:'warning|alert',
    成功:'check|success',失败:'error|alert|x',比特币:'btc|bitcoin',以太坊:'eth|ethereum',人工智能:'ai|bot|sparkle'
  };
  const regions = new Intl.DisplayNames(['zh-CN'], {type:'region'});
  const all = [], byId = new Map();
  function style(key, name) {
    if (key === 'solar') return name.includes('duotone')?'duotone':name.endsWith('-bold')?'solid':'stroke';
    if (key === 'mdi') return name.endsWith('-outline')?'stroke':'solid';
    if (key === 'web3-mono') return 'solid';
    if (key === 'cryptocurrency-color' || key === 'fc') return 'color';
    if (['md','bi','bs','io5','ai','fa6','di'].includes(key)) {
      if (/Outline|Regular/.test(name)) return 'stroke';
      if (/Solid|Fill/.test(name) || ['md','io5','fa6','di'].includes(key)) return 'solid';
    }
    if (key === 'ph') return name.match(/-(thin|light|bold|duotone)$/)?.[1] || (name.endsWith('-fill')?'solid':'stroke');
    if (['web3','flag','icon-park'].includes(key) || name.endsWith('-color')) return 'color';
    if (['simple-icons','lobe'].includes(key) || /-(filled|solid)$/.test(name)) return 'solid';
    return 'stroke';
  }
  for (const [key, pack] of Object.entries(sources)) {
    source.add(new Option(pack.name + ' · ' + pack.names.length, key));
    for (const name of pack.names) {
      const id = key + ':' + name;
      const country = key === 'flag' && /^[a-z]{2}-/.test(name) ? regions.of(name.slice(0,2).toUpperCase()) : '';
      const item = {id, key, name, style:style(key,name), search:(id+' '+country).toLowerCase()};
      all.push(item);
      byId.set(id, item);
    }
  }
  const scenes = new Map(), business = new Set();
  let exchange = false;
  function include(scene, item, label) {
    if (!scenes.has(scene)) scenes.set(scene,new Set());
    scenes.get(scene).add(item);
    business.add(item);
    item.search += ' '+(scene+' '+label).toLowerCase();
    item.labels ??= new Map();
    item.labels.set(scene,label);
  }
  for(const [scene,entries] of Object.entries(window.mokaExchange)){
    for(const pair of entries.split(' ')){
      const [label,key]=pair.split('=');
      const item=byId.get(key.includes(':')?key:'lucide:'+key);
      if(item) include(scene,item,label);
    }
  }
  const brands={wallets:'钱包品牌',networks:'公链网络',exchanges:'交易所品牌',tokens:'代币币种'};
  for(const [prefix,scene] of Object.entries(brands)){
    for(const key of ['web3','web3-mono']){
      for(const name of sources[key].names){
        if(name.startsWith(prefix+'-')) include(scene,byId.get(key+':'+name),name.slice(prefix.length+1));
      }
    }
  }
  for(const name of sources['cryptocurrency-color'].names) include(brands.tokens,byId.get('cryptocurrency-color:'+name),name.toUpperCase());
  const businessItems=[...business];
  function businessLabel(item) {
    if(kind.value) return item.labels.get(kind.value);
    for(const [scene,label] of item.labels){
      if(scene!=='Crypfine 行情') return label;
    }
    return item.labels.values().next().value;
  }
  find('#ic-total').textContent = all.length.toLocaleString('en-US')+' 个图标 · '+Object.keys(sources).length+' 个来源';
  function restore(key) {
    try { return JSON.parse(localStorage.getItem('moka.icons.'+key)||'[]').filter(id=>byId.has(id)); }
    catch { return []; }
  }
  const lists = {stars:restore('stars'), recent:restore('recent')};
  function remember(key, id, remove=false) {
    lists[key] = lists[key].filter(value=>value!==id);
    if (!remove) lists[key].unshift(id);
    if (key==='recent') lists[key].length=Math.min(40,lists[key].length);
    try { localStorage.setItem('moka.icons.'+key,JSON.stringify(lists[key])); }
    catch { notify('浏览器限制存储，仅在本页保留'); }
  }

  let tab='', page=0, size=24, selected, matches=[], revision=0, previewVersion=0;
  const perPage=60, basket=new Set();
  const options = () => ({size, stroke: Number(stroke.value), color:tone.value==='custom'?custom.value:tone.value});
  const getSvg = id => library.svg(id, options());
  function save(text, name, type) {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text],{type}));
    a.download=name; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  function pressed(parent, value) {
    find(parent).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===value)));
  }
  function mark() {
    grid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(multi.matches('[aria-pressed=true]')?basket.has(b.value):b.value===selected?.id)));
    find('#ic-save').textContent=basket.size?'导出 '+basket.size:'下载';
  }
  async function preview(item) {
    const version=++previewVersion;
    find('#ic-animate-tools').hidden=true;
    selected=item;
    detail.hidden=!item;
    if (!item) return;
    const pack=sources[item.key];
    const body=await getSvg(item.id);
    if (version!==previewVersion) return;
    find('.ic-preview div').innerHTML=body;
    if(animated){
      const svg=motion.prepare(find('.ic-preview svg'),item.id);
      motion.play(svg);
      find('#ic-animate-tools').hidden=false;
    }
    find('.ic-preview').classList.toggle('ic-original-color',item.style==='color');
    find('#ic-name').textContent=item.id;
    const meta=find('#ic-meta');
    meta.replaceChildren();
    const link=(label, href)=>{
      const a=document.createElement('a');
      a.textContent=label; a.href=href; a.target='_blank'; a.rel='noopener'; meta.append(a);
    };
    if(pack.site) {
      link(pack.name+' ↗',pack.site);
      link(pack.license,'icon-packs/licenses/'+item.key+'.txt');
    } else meta.textContent=pack.name;
    stroke.disabled=!body.includes('stroke-width=') || !['lucide','tabler','heroicons','moka','hugeicons','fi'].includes(item.key) || item.style==='solid';
    tone.disabled=!body.includes(options().color);
    custom.hidden=tone.disabled || tone.value!=='custom';
    const saved=lists.stars.includes(item.id);
    star.textContent=saved?'★':'☆';
    star.setAttribute('aria-pressed',String(saved));
    mark();
  }
  async function render() {
    const rev=++revision;
    const items=matches.slice(page*perPage,(page+1)*perPage);
    find('#ic-count').textContent=matches.length.toLocaleString('en-US')+' 项 · '+(multi.getAttribute('aria-pressed')==='true'?'点选后导出 SVG 精灵图':animated?'点击播放':'点击复制 SVG');
    find('.ic-pages').hidden=matches.length<=perPage;
    find('.ic-pages span').textContent=(page+1)+' / '+Math.ceil(matches.length/perPage);
    find('#ic-prev').disabled=!page;
    find('#ic-next').disabled=(page+1)*perPage>=matches.length;
    if(!items.length) {
      grid.removeAttribute('aria-busy');
      grid.innerHTML='<p>暂无匹配图标，请调整关键词或筛选条件。</p>';
      return preview(null);
    }
    grid.setAttribute('aria-busy','true');
    try {
      const buttons=await Promise.all(items.map(async item=>{
        const b=document.createElement('button');
        b.value=item.id; b.title=item.id; b.setAttribute('aria-label',item.id);
        b.innerHTML=await library.svg(item.id,options());
        if(animated){
          const svg=motion.prepare(b.querySelector('svg'),item.id);
          b.onpointerenter=e=>{if(e.pointerType==='mouse')motion.play(svg)};
          b.onfocus=()=>motion.play(svg);
          b.setAttribute('aria-label','播放 '+motion.catalog.get(item.id).words+' '+item.id);
        }
        const label=document.createElement('small');
        label.textContent=exchange?businessLabel(item):item.name;
        if(exchange) b.setAttribute('aria-label',label.textContent+' '+item.id);
        if (animated || !source.value) {
          const subtitle=document.createElement('span');
          subtitle.textContent=animated?motion.catalog.get(item.id).words.split(' ')[0]:sources[item.key].name;
          label.append(subtitle);
        }
        if (item.style==='color') b.querySelector('svg').classList.add('ic-original-color');
        b.append(label);
        return b;
      }));
      if(rev!==revision) return;
      grid.replaceChildren(...buttons);
      await preview(items.includes(selected)?selected:items[0]);
    } catch {
      if(rev!==revision) return;
      preview(null);
      grid.innerHTML='<p>资源加载失败，请检查本地文件或使用支持 gzip 解压的现代浏览器。</p><button>重试</button>';
      grid.querySelector('button').onclick=render;
    } finally {if(rev===revision) grid.removeAttribute('aria-busy');}
  }
  function filter() {
    const input=query.value.trim().toLowerCase();
    const words=input.split(/\s+/).filter(Boolean).map(w=>Object.hasOwn(terms,w)?[w,...terms[w].split('|')]:[w]);
    const group=exchange?null:groups[kind.value];
    const scene=exchange && scenes.get(kind.value);
    const category=group && !group.startsWith('@') ? new RegExp(group) : null;
    const pool=tab?lists[tab].map(id=>byId.get(id)):animated?[...motion.catalog.keys()].map(id=>byId.get(id)).filter(Boolean):scene?[...scene]:exchange?businessItems:all;
    matches=pool.filter(item=>
      (!exchange||(scene||business).has(item)) &&
      (!animated||motion.catalog.has(item.id)) &&
      (!source.value||item.key===source.value) && (!weight.value||item.style===weight.value) &&
      (!group||(category?category.test(item.name.toLowerCase()):group==='@'+item.key)) &&
      words.every(parts=>parts.some(word=>item.search.includes(word)||(animated&&motion.catalog.get(item.id).words.includes(word)))));
    if(words.length && !tab) {
      const score=item=>words[0].includes(item.name.toLowerCase())?0:item.name.length;
      matches.sort((a,b)=>score(a)-score(b));
    }
    page=0;
    render();
  }
  function reset(text='') {
    query.value=text; source.value=kind.value=weight.value=tab='';
    pressed('#ic-tabs',''); filter();
  }
  grid.onclick=async event=>{
    const id=event.target.closest('button')?.value;
    if(!byId.has(id)) return;
    if(animated)motion.play(event.target.closest('button').querySelector('svg'));
    await preview(byId.get(id));
    if(multi.getAttribute('aria-pressed')==='true') {
      if (basket.has(id)) basket.delete(id);
      else if(basket.size<100) basket.add(id);
      else notify('一次最多选择 100 项');
      mark(); return;
    }
    remember('recent',id);
    if(!animated)copy(await getSvg(id));
  };
  function setMode(active, businessMode=false){
    exchange=businessMode;
    find('#ic-exchange').setAttribute('aria-pressed',String(exchange));
    kind.replaceChildren(new Option(exchange?'全部业务场景':'全部分类',''));
    for(const label of exchange?scenes.keys():Object.keys(groups)){
      kind.add(new Option(exchange?label+' · '+scenes.get(label).size:label,label));
    }
    query.placeholder=exchange?'搜索充币、逐仓、跨链桥、BTC':'搜索图标，例如 钱包、arrow、ETH';
    animated=active;
    find('#ic-motion').setAttribute('aria-pressed',String(active));
    find('#ic-static').setAttribute('aria-pressed',String(!active&&!exchange));
    find('#ic-hint').hidden=!active;
    find('#ic-hint').textContent=matchMedia('(prefers-reduced-motion: reduce)').matches?
      '系统已开启减少动态效果，当前显示静态图标':'悬停、聚焦或点击播放';
    find('#ic-animate-tools').hidden=!active;
    multi.hidden=active;
    multi.setAttribute('aria-pressed','false');
    multi.textContent='多选';
    basket.clear();
    source.disabled=weight.disabled=active;
    find('#ic-copy').textContent=active?'静态 SVG':'复制 SVG';
    expand.textContent=expand.getAttribute('aria-expanded')==='true'?'收起设置 −':active?'调整样式 ＋':'调整与导出 ＋';
    reset();
  }
  find('#ic-motion').onclick=()=>{if(!animated)setMode(true)};
  find('#ic-static').onclick=()=>{if(animated||exchange)setMode(false)};
  find('#ic-exchange').onclick=()=>{if(!exchange)setMode(false,true)};
  find('#ic-replay').onclick=()=>motion.play(find('.ic-preview svg'));
  function exportMotion(download){
    const svg=find('.ic-preview svg');
    if(!animated||!svg?.dataset.mkEffect)return;
    let data=motion.file(svg);
    if(download){
      data=data.replace(/var\((--[a-z-]+)\)/g,(_,v)=>{
        const probe=document.createElement('span');
        probe.style.color='var('+v+')';detail.append(probe);
        const value=getComputedStyle(probe).color;probe.remove();return value;
      });
      save(data,selected.id.replace(':','-')+'-motion.svg','image/svg+xml');
    }else copy(data);
  }
  find('#ic-copy-motion').onclick=()=>exportMotion(false);
  find('#ic-download-motion').onclick=()=>exportMotion(true);
  multi.onclick=()=>{
    const enabled=multi.getAttribute('aria-pressed')!=='true';
    multi.setAttribute('aria-pressed',String(enabled));
    multi.textContent=enabled?'退出多选':'多选';
    basket.clear(); render();
  };
  star.onclick=()=>{
    remember('stars',selected.id,lists.stars.includes(selected.id));
    if(tab==='stars') filter(); else preview(selected);
  };
  find('#ic-save').onclick=async()=>{
    if(basket.size) {
      const symbols=await Promise.all([...basket].map(async id=>(await getSvg(id))
        .replace(/^<svg .*?viewBox=/,'<symbol id="'+id.replace(':','--')+'" viewBox=').replace('</svg>','</symbol>')));
      save('<svg xmlns="http://www.w3.org/2000/svg">'+symbols.join('')+'</svg>','moka-icons.svg','image/svg+xml');
    } else {
      const id=selected.id;
      save(await getSvg(id),id.replace(':','-')+'.svg','image/svg+xml');
      remember('recent',id);
    }
  };
  for(const fmt of ['copy','react','vue']) find('#ic-'+fmt).onclick=async()=>{
    const id=selected.id;
    let svg=await getSvg(id);
    if(fmt==='react') svg=svg.replace(/ ([a-z]+(?:-[a-z]+)+)=/g,(attr,name)=>name==='aria-hidden'?attr:attr.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()))
      .replace(/style="([a-zA-Z]+):([a-z]+)"/g,'style={{ $1: "$2" }}');
    remember('recent',id);
    copy(fmt==='vue'?'<template>\n  '+svg+'\n</template>':svg);
  };
  const dialog=find('#ic-code');
  const picker=find('#ic-package');
  const launch=find('#ic-component');
  dialog.onclose=()=>launch.focus({preventScroll:true});
  launch.onclick=async()=>{
    const item=selected;
    launch.disabled=true;
    try {
      const variants=await library.components(item.id,options());
      if(item!==selected || !center.isConnected) return;
      const pack=sources[item.key];
      const animated=window.mokaComponents.animated;
      const motionLink=find('#ic-animated');
      motionLink.hidden=item.key!=='lucide' || !animated.names.includes(item.name);
      if(!motionLink.hidden) motionLink.href=animated.repo+'/blob/'+animated.commit+'/icons/'+item.name+'.tsx';
      else motionLink.removeAttribute('href');
      find('#ic-code-title').textContent=item.id;
      picker.replaceChildren(...variants.map((v,i)=>new Option(v.label,i)));
      const attribution=find('#ic-attribution');
      attribution.textContent=pack.name+' · '+pack.license;
      if(pack.site) attribution.href='icon-packs/licenses/'+item.key+'.txt';
      else attribution.removeAttribute('href');
      picker.onchange=()=>{
        const v=variants[picker.value];
        find('#ic-install').textContent=v.install;
        find('#ic-snippet').textContent=v.code;
        find('#ic-note').textContent=v.note+(pack.license==='CC BY 4.0'?' 请随作品保留作者、来源、许可和修改说明。':'');
        find('#ic-feedback').textContent='';
      };
      picker.onchange();
      dialog.showModal();
    } catch {
      notify('组件映射未加载，请检查本地资源并重试');
    } finally { launch.disabled=false; }
  };
  for (const button of dialog.querySelectorAll('[data-copy]')) {
    button.onclick=async()=>{
      const block=find(button.dataset.copy);
      try {
        await navigator.clipboard.writeText(block.textContent);
        find('#ic-feedback').textContent=block.id==='ic-install'?'安装命令已复制':'组件代码已复制';
      } catch {
        const range=document.createRange();
        range.selectNodeContents(block);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        find('#ic-feedback').textContent='已选中文本，请手动复制';
      }
    };
  }
  find('#ic-compare').onclick=()=>{
    const name=selected.name.replace(/^(Ai|Md|Fc|Io|Fa|Cg|Go|Fi|Rx|Bs|Di|Bi|Vsc|Wi)(?=[A-Z])/,'')
      .replace(/^(Outline|Fill|Solid|Regular)/,'').replace(/(Outline|Fill|Solid|Icon)$/,'')
      .replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase();
    reset(name.replace(/-(thin|bold|light|duotone|fill|filled|solid|regular)$/,'').replace(/-\d+$/,''));
  };
  find('#ic-clear').onclick=()=>reset();
  find('#ic-tabs').onclick=e=>{if(e.target.matches('button')) {tab=e.target.value;pressed('#ic-tabs',tab);filter();}};
  find('.ic-sizes').onclick=e=>{if(e.target.matches('button')) {size=Number(e.target.value);pressed('.ic-sizes',e.target.value);render();}};
  for (const [id,step] of [['prev',-1],['next',1]]) find('#ic-'+id).onclick=()=>{
    page+=step; render(); find('.ic-info').scrollIntoView({block:'start'});
  };
  for(const input of [source,kind,weight]) input.onchange=filter;
  for(const input of [stroke,tone,custom]) input.onchange=render;
  query.oninput=filter;
  setMode(animated,!animated && new URLSearchParams(location.search).get('exchange')==='1');
}
