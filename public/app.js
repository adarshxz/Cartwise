'use strict';
const $ = id => document.getElementById(id);
const icon = name => '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg></i>';
document.querySelectorAll('[data-i]').forEach(el => el.outerHTML = icon(el.dataset.i));
const money = n => '₹'+n.toLocaleString('en-IN');
const pill = (str,cls='') => '<span class="pill '+cls+'">'+str+'</span>';
const kv = (label,value) => '<div class="kv"><span>'+label+'</span><strong>'+value+'</strong></div>';
const link = (action,text) => '<button class="link" data-action="'+action+'">'+text+icon('ArrowRight')+'</button>';
const head = (title,extra='') => '<div class="head"><h2>'+title+'</h2>'+extra+'</div>';
const facility = ['Bhiwandi','Chakan','Pune'];
const kind = ['Mother warehouse','Regional hub','City fulfillment center'];
const site = i => '<span class="warehouse w'+i+'"></span>';
const scenarios = {forecast:[4,8,4], sale:[12,8,4], rush:[12,5,4],low:[5,8,4],locked:[12,8,10]};
const controls = ['orders','hours','reserve'].map($);
const values = () => controls.map(el=>+el.value);
let fixed=false, applied=false, page='overview', current, toastTimeout;
function notify(message){
  $('toast').textContent=message;
  clearTimeout(toastTimeout);
  toastTimeout=setTimeout(()=>$('toast').textContent='',3300);
}
function reset(key){
  controls.forEach((el,i)=>el.value=scenarios[key][i]);
  fixed=false;
  update();
}
function update(){
  applied=false;
  $('preset').value=Object.keys(scenarios).find(k=>scenarios[k].every((v,i)=>v===values()[i]))||'custom';
  render();
}
function metric(name,symbol,value,detail,tint,accent){
  return '<section class="panel metric"><div class="metricTitle">'+name+'<span class="badged" style="--tint:'+tint+';--accent:'+accent+'">'+icon(symbol)+'</span></div><strong>'+value+'</strong><div class="detail">'+detail+'</div></section>';
}
function delta(v,b){
  return v<b ? pill(icon('ArrowDownRight')+Number(((b-v)*100/b).toFixed(1))+'%')+' vs '+b+' fixed' : pill('No change','gray')+' vs fixed';
}
function metrics(p){
  $('kpis').innerHTML=metric('Total orders','ShoppingCart',p.orders,pill((p.orders/4)+'×',p.orders===4?'gray':'amber')+' vs forecast of 4','#ebefff','#5269ca')+
  metric('Split orders','Split',p.split+' <small>/ '+p.orders+'</small>',delta(p.split,p.gap),'#fff0e2','#d56a19')+
  metric('Parcels','Package',p.parcels,delta(p.parcels,p.orders+p.gap),'#f1ecff','#8053d9')+
  metric('Fulfillment cost','IndianRupee',money(p.cost),p.saving?pill(icon('TrendingDown')+money(p.saving)+' saved')+' vs fixed':pill('No savings','gray')+' vs fixed','#dff6ef','#008569');
}
function routeMap(p){
  const coords=[[18.9,40.25],[53.1,24],[82,61.5]];
  $('markers').innerHTML=coords.map(([x,y],i)=>{
    const count=p.stock[i][applied?4:0];
    return '<button class="site" data-action="site'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+facility[i]+' stock details">'+site(i)+'<span class="tag">'+facility[i]+'<small>'+count+(count===1?' set · ':' sets · ')+['Warehouse','Hub','City FC'][i]+'</small></span></button>';
  }).join('')+
  (p.move?'<button class="routeTag" data-action="site1" style="left:72%;top:30%">'+icon('Truck')+p.move+' sets · 4h</button>':'')+
  (p.split?'<button class="routeTag air" data-action="site0" style="left:45%;top:73%">'+icon('Zap')+p.split+' express · 5h</button>':'');
  $('truck').classList.toggle('active',p.move>0);
  $('express').classList.toggle('active',p.split>0);
  $('map').classList.toggle('done',applied);
}
function recommendation(p){
  const reasons={
    local:['Pack all orders in Pune','The four local sets cover demand. No extra parcels or transfers are needed.'],
    fixed:['Keep regional quotas','Bhiwandi ships '+p.split+' sets separately. Switch to Cartwise to compare.'],
    deadline:['Use express delivery','A hub transfer needs 6 hours. Express reaches customers within the 5-hour deadline.'],
    reserve:['Protect the hub reserve','Chakan needs all ten sets. Bhiwandi sends the missing lights by express.'],
    cost:['Skip the transfer','Moving one set costs ₹100. An express parcel costs ₹80 and meets the deadline.'],
    transfer:['Move '+p.move+' sets from Chakan to Pune','Save '+money(p.saving)+' and avoid '+p.move+' split orders. Delivery takes 6 hours. Chakan keeps '+(10-p.move)+' sets.']
  };
  const [title,body]=applied?['Plan applied in simulation',p.orders+' orders fulfilled in '+p.eta+' hours. The map now shows closing stock.']:reasons[p.reason];
  $('recommend').innerHTML='<div class="row">'+icon(applied?'CircleCheck':'Lightbulb')+title+'</div><p>'+body+'</p>';
  $('apply').innerHTML=applied?'Undo plan '+icon('Undo2'):'Apply plan '+icon('ArrowRight');
}
function stockTable(p,full=false){
  const titles=['Facility','Opening','Inbound','Outbound','Sold','Closing'];
  const cols=[0,1,2,3,4,5];
  return head(full?'Fairy lights by facility':'Light set balances',full?pill(applied?'Plan applied':'Projected','gray'):link('inventory','View inventory'))+
  '<div class="scroller stock"><table><thead><tr>'+cols.map(i=>'<th>'+titles[i]+'</th>').join('')+'</tr></thead><tbody>'+
  p.stock.map((row,i)=>'<tr><td><button class="row" data-action="site'+i+'">'+site(i)+'<span>'+facility[i]+'<small>'+kind[i]+'</small></span></button></td>'+
    cols.slice(1).map(j=>{
      const v=row[j-1];
      const cls=v&&j===2?'up':v&&j===3?'down':'';
      return '<td data-label="'+titles[j]+'" class="'+cls+'">'+(j===5?'<b>'+v+'</b>':v?(j===2?'+':j===3?'−':'')+v:'–')+'</td>';
    }).join('')+'</tr>').join('')+'</tbody></table></div>'+
    (full?'<p>Opening stock of 54 sets equals '+(54-p.orders)+' remaining and '+p.orders+' sold. Transfers stay within the network.</p>':'');
}
function costs(p){
  const smart=plan(...values());
  const bar=(label,c,cls)=>'<div class="costrow">'+label+'<b>'+money(c)+'</b></div><div class="track '+cls+'"><div style="width:'+c*100/p.base+'%"></div></div>';
  return head('Cost comparison','<button class="icon" aria-label="Cost breakdown" data-action="cost">'+icon('Info')+'</button>')+
   '<div class="body">'+bar('Fixed quotas',p.base,'')+bar('Cartwise',smart.cost,'green')+
   '<div class="foot">Cartwise savings<strong>'+money(smart.saving)+' '+pill(Number((smart.saving*100/p.base).toFixed(1))+'%')+'</strong></div></div>';
}
function inventory(p){
  const o=p.orders, last=16-o;
  return '<section class="panel">'+stockTable(p,true)+'</section><div class="grid"><section class="panel">'+head('Pune order contents',pill(o+' carts','gray'))+
   '<div class="scroller"><table><thead><tr><th>Item</th><th>Opening</th><th>Needed</th><th>Inbound</th><th>Left in Pune</th></tr></thead><tbody>'+
   [['Kurta',16,o,0,last],['Diya',16,o,0,last],['Fairy lights',4,o,p.move,0]].map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+
   '</tbody></table></div><p>'+p.split+' sets ship separately from Bhiwandi. The hub retains '+(10-p.move)+' of its 10 sets against a reserve of '+p.reserve+'.</p></section>'+
   '<section class="panel">'+head('Delivery plan',link('overview','Simulator'))+'<div class="plain" style="padding-top:0">'+kv('Routing',fixed?'Fixed quotas':'Cartwise')+kv('Local parcels',p.orders)+kv('Express parcels',p.split)+kv('Final delivery',p.eta+'h of '+p.hours+'h')+kv('Transfer fee',money(p.transfer))+'</div></section></div>';
}
function render(){
  const p=current=plan(...values(),fixed);
  controls.forEach(el=>el.style.setProperty('--p',100*(el.value-el.min)/(el.max-el.min)+'%'));
  $('on').value=p.orders+' orders';$('hn').value=p.hours+' hours';$('rn').value=p.reserve+' sets';
  document.querySelectorAll('.switch button').forEach(el=>el.setAttribute('aria-pressed',String(fixed===(el.dataset.action==='fixed'))));
  metrics(p);routeMap(p);recommendation(p);
  $('balance').innerHTML=stockTable(p);$('compare').innerHTML=costs(p);
  $('inventory').innerHTML=inventory(p);
}
function expand(toggle){
  const big=$('network').classList.toggle('big',toggle);
  const el=document.querySelector('[data-action=expand]');
  el.innerHTML=icon(big?'Minimize2':'Maximize2');
  el.setAttribute('aria-label',big?'Collapse network':'Expand network');
}
function navigate(){
  const names={overview:'Fulfillment overview',inventory:'Inventory ledger',checkout:'Checkout lab'};
  page=Object.hasOwn(names,location.hash.slice(1))?location.hash.slice(1):'overview';
  expand(false);
  $('title').textContent=names[page];
  $('sub').innerHTML=page==='checkout'?icon('FlaskConical')+'Isolated test <span>/</span> Last-unit reservation':icon('MapPin')+'Pune region <span>/</span> Festive mega-sale';
  $('workspace').hidden=$('globalTools').hidden=page==='checkout';
  Object.keys(names).forEach(id=>$(id).hidden=page!==id);
  document.querySelectorAll('nav a').forEach(a=>{
    a.classList.toggle('active',a.hash==='#'+page);
    if(a.classList.contains('active'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  $('modal').close();window.scrollTo(0,0);
}
function dialog(title,body){
  $('dialogTitle').textContent=title;
  $('dialogContent').innerHTML=body;
  $('modal').showModal();
}
function details(i){
  const p=current,[open,inbound,outbound,sold,end]=p.stock[i];
  const desc=['Ships missing sets directly to customers in 5 hours. The complete route via Chakan and Pune takes 14 hours.','Supplies Pune in 4 hours, followed by 2 hours for local delivery. '+p.reserve+' sets must remain at the hub.','Packs all '+p.orders+' local parcels. '+(4+inbound)+' include lights. The other '+p.split+' orders need a separate parcel.'];
  dialog(facility[i]+' · '+kind[i],site(i)+'<p>'+desc[i]+'</p>'+kv('Opening sets',open)+kv('Transfer in',inbound)+kv('Transfer out',outbound)+kv('Sold',sold)+kv(applied?'Closing sets':'Projected closing sets',end));
}
function model(){
  dialog('How Cartwise decides','<p>Each cart needs one kurta, one diya and one set of lights. Only the lights run short. The model tests every transfer quantity, including zero, and picks the lowest total cost that meets the deadline and protects the hub reserve.</p>'+
  kv('Pune delivery per order','₹60 · 2h')+kv('Extra express parcel','₹80 · 5h')+kv('Hub transfer','₹90 + ₹10 per set · 4h')+kv('Transfer plus delivery','6 hours')+
  '<p>Fixed quotas leave Chakan stock untouched. Bhiwandi ships the shortfall directly to customers. All prices, routes and timings are illustrative. No real orders are dispatched.</p>'+link('cost','See the current calculation'));
}
function breakdown(){
  const smart=plan(...values());
  dialog('Fulfillment cost', '<h3>Fixed quotas</h3>'+kv('Local delivery',money(smart.local))+kv(smart.gap+' extra parcels',money(smart.gap*80))+kv('Total',money(smart.base))+
  '<br><h3>Cartwise</h3>'+kv('Local delivery',money(smart.local))+kv('Transfer ('+smart.move+' sets)',money(smart.transfer))+kv(smart.split+' extra parcels',money(smart.express))+kv('Total',money(smart.cost))+kv('Savings',money(smart.saving))+'<br>'+link('model','View cost assumptions'));
}
function guide(){
  const steps=[['Start with four orders','Pune can pack all four locally.'],['Select Flash sale · 3×','Compare fixed quotas against Cartwise. Apply the transfer, then open Inventory to see the balances.'],['Try the 5-hour deadline','The transfer would take too long. Watch express shipping take over.'],['Open Checkout lab','Race two buyers for a single unit and check the remaining stock.']];
  dialog('Demo guide',steps.map(([t,b],i)=>'<div class="step"><b>'+(i+1)+'</b><div><h3>'+t+'</h3><p>'+b+'</p></div></div>').join('')+'<button class="primary" data-action="begin">Start with normal demand '+icon('ArrowRight')+'</button>');
}
function download(){
  const rows=['Policy,Orders,Deadline_hours,Protected_sets,Transfer_sets,Split_orders,Parcels,Cost_INR,Saved_INR,Delivery_hours,Bhiwandi_close,Chakan_close,Pune_close'];
  for(const f of [true,false]){
    const p=plan(...values(),f);
    rows.push([f?'Fixed quotas':'Cartwise',p.orders,p.hours,p.reserve,p.move,p.split,p.parcels,p.cost,p.saving,p.eta,...p.stock.map(row=>row[4])].join(','));
  }
  const a=document.createElement('a');a.download='cartwise-comparison.csv';
  a.href=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv'}));a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
// Two readwrite transactions contend for the same fresh test unit.
function openDatabase(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('cartwise-lab',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('units');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>resolve(req.result);
  });
}
function transaction(db,key,action){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('units','readwrite'), store=tx.objectStore('units');
    let value;
    if(action==='seed')store.put(1,key);
    else{
      const req=store.get(key);
      req.onsuccess=()=>{
        value=req.result;
        if(action==='reserve' && value===1)store.put(0,key);
        if(action==='finish')store.delete(key);
      };
    }
    tx.oncomplete=()=>resolve(value);
    tx.onabort=()=>reject(tx.error);
  });
}
function buyers(wins){
  $('buyers').innerHTML=['A','B'].map((letter,i)=>'<div><h3>Buyer '+letter+'</h3>'+(!wins?pill('Waiting','gray'):wins[i]?pill(icon('Check')+'Reserved'):pill('Declined','amber'))+'</div>').join('');
}
async function race(){
  const n=+$('runs').value;let db,passed=0,logs=[];
  $('start').disabled=$('runs').disabled=true;
  $('raceLog').innerHTML='';$('result').textContent='Starting…';buyers();
  try{
    db=await openDatabase();
    for(let i=1;i<=n;i++){
      const key=crypto.randomUUID();
      await transaction(db,key,'seed');
      const wins=await Promise.all([transaction(db,key,'reserve'),transaction(db,key,'reserve')]);
      const left=await transaction(db,key,'finish');
      if(wins[0]+wins[1]===1 && left===0)passed++;
      buyers(wins);
      logs.unshift(kv('Race '+i,'Buyer A '+(wins[0]?'reserved':'declined')+' · Buyer B '+(wins[1]?'reserved':'declined')+' · '+left+' left'));
      $('result').textContent=passed+' of '+i+' passed. Last race had '+left+' units left.';
    }
    $('raceLog').innerHTML=logs.join('');
  }catch(e){
    $('result').textContent='Storage unavailable. Open in Chrome over HTTPS or localhost with site data enabled.';
  }finally{db?.close();$('start').disabled=$('runs').disabled=false;}
}
const actions={
  fixed(){fixed=true;update()},smart(){fixed=false;update()},
  reset(){reset('forecast');notify('Reset to four forecast orders.')},
  apply(){applied=!applied;render();notify(applied?'Simulation complete. Showing closing stock.':'Opening stock restored.')},
  guide,model,cost:breakdown,export:download,race,
  expand(){expand(!$('network').classList.contains('big'))},
  inventory(){location.hash='inventory'},overview(){location.hash='overview'},
  begin(){reset('forecast');$('modal').close();location.hash='overview'},
  close(){$('modal').close()}
};
facility.forEach((_,i)=>actions['site'+i]=()=>details(i));
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');
  if(el)actions[el.dataset.action]();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open)expand(false)});
$('preset').onchange=e=>reset(e.target.value);
controls.forEach(el=>el.oninput=update);
window.addEventListener('hashchange',navigate);
buyers();render();navigate();
