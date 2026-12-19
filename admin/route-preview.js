// Lazy-loaded only for the master tab. Server checks the signed session and current owner.
export function mount(panel, api, token, logout) {
  const host=document.createElement('div');
  panel.replaceChildren(host);
  const shadow=host.attachShadow({mode:'open'});
  const $=id=>shadow.getElementById(id);
  shadow.innerHTML=`<style>
*{box-sizing:border-box}:host{display:block;color:#152d29;font:15px/1.52 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
.row,nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
.pill{display:inline-block;background:#def2cb;color:#153b24;border-radius:60px;font-size:12px;font-weight:700;padding:5px 11px}
h1,h2,h3,p{margin:0 0 10px}h1{font-size:clamp(32px,5vw,45px);line-height:1.1;letter-spacing:-1.6px}h2{font-size:21px;letter-spacing:-.4px}h3{font-size:17px}small,p,footer{color:#536861}small{font-size:13px}footer{font-size:13px;padding:18px 0 30px}label{font-size:14px;font-weight:650;display:block;margin:16px 0 6px}select,button{font:inherit;min-width:0;border-radius:10px;border:1px solid #cfdad2;padding:11px 15px;color:inherit;background:white}
select{font-size:16px}button{font-weight:650;cursor:pointer}button:hover{border-color:#267453}button:disabled{cursor:wait;opacity:.63}
button.primary,button[aria-pressed=true]{background:#163f32;color:white;border-color:#163f32}:focus-visible{outline:3px solid #62a887;outline-offset:2px}
section,article,.card{padding:23px;background:#fff;border-radius:17px;border:1px solid #dde4dc;margin:15px 0}
.eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;color:#396e56;margin-bottom:14px}
#top{margin:18px 0 14px}.warn{color:#93451b}.notice{padding:15px;background:#fff3d6;border-radius:12px;color:#80411b;margin:12px 0;font-size:14px}
#feedback:empty{display:none}#feedback:not(:empty){padding:14px;margin:10px 0;background:#fff2dd;border-radius:12px;color:#80411b}
nav{justify-content:flex-start;margin:18px 0 12px;gap:7px}nav button{font-size:14px}
.stats,.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.stats{margin-top:16px}td{overflow-wrap:anywhere}td span{display:inline-block;max-width:100px}
.stats>div,.metrics>div{background:#e7ede8;border-radius:13px;padding:14px 17px}b.big{display:block;font-size:26px;line-height:1.3;letter-spacing:-.6px}
.metrics{grid-template-columns:repeat(2,1fr)}.metrics>div{background:#f0f2f2}.metrics>div+div{background:#def1df}
.metrics strong{display:block;margin:4px 0;font-size:22px}.metrics small{display:block}
.result{padding:18px;border-radius:13px;background:#163f32;color:white;margin:15px 0}.result b{display:block;font-size:20px}.result small{display:block;color:#d4ebde;margin-top:6px}
table{width:100%;border-spacing:0;text-align:right;line-height:1.35;font-size:14px}
th,td{padding:12px 7px;border-bottom:1px solid #e3eae4}th:first-child,td:first-child{text-align:left}th{font-weight:550;color:#52675f;font-size:13px}td span{font-weight:700}td small{display:block}
.pick{padding:6px 10px;font-size:14px}.sel{background:#f4f9f0}.brand{font:500 14px/20px Arial,sans-serif;color:#5e5e5e;margin-top:14px}
details{margin:15px 0}summary{font-weight:650;cursor:pointer}li{margin:6px 0}
#stamp{font-size:14px}.muted{font-weight:400;color:#52675f}#daily[aria-busy=true] #refresh{opacity:.6}
[hidden]{display:none!important}
@media(max-width:650px){section,article,.card{padding:15px}.stats{grid-template-columns:1fr 1fr}.metrics>div{padding:12px}.metrics strong{font-size:18px}
td,th{padding:10px 3px;font-size:12px}td small{font-size:11px}.pick{font-size:12px;padding:6px}.row{gap:7px}nav button{font-size:13px;padding:9px 10px}.result b{font-size:17px}#refresh{width:100%}}
.controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.controls label{margin:0}.controls button{margin-left:auto}#top h1{font-size:30px}.stats>div{padding:12px}h3{margin-top:16px}.map-note{font-size:13px}
</style><div id="daily">
<div id="top"><div class="row"><h1>Aravind’s route</h1><span class="pill">Preview only</span></div>
<p id="stamp"></p></div>
<div class="controls"><label for="day">Warehouse orders due by</label>
<select id="day"><option value="today">Today</option><option value="tomorrow">Tomorrow</option></select>
<button class="primary" id="refresh">Load preview</button></div>
<div id="feedback" role="status"></div>
<div id="intro" class="card"><h2>Compare assigned stops</h2>
<p>Load the preview after allocation. Compare Aravind’s estimated usual sequence with Google’s optimized route from Ajman. The warehouse view includes overdue orders. Orders placed at or after 10:00 are due the following day.</p>
<p>Dispatched orders are compared separately for today. The replay uses the most recent eligible delivery day.</p>
<small>Each refresh sends coordinates and routing details to Google for up to 14 requests. No customer names, addresses or order references go to Google. Nothing is sent to the driver.</small></div>
<div id="view"></div>
<footer>UAE time · Round trips from Ajman warehouse. Dispatched stops assume a fresh departure from the warehouse. No live vehicle tracking, automatic refresh or changes to dispatch.</footer>
</div>`;
  let active=null;
  const fmt=(d,showTime=true)=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',day:'numeric',month:'short',year:'numeric',...(showTime?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:{})}).format(new Date(d));
  const date=d=>fmt(d+'T00:00:00+04:00',false);
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
  const minutes=t=>{const [h,m]=t.split(':');return 60*Number(h)+parseInt(m,10)+(t.includes('+1d')?1440:0)};
  const duration=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
  const groupNames={waiting:'At warehouse',dispatched:'Dispatched',replay:'Past route replay'};
  const reasons={return:'Return in progress',carrier:'Carrier order',completed_or_unmatched:'Completed or unmatched dispatch',not_open_unfulfilled:'Outside the open unfulfilled queue',unavailable_or_cancelled:'Unavailable or cancelled',missing_or_out_of_range_pin:'Missing or out-of-range pin'};
  const sources={shared:'Shared pin',shopify_estimate:'Estimated pin',missing:'Missing pin'};
  
  function reset(){
    active=null;
    $('view').replaceChildren();
    $('stamp').textContent='A-75699 · Ajman · '+fmt(Date.now(),false)+' UAE';
    $('feedback').textContent='';
    $('intro').hidden=false;
    $('refresh').textContent='Load preview';
  }
  reset();
  $('day').onchange=reset;
  $('refresh').onclick=async()=>{
    if(!host.isConnected||$('refresh').disabled)return;
    reset();
    $('intro').hidden=true;
    $('feedback').textContent='Checking assigned orders and traffic forecasts…';
    $('day').disabled=$('refresh').disabled=true;
    $('refresh').textContent='Loading…';
    try{
      const endpoint=new URL('aravind-route-preview',api);
      endpoint.searchParams.set('warehouse',$('day').value);
      const r=await fetch(endpoint,{method:'POST',cache:'no-store',redirect:'error',credentials:'omit',
        headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(50000)});
      if(!host.isConnected)return;
      if(r.status===401){logout();return;}
      if(!r.ok){
        $('feedback').textContent=({403:'Only the active master admin can access this preview.',409:'Assignments changed. Please refresh.',422:'Review allocations before forecasting.',429:'Wait a few seconds before refreshing.'})[r.status]||'Preview unavailable. Try again in a moment.';return;
      }
      const data=await r.json();
      if(!host.isConnected)return;
      if(data.previewOnly!==true || !Array.isArray(data.comparisons))throw Error();
      active=data;
      $('feedback').textContent='';
      render();
    }catch{
      $('view').replaceChildren();
      $('feedback').textContent='Could not load a fresh preview. Check your connection and try again.';
    }finally{
      $('day').disabled=$('refresh').disabled=false;
      $('refresh').textContent='Refresh preview';
    }
  };
  function render(){
    const a=active, rows=a.labels, n=g=>rows.filter(r=>r.group===g&&r.source!=='missing').length;
  
    $('stamp').textContent='A-75699 · Last checked '+fmt(a.asOf)+' UAE';
    const stats=[['Assignment records',a.assigned],['At warehouse',n('waiting')],['Dispatched',n('dispatched')],['Excluded',Object.values(a.holds).reduce((s,n)=>s+n,0)]];
    const groups=['waiting','dispatched','replay'].map(key=>a.comparisons.find(g=>g.group===key)).filter(Boolean);
    const details=Object.entries(a.holds).map(([r,n])=>'<li>'+esc(reasons[r]||r)+' · '+esc(n)+'</li>').join('');
    const noStops=!n('waiting')&&!n('dispatched');
    $('view').innerHTML='<div class="stats">'+stats.map(([label,value])=>'<div><b class="big">'+esc(value)+'</b><small>'+label+'</small></div>').join('')+'</div>'+
      (noStops?'<div class="notice">No eligible active stops with usable pins. Any past route below is a replay only.</div>':'')+
      (n('dispatched')&&!groups.some(g=>g.group==='dispatched')?'<div class="notice">No future departure slots remain today for dispatched stops.</div>':'')+
      '<nav id="groups" aria-label="Route group"></nav><div id="route"></div>'+
      '<details class="card"><summary>Assignments and pin quality</summary><p>Warehouse service day · '+date(a.serviceDate)+'. A-codes apply only to this refresh.</p>'+
      (rows.length?'<table><thead><tr><th>Stop</th><th>Queue</th><th>Emirate</th><th>Location</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.ref||r.code)+'</td><td>'+esc(groupNames[r.group])+'</td><td>'+esc(r.zone)+'</td><td>'+esc(sources[r.source])+'</td></tr>').join('')+'</tbody></table>':'')+
      (details?'<h3>Excluded from planning</h3><ul>'+details+'</ul>':'')+'</details><small>'+esc(a.googleRequests)+' Google Routes requests on this refresh · '+esc(a.historyDays)+' days of usable delivery history · No automatic updates</small>';
    for(const g of groups){
      const b=document.createElement('button');b.textContent=groupNames[g.group]+' · '+g.count;
      b.onclick=()=>{for(const item of $('groups').children)item.setAttribute('aria-pressed',String(item===b));show(g)};
      $('groups').append(b);
    }
    $('groups').firstElementChild?.click();
  }
  function show(g,idx){
    const replay=g.group==='replay';
    const base=replay?'Recorded':g.basis==='queue_id_order'?'App queue':'Usual estimate';
    const expl=replay?'Actual delivery confirmation order from '+date(g.replay)+', replayed in forecast traffic.':g.basis==='queue_id_order'?'Too little nearby history. The baseline uses the app’s ID order, which may differ from Aravind’s route.':'The usual order is estimated from earlier deliveries near these stops.';
    const usable=(g.plans||[]).filter(p=>!p.error);
    const head='<h2>'+esc(groupNames[g.group])+' · '+date(g.date)+'</h2>';
    if(!usable.length){$('route').innerHTML='<article>'+head+'<p>'+esc(g.skipped||'No paired forecast is available. Try refreshing later.')+'</p></article>';return;}
    const fastest=Math.min(...usable.flatMap(p=>[minutes(p.optimized.returnTime),minutes(p.baseline.returnTime)]));
    if(idx==null)idx=usable.findIndex(p=>Math.min(minutes(p.optimized.returnTime),minutes(p.baseline.returnTime))===fastest);
    const p=usable[idx],x=p.baseline,y=p.optimized;
    const label=id=>{const row=active.labels.find(r=>r.code===id);return '<span>'+esc(row?.ref||id)+'</span>'+(row?'<small>'+esc(row.zone)+(row.source==='shopify_estimate'?' · est.':'')+'</small>':'')};
    const arrival=d=>d.eta[d.eta.length-1];
    const delta=minutes(arrival(y))-minutes(arrival(x));
    const diff=(n,a,b,units)=>n===0?'same '+units:Math.abs(n)+' '+units+' '+(n>0?a:b);
    const cards=[x,y].map((q,i)=>'<div><b>'+(i?'Optimized':base)+'</b><strong>'+esc(q.returnTime)+' return</strong><small>'+duration(q.driveMinutes)+' driving · '+esc(q.km)+' km</small><small>Last arrival '+esc(arrival(q))+'</small></div>').join('');
    const late=y.sequence.map((s,i)=>({s,delay:minutes(y.eta[i])-minutes(x.eta[x.sequence.indexOf(s)])})).sort((a,b)=>b.delay-a.delay)[0];
    const estimates=active.labels.filter(r=>r.group===g.group&&r.source==='shopify_estimate').length;
    $('route').innerHTML='<article>'+head+'<p>'+expl+'</p>'+
      (estimates?'<p class="warn">Shopify estimated the location for '+estimates+' of '+g.count+' stops. Verify these pins before relying on arrival times.</p>':'')+
      '<small>Select a departure to see both sequences. Initially selected for the earliest warehouse return.</small>'+
      '<table><thead><tr><th>Leave</th><th>'+base+' return</th><th>Optimized return</th><th>Min saved</th></tr></thead><tbody>'+usable.map((t,i)=>'<tr class="'+(i===idx?'sel':'')+'"><td><button class="pick" aria-pressed="'+(i===idx)+'">'+esc(t.departure)+'</button></td><td>'+esc(t.baseline.returnTime)+'</td><td>'+esc(t.optimized.returnTime)+'</td><td>'+esc(t.savedMinutes)+'</td></tr>').join('')+'</tbody></table>'+
      (usable.length<g.plans.length?'<p class="warn">Some forecasts failed. Showing complete pairs only.</p>':'')+
      '<div class="result"><b>Optimized · '+(p.savedMinutes===0?'same return':diff(p.savedMinutes,'faster','slower','min'))+' · '+(p.savedKm===0?'same distance':diff(p.savedKm,'shorter','longer','km'))+'</b><small>Last delivery arrival '+(delta===0?'unchanged':diff(delta,'later','earlier','min'))+'.</small></div><div class="metrics">'+cards+'</div>'+
      (late?.delay>0?'<div class="notice">Largest delay · '+esc(active.labels.find(r=>r.code===late.s)?.ref||late.s)+' moves '+late.delay+' min later. Check any promised delivery windows.</div>':'')+
      '<h3>Stop sequence from Ajman · '+esc(p.departure)+'</h3><table><thead><tr><th>Visit</th><th>'+base+'</th><th>Arrival</th><th>Optimized</th><th>Arrival</th></tr></thead><tbody>'+
      y.sequence.map((s,i)=>'<tr><td>'+(i+1)+'</td><td>'+label(x.sequence[i])+'</td><td>'+esc(x.eta[i])+'</td><td>'+label(s)+'</td><td>'+esc(y.eta[i])+'</td></tr>').join('')+
      '</tbody></table><p><small>'+esc(active.serviceMinutesPerStop)+' minutes per handoff added after routing. Codes without order references apply only to this comparison.</small></p><div class="brand" translate="no">Google Maps</div></article>';
    [...$('route').querySelectorAll('.pick')].forEach((b,i)=>b.onclick=()=>show(g,i));
  }
}
