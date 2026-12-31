// 只在阅读时叠加等尺寸的两张截图，打印始终保留原始双图。
for(const row of document.querySelectorAll('.pair')){
 const imgs=row.querySelectorAll('img');
 if(imgs.length!==2)continue;
 const tools=document.createElement('div');
 tools.className='compare-tools';
 tools.innerHTML='<button type="button" aria-pressed="false">叠加对比</button> <input hidden type="range" aria-label="开发实现不透明度" value="50">';
 const button=tools.querySelector('button'),range=tools.querySelector('input');
 row.before(tools);
 range.oninput=()=>row.style.setProperty('--ratio',range.value/100);
 button.onclick=()=>{
  const on=row.classList.toggle('overlay');
  range.hidden=!on;button.setAttribute('aria-pressed',on);button.textContent=on?'恢复并排':'叠加对比';
  range.oninput();
 };
}
const issues=[...document.querySelectorAll('article')];
if(issues.length){
 const filter=document.createElement('select');
 filter.setAttribute('aria-label','筛选问题');
 for(const value of ['全部问题','P0','P1','P2','P3','待复核','已确认','已修复'])filter.add(new Option(value,value));
 filter.onchange=()=>issues.forEach(el=>el.classList.toggle('filtered',filter.selectedIndex>0&&!el.querySelector('.line span').textContent.includes(filter.value)));
 document.querySelector('.index').prepend(filter);
}
