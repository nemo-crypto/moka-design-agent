const $=s=>document.querySelector(s);
const root=document.documentElement;
$('#mode').onclick=()=>{
 const dark=root.dataset.theme==='dark';
 root.dataset.theme=dark?'light':'dark';
 $('#mode').textContent=dark?'深色':'浅色';
};
$('#palette').onchange=e=>root.dataset.tradeColor=e.target.value;
function switcher(id,fn){
 const buttons=$(id).querySelectorAll('button');
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(el=>el.setAttribute('aria-pressed',el===b));
  fn(i);
 });
}
function chart(hour){
 const n=hour?24:48,step=576/n;
 const price=i=>68420.5+(i-n)*(hour?21:10)+90*(Math.sin(i*.6)-Math.sin(n*.6))+50*(Math.cos(i*2)-Math.cos(n*2));
 const y=v=>240-(v-67700)*.26;
 let markup='';
 for(const v of [67800,68000,68200,68400]){
  markup+='<path d="M0 '+y(v)+'h580" stroke="var(--color-l1)"/><text x="586" y="'+y(v)+'">'+v+'</text>';
 }
 for(let i=0;i<n;i++){
  const a=price(i),b=price(i+1),x=(i+.5)*step,tone=b>=a?'var(--up)':'var(--down)';
  const high=Math.max(a,b)+28,low=Math.min(a,b)-26;
  const label='开 '+a.toFixed(2)+'　高 '+high.toFixed(2)+'　低 '+low.toFixed(2)+'　收 '+b.toFixed(2);
  markup+='<g stroke="'+tone+'"><title>'+label+'</title><path d="M'+x+' '+y(low)+'V'+y(high)+'"/><path stroke-width="'+step*.62+'" d="M'+x+' '+y(a)+'V'+y(b)+'"/><path opacity=".5" stroke-width="'+step*.62+'" d="M'+x+' 302v-'+(10+Math.abs(b-a)*.32)+'"/></g>';
  if(i===n-1)$('#ohlc').textContent=label;
 }
 $('svg').innerHTML=markup+'<text x="0" y="330">'+(hour?'昨日 12:00':'00:00')+'</text><text x="520" y="330">12:00</text>';
}
switcher('#period',chart);
chart(0);
let sell=0,view=0,timer;
const orders=[];
const assets=[10000000000n,5000n];
const fixed=(n,d)=>{const s=n.toString().padStart(d+1,'0');return s.slice(0,-d)+'.'+s.slice(-d)};
const fmt=(n,i)=>fixed(n,i?4:6)+(i?' BTC':' USDT');
const frozen=i=>orders.reduce((s,o)=>s+(o.side===i&&!o.closed?o.lock:0n),0n);
const free=i=>assets[i]-frozen(i);
function read(id,d){
 const el=$(id),v=el.value.trim();
 if(!new RegExp('^\\d{1,8}(\\.\\d{1,'+d+'})?$').test(v))return 0n;
 const [a,b='']=v.split('.');
 return BigInt(a+b.padEnd(d,'0'));
}
function validate(strict=false){
 const p=read('#price',2),q=read('#qty',4),lock=sell?q:p*q;
 $('#available').textContent=fmt(free(sell),sell);
 $('#total').textContent=p*q?fmt(p*q,0):'—';
 $('#submit').textContent=sell?'模拟卖出 BTC':'模拟买入 BTC';
 let msg='',field='#price';
 if(!p)msg='请输入正数价格，整数最多 8 位，小数最多 2 位';
 else if(sell?p<=6842000n:p>=6842100n)msg='仅支持挂单，请避开对手方最优价';
 else {
  field='#qty';
  if(!q&&(strict||$('#qty').value))msg='请输入正数数量，整数最多 8 位，小数最多 4 位';
  else if(lock>free(sell))msg='可用余额不足';
 }
 $('#error').textContent=msg;
 for(const id of ['#price','#qty'])$(id).setAttribute('aria-invalid',String(!!msg&&field===id));
 if(msg){if(strict)$(field).focus();return}
 return {p,q,lock,side:sell};
}
function notify(msg){
 clearTimeout(timer);$('#toast').textContent=msg;
 timer=setTimeout(()=>$('#toast').textContent='',2300);
}
function refresh(){
 const table=$('table');
 table.replaceChildren();
 const row=(values,head=false)=>{
  const tr=table.insertRow();
  values.forEach(v=>{const cell=document.createElement(head?'th':'td');cell.textContent=v;tr.append(cell)});
  return tr;
 };
 if(view===2){
  row(['资产','可用','冻结','总额'],true);
  assets.forEach((n,i)=>row([i?'BTC':'USDT',fmt(free(i),i),fmt(frozen(i),i),fmt(n,i)]));
 }else{
  row(['方向','价格 USDT','数量 BTC','状态'],true);
  orders.filter(o=>Number(!!o.closed)===view).forEach(o=>{
   const tr=row([o.side?'卖出':'买入',fixed(o.p,2),fixed(o.q,4),o.closed?'已撤销':'挂单中']);
   if(!o.closed){
    const btn=document.createElement('button');btn.textContent='撤单';
    btn.onclick=()=>{o.closed=true;refresh();notify('已撤单，冻结资产已释放')};
    tr.lastChild.append(' ',btn);
   }
  });
 }
 $('#empty').hidden=table.rows.length>1;
 $('#empty').textContent=view?'暂无历史委托':'暂无挂单，点击盘口价格试试';
 validate();
}
switcher('#views',i=>{view=i;refresh()});
switcher('#side',i=>{sell=i;$('#price').value=i?'68421.00':'68420.00';validate()});
$('#order').oninput=()=>validate();
let pending;
$('#order').onsubmit=e=>{
 e.preventDefault();
 pending=validate(true);
 if(!pending)return;
 $('#detail').textContent=(sell?'卖出 ':'买入 ')+fmt(pending.q,1)+'\n限价 '+fixed(pending.p,2)+' USDT\n冻结 '+fmt(pending.lock,sell);
 $('dialog').showModal();
};
$('#back').onclick=()=>$('dialog').close();
$('#confirm').onclick=()=>{
 if(!$('dialog').open||!pending)return;
 orders.unshift(pending);pending=null;
 $('dialog').close();$('#qty').value='';
 $('#views button').click();notify('已模拟挂单');
};
for(const ask of [true,false]){
 const amounts=[820,290,660,310,450];
 amounts.forEach((_,i)=>{
  const j=ask?4-i:i,price=(ask?68421+j:68420-j).toFixed(2);
  const btn=document.createElement('button');
  btn.style.setProperty('--depth',amounts.slice(0,j+1).reduce((a,b)=>a+b)/26+'%');
  btn.innerHTML='<span class="'+(ask?'down':'up')+'">'+price+'</span>'+fixed(amounts[j],4);
  btn.onclick=()=>{$('#price').value=price;validate();$('#qty').focus()};
  $(ask?'#asks':'#bids').append(btn);
 });
}
refresh();
