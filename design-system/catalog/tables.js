function tableExample(v){
 const virtual=v.includes('virtual'), pinned=v.includes('columns')||v==='complete';
 const paged=/pagination|complete|server/.test(v);
 const total=virtual?1000:paged?73:/fixed|scroll/.test(v)?50:6;
 const labels=['ID','姓名','年龄','地址','状态','操作'];
 const names=['John Brown','Jane Smith','Tom Wilson','Lucy Davis','Mia Chen','Alex Liu'];
 const places=['New York','London','Sydney','Tokyo','Paris','Shanghai'];
 const cards=/mobile-card|h-5-card/.test(v);
 const pageSize=8;
 let page=0,reverse=false,sorted=false,spacing=52;
 if(virtual)hint('虚拟滚动 · 1,000 行'+(pinned?'　左侧固定 ID 与姓名，右侧固定操作':''));
 const host=el('div','',main);host.className='gridbox '+(pinned?'pinned ':'')+(cards?'cards ':'')+(v==='responsive-default-card'?'responsive ':'')+v;
 host.tabIndex=0;
 const table=el('table','',host);
 table.setAttribute('aria-label','成员列表');
 const tr=table.createTHead().insertRow();
 const body=table.createTBody();
 const range=el('span','',main);
 const pager=el('div','',v.includes('follow-content')?host:main);pager.className='row';
 const empty=v.includes('empty');
 const canSort=/sort|complete|server/.test(v);
 const cells=labels.map(label=>el('th',label,tr));
 if(canSort){
  cells[2].textContent='';
  const sort=btn('年龄 ↕',()=>{
   reverse=sorted&&!reverse;sorted=true;page=0;
   sort.textContent=reverse?'年龄 ↓':'年龄 ↑';
   cells[2].setAttribute('aria-sort',reverse?'descending':'ascending');paint();
  },cells[2]);
 }
 if(/column-width|balanced|adaptive/.test(v)){
  table.style.tableLayout='fixed';
  cells[1].style.width=v.includes('balanced')?'17%':v.includes('adaptive')?'28%':'180px';
  if(v.includes('dynamic'))slider(110,340,180,n=>cells[1].style.width=n+'px','姓名列宽');
 }
 if(/table-size|size-matrix/.test(v))choices(['紧凑','标准','舒展'],i=>{spacing=[40,52,64][i];paint()});
 function show(id){
  modal('成员详情',names[id%6]+' · '+places[id%6]+' · ID '+id);
 }
 const records=Array.from({length:total},(_,id)=>({id,age:20+id%39}));
 const byAge=records.slice().sort((a,b)=>a.age-b.age);
 function spacer(n){
  if(!n)return;
  const row=body.insertRow();row.setAttribute('aria-hidden','true');
  const space=row.insertCell();space.colSpan=6;space.style.cssText='height:'+n*spacing+'px;padding:0;border:0;position:static';
 }
 let previous=-1;
 function paint(){
  const start=virtual?Math.max(0,Math.floor(host.scrollTop/spacing)-3):paged?page*pageSize:0;
  const end=Math.min(total,start+(virtual?16:paged?pageSize:total));
  previous=start;
  body.replaceChildren();
  if(empty||v==='loading'){
   const c=body.insertRow().insertCell();c.colSpan=6;
   c.textContent=empty?(v==='empty'?'暂无数据':'暂无匹配的成员，请调整筛选条件'):'正在加载成员…';
   if(v==='loading')c.className='pulse';
   if(v==='custom-empty')btn('恢复列表',()=>location.search='?story=ui-'+key.toLowerCase()+'--'+(key==='Table'?'pc-bordered':'basic'),c);
   return;
  }
  if(virtual)spacer(start);
  for(let i=start;i<end;i++){
   const {id,age}=(sorted?byAge:records)[reverse?total-1-i:i];
   const row=body.insertRow();row.style.height=spacing+'px';
   row.setAttribute('aria-rowindex',i+2);
   [id,names[id%6],age,places[id%6],id%2?'未激活':'活跃'].forEach((value,j)=>{
    const c=row.insertCell();c.dataset.title=labels[j];c.textContent=value;
    if(j===4)c.className=id%2?'muted':'active';
   });
   btn('查看',()=>show(id),row.insertCell());
  }
  if(virtual)spacer(total-end);
  if(paged||virtual)range.textContent=(start+1)+'–'+end+' / '+total;
  if(paged){
   pager.replaceChildren();
   const go=n=>{
    page+=n;host.scrollTop=0;
    if(v.includes('server')){
     pager.replaceChildren();range.textContent='正在请求…';setTimeout(paint,480);
    }else paint();
   };
   btn('上一页',()=>go(-1),pager).disabled=page===0;
   el('b',page+1,pager);btn('下一页',()=>go(1),pager).disabled=end===total;
   if(v.includes('compatibility'))btn('切换分页位置',()=>{(pager.parentElement===host?main:host).append(pager)},pager);
  }
 }
 if(virtual){
  table.setAttribute('aria-rowcount',total+1);
  host.onscroll=()=>{if(previous!==Math.max(0,Math.floor(host.scrollTop/spacing)-3))paint()};
 }
 paint();
}
