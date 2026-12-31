// 在浏览器中求值后调用。只返回几何数据，不采集文字或输入值。
(selector) => {
  selector = selector ?? '[data-moka-check]';
  const findings = [];
  const root = document.documentElement;
  if (root.scrollWidth > root.clientWidth + 1) findings.push({kind:'page-width', extra:root.scrollWidth-root.clientWidth});
  const clipped = value => ['hidden','clip'].includes(value);
  document.querySelectorAll(selector).forEach((el,index) => {
    const style = getComputedStyle(el);
    if (!el.getClientRects().length || style.visibility === 'hidden') return;
    const report = (kind,extra) => findings.push({index,tag:el.localName,kind,extra:Math.ceil(extra)});
    const x = el.scrollWidth - el.clientWidth;
    const y = el.scrollHeight - el.clientHeight;
    if (el.clientWidth && x > 1 && clipped(style.overflowX)) report('clip-x',x);
    if (el.clientHeight && y > 1 && clipped(style.overflowY)) report('clip-y',y);
    const rect = el.getBoundingClientRect();
    for (let p=el.parentElement;p && p!==root;p=p.parentElement) {
      const ps=getComputedStyle(p);
      const outer=p.getBoundingClientRect();
      const left=outer.left+p.clientLeft, top=outer.top+p.clientTop;
      const dx=Math.max(left-rect.left,rect.right-left-p.clientWidth);
      const dy=Math.max(top-rect.top,rect.bottom-top-p.clientHeight);
      if (p.clientWidth && clipped(ps.overflowX) && dx>1) report('ancestor-x',dx);
      if (p.clientHeight && clipped(ps.overflowY) && dy>1) report('ancestor-y',dy);
      if (['scroll','auto'].includes(ps.overflowX)||['scroll','auto'].includes(ps.overflowY)) break;
    }
  });
  return findings;
}
