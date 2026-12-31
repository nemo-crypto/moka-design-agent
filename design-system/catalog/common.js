// 仅对显式初始化的容器绑定行为，允许重复调用。
let mokaFieldId=0;
function numberLimits(input){
  const min=input.min===''?-Infinity:+input.min, max=input.max===''?Infinity:+input.max;
  const step=input.step==='any'?0:Number(input.step||1);
  const base=Number.isFinite(min)?min:Number(input.defaultValue||0);
  const upper=step&&Number.isFinite(max)
    ?Number((base+Math.floor((max-base)/step+1e-10)*step).toPrecision(14)):max;
  return {min,step,base,upper};
}
window.MokaCommon = {
  init(scope=document){
    scope.querySelectorAll('.mk-extra').forEach(bindExtra);
    for(const box of scope.querySelectorAll('.mk-stepper')){
      const input=box.querySelector('input');
      const [minus,plus]=box.querySelectorAll('button');
      function update(){
        const display=box.querySelector('output');
        if(display)display.textContent=Number.isFinite(input.valueAsNumber)
          ?new Intl.NumberFormat(document.documentElement.lang||'zh-CN',{maximumFractionDigits:14}).format(input.valueAsNumber):'';
        minus.disabled=input.min!=='' && input.value!=='' && input.valueAsNumber<=Number(input.min);
        plus.disabled=input.max!=='' && input.value!=='' && input.valueAsNumber>=numberLimits(input).upper;
      }
      function step(direction){
        if(input.step==='any'){
          const {min,upper}=numberLimits(input);
          input.value=Math.min(upper,Math.max(min,(input.valueAsNumber||0)+direction));
        }else if(direction>0)input.stepUp();
        else input.stepDown();
        for(const type of ['input','change'])input.dispatchEvent(new Event(type,{bubbles:true}));
      }
      minus.onclick=()=>step(-1);
      plus.onclick=()=>step(1);
      input.oninput=update;
      input.mokaRangeObserver?.disconnect();
      input.mokaRangeObserver=new MutationObserver(update);
      input.mokaRangeObserver.observe(input,{attributes:true,attributeFilter:['min','max','step','value']});
      input.onchange=()=>{
        const n=input.valueAsNumber;
        const {min,upper:max,step,base}=numberLimits(input);
        const snapped=step?Number((base+Math.round((n-base)/step)*step).toPrecision(14)):n;
        input.value=Number.isFinite(n)?Math.min(max,Math.max(min,snapped)):input.min;
        update();
      };
      update();
    }
    for(const box of scope.querySelectorAll('.mk-count')){
      const text=box.querySelector('textarea');
      text.oninput=()=>box.querySelector('output').textContent=text.value.length+' / '+text.maxLength;
      text.oninput();
    }
    for(const box of scope.querySelectorAll('.mk-password')){
      const input=box.querySelector('input'),btn=box.querySelector('button');
      btn.onclick=()=>{
        const reveal=input.type==='password';
        input.type=reveal?'text':'password';
        btn.textContent=reveal?'隐藏':'显示';
      };
    }
  }
};

function bindExtra(box){
 const kind=box.dataset.kind;
 const find=s=>box.querySelector(s);
 const input=find('input,textarea'),out=find('output'),buttons=[...box.querySelectorAll('button')];
 const [first,second]=buttons;
 const write=text=>{if(out)out.textContent=text};
 const dialog=find('dialog');
 if(dialog){
  first.onclick=()=>{first.focus();dialog.showModal()};
  for(const b of dialog.querySelectorAll('button'))b.onclick=()=>{
   if(b.textContent==='保存草稿')write('草稿已保存');
   dialog.close();
  };
 }
 if(find('.mk-nav')){
  for(const b of buttons)b.onclick=()=>{
   buttons.forEach(el=>el.removeAttribute('aria-current'));
   b.setAttribute('aria-current','page');write('当前 · '+b.textContent);
  };
  first.click();
 }
 const [left,right]=box.querySelectorAll('select');
 switch(kind){
 case 'Form':{
  const form=find('form'),fields=[...form.querySelectorAll('input')];
  const messages=fields.map(field=>{
   const tip=field.parentElement.querySelector('.mk-error')||field.parentElement.appendChild(document.createElement('span'));
   tip.className='mk-error';
   tip.id ||= 'moka-email-'+(++mokaFieldId);
   field.setAttribute('aria-describedby',tip.id);
   return tip;
  });
  form.noValidate=true;
  let request=0,occupied=false;
  function showError(i,text){
   messages[i].textContent=text;
   fields[i].setAttribute('aria-invalid',String(!!text));
   return !text;
  }
  function validate(i){
   const field=fields[i];
   if(!field.value)return showError(i,i?'请再次输入邮箱':'请输入联系邮箱');
   if(!i&&occupied)return showError(0,'邮箱已占用');
   if(field.validity.typeMismatch)return showError(i,'请输入有效的邮箱地址');
   if(i&&input.validity.valid&&field.value!==input.value)return showError(i,'两次邮箱不一致');
   return showError(i,'');
  }
  fields.forEach((field,i)=>{
   field.onblur=()=>validate(i);
   field.oninput=()=>{
    if(!i)occupied=false;
    request++;first.disabled=false;write('');
    if(messages[i].textContent)validate(i);
    if(!i&&fields[1].value)validate(1);
   };
  });
  form.onsubmit=e=>{
   e.preventDefault();
   if(first.disabled)return;
   const invalid=fields.map((_,i)=>validate(i)).indexOf(false);
   if(invalid!==-1){fields[invalid].focus();return}
   const current=++request;
   first.disabled=true;write('正在校验…');
   setTimeout(()=>{
    if(current!==request||!form.isConnected)return;
    first.disabled=false;
    if(input.value==='taken@example.com'){
     occupied=true;write('');showError(0,'邮箱已占用');input.focus();
    }else write('校验通过，未发送数据');
   },450);
  };break;
 }
 case 'FormItem':
  out.id ||= 'moka-field-error-'+(++mokaFieldId);
  input.setAttribute('aria-describedby',out.id);
  input.onblur=input.oninput=()=>{
   const message=input.value.trim()?'':'请填写昵称';
   input.setCustomValidity(message);
   input.setAttribute('aria-invalid',String(!input.validity.valid));write(message);
  };break;
 case 'TextField':
  first.onclick=()=>{input.value='';input.focus();input.oninput()};
  input.oninput=()=>write(input.value.length+' / 24');input.oninput();break;
 case 'OTPInput':
  input.oninput=e=>{
   if(e.isComposing)return;
   const normalized=input.value.replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));
   input.value=normalized.replace(/\D/g,'').slice(0,6);
   if(normalized!==input.value){write('仅保留前六位数字，请核对');return}
   write(input.value.length===6?'格式正确':'还需 '+(6-input.value.length)+' 位');
  };input.oncompositionend=()=>input.oninput({isComposing:false});break;
 case 'Space':
  input.oninput=()=>find('.mk-split').style.gap=input.value+'px';input.oninput();break;
 case 'DataGrid':{
  const cells=[...box.querySelectorAll('input')];
  box.oninput=()=>write(cells.some(c=>!c.value||!c.validity.valid)?'请填写 0 至 99 的整数':'合计 '+cells.reduce((n,c)=>n+c.valueAsNumber,0));
  box.oninput();break;
 }
 case 'Result':case 'Snackbar':case 'Notification':case 'Banner':case 'LoadingOverlay':
  first.onclick=()=>{write(({Result:'已保存',Snackbar:'已恢复',Notification:'已读',Banner:'已关闭',LoadingOverlay:'加载已取消'})[kind]);first.disabled=true};break;
 case 'PullToRefresh':case 'SwipeAction':{
  let start,count=0;
  box.ontouchcancel=()=>{start=null};
  box.ontouchstart=e=>{
   start=null;
   if(e.touches.length!==1)return;
   if(kind==='PullToRefresh'){
    for(let el=box;el;el=el.parentElement)if(el.scrollTop>0)return;
   }
   start=e.touches[0];
  };
  box.ontouchend=e=>{
   const t=e.changedTouches[0];
   if(!start||!t)return;
   const x=Math.abs(t.clientX-start.clientX),y=t.clientY-start.clientY;
   if(kind==='PullToRefresh'&&y>60&&y>x)first.click();
   if(kind==='SwipeAction'&&x>60&&x>Math.abs(y)){
    find('div').hidden=(t.clientX>start.clientX)!==(getComputedStyle(box).direction==='rtl');
   }
   start=null;
  };
  first.onclick=()=>{if(kind==='PullToRefresh')write('已刷新 '+(++count)+' 次');else find('div').hidden=!find('div').hidden};
  if(second)second.onclick=()=>{const remove=second.textContent==='移除';write(remove?'已移除':'已恢复');second.textContent=remove?'撤销':'移除'};
  break;
 }
 case 'VideoPlayer':case 'FilePreview':
  input.onchange=async()=>{
   const file=input.files[0];
   if(kind==='VideoPlayer'){
    const player=find('video');
    if(player.src)URL.revokeObjectURL(player.src);
    player.removeAttribute('src');
    if(file?.type.startsWith('video/'))player.src=URL.createObjectURL(file);
    player.onloadedmetadata=player.onerror=()=>URL.revokeObjectURL(player.src);
   }else{
    const text=!file?'':file.type==='text/plain'&&file.size<65536?await file.text():'请选择小于 64 KiB 的纯文本';
    if(input.files[0]===file)find('pre').textContent=text;
   }
  };break;
 case 'Cascader':
  left.onchange=()=>right.replaceChildren(...(left.selectedIndex?['前端','后端']:['视觉','交互']).map(v=>new Option(v,v)));left.onchange();break;
 case 'Transfer':{
  function sync(){first.disabled=!left.length;second.disabled=!right.length}
  function move(a,b){const item=a.selectedOptions[0]||a.options[0];if(item)b.add(item);sync()}
  first.onclick=()=>move(left,right);second.onclick=()=>move(right,left);sync();break;
 }
 case 'ColorPicker':
  input.oninput=()=>write(input.value);input.oninput();break;
 case 'CopyButton':
  first.onclick=async()=>{try{await navigator.clipboard.writeText(input.value);write('已复制')}catch{input.select();write('请手动复制')}};break;
 case 'Resizable':
  input.oninput=()=>find('.mk-resize').style.width=input.value+'%';input.oninput();break;
 case 'Tour':{
  let i=0;
  first.onclick=()=>{i=(i+1)%3;write((i+1)+' / 3　'+['选择页面','查看标注','导出报告'][i]);first.textContent=i===2?'重新开始':'下一步'};
  second.onclick=()=>{i=-1;write('引导结束');first.textContent='重新开始'};break;
 }
 case 'BackToTop':
  first.onclick=()=>{find('div').scrollTop=0;find('div').focus()};break;
 case 'RichTextEditor':
  find('[contenteditable]').onpaste=e=>{
   if(!e.clipboardData)return;
   e.preventDefault();
   document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
  };
  buttons.forEach((b,i)=>{
   b.onmousedown=e=>e.preventDefault();
   b.onclick=()=>{const editor=find('[contenteditable]');editor.focus();document.execCommand(i?'undo':'bold')};
  });break;
 case 'MarkdownEditor':
  input.oninput=()=>find('div').replaceChildren(...input.value.split('\n').map(line=>{
   const el=document.createElement(line.startsWith('# ')?'h3':'p');el.textContent=line.replace(/^# /,'');return el;
  }));input.oninput();break;
 case 'Mention':
  input.oninput=input.onkeyup=input.onclick=()=>find('div').hidden=input.value[input.selectionStart-1]!=='@';
  for(const b of buttons)b.onclick=()=>{
   const pos=input.selectionStart;
   if(input.value[pos-1]!=='@')return;
   input.setRangeText(b.textContent+' ',pos-1,pos,'end');input.oninput();input.focus();
  };break;
 }
}
