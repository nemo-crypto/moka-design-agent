// 将组合用法归入现有组件，避免相同控件在目录中重复出现。
const usageCases={
 AdvancedTable:['TableActionButton'],Table:['WrapTable'],DatePicker:['DateRangePicker'],
 Toast:['Toaster'],Icons:['Svg'],Badge:['Change'],Stack:['Cell','Col','Stack'],
 OTPInput:['OTPInput'],Textarea:['TextArea'],PasswordInput:['PasswordInput']
};
function webUsage(name){
 const row=el('div','');row.className='row';
 switch(name){
  case 'TableActionButton':
   el('span','MO-1008 · 待确认',row);btn('查看',()=>modal('订单详情','MO-1008 · 待确认'),row);break;
  case 'WrapTable':tableExample('responsive-default-card');break;
  case 'DateRangePicker':dateFields();break;
  case 'Toaster':btn('保存偏好',()=>{say('偏好已保存');setTimeout(()=>say(''),2400)},row);break;
  case 'Svg':{
   const b=btn('',()=>say('锁定'),row);b.ariaLabel='锁定';
   b.innerHTML='<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';break;
  }
  case 'Change':
   for(const n of [2.36,0,-1.25])el('b',(n>0?'+':'')+n.toFixed(2)+'%',row).style.color=n?'var(--color-trade-'+(n>0?'up':'down')+')':'inherit';
   break;
  case 'Cell':case 'Col':case 'Stack':
   if(name==='Stack')row.style.flexDirection='column';
   el('span','总资产',row).style.flex=name==='Cell'?'1':'none';el('b','12,840.86 USDT',row);
   if(name==='Col')row.style.justifyContent='space-between';
   break;
  case 'TextArea':{
   const f=el('textarea','',row);f.maxLength=120;f.placeholder='填写备注';f.oninput=()=>say(f.value.length+' / 120');break;
  }
  case 'PasswordInput':{
   const f=input('password','仅供演示',row);const b=btn('显示',()=>{f.type=f.type==='password'?'text':'password';b.textContent=f.type==='password'?'显示':'隐藏'},row);break;
  }
  case 'OTPInput':textFields();break;
 }
}
