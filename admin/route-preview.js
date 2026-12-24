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
.order-line{line-height:2;overflow-wrap:anywhere;margin:4px 0 10px}.order-ref{white-space:nowrap;display:inline-block;line-height:1.45;font-weight:650;color:#143e32}.order-ref small{margin-left:3px;font-weight:450;color:#53635c}.order-arrow{color:#698477;font-weight:400}
.silent{background:#f6faf7;padding:14px;overflow-wrap:anywhere}.silent ul{padding-left:20px}.silent h3{margin:0}.silent p{margin:10px 0 5px}.silent details{margin:10px 0}#feedback:empty{display:none}#feedback:not(:empty){padding:14px;margin:10px 0;background:#fff2dd;border-radius:12px;color:#80411b}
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
.road-shell{--blue:#2554bb;--orange:#bd460b;margin-top:20px;container-type:inline-size;scroll-margin-top:80px}
.road-shell h3{margin:0}.road-shell button{padding:7px 10px;font-size:13px}
.road-key,.road-tools,.road-caption,.road-lookup,.view-modes,.zoom-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.road-tools,.road-caption,.road-lookup{justify-content:space-between}
.road-key{font-size:13px;gap:6px 14px;margin:10px 0 14px}
.road-key i{display:inline-block;width:18px;margin:0 6px 3px 0;border-top:4px solid var(--blue)}
.road-key span+span i{border-color:var(--orange)}
.road-key b{background:#183c33;color:white;display:inline-block;padding:0 4px;border-radius:4px}
.road-tools{margin-bottom:10px}
.view-modes,.zoom-tools{gap:4px}.zoom-tools button{min-width:34px}
.road-panes{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}
.road-panes[data-mode=split]{grid-template-columns:repeat(2,minmax(0,1fr))}
.road-stage{overflow:hidden;border:1px solid #dbe3e5;border-radius:13px}
.road-title{padding:9px;font-size:13px;font-weight:650;text-align:center;background:#f7f9fa}
.road-surface{position:relative;height:clamp(340px,58vh,510px);touch-action:none;cursor:grab;overflow:hidden;user-select:none;background-color:#f1f5f5;background-image:radial-gradient(#c7d6d7 .9px,transparent 1px);background-size:17px 17px}
.road-surface:active{cursor:grabbing}
.road-drawing,.road-drawing svg{position:absolute;inset:0;width:100%;height:100%}
.road-drawing svg{pointer-events:none}
.road-surface .pin,.warehouse{display:flex;align-items:center;justify-content:center;position:absolute;transform:translate(-50%,-50%);padding:0;border:2px solid white;box-shadow:0 1px 4px #11252d55;border-radius:16px;overflow:hidden;font:bold 12px/1 system-ui;letter-spacing:-.25px;color:#fff}
.road-surface .pin[aria-pressed=true],.road-surface .pin:focus-visible,.road-surface .pin:hover{outline:2px solid #15332e;outline-offset:1px;z-index:2}
.pin span{display:grid;place-items:center;width:23px;height:23px}
.layer0{background:var(--blue)}.layer1{background:var(--orange)}
.warehouse{border-radius:7px;background:#163f32;width:29px;height:29px}
.road-area{position:absolute;transform:translate(-50%,-50%);font-size:11px;letter-spacing:1px;font-weight:700;color:#536971;text-transform:uppercase;pointer-events:none;text-shadow:0 0 3px white,0 0 5px white}
.north,.distance{position:absolute;font-weight:bold;font-size:11px;text-align:center;color:#405766;background:#ffffffdc;pointer-events:none}
.north{right:8px;top:8px;padding:3px 5px;border-radius:6px}
.distance{bottom:8px;left:9px;white-space:nowrap;border-bottom:2px solid #405766}
.road-caption{padding:6px 0}.road-caption span{font:500 14px/20px Arial,sans-serif;color:#5e5e5e}
.road-info{display:grid;grid-template-columns:1fr 1fr;gap:5px 14px;background:#f4f6f8;padding:14px;border-radius:12px}
.road-info strong{grid-column:1/-1;font-size:14px}
.road-info div{display:grid;font-size:14px;color:var(--blue)}.road-info div+div{color:var(--orange)}
.road-lookup{margin:12px 0 6px}.road-lookup select{max-width:100%;padding:7px 8px}
.road-dialog{width:min(1280px,97vw);max-width:97vw;max-height:96dvh;padding:20px;border:0;border-radius:16px;color:inherit}
.road-dialog::backdrop{background:#061d27a8}
.road-dialog .road-shell{margin-top:0}.road-dialog .road-surface{height:clamp(330px,62vh,820px)}
@container(max-width:530px){.road-panes[data-mode=split]{grid-template-columns:minmax(0,1fr)}
.road-panes[data-mode=split] .road-surface{height:320px}
.road-tools{justify-content:center}.road-shell button:not(.pin){padding:8px 7px;font-size:12px}
.road-caption small{font-size:11px}.road-info div{font-size:13px}
.road-lookup select{width:100%}.road-dialog{padding:12px}}

#replay19 .metrics{grid-template-columns:repeat(2,minmax(0,1fr))}#replay19 .road-tools{margin-top:12px}#past .past-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:16px 0}
.past-tabs button{padding:10px 3px}.past-tabs small{display:block;color:inherit;font-size:12px;font-weight:400}
.past-delta{margin-top:12px;font-weight:650}.gpsReadout{padding:12px 14px;background:#eef3fc;border-radius:12px;margin:12px 0;color:#264675;font-size:14px}
#past .road-tools{margin-top:12px}#pastStatus{max-width:100%}#past .road-key{margin-bottom:6px}
@media(max-width:580px){#past .past-tabs{grid-template-columns:1fr 1fr}#past .metrics{font-size:13px}}
#daily{container-type:inline-size}
#top{margin:18px 0 16px}#top h1{font-size:28px;letter-spacing:-1px;margin:0}
#top small{display:block;margin-top:4px}
#daily .recap{margin:0 0 12px;padding:19px;border-radius:18px;overflow-wrap:anywhere}
#daily .recap>.row h2{margin:0;font-size:21px}
#daily .recap>.row select,#daily .recap>.row button{padding:7px 10px;font-size:14px}
#daily .recap>.row select{font-size:16px;max-width:100%}
#daily .recap>.row{gap:8px}.day-control{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#loadTrial{color:#205e47}.recap #updated{font-size:12px;margin:4px 0 0}
#trial:empty{display:none}
#trial{margin-top:15px}
.score{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.score>div{padding:14px 13px;border-radius:13px;background:#edf3fe;color:#1e457b}
.score>div:nth-child(2){background:#fff3e4;color:#8a4515}
.score>div:nth-child(3){background:#e8f3eb;color:#1a583d}
.score h3{font-size:14px;line-height:1.3;margin:0}
.score strong{display:block;font-weight:700;font-size:25px;letter-spacing:-.8px;line-height:1.2;margin:9px 0 5px}
.score span{font-size:13px;line-height:1.4;display:block}
.score small{display:block;margin-top:5px;color:inherit}
.readout{margin-top:13px;border-radius:12px;background:#153f32;color:white;padding:14px 16px;font-size:15px}
.readout b,.readout small{display:block}.readout small{color:#e0efe7;margin-top:4px;font-size:14px}
.falcon-note{margin:11px 0 0;font-size:13px}
#trial .map-slot{margin-top:10px}
#trial .map-slot small{font-size:12px}
#breakdown .fold,.below{margin:0;border-top:1px solid #e1e8e4}
#breakdown .fold:first-child{margin-top:12px}
#breakdown .more{margin-top:15px}
.fold>summary,.below>summary{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:13px 0;font-weight:650;list-style:none}
.fold>summary::-webkit-details-marker,.below>summary::-webkit-details-marker{display:none}
.fold>summary::after,.below>summary::after{content:"+";font-size:19px;line-height:1;color:#396953}
.fold[open]>summary::after,.below[open]>summary::after{content:"−"}
.fold>summary small,.below>summary small{font-weight:400;margin-left:auto;text-align:right}
.fold[open]{padding-bottom:12px}
#daily .below{background:white;border:1px solid #dde4dc;border-radius:14px;margin:10px 0;padding:0 18px}
.below[open]{padding-bottom:14px}
#daily .below>section{border:0;padding:6px 0;margin:0}
#daily .below>section+section{border-top:1px solid #dde4dc;padding-top:16px;margin-top:12px}
#daily .below>section h2{font-size:17px;margin:0}
#daily .below .card{border:none;margin:5px 0;padding:10px 0}
#daily .below .controls{margin:6px 0 10px}
#daily .below #stamp:empty{display:none}
#breakdown .road-item{display:grid;gap:4px;padding:11px 0;border-top:1px solid #dfe9e4;font-size:14px;overflow-wrap:anywhere}
#trial .drive-picker{display:block;margin:12px 0;font-weight:650;font-size:14px}
#trial .drive-picker[hidden]{display:none}
#trial .drive-select{display:block;margin-top:6px;width:100%;max-width:100%;font-size:15px;min-width:0}
#breakdown .silent{margin:0;padding:0;background:transparent;border:none}
#breakdown .silent>details{background:#f5f8f6;margin:8px 0;padding:10px 12px;border-radius:10px;font-size:14px}
#breakdown .silent>details>summary{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
#breakdown .silent summary span{margin-left:auto}
#breakdown .silent summary::before{content:'▸';color:#44705d}
#breakdown .silent details[open] summary::before{content:'▾'}
#breakdown .silent label{display:flex;align-items:center;gap:6px;margin:8px 0}
#breakdown .silent input{accent-color:#184832;width:16px;height:16px}
#breakdown .silent.only-flags details:not(.flagged){display:none}
.week-entry{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0;border-top:1px solid #ebefed;padding:7px 0;font-size:14px}
.week-entry button{min-width:78px;padding:6px 8px}
.week-entry small{text-align:right}
.order-line{overflow-wrap:normal}
@container (max-width:590px){
 #daily .recap{padding:14px}#top h1{font-size:25px}.score{grid-template-columns:1fr;gap:7px}
 .score>div{padding:11px 12px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:3px 8px}
 .score strong{font-size:21px;text-align:right;margin:0}.score span,.score small{grid-column:1/-1;margin:0}
 #daily .recap>.row h2{width:100%}.day-control{justify-content:space-between;width:100%}
 #daily .below{padding:0 14px}.fold>summary,.below>summary{font-size:14px}
 .readout{padding:12px 13px}.readout small{font-size:13px}.readout b{font-size:14px}
 #breakdown .silent>details{padding:9px}
}
#daily{max-width:850px;margin:auto}
#top{margin:10px 0 18px}
#daily .recap{padding:24px;border-radius:18px}
#daily .recap>.row{padding-bottom:18px;border-bottom:1px solid #e2e9e5}
#daily .recap>.row select,#daily .recap>.row button{min-height:40px}
#daily #trial{margin:22px 0 0}
#daily .summary-heading{font-size:clamp(22px,4cqi,30px);line-height:1.2;letter-spacing:-.8px;margin:0}
#daily .summary-heading span{color:#52695e;font-weight:500;font-size:.65em;letter-spacing:0}
.meter{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px 12px}
.meter>b{color:#216346;font-size:16px}
#daily progress{display:block;width:100%;height:10px;appearance:none;border:0;border-radius:9px;overflow:hidden;background:#e4eee7;margin:15px 0 10px;accent-color:#21744f}
progress::-webkit-progress-bar{background:#e4eee7}progress::-webkit-progress-value{background:#21744f;border-radius:9px}progress::-moz-progress-bar{background:#21744f}
#daily .subline{font-size:14px;margin:6px 0 0}
.facts{margin:18px 0 0;background:#f4f8f5;border-radius:12px;padding:0 16px;font-size:14px}
.facts div{display:flex;align-items:baseline;gap:6px 18px;justify-content:space-between;padding:14px 0}
.facts div+div{border-top:1px solid #dde8df}
.facts dt{font-weight:650}.facts dd{margin:0;text-align:right;color:#355848}
#daily .simple-table{width:100%;font-size:15px;margin:18px 0 4px;table-layout:auto;border-collapse:collapse}
#daily .simple-table :is(td,th){padding:11px 4px;text-align:right;border-bottom:1px solid #dfe9e2;white-space:nowrap}
#daily .simple-table tr>:first-child{text-align:left;white-space:normal}
#daily .simple-table thead th{color:#52695e;font-weight:500;font-size:13px}
#daily .simple-table tbody th{font-weight:600}
#daily .simple-table tbody tr:last-child{background:#f1f7f2}
#daily .simple-table tr>:first-child{padding-left:9px}#daily .simple-table tr>:last-child{padding-right:9px}
#daily .map-slot .map-day{background:#163f32;color:white;padding:9px 16px}
#daily .tools{margin-top:18px;border-top:1px solid #e1e8e4}
#daily .tools>summary{padding:16px 0 0;color:#245a42;cursor:pointer;font-weight:620;font-size:15px}
#daily .tools[open]>summary{margin-bottom:12px}
#daily #updated{margin:11px 0 0;text-align:right}
#daily .tools .below{margin:0;padding:0;border:0;border-top:1px solid #e1e8e4;border-radius:0}
#daily .tools .fold:first-child{margin:0}
@container(max-width:510px){
 #daily .recap{padding:16px}#top h1{font-size:24px}
 #daily .recap>.row{padding-bottom:12px}#daily #trial{margin-top:17px}
 #daily .recap>.row h2{width:auto;font-size:18px}
 .day-control{width:auto}.facts{padding:0 13px}.facts div{display:grid;gap:3px;padding:11px 0}.facts dd{text-align:left}
 #daily .simple-table{font-size:13px}#daily .simple-table thead th{font-size:12px}
 #daily .summary-heading{font-size:22px}.meter>b{font-size:14px}
 #daily .summary-heading span{font-size:15px}
}
</style><div id="daily">
<div id="top" class="row"><div><h1>Aravind’s route</h1><small>A-75699 · Ajman warehouse</small></div><span class="pill">Preview · Driver alerts off</span></div>
<section class="recap" aria-label="Daily summary">
<div class="row"><h2>Daily summary</h2><div class="day-control"><select id="service" aria-label="Trial date" disabled></select><button id="loadTrial" type="button">Refresh</button></div></div>
<div id="trial"></div>
<details class="tools" id="tools"><summary>More details</summary><div id="breakdown"></div>
<details class="below" id="week"><summary>Seven-day trial <small>20–26 Dec</small></summary><div id="totals"></div></details>
<details class="below" id="planning"><summary>Plan assigned orders <small>Today or tomorrow</small></summary>
<p id="stamp"></p><div class="controls"><label for="day">Warehouse orders due by</label>
<select id="day"><option value="today">Today</option><option value="tomorrow">Tomorrow</option></select>
<button class="primary" id="refresh">Load preview</button></div>
<div id="feedback" role="status"></div>
<div id="intro" class="card"><h2>Compare assigned stops</h2>
<p>Load the preview after allocation. Compare Aravind’s estimated usual sequence with Google’s optimized route from Ajman. Select a numbered stop on the map to see both ETAs. The warehouse view includes overdue orders. Orders placed at or after 10:00 are due the following day.</p>
<p>Dispatched orders are compared separately for today. The replay uses the most recent eligible delivery day.</p>
<small>Each refresh sends coordinates and routing details to Google for up to 14 requests. No customer names, addresses or order references go to Google. Nothing is sent to the driver.</small></div>
<div id="view"></div>
<small>From Ajman through the last delivery. Dispatched orders assume a fresh warehouse start. The planner selects a final stop by distance, then Google routes the preceding stops with traffic.</small></details>
<details class="below" id="archive"><summary>Earlier round trips <small>15–19 Dec</small></summary>
<section id="replay19" aria-label="19 December comparison">
<div class="row"><div><h2>19 Dec · Delivery comparison</h2><small>A-75699 · Separate from the seven-day trial</small></div>
<button type="button" class="primary" id="load19">View 19 Dec</button></div>
<div id="past-2026-12-19" role="status"><small>Falcon GPS and saved Google comparison · Available through 31 Dec.</small></div></section>
<section id="past" aria-label="Historical comparison">
<div class="row"><div><h2>15–18 Dec · Route replay</h2><small>A-75699 · Compare confirmed stops with an optimized order</small></div>
<button type="button" class="primary" id="loadPast">View replay</button></div>
<div id="pastDays"><small>Owner preview · Up to two Google Routes requests per eligible day on first use. Results expire 1 January.</small></div></section>
</details>
</details></section><p id="updated" role="status">Reading saved results…</p>
</div>`;
  let active=null, releaseMap, releaseTrialMap;
  function cleanMap(){releaseMap?.();releaseMap=null}
  const lifecycle=new MutationObserver(()=>{
    if(!host.isConnected){cleanMap();releaseTrialMap?.();disposeHistory();lifecycle.disconnect()}
  });
  lifecycle.observe(document.getElementById('root'),{childList:true});
  const fmt=(d,showTime=true)=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',day:'numeric',month:'short',year:'numeric',...(showTime?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:{})}).format(new Date(d));
  const date=d=>fmt(d+'T00:00:00+04:00',false);
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
  const minutes=t=>{const [h,m]=t.split(':');return 60*Number(h)+parseInt(m,10)+(t.includes('+1d')?1440:0)};
  const duration=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
  const groupNames={waiting:'At warehouse',dispatched:'Dispatched',replay:'Past route replay'};
  const reasons={return:'Return in progress',carrier:'Carrier order',completed_or_unmatched:'Completed or unmatched dispatch',not_open_unfulfilled:'Outside the open unfulfilled queue',unavailable_or_cancelled:'Unavailable or cancelled',missing_or_out_of_range_pin:'Missing or out-of-range pin'};
  const sources={shared:'Shared pin',shopify_estimate:'Estimated pin',missing:'Missing pin'};
  
  function reset(){
    cleanMap();
    active=null;
    $('view').replaceChildren();
    $('stamp').textContent='';
    $('feedback').textContent='';
    $('intro').hidden=false;
    $('refresh').textContent='Load preview';
  }
  reset();
  // Import only the route. Exclude address labels, descriptions and stoppage details.
  function routeFile(name,xml,expected,pins,window){
    const m=/^a_75699_(1[5-8]|2[0-6])_12_2026_(0[1-9]|1[0-2])_([0-5]\d)_([0-5]\d)_(am|pm)_to_\1_12_2026_(0[1-9]|1[0-2])_([0-5]\d)_([0-5]\d)_(am|pm)(?: \(\d+\))?\.kml$/i.exec(name);
    if(!m||'2026-12-'+m[1]!==expected)throw Error('Choose the original A-75699 playback for this date.');
    const clock=i=>[String(Number(m[i])%12+(m[i+3].toLowerCase()==='pm'?12:0)).padStart(2,'0'),m[i+1],m[i+2]].join(':');
    const start=clock(2),end=clock(6);
    if(start<'10:00:00'||end>'22:00:00'||start>=end)throw Error('Choose a playback within 10 AM to 10 PM.');
    const groups=readFalconKml(xml,name);
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.getElementsByTagNameNS('*','name')[0]?.textContent.trim()!=='A-75699'||groups.length!==1)throw Error('Expected one A-75699 route.');
    const data=Array.from(doc.getElementsByTagNameNS('*','Data'));
    const field=n=>data.find(v=>v.getAttribute('name')===n)?.textContent.trim()||'';
    const distance=field('Distance'),running=field('Running');
    const times=data.filter(v=>/^(Depart|Reached) Time$/.test(v.getAttribute('name'))).map(v=>v.textContent.trim()).filter(x=>x!=='--');
    const toStamp=i=>m[1]+'-12-2026 '+m.slice(i,i+3).join(':')+' '+m[i+3].toUpperCase();
    if(!/^\d{1,4}(\.\d{1,3})? km$/.test(distance)||!/^\d\d:[0-5]\d$/.test(running)||
       !times.includes(toStamp(2))||!times.includes(toStamp(6))||times.some(x=>!x.startsWith(m[1]+'-12-2026 ')))
      throw Error('Check the date and times inside the Falcon file.');
    if(groups[0].length>20000||!groups[0].every(([t,y,x])=>t===null&&y>=24.6&&y<=25.65&&x>=54.8&&x<=55.95))throw Error('Unexpected playback coordinates.');
    const t=Date.parse(expected+'T00:00:00+04:00');
    if(window){
      const stamp=s=>Date.parse(expected+'T'+s+'+04:00');
      const sourceTimes=field('SampleTimeUAE');
      if(sourceTimes){
        const clocks=sourceTimes.split(/\s+/);
        if(clocks.length!==groups[0].length||clocks.some((c,i)=>!/^\d\d:[0-5]\d:[0-5]\d$/.test(c)||c<start||c>end||i>0&&c<clocks[i-1]))throw Error('Invalid Falcon times.');
        groups[0].forEach((row,i)=>row[0]=stamp(clocks[i]));
      }else if(stamp(end)>window.to||stamp(start)<window.from){
        throw Error('This KML has no point times. Use a playback ending by the last confirmed delivery.');
      }
    }
    const track=falconTrack(groups,window?.from??t+36000000,window?.to??t+79200000,pins,true);
    if(!track)throw Error('No reliable GPS match for this day.');
    const coords=groups[0].map(([,y,x])=>x+','+y).join(' ');
    const route='<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>A-75699</name><Placemark><name>Route</name><ExtendedData>'+
      [['Distance',distance],['Running',running],['Depart Time',toStamp(2)],['Reached Time',toStamp(6)]].map(([k,v])=>'<Data name="'+k+'"><value>'+v+'</value></Data>').join('')+
      '</ExtendedData><LineString><coordinates>'+coords+'</coordinates></LineString></Placemark></Document></kml>';
    return {track:{...track,distance,running,csv:field('Source').startsWith('Falcon Travel Detail CSV.')},file:{date:expected,name:name.toLowerCase().replace(/ \(\d+\)\.kml$/,'.kml'),xml:route}};
  }
  async function playback(d,pins,file,window){
    let result;
    try{
      const r=await fetch(new URL('aravind-route-preview?trial=playback',api),{method:'POST',
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify(file?{action:'save',...file}:{action:'read',date:d}),
        cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(20000)});
      if(r.status===401){logout();throw Error()}
      if(r.status===409)throw Error('A different route is already saved.');
      if(r.status===410)throw Error('GPS storage expired.');
      if(!r.ok)throw Error();
      result=await r.json();
      if(!result.previewOnly||result.date!==d||!('file' in result))throw Error();
      if(file&&(result.file?.name!==file.name||result.file?.xml!==file.xml))throw Error();
    }catch(e){
      if(['A different route is already saved.','GPS storage expired.'].includes(e.message))throw e;
      throw Error(file?'Save unconfirmed. Reopen to check.':'Could not load saved GPS. Reopen to retry.');
    }
    if(result.file===null)return null;
    return routeFile(result.file.name,result.file.xml,d,pins,window).track;
  }

  const historyRoot=$('pastDays'),historyLoader=$('loadPast');
  const replays=new Map(),tracks=new Map(),views=new Map();
  const historyEnd=Date.parse('2027-01-01T00:00:00+04:00');
  if(Date.now()>=historyEnd)$('archive').hidden=true;
  function disposeHistory(){
    for(const {map,canvas} of views.values()){map.dispose();canvas.remove()}
    views.clear();tracks.clear();replays.clear();
  }
  const histColor=['#2554bb','#bd460b'];
  const km=m=>(m/1000).toFixed(1)+' km';
  const diff=(n,unit)=>n===0?'Same '+(unit==='min'?'time':'distance'):Math.abs(n)+' '+unit+(n>0?' less':' more');
  const historyXY=({lat,lng})=>[(lng-55)*111.32*Math.cos(25.25*Math.PI/180),(26-lat)*111.32];
  function daySummary(p){
    if(!p.count&&p.date==='2026-12-18')return '<p><b>Swiftbox deliveries</b> · No Aravind delivery confirmations. Vehicle movement only, excluded from route savings.</p>';
    if(p.state!=='complete')return '<p>'+esc(p.reason||'Comparison unavailable').replaceAll('_',' ')+' · Excluded from totals</p>';
    return '<div class="metrics"><div><b>Confirmation order</b><strong>'+duration(p.actualMinutes)+'</strong>'+km(p.actualMeters)+'</div>'+
      '<div><b>Optimized order</b><strong>'+duration(p.plannedMinutes)+'</strong>'+km(p.plannedMeters)+'</div></div>'+
      '<p class="past-delta">'+diff(p.actualMinutes-p.plannedMinutes,'min')+' driving · '+diff(Number(((p.actualMeters-p.plannedMeters)/1000).toFixed(1)),'km')+'</p>'+
      '<p><b>Optimized sequence</b> · Original stop numbers<br>'+p.order.map(esc).join(' → ')+'</p>'+
      '<small>Same '+p.count+' deliveries, Ajman round trip. Both use the '+date(p.replay)+' traffic forecast at 10:05 AM UAE. Historical traffic is unavailable.</small>';
  }
  function updateTrack(p){
    const section=$('past-'+p.date),track=tracks.get(p.date),v=views.get(p.date);
    section.querySelector('.gpsReadout').textContent=track?
      'Falcon · '+track.distance+' · '+track.running+' running (h:mm) · '+track.n+' plotted positions'+(p.count?' · near '+track.near+' of '+p.count+' stops':'')+
      (track.gaps?' · '+track.gaps+' gaps omitted':'')+'. Full playback window, including other travel. No individual point times.':
      'Use Save Falcon files to store a route-only KML in private Supabase storage through 31 Dec. Choose the original A-75699 playback.';
    section.querySelector('.past-key').textContent=track?'Falcon GPS':'Confirmation order · estimated roads';
    section.querySelector('.past-map').hidden=!(p.state==='complete'||track);
    $('hbtn-'+p.date).querySelector('small').textContent=(p.count?p.count+' stops':'Swiftbox')+(track?' · GPS':'');
    if(v){
      if(p.state!=='complete'){
        v.map.dispose();v.canvas.remove();views.delete(p.date);
        section.querySelector('.past-tools').hidden=true;
        section.querySelector('.past-map').disabled=false;
        section.querySelector('.past-map').textContent='View GPS map';
        if(track)showHistoryMap(p);
      }else{
        v.map.replaceActual(track?.segments.map(s=>s.map(historyXY))||null);
        section.querySelector('[data-show="both"]').click();
      }
    }
  }
  async function showHistoryMap(p,recorded=null){
    const section=$('past-'+p.date),btn=section.querySelector('.past-map'),paired=p.state==='complete';
    if(views.has(p.date)){views.get(p.date).map.fit();return}
    if(btn.disabled)return;
    btn.disabled=true;btn.textContent='Loading street map…';
    let canvas;
    try{
      const maps=await loadStreets();
      if(!host.isConnected)return;
      const track=recorded||tracks.get(p.date);
      if(!paired&&!track)throw Error();
      const details=paired?p.points.map((_,i)=>({order:[i,p.order.indexOf(i+1)]})):[];
      const traces=paired?[p.points,p.order.map(n=>p.points[n-1])].map((stops,k)=>{
        const roads=k?p.plannedRoads:p.actualRoads;
        if(!roads?.length)throw Error();
        return {stops:stops.map(historyXY),legs:roads.map(decodeRoad)};
      }):[{stops:[],legs:[[historyXY(track.segments[0][0])]]}];
      canvas=document.createElement('div');
      canvas.slot='street-'+p.date;
      canvas.style.cssText='width:100%;height:clamp(340px,56vh,650px);border-radius:12px;overflow:hidden';
      const tools=section.querySelector('.past-tools');
      tools.hidden=false;host.append(canvas);
      const note=tools.querySelector('.past-stop');
      let selected=0,mode=paired?'both':'0';
      const map=streetView(maps,canvas,traces,details,histColor,i=>{selected=i;refresh()},true);
      views.set(p.date,{map,canvas});
      function refresh(){
        map.update(mode,selected);
        for(const el of tools.querySelectorAll('[data-show]'))el.setAttribute('aria-pressed',String(el.dataset.show===mode));
        if(paired)note.textContent='Confirmed stop '+(selected+1)+' at '+fmt(p.times[selected]).slice(-5)+' · Optimized stop '+(details[selected].order[1]+1);
      }
      for(const el of tools.querySelectorAll('[data-show]'))el.onclick=()=>{mode=el.dataset.show;refresh()};
      if(track)map.replaceActual(track.segments.map(s=>s.map(historyXY)));
      refresh();btn.textContent='Fit map';btn.disabled=false;
    }catch{
      canvas?.remove();section.querySelector('.past-tools').hidden=true;
      btn.disabled=false;btn.textContent='Map unavailable · Retry';
    }
  }
  function chooseHistory(d){
    for(const [date,p] of replays){
      const on=date===d;
      $('past-'+date).hidden=!on;
      $('hbtn-'+date).setAttribute('aria-pressed',String(on));
      if(on&&views.has(date))requestAnimationFrame(()=>views.get(date)?.map.fit());
    }
  }
  function buildHistory(days){
    if(!Array.isArray(days)||days.length!==4||days.some((p,i)=>p.date!=='2026-12-'+(15+i)))throw Error();
    const done=days.filter(p=>p.state==='complete');
    for(const p of done)if(!p.count||p.order.length!==p.count||p.points.length!==p.count||p.times.length!==p.count||
      new Set(p.order).size!==p.count||!p.order.every(n=>Number.isInteger(n)&&n>=1&&n<=p.count)||
      ![p.actualMinutes,p.plannedMinutes,p.actualMeters,p.plannedMeters].every(Number.isFinite))throw Error();
    const separate=views.get('2026-12-19');
    views.delete('2026-12-19');
    disposeHistory();
    if(separate)views.set('2026-12-19',separate);
    const sum=k=>done.reduce((a,p)=>a+p[k],0);
    const gains=sum('actualMinutes')-sum('plannedMinutes'),delta=sum('actualMeters')-sum('plannedMeters');
    historyRoot.innerHTML=(done.length?'<div class="result"><b>'+diff(gains,'min')+' estimated driving · '+diff(Number((delta/1000).toFixed(1)),'km')+'</b><small>'+
      done.length+' delivery days · '+sum('count')+' stops · '+duration(sum('actualMinutes'))+' → '+duration(sum('plannedMinutes'))+' · '+km(sum('actualMeters'))+' → '+km(sum('plannedMeters'))+'</small></div>':'')+
      '<div class="row"><button id="pastImport">Save Falcon files</button><input type="file" multiple hidden id="pastFiles" accept=".kml"><small id="pastStatus" role="status">Checking saved routes…</small></div>'+
      '<nav aria-label="Replay dates" class="past-tabs">'+days.map(p=>'<button id="hbtn-'+p.date+'">'+date(p.date).slice(0,6)+'<small></small></button>').join('')+'</nav>'+
      days.map(p=>'<div hidden id="past-'+p.date+'">'+daySummary(p)+
      '<div class="gpsReadout"></div><div class="row"><button class="past-map">'+(p.state==='complete'?'Show comparison map':'View GPS map')+'</button><small>One Google map load per opened date</small></div>'+
      '<div hidden class="road-shell past-tools"><div class="road-key"><span><i></i><strong class="past-key"></strong></span>'+(p.state==='complete'?'<span><i></i>Optimized</span><span>W · Ajman</span>':'')+'</div>'+
      '<slot name="street-'+p.date+'"></slot><div class="road-tools">'+(p.state==='complete'?'<div class="view-modes"><button data-show="both">Both</button><button data-show="0">Recorded order</button><button data-show="1">Optimized</button></div>':'')+'<small class="past-stop"></small></div><small>Google Maps · Blue GPS lines join recorded positions and may miss turns. Time and distance savings compare two Google forecasts only.</small></div></div>').join('');
    for(const p of days){
      replays.set(p.date,p);
      $('hbtn-'+p.date).onclick=()=>chooseHistory(p.date);
      const s=$('past-'+p.date);
      s.querySelector('.past-map').onclick=()=>showHistoryMap(p);
      updateTrack(p);
    }
    chooseHistory(done[0]?.date||days[0].date);
    const status=$('pastStatus'),button=$('pastImport');
    const activeView=()=>host.isConnected&&status.isConnected;
    function apply(d,track){
      tracks.set(d,track);
      updateTrack(replays.get(d));
    }
    function report(errors=[]){
      status.textContent=tracks.size+' of 4 GPS routes saved · Private until 1 Jan UAE'+(errors.length?' · '+errors.join(' '):'');
      status.classList.toggle('warn',errors.length>0);
    }
    button.onclick=()=>$('pastFiles').click();
    $('pastFiles').onchange=async()=>{
      const input=$('pastFiles'),files=Array.from(input.files);input.value='';
      if(!files.length||button.disabled)return;
      button.disabled=true;
      status.textContent='Checking playback files…';
      const errors=[];
      try{
        if(files.length>4)throw Error('Choose up to four playback files.');
        const batch=new Map();
        for(const f of files){
          const d='2026-12-'+f.name.slice(8,10);
          if(!replays.has(d)||f.size>12000000)throw Error('Choose original 15–18 Dec A-75699 playback files under 12 MB.');
          if(batch.has(d))throw Error('Choose a single file per day.');
          const {file}=routeFile(f.name,await f.text(),d,replays.get(d).points||[]);
          batch.set(d,file);
        }
        for(const [d,file] of batch){
          if(!activeView())return;
          status.textContent='Saving '+date(d)+' privately…';
          try{
            const track=await playback(d,replays.get(d).points||[],file);
            if(!activeView())return;
            apply(d,track);
          }catch(e){errors.push(date(d)+' · '+e.message)}
        }
        if(batch.size===1)chooseHistory(batch.keys().next().value);
      }catch(e){errors.push(e.message||'Could not read playback.')}
      finally{if(activeView()){report(errors);button.disabled=false}}
    };
    button.disabled=true;
    status.textContent='Checking for saved routes…';
    Promise.allSettled(days.map(async p=>{
      const saved=await playback(p.date,p.points||[]);
      if(activeView()&&saved)apply(p.date,saved);
    })).then(results=>{
      if(!activeView())return;
      report(results.flatMap((r,i)=>r.status==='rejected'?[date(days[i].date)+' · '+r.reason.message]:[]));
      button.disabled=false;
    });
  }
  historyLoader.onclick=async()=>{
    historyLoader.disabled=true;
    historyRoot.textContent='Reading delivery confirmations and comparing routes…';
    try{
      const r=await fetch(new URL('aravind-route-preview?trial=history',api),{method:'POST',headers:{Authorization:'Bearer '+token},
        cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(85000)});
      if(!host.isConnected)return;
      if(r.status===401){logout();return}
      if(!r.ok)throw Error();
      const a=await r.json();
      if(!host.isConnected||!a.previewOnly)throw Error();
      buildHistory(a.days);historyLoader.hidden=true;
    }catch{historyRoot.textContent='Replay unavailable. Retry after the first comparison finishes.'}
    finally{historyLoader.disabled=false}
  };

  const oneDay=$('load19');
  if(Date.now()>=historyEnd)$('replay19').hidden=true;
  oneDay.onclick=async()=>{
    const target=$('past-2026-12-19');
    oneDay.disabled=true;
    target.textContent='Checking delivery confirmations…';
    try{
      const r=await fetch(new URL('aravind-route-preview?trial=replay19',api),{
        method:'POST',headers:{Authorization:'Bearer '+token},cache:'no-store',
        redirect:'error',credentials:'omit',signal:AbortSignal.timeout(45000)
      });
      if(!host.isConnected)return;
      if(r.status===401){logout();return}
      if(!r.ok)throw Error();
      const {previewOnly,day:p,falcon,fixes}=await r.json();
      if(!previewOnly||p?.date!=='2026-12-19')throw Error();
      if(p.state!=='complete'){target.textContent='Comparison unavailable · '+String(p.reason||'recheck later').replaceAll('_',' ');return}
      if(!p.count||p.times.length!==p.count||p.points.length!==p.count||p.order.length!==p.count||new Set(p.order).size!==p.count||
        !p.order.every(i=>Number.isInteger(i)&&i>0&&i<=p.count)||
        ![p.actualMinutes,p.plannedMinutes,p.actualMeters,p.plannedMeters,falcon.meters].every(Number.isFinite))throw Error();
      const time=t=>fmt(t).slice(-5);
      const trace=fixes ? falconTrack([fixes],Date.parse(p.date+'T10:00:00+04:00'),p.times.at(-1),p.points,false) : null;
      if(fixes&&!trace)throw Error();
      const clock=t=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(t);
      const blue=trace?'Falcon GPS':'Confirmed order · estimated roads';
      const gpsInfo=trace
        ? '<div class="gpsReadout"><b>Falcon GPS · '+fixes.length+' readings · '+clock(fixes[0][0])+'–'+clock(fixes.at(-1)[0])+' UAE</b><br>'+
          'Blue follows A-75699 up to the last GPS reading. Orange includes Google’s return to Ajman. <br>'+
          'GPS readings within 550 m of '+trace.near+' of '+p.count+' delivery pins. Breaks in blue indicate missing or unreliable readings. Lines between readings may miss turns.</div>'
        : '<p>GPS pending. Blue currently estimates roads between confirmations.</p><button class="gps-save">Save verified Falcon trace</button><input type="file" hidden class="gps-file" accept=".json"><small class="gps-state" role="status"></small>';
      target.innerHTML='<div class="gpsReadout"><b>Falcon · '+(falcon.meters/1000).toFixed(2)+' km · '+esc(falcon.running)+' running</b>'+
        '<br>Travel Summary · 10:00–'+esc(time(p.times.at(-1)))+' UAE · Ends at the final delivery. Excludes the drive home.<br>'+p.count+' confirmed deliveries · '+esc(time(p.times[0]))+'–'+esc(time(p.times.at(-1)))+' UAE</div>'+
        '<h3>Google estimates · Same '+p.count+' stops</h3>'+daySummary(p)+
        '<p><small>Driving time excludes time at stops. Both estimates include a return to the warehouse. The savings estimate compares stop orders using the same forecast.</small></p>'+gpsInfo+
        '<button type="button" class="past-map">Show comparison map</button>'+
        '<div hidden class="road-shell past-tools"><div class="road-key"><span><i></i>'+blue+'</span><span><i></i>Google optimized</span><span>W · Ajman</span></div>'+
        '<slot name="street-2026-12-19"></slot><div class="road-tools"><div class="view-modes"><button data-show="both">Both</button><button data-show="0">'+(trace?'Falcon GPS':'Confirmed order')+'</button><button data-show="1">Google optimized</button></div><small class="past-stop"></small></div></div>';
      if(!trace){
        const pick=target.querySelector('.gps-file'),save=target.querySelector('.gps-save'),state=target.querySelector('.gps-state');
        save.onclick=()=>pick.click();
        pick.onchange=async()=>{
          const file=pick.files[0];
          if(!file)return;
          save.disabled=true;
          try{
            if(file.size>50000||file.name!=='A-75699-19-Dec.json')throw Error();
            const rows=JSON.parse(await file.text());
            if(!Array.isArray(rows)||!rows.every(r=>Array.isArray(r)&&r.length===3&&r.every(Number.isFinite)))throw Error();
            state.textContent='Saving GPS…';
            const saved=await fetch(new URL('aravind-route-preview?trial=save19',api),{
              method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
              body:JSON.stringify(rows),cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(20000)
            });
            if(!saved.ok||!(await saved.json()).ok)throw Error();
            if(!host.isConnected)return;
            const old=views.get(p.date);
            if(old){old.map.dispose();old.canvas.remove();views.delete(p.date)}
            oneDay.hidden=false;
            await oneDay.onclick();
          }catch{state.textContent='Save unconfirmed. Reopen the replay to check.'}
          finally{pick.value='';save.disabled=false}
        };
      }
      target.querySelector('.past-map').onclick=()=>showHistoryMap(p,trace);
      oneDay.hidden=true;
    }catch{target.textContent='Unable to load the 19 December comparison. Please retry.'}
    finally{oneDay.disabled=false}
  };

  function orderRef(labels,n){
    const ref=labels?.refs?.[n-1];
    return typeof ref==='string'&&/^#FF[0-9]{1,18}$/i.test(ref)?ref:'';
  }
  function stopText(labels,n){
    const ref=orderRef(labels,n);
    return ref?ref+' (stop '+n+')':'Stop '+n;
  }
  function orderLine(labels,sequence){
    return '<div class="order-line">'+sequence.map(n=>{
      const ref=orderRef(labels,n);
      return '<span class="order-ref">'+(ref?esc(ref)+'<small>('+esc(n)+')</small>':'Stop '+esc(n))+'</span>';
    }).join(' <span class="order-arrow">→</span> ')+'</div>';
  }
  function dayOrders(labels){
    if(!Array.isArray(labels?.refs)||!Array.isArray(labels.confirmed))return '';
    const numbered=labels.refs.map((_,i)=>i+1);
    return '<div class="day-orders"><b>10 AM plan</b>'+orderLine(labels,numbered)+
      '<b>Aravind’s confirmed deliveries · '+labels.confirmed.length+' of '+numbered.length+'</b>'+
      (labels.confirmed.length?orderLine(labels,labels.confirmed):'<p>No matched deliveries yet.</p>')+
      '<small>Numbers in parentheses show the original 10 AM stops. Only matched deliveries count toward the comparison.</small></div>';
  }

  const trialDays=Array.from({length:7},(_,i)=>'2026-12-'+(20+i));
  const service=$('service'),out=$('trial'),refreshTrial=$('loadTrial');
  const hm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+(m>=1440?' +1d':'');
  const dubaiDay=t=>new Date(t+14400000).toISOString().slice(0,10);
  const briefDate=d=>date(d).replace(' 2026','');
  const localTrialDay=t=>{const d=dubaiDay(t);return d<trialDays[0]?trialDays[0]:d>trialDays[6]?trialDays[6]:d};
  let saved,followToday=true;
  for(const d of trialDays)service.add(new Option(briefDate(d),d));
  service.value=localTrialDay(Date.now());
  const fold=(title,meta,body)=>'<details class="fold"><summary>'+esc(title)+'<small>'+esc(meta)+'</small></summary>'+body+'</details>';

  const kmText=meters=>(meters/1000).toFixed(1)+' km';
  const durationText=m=>m>=60?Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m':m+' min';
  function comparison(p){
    const minutes=p.actualMinutes-p.plannedMinutes;
    if(!minutes)return 'Both sequences had the same estimated drive time.';
    return (minutes>0?'Google’s morning sequence':'Aravind’s sequence')+' was an estimated '+Math.abs(minutes)+' min faster.';
  }
  // Compare the exact remaining orders, once each, only for a fully confirmed
  // route. A repeated check is not a separate opportunity to save time.
  function matchSuggestion(report,confirmed,planned){
    if(!Array.isArray(confirmed)||confirmed.length!==planned||new Set(confirmed).size!==planned)return null;
    const index=confirmed.indexOf(report.origin);
    if(index<0||index+1+report.order.length!==planned)return null;
    const remaining=confirmed.slice(index+1);
    if(!remaining.every(n=>report.order.includes(n)&&report.base.includes(n)))return null;
    return report.order.every((n,i)=>remaining[i]===n);
  }
  function trafficLog(items,labels,planned){
    const count=items.filter(x=>x.state==='compared'&&x.report.flag).length;
    const calls=items.reduce((a,x)=>a+Number(x.calls||0),0);
    const lines=items.map(x=>{
      const p=x.report||{},at=hm(x.minute),why=x.reason==='timer'?'15-minute check':'After delivery';
      if(x.state!=='compared'){
        const late=Date.parse(saved.asOf)>Date.parse(x.service_day+'T00:00:00+04:00')+(x.minute+3)*60000;
        const state=x.state==='skipped'?'No eligible comparison':x.state==='failed'||late?'Check incomplete':'Checking…';
        return '<details><summary>'+at+' · '+state+'</summary>'+why+'</details>';
      }
      const same=matchSuggestion(p,labels?.confirmed,planned);
      return '<details class="'+(p.flag?'flagged':'')+'"><summary>'+at+' · '+esc(p.base.length)+' left<span>'+
        (p.flag?'Potential '+esc(p.saved)+' min':'No alert')+'</span></summary>'+
        '<p>'+why+' from '+esc(stopText(labels,p.origin))+' · confirmed '+esc(p.minutesAgo)+' min earlier</p>'+
        '<b>Morning order · '+esc(p.original)+' min</b>'+orderLine(labels,p.base)+
        '<b>Updated order · '+esc(p.revised)+' min</b>'+orderLine(labels,p.order)+
        (same==null?'':'<small>Aravind’s remaining delivery order '+(same?'matched':'differed from')+' the updated sequence.</small>')+'</details>';
    }).join('');
    return '<div class="silent"><small>From the last confirmed stop to the final customer. The vehicle may have moved. Numbers in parentheses show morning stops.</small>'+
      (count?'<label><input type="checkbox" id="flagsOnly"> Only show estimates over 10 minutes ('+count+')</label>':'')+
      lines+'<small>'+esc(calls)+' Google Routes requests recorded. Each check compares the remaining morning order with a new sequence. Repeated estimates overlap.</small></div>';
  }
  function dayState(d){
    const r=saved.rows.find(x=>x.service_day===d),p=r?.report||{};
    const at=Date.parse(d+'T10:00:00+04:00'),now=Date.parse(saved.asOf);
    const late=now>at+900000+(r?.phase==='review'||r?.state==='ready'?86400000:0);
    const status=({complete:'Reviewed',failed:'Run failed',skipped:r?.phase==='review'?'Fewer than two matched stops':'Needs 2–25 eligible stops'})[r?.state]||
      (late?'Report missing':!r?'Scheduled':r.state==='ready'?'Review pending':'Processing');
    const labels=now<historyEnd?r?.labels:null;
    const count=labels?.confirmed?.length??p.matched;
    return {r,p,labels,count,status,paired:r?.state==='complete',at,now,late};
  }
  const roadTitle=(x,labels)=>hm(x.minute)+' · '+(orderRef(labels,x.report.origin)||'Stop '+x.report.origin)+' → '+
    (orderRef(labels,x.report.roadTarget)||'Stop '+x.report.roadTarget);
  function roadResult(x,labels,waiting){
    const r=x.review;
    if(!r)return waiting;
    if(r.status==='different')return 'Different next customer · Aravind went to '+stopText(labels,r.actual);
    if(r.status==='partial')return 'Incomplete GPS coverage · no score';
    if(r.status==='missing')return 'Too few GPS readings';
    if(r.status!=='matched')return 'No consecutive pair of confirmed deliveries';
    return 'Google ≈ '+kmText(r.google)+' · Falcon ≈ '+kmText(r.falcon)+' · '+Math.round(100*r.near/r.n)+'% of GPS readings near Google’s route';
  }
  function roadLog(entries,labels,gps,review,waiting,d){
    const matched=entries.filter(x=>x.review?.status==='matched').length;
    const status=gps?'Comparison unavailable':waiting==='missing'?'GPS missing':'Waiting for Falcon';
    const intro=(d==='2026-12-21'?'Recording began partway through 21 Dec. ':'')+
      'After each eligible delivery, the preview saves Google’s next road for the faster remaining plan. It stops at the last customer.';
    const tip=gps?'Select a drive on the street map. Only matching destinations with sufficient GPS coverage are scored. Distances follow the plotted lines. Nearby means within 120 m, so parallel streets may count.':
      waiting==='missing'?'The next morning’s timed GPS report is missing.':'Check after 10:15 AM UAE on '+review+' for Falcon’s GPS comparison.';
    return fold('Roads between deliveries',entries.length+' saved'+(gps?' · '+matched+' compared':''),
      '<p><small>'+esc(intro)+'</small></p>'+
      entries.map(x=>'<div class="road-item"><b>'+esc(roadTitle(x,labels))+'</b><small>'+esc(roadResult(x,labels,status))+'</small></div>').join('')+
      '<p><small>'+esc(tip)+'</small></p>');
  }
  function dailyMileage(d,now,at,review){
    if(now>=historyEnd||d>dubaiDay(now))return '';
    const readings=Array.isArray(saved.mileage)?saved.mileage.filter(x=>x?.service_day===d):null;
    const meters=readings?.[0]?.meters;
    let value;
    if(!readings)value='Unavailable';
    else if(!readings.length){
      // Dubai time, next morning at 10:15 through the last import retry.
      const due=at+86400000+15*60000;
      value=now<due?'Due after 10:15 AM on '+review:
        now<due+7*3600000?'Awaiting import':'Report missing';
    }else if(readings.length===1&&Number.isInteger(meters)&&meters>=0&&meters<=1500000){
      value=(meters/1000).toFixed(2)+' km';
    }else value='Reading unavailable';
    return '<div class="daily-mileage"><dl class="facts"><div><dt>Falcon daily mileage</dt><dd><strong>'+
      esc(value)+'</strong></dd></div></dl><small>Falcon’s daily summary may include driving after the last delivery. It’s excluded from the route comparison.</small></div>';
  }
  function renderDay(){
    if(!saved)return;
    releaseTrialMap?.();
    const d=service.value,{r,p,labels,count,status,paired,at,now,late}=dayState(d);
    const expired=now>=historyEnd,review=briefDate(dubaiDay(at+86400000));
    const allChecks=(!expired&&Array.isArray(saved.checks)?saved.checks:[]).filter(x=>x.service_day===d).sort((a,b)=>b.minute-a.minute);
    const drives=allChecks.filter(x=>x.reason==='delivery'&&x.report?.roadTarget).reverse();
    const items=allChecks.filter(x=>!x.report?.roadOnly&&(x.state!=='compared'||x.report?.scope==='delivery'));
    const prior=allChecks.filter(x=>x.state==='compared'&&x.report?.scope!=='delivery');
    const priorLog=prior.length?fold('Earlier round-trip checks',prior.length+' excluded',trafficLog(prior,labels,p.planned)
      .replace('to the final customer','via the final customer and back to Ajman').replace('id="flagsOnly"','class="priorFilter"')):'';
    const runs=items.filter(x=>x.state==='compared'),flags=runs.filter(x=>x.report.flag);
    const best=flags.reduce((a,x)=>!a||x.report.saved>a.report.saved?x:a,null);
    const unavailable=!Array.isArray(saved.checks)||expired;
    const legacy=paired&&p.scope!=='delivery';
    const last=Number.isInteger(labels?.lastMinute)?hm(labels.lastMinute):'';
    const finished=count!=null&&count===p.planned;

    const previous=legacy?fold('Earlier round trip','Excluded from delivery totals',
      '<p>Includes the return to Ajman. Both estimates use the '+briefDate(p.replay)+' traffic forecast.</p><p>Aravind’s sequence · '+durationText(p.actualMinutes)+' · '+kmText(p.actualMeters)+'<br>Morning sequence · '+durationText(p.plannedMinutes)+' · '+kmText(p.plannedMeters)+'</p>'):'';
    const scored=paired&&!legacy;
    const morningDelivery=p.forecastScope==='delivery'&&Number.isFinite(p.forecastFinish)&&Number.isFinite(p.forecastMeters);

    const gps=saved.gpsDays?.some?.(x=>x.service_day===d);
    const waiting=now<at+86400000+900000?'pending':now<at+86400000+7*3600000?'awaiting import':'missing';
    const forecast=Number.isFinite(p.forecast)&&morningDelivery?durationText(p.forecast):null;
    const hasPlan=Number.isFinite(p.forecast)||paired;
    const fact=(key,value)=>'<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>';
    const detail=v=>'<p class="subline">'+esc(v)+'</p>';
    const title=v=>'<h2 class="summary-heading">'+esc(v)+'</h2>';
    const latest=runs[0];
    const traffic=unavailable?'Unavailable':!latest?'Waiting for a traffic check':
      latest.report.flag?'Possible '+latest.report.saved+' min saving at '+hm(latest.minute):
      'No reroute suggested at '+hm(latest.minute);
    const lastDelivery=last?'Last delivery at '+last+' UAE':'';
    const eta='After 10:15 AM on '+review;
    const waitingFor=expired?'GPS history expired':gps?'GPS received':!Array.isArray(saved.gpsDays)?'GPS status unavailable':
      waiting==='missing'?'GPS report missing':waiting==='pending'?eta:'Waiting for Falcon';
    const progress=Number.isInteger(count)&&count>=0&&p.planned>0&&count<=p.planned;
    let board='',rows='';
    if(scored){
      const delta=p.actualMinutes-p.plannedMinutes;
      const result=delta===0?'Both routes have the same estimated time':
        (delta>0?'Google’s route':'Aravind’s route')+' was an estimated '+durationText(Math.abs(delta))+' faster';
      const resultRow=(name,time,meters)=>'<tr><th scope="row">'+esc(name)+'</th><td>'+durationText(time)+'</td><td>'+kmText(meters)+'</td></tr>';
      board=title(result)+detail(p.matched+' deliveries · Google estimates for both sequences, ending at the last customer.')+
        '<table class="simple-table"><thead><tr><th scope="col">Stop order</th><th scope="col">Drive time</th><th scope="col">Distance</th></tr></thead><tbody>'+
        resultRow('Aravind',p.actualMinutes,p.actualMeters)+resultRow('Google',p.plannedMinutes,p.plannedMeters)+'</tbody></table>';
      if(lastDelivery)board+=detail(lastDelivery);
      if(!gps)rows+=fact('Falcon GPS',waitingFor);
      if(best)rows+=fact('Best reroute estimate',best.report.saved+' min at '+hm(best.minute));
    }else if(legacy){
      board=title('Earlier round trip')+detail('This plan included the return to Ajman. It’s excluded from the delivery comparison.');
    }else if(!hasPlan||r?.state==='failed'||r?.state==='skipped'||late){
      board=title(status==='Scheduled'?'Scheduled for '+briefDate(d):status)+detail(status==='Scheduled'?'Google’s route is planned for 10 AM UAE.':r?.state==='skipped'?'A comparison needs 2–25 eligible stops.':'A complete delivery comparison is unavailable.');
    }else{
      if(progress){
        const left=p.planned-count;
        board='<div class="meter"><h2 class="summary-heading">'+esc(count)+' of '+esc(p.planned)+' delivered</h2><b>'+
          (left?left+' left':'Complete')+'</b></div><progress aria-label="Planned deliveries completed" max="'+p.planned+'" value="'+count+'"></progress>'+
          (lastDelivery?detail(lastDelivery):detail('Planned deliveries from Ajman'));
      }else board=title('Delivery progress unavailable');
      if(forecast)rows+=fact('10 AM forecast',forecast+' driving · '+kmText(p.forecastMeters));
      if(!finished&&(count||latest))rows+=fact('Traffic',traffic);
      if(finished&&best)rows+=fact('Best reroute estimate',best.report.saved+' min at '+hm(best.minute));
      rows+=fact('GPS comparison',waitingFor);
    }
    if(rows)board+='<dl class="facts">'+rows+'</dl>';
    const context=(scored?detail('Both estimates use the '+briefDate(p.replay)+' traffic forecast. Falcon records the roads actually driven.'):
      hasPlan&&!forecast&&!legacy?detail('The morning plan included the drive back to Ajman. Its totals are excluded.'):'')+
      (best?detail('The largest estimated saving was '+best.report.saved+' min at '+hm(best.minute)+'. Suggestions overlap and are never added together.'):'');
    const map=paired?'<div class="map-slot"><button type="button" class="map-day" data-day="'+d+'">Show street map</button> <small>One Google map load</small><div class="trial-geo"></div></div>':'';
    const stats=p.planned!=null?'<small>'+esc(p.planned)+' eligible of '+esc(p.assigned)+' assigned · '+esc(p.estimated)+' estimated pins'+(p.matched!=null?' · '+esc(p.missed)+' unconfirmed · '+esc(p.extra)+' other deliveries':'')+' · '+esc(p.calls||0)+' Google Routes requests</small>':'';
    const orders=dayOrders(labels)||(paired?'<p>Confirmed order by matched stop number</p>'+orderLine(null,p.order):'');
    const note=paired?'<p><small>'+esc(p.span)+' min between first and last matched confirmations, including stops. Google estimates exclude handoffs.</small></p>':'';
    out.innerHTML=board+map;
    $('breakdown').innerHTML=dailyMileage(d,now,at,review)+context+
      '<div class="more">'+(orders||stats?fold(labels?'Shopify orders':'Stop details',count!=null?count+' confirmed':'',orders+stats+note):'')+
      (!unavailable&&d>='2026-12-21'&&hasPlan&&!legacy?roadLog(drives,labels,gps,review,waiting,d):'')+
      (items.length?fold('Traffic checks',flags.length+' flagged · '+runs.length+' compared',trafficLog(items,labels,p.planned)):'')+previous+priorLog+'</div>';
    const button=out.querySelector('.map-day');
    if(button)button.onclick=()=>openTrialMap(button,labels,drives);
    const pastToggle=$('breakdown').querySelector('.priorFilter');
    if(pastToggle)pastToggle.onchange=()=>pastToggle.closest('.silent').classList.toggle('only-flags',pastToggle.checked);
    const toggle=$('flagsOnly');
    if(toggle)toggle.onchange=()=>toggle.closest('.silent').classList.toggle('only-flags',toggle.checked);
    for(const b of $('totals').querySelectorAll('button[data-day]'))b.setAttribute('aria-pressed',String(b.dataset.day===d));
  }
  function renderWeek(){
    const done=saved.rows.filter(r=>r.state==='complete'&&r.report.scope==='delivery').map(x=>x.report);
    const sum=k=>done.reduce((v,p)=>v+p[k],0);
    const delta=sum('actualMeters')-sum('plannedMeters');
    const calls=saved.rows.reduce((v,r)=>v+Number(r.report?.calls||0),0);
    const live=Date.parse(saved.asOf)<historyEnd;
    const daily=trialDays.map(d=>{
      const {count,p,status,paired}=dayState(d);
      const hint=paired?(p.scope==='delivery'?comparison(p):'Earlier round trip · excluded'):status;
      return '<div class="week-entry"><button type="button" data-day="'+d+'">'+briefDate(d)+'</button><small>'+
        (count!=null?esc(count)+'/'+esc(p.planned)+' · ':'')+esc(hint)+'</small></div>';
    }).join('');
    const numbers='<p><b>Through the final delivery</b><br>Earlier round trips and driving after the last drop are excluded.</p>'+(done.length?'<p><b>'+esc(comparison({actualMinutes:sum('actualMinutes'),plannedMinutes:sum('plannedMinutes')}))+'</b><br>'+
      esc(delta?'The morning plan was '+kmText(Math.abs(delta))+(delta>0?' shorter.':' longer.'):'Both routes covered the same estimated distance.')+
      ' '+done.length+' reviewed days · '+sum('matched')+' matched stops.</p>':'<p>Waiting for the first delivery-only review.</p>');
    const info=live&&Array.isArray(saved.gpsDays)?'<p><small>Falcon · '+saved.gpsDays.length+' GPS routes saved</small></p>':'';
    const traffic=live&&Array.isArray(saved.checks)?' · '+saved.checks.reduce((s,x)=>s+Number(x.calls||0),0)+' for traffic checks':'';
    $('totals').innerHTML=numbers+daily+info+'<small>Google Routes · '+esc(calls)+' requests for plans and reviews'+esc(traffic)+
      '. Traffic suggestions can overlap and are excluded from totals. Final review on 27 Dec at 10 AM UAE.</small>';
    for(const b of $('totals').querySelectorAll('button[data-day]'))b.onclick=()=>{
      service.value=b.dataset.day;
      service.onchange();
      $('week').open=false;$('tools').open=false;
      service.focus({preventScroll:true});
      shadow.querySelector('.recap').scrollIntoView({block:'start'});
    };
  }
  service.onchange=()=>{
    $('tools').open=false;
    followToday=service.value===localTrialDay(Date.parse(saved.asOf));
    renderDay();
  };
  refreshTrial.onclick=async()=>{
    if(!host.isConnected||refreshTrial.disabled)return;
    refreshTrial.disabled=service.disabled=true;
    $('updated').textContent='Reading saved results…';
    try{
      const r=await fetch(new URL('aravind-route-preview?trial=results',api),{
        method:'POST',headers:{Authorization:'Bearer '+token},cache:'no-store',
        redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)});
      if(!host.isConnected)return;
      if(r.status===401){logout();return}
      if(!r.ok)throw Error();
      const data=await r.json();
      if(!host.isConnected)return;
      if(data.previewOnly!==true||!Array.isArray(data.rows)||!Number.isFinite(Date.parse(data.asOf)))throw Error();
      saved=data;
      if(followToday)service.value=localTrialDay(Date.parse(saved.asOf));
      renderWeek();
      renderDay();
      $('updated').textContent='Updated '+fmt(saved.asOf)+' UAE · Google Maps';
      refreshTrial.textContent='Refresh';
    }catch{
      releaseTrialMap?.();saved=null;
      out.replaceChildren();$('breakdown').replaceChildren();$('totals').replaceChildren();
      $('updated').textContent='Saved results unavailable. Please retry.';
      refreshTrial.textContent='Retry';
    }finally{refreshTrial.disabled=false;service.disabled=!saved}
  };
  refreshTrial.click();
  async function openTrialMap(b,labels,drives){
    releaseTrialMap?.();
    const box=b.parentElement.querySelector('.trial-geo');
    const canvas=document.createElement('div');
    let view,closed=false;
    releaseTrialMap=()=>{
      closed=true;view?.dispose();canvas.remove();box.replaceChildren();b.disabled=false;
      releaseTrialMap=null;
    };
    b.disabled=true;box.textContent='Checking confirmation pins…';
    try{
      const url=new URL('aravind-route-preview?trial=map',api);
      url.searchParams.set('date',b.dataset.day);
      const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token},cache:'no-store',
        redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)});
      if(closed)return;
      if(r.status===401){logout();return}
      if(!r.ok)throw Error();
      const {points,order,depot,previewOnly,morning,fixes,from,to,scope,roads}=await r.json();
      if(scope!=='delivery'||!Number.isFinite(to)||!Number.isFinite(from)||from>=to)throw Error();
      const bounds={from,to};
      if(!previewOnly||points.length!==order.length||!points.length||closed)throw Error();
      const maps=await loadStreets();
      if(closed)return;
      const xy=({lat,lng})=>[(lng-55)*111.32*Math.cos(25.25*Math.PI/180),(26-lat)*111.32];
      const stops=points.map(xy);
      const traces=[stops,stops.map((_,j)=>stops[order.indexOf(j+1)])].map(stops=>({
        stops,legs:[[xy(depot),...stops]]}));
      if(morning?.length===points.length){
        try{traces[1].legs=morning.map(decodeRoad);traces[1].road=true}catch{}
      }
      const details=order.map((n,i)=>({order:[i,n-1]}));
      box.innerHTML='<div class="road-shell"><div class="road-key"><span><i></i><strong class="actualLabel">Confirmation order</strong></span><span><i></i><strong class="planLabel">Morning plan</strong></span><span class="warehouseKey"><b>W</b> Ajman</span></div>'+
        '<label class="drive-picker" hidden>Compare a drive<select class="drive-select"></select></label>'+
        '<small class="road-hint">'+(traces[1].road?'Orange shows the original 10 AM forecast for all planned stops.':'Orange connects matched stops in plan order. Road forecast unavailable.')+' Numbers refer to matched deliveries only. Blue ends at the last matched confirmation or earlier.</small>'+
        '<div class="row"><button type="button" class="load-kml">Save Falcon KML</button><input type="file" accept=".kml" hidden></div>'+
        '<small class="backupHint">CSV imports automatically. KML backup only · Falcon → A-75699 → Playback → '+date(b.dataset.day)+' → Download KML. End the export by the last matched confirmation. The route is saved privately in Supabase through 31 Dec.</small>'+
        '<p role="status" class="fixInfo"></p><p role="alert" class="warn"></p>'+
        '<div class="view-modes"><button data-layer="both">Both</button><button data-layer="0">Actual</button><button data-layer="1">Plan</button><button class="fit">Fit</button><button class="close">Close</button></div>'+
        '<slot name="trial-street"></slot><p class="selection" aria-live="polite"></p></div>';
      canvas.slot='trial-street';canvas.style.cssText='width:100%;height:clamp(360px,60vh,630px);margin:10px 0;border-radius:12px;overflow:hidden';
      host.append(canvas);
      let mode='both',index=0,focus=null;
      const buttons=box.querySelectorAll('[data-layer]');
      function update(){
        for(const el of buttons)el.setAttribute('aria-pressed',String(el.dataset.layer===mode));
        view.update(mode,index);
        if(focus){box.querySelector('.selection').textContent=roadTitle(focus,labels);return}
        const n=labels?.confirmed?.[index],ref=orderRef(labels,n);
        box.querySelector('.selection').textContent=(ref?ref+' · ':'')+'Actual stop '+(index+1)+' · Planned stop '+order[index]+(n&&n!==order[index]?' · Original morning stop '+n:'');
      }
      view=streetView(maps,canvas,traces,details,['#2554bb','#bd460b'],i=>{index=i;update()},true);
      const q=s=>box.querySelector(s),file=q('input');
      function applyTrack(track){
        q('.actualLabel').textContent=track?'Falcon GPS':'Confirmation order';
        q('.fixInfo').textContent=track?track.note:'Blue connects delivery confirmations only. Load a GPS track to see the vehicle path.';
        q('.warn').textContent='';
        view.replaceActual(track?track.segments.map(seg=>seg.map(xy)):null);
        mode='both';update();
      }
      const automatic=fixes?.length?falconTrack([fixes],from,to,points,false):null;
      applyTrack(automatic);
      const save=q('.load-kml');
      save.disabled=true;
      save.onclick=()=>file.click();
      function displaySaved(track){
        applyTrack(track);
        q('.backupHint').hidden=true;
        q('.actualLabel').textContent=track.csv?'Falcon GPS · CSV':'Falcon GPS · KML';
        q('.fixInfo').textContent='Saved privately until 1 Jan UAE · '+track.n+' plotted positions · near '+track.near+
          ' of '+points.length+' stops · '+track.gaps+' gaps omitted. Lines connect recorded positions and may miss turns. Later GPS readings are excluded.';
        save.hidden=true;
        if(!track.csv||!Array.isArray(roads)||!roads.length)return;
        const select=q('.drive-select'),choices=new Map();
        const fullNote=q('.fixInfo').textContent,fullHint=q('.road-hint').textContent;
        select.replaceChildren(new Option('Full delivery day',''));
        for(const x of drives){
          const r=x.review;
          if(!['matched','partial'].includes(r?.status)||r.from<from||r.to>to||!(r.from<r.to))continue;
          const road=roads.find(a=>a.minute===x.minute);
          if(!road)continue;
          const parts=track.segments.map(segment=>segment.filter(p=>p.t>=r.from&&p.t<=r.to).map(xy)).filter(a=>a.length>1);
          if(!parts.length)continue;
          let line;
          try{line=decodeRoad(road.path)}catch{continue}
          if(line.length<2)continue;
          const key=String(x.minute);
          choices.set(key,{x,line,parts});
          select.add(new Option(roadTitle(x,labels)+(r.status==='partial'?' · partial GPS':''),key));
        }
        if(!choices.size)return;
        q('.drive-picker').hidden=false;
        select.onchange=()=>{
          const choice=choices.get(select.value);
          focus=choice?.x||null;
          q('.planLabel').textContent=focus?'Google at confirmation':'Morning plan';
          q('.warehouseKey').style.display=focus?'none':'';
          q('.road-hint').textContent=focus?'Blue follows recorded GPS positions between confirmations. Orange shows the route saved for that drive. Gaps are left blank.':fullHint;
          q('.fixInfo').textContent=focus?roadResult(focus,labels,''):fullNote;
          view.focusRoad(choice?.line||null,choice?.parts||track.segments.map(seg=>seg.map(xy)));
          mode='both';update();
        };
      }
      file.onchange=async()=>{
        const f=file.files[0];file.value='';
        if(!f||save.disabled||closed)return;
        save.disabled=true;
        try{
          if(f.size>12000000)throw Error('Select an original KML under 12 MB.');
          const {file:route}=routeFile(f.name,await f.text(),b.dataset.day,points,bounds);
          if(closed||!host.isConnected)return;
          q('.warn').textContent='Saving GPS privately…';
          const saved=await playback(b.dataset.day,points,route,bounds);
          if(!closed)displaySaved(saved);
        }catch(e){if(!closed)q('.warn').textContent=e.message||'Could not save KML.'}
        finally{if(!closed)save.disabled=false}
      };
      q('.warn').textContent='Checking for saved GPS…';
      playback(b.dataset.day,points,undefined,bounds).then(saved=>{
        if(closed)return;
        if(saved)displaySaved(saved);
        else q('.warn').textContent='';
      }).catch(e=>{if(!closed)q('.warn').textContent=e.message}).finally(()=>{if(!closed)save.disabled=false});
      for(const el of buttons)el.onclick=()=>{mode=el.dataset.layer;update()};
      box.querySelector('.fit').onclick=view.fit;
      box.querySelector('.close').onclick=releaseTrialMap;
      update();
    }catch{
      if(closed)return;
      releaseTrialMap();
      box.textContent='Map unavailable. Check connectivity and that all matched deliveries have reliable GPS confirmations.';
    }
  }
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
    cleanMap();
    const replay=g.group==='replay';
    const base=replay?'Recorded':g.basis==='queue_id_order'?'App queue':'Usual estimate';
    const expl=replay?'Actual delivery confirmation order from '+date(g.replay)+', replayed in forecast traffic.':g.basis==='queue_id_order'?'Too little nearby history. The baseline uses the app’s ID order, which may differ from Aravind’s route.':'The usual order is estimated from earlier deliveries near these stops.';
    const usable=(g.plans||[]).filter(p=>!p.error);
    const head='<h2>'+esc(groupNames[g.group])+' · '+date(g.date)+'</h2>';
    if(!usable.length){$('route').innerHTML='<article>'+head+'<p>'+esc(g.skipped||'No paired forecast is available. Try refreshing later.')+'</p></article>';return;}
    if(!usable.every(t=>t.optimized.finishTime&&t.baseline.finishTime)){
      $('route').innerHTML='<p>Refresh the page to use the delivery-only planner.</p>';return;
    }
    const fastest=Math.min(...usable.flatMap(p=>[minutes(p.optimized.finishTime),minutes(p.baseline.finishTime)]));
    if(idx==null)idx=usable.findIndex(p=>Math.min(minutes(p.optimized.finishTime),minutes(p.baseline.finishTime))===fastest);
    const p=usable[idx],x=p.baseline,y=p.optimized;
    const label=id=>{const row=active.labels.find(r=>r.code===id);return '<span>'+esc(row?.ref||id)+'</span>'+(row?'<small>'+esc(row.zone)+(row.source==='shopify_estimate'?' · est.':'')+'</small>':'')};
    const arrival=d=>d.eta[d.eta.length-1];
    const delta=minutes(arrival(y))-minutes(arrival(x));
    const diff=(n,a,b,units)=>n===0?'same '+units:Math.abs(n)+' '+units+' '+(n>0?a:b);
    const cards=[x,y].map((q,i)=>'<div><b>'+(i?'Optimized':base)+'</b><strong>'+esc(q.finishTime)+' finish</strong><small>'+duration(q.driveMinutes)+' driving · '+esc(q.km)+' km</small><small>Last arrival '+esc(arrival(q))+'</small></div>').join('');
    const late=y.sequence.map((s,i)=>({s,delay:minutes(y.eta[i])-minutes(x.eta[x.sequence.indexOf(s)])})).sort((a,b)=>b.delay-a.delay)[0];
    const estimates=active.labels.filter(r=>r.group===g.group&&r.source==='shopify_estimate').length;
    $('route').innerHTML='<article>'+head+'<p>'+expl+'</p>'+
      (estimates?'<p class="warn">Shopify estimated the location for '+estimates+' of '+g.count+' stops. Verify these pins before relying on arrival times.</p>':'')+
      '<small>Select a departure to see both sequences. Initially selected for the earliest final handoff.</small>'+
      '<table><thead><tr><th>Leave</th><th>'+base+' finish</th><th>Optimized finish</th><th>Min saved</th></tr></thead><tbody>'+usable.map((t,i)=>'<tr class="'+(i===idx?'sel':'')+'"><td><button class="pick" aria-pressed="'+(i===idx)+'">'+esc(t.departure)+'</button></td><td>'+esc(t.baseline.finishTime)+'</td><td>'+esc(t.optimized.finishTime)+'</td><td>'+esc(t.savedMinutes)+'</td></tr>').join('')+'</tbody></table>'+
      (usable.length<g.plans.length?'<p class="warn">Some forecasts failed. Showing complete pairs only.</p>':'')+
      '<div class="result"><b>Optimized · '+(p.savedMinutes===0?'same finish':diff(p.savedMinutes,'faster','slower','min'))+' · '+(p.savedKm===0?'same distance':diff(p.savedKm,'shorter','longer','km'))+'</b><small>Last delivery arrival '+(delta===0?'unchanged':diff(delta,'later','earlier','min'))+'.</small></div><div class="metrics">'+cards+'</div>'+
      (late?.delay>0?'<div class="notice">Largest delay · '+esc(active.labels.find(r=>r.code===late.s)?.ref||late.s)+' moves '+late.delay+' min later. Check any promised delivery windows.</div>':'')+
      '<div id="route-map"></div>'+
      '<h3>Stop sequence from Ajman · '+esc(p.departure)+'</h3><table><thead><tr><th>Visit</th><th>'+base+'</th><th>Arrival</th><th>Optimized</th><th>Arrival</th></tr></thead><tbody>'+
      y.sequence.map((s,i)=>'<tr><td>'+(i+1)+'</td><td>'+label(x.sequence[i])+'</td><td>'+esc(x.eta[i])+'</td><td>'+label(s)+'</td><td>'+esc(y.eta[i])+'</td></tr>').join('')+
      '</tbody></table><p><small>'+esc(active.serviceMinutesPerStop)+' minutes per handoff added after routing. Codes without order references apply only to this comparison.</small></p><div class="brand" translate="no">Google Maps</div></article>';
    try{releaseMap=routeFigure($('route-map'),base,p,active.labels,esc)}
    catch{$('route-map').innerHTML='<p class="notice">Road paths unavailable. The stop sequences and forecasts are below.</p>'}
    [...$('route').querySelectorAll('.pick')].forEach((b,i)=>b.onclick=()=>show(g,i));
  }
}

// Encoded Google Routes leg geometry is held in memory for the active
// preview. Draw only these paths. Never look up addresses or fetch tiles.
function decodeRoad(line) {
  if(typeof line!=='string'||!line.length||line.length>120000)throw Error('Missing geometry');
  let i=0,lat=0,lng=0;
  function delta(){
    let value=0,shift=0,b;
    do{
      if(i>=line.length||shift>25)throw Error('Incomplete path');
      b=line.charCodeAt(i++)-63;
      if(b<0||b>63)throw Error('Bad path');
      value+=(b&31)*2**shift;shift+=5;
    }while(b>=32);
    return (value&1)?-(value+1)/2:value/2;
  }
  const points=[];
  while(i<line.length){
    lat+=delta();lng+=delta();
    if(lat<2300000||lat>2700000||lng<5300000||lng>5800000)throw Error('Outside region');
    // Local, north-up equirectangular projection near Dubai. Kilometres.
    points.push([(lng/1e5-55)*111.32*Math.cos(25.25*Math.PI/180),(26-lat/1e5)*111.32]);
  }
  return points;
}

function routeFigure(slot,base,plan,labels,esc) {
  const ways=[plan.baseline,plan.optimized], names=[base,'Optimized'];
  const palette=['#2554bb','#bd460b'];
  const traces=ways.map(q=>{
    if(q.roads?.length!==q.sequence.length || q.sequence.length>25)throw Error('No trace');
    const legs=q.roads.map(decodeRoad);
    return {legs,stops:legs.map(leg=>leg[leg.length-1])};
  });
  const ids=ways[0].sequence;
  if(!ids.length||ids.length!==ways[1].sequence.length||ids.some(id=>!ways[1].sequence.includes(id)))throw Error('Mismatched routes');
  const details=ids.map((id,i)=>{
    const label=labels.find(l=>l.code===id);
    return {id,ref:label?.ref||id,zone:label?.zone||'',estimate:label?.source==='shopify_estimate',
      order:[i,ways[1].sequence.indexOf(id)]};
  });
  const depot=traces[0].legs[0][0];
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const t of traces)for(const leg of t.legs)for(const [x,y] of leg){
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  let mode=slot.clientWidth<565?'both':'split',zoom=1,offset=[0,0],focus=0;
  const center=[(left+right)/2,(top+bottom)/2];
  const shell=document.createElement('div');shell.className='road-shell';
  shell.innerHTML=`<div class="row"><h3>Route map · ${esc(plan.departure)}</h3><button class="enlarge" type="button">Expand</button></div>
    <div class="road-key"><span><i></i>${esc(base)}</span><span><i></i>Optimized</span><span><b>W</b> Ajman warehouse</span></div>
    <div class="road-tools"><div class="view-modes" role="group" aria-label="Route view">
      <button data-view="split">Split</button><button data-view="both">Both</button>
      <button data-view="0">${esc(base)}</button><button data-view="1">Optimized</button>
    </div><div class="zoom-tools"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button aria-label="Fit both routes">Fit</button></div></div>
    <div class="road-panes"></div>
    <div class="road-caption"><span translate="no">Google Maps</span><small>North up · Road paths only · Drag to pan</small></div>
    <div class="row"><button type="button" class="street-toggle">Show street map</button><small class="street-status" role="status">One Google map load</small></div>
    <div class="street" hidden><slot name="streets"></slot></div>
    <div class="road-info" aria-live="polite"></div>
    <label class="road-lookup">Find a delivery <select aria-label="Find a delivery"></select></label>
    <small>Numbers show visit order. Select a stop to compare its position and ETA. Lines show the forecast paths, not a GPS track.</small>`;
  slot.append(shell);
  const get=q=>shell.querySelector(q);
  const panes=get('.road-panes'),more=get('.enlarge'),lookup=get('select');
  const modes=[...shell.querySelectorAll('[data-view]')];
  const [minus,plus,fit]=shell.querySelectorAll('.zoom-tools button');
  let streets=null, streetOpen=false, released=false;
  const toggle=get('.street-toggle'),streetBox=get('.street'),status=get('.street-status');
  const canvas=document.createElement('div');
  canvas.slot='streets';
  canvas.style.cssText='height:clamp(360px,60vh,740px);width:100%;margin:10px 0;border-radius:12px;overflow:hidden';
  function showStreet(on){
    streetOpen=on;
    streetBox.hidden=!on;panes.hidden=on;get('.road-caption').hidden=on;
    get('[data-view="split"]').hidden=on;
    minus.hidden=plus.hidden=on;
    toggle.textContent=on?'Show route lines only':'Show street map';
    status.textContent=on?'Drag or zoom on Google Maps':streets?'Map loaded':'One Google map load';
    if(on&&mode==='split')mode='both';
    layout();
  }
  toggle.onclick=async()=>{
    if(streets){showStreet(!streetOpen);if(streetOpen)streets.fit();return}
    toggle.disabled=true;status.textContent='Loading street map…';
    try{
      const maps=await loadStreets();
      if(released||!shell.isConnected)return;
      shell.getRootNode().host.append(canvas);
      showStreet(true);
      streets=streetView(maps,canvas,traces,details,palette,i=>select(i));
      streets.update(mode,focus);
    }catch{
      if(!released){showStreet(false);canvas.remove();status.textContent='Street map unavailable. Retry or use the road paths.'}
    }finally{toggle.disabled=false}
  };
  const dialog=document.createElement('dialog');
  dialog.className='road-dialog';dialog.setAttribute('aria-label','Route comparison');
  slot.append(dialog);
  more.onclick=()=>{
    if(dialog.open){dialog.close();return;}
    dialog.append(shell);more.textContent='Close';dialog.showModal();more.focus();draw();
  };
  dialog.onclose=()=>{slot.prepend(shell);more.textContent='Expand';more.focus();draw()};
  for(const [i,d] of details.entries())lookup.add(new Option(d.ref+(d.zone?' · '+d.zone:'')+'  ('+(d.order[0]+1)+' → '+(d.order[1]+1)+')',String(i)));
  function info(){
    const d=details[focus];
    lookup.value=String(focus);
    get('.road-info').innerHTML=`<strong>${esc(d.ref)}${d.zone?' · '+esc(d.zone):''}${d.estimate?' · Estimated pin':''}</strong>`
      +d.order.map((j,k)=>`<div><span>${esc(names[k])}</span><b>Stop ${j+1} · ${esc(ways[k].eta[j])}</b></div>`).join('');
  }
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  function select(i,centerOnStop=false){
    focus=i;info();
    if(streetOpen&&streets){streets.update(mode,focus);if(centerOnStop)streets.locate(i);return}
    if(centerOnStop){
      const k=mode==='1'?1:0;
      const pt=traces[k].stops[details[i].order[k]];
      offset=pt.map((v,j)=>center[j]-v);
      zoom=Math.max(zoom,2);
    }
    draw();
  }
  lookup.onchange=()=>select(Number(lookup.value),true);
  function reset(){zoom=1;offset=[0,0];draw()}
  minus.onclick=()=>{zoom=Math.max(1,zoom/1.6);if(zoom===1)reset();else draw()};
  plus.onclick=()=>{zoom=Math.min(64,zoom*1.6);draw()};
  fit.onclick=()=>streetOpen?streets?.fit():reset();
  for(const b of modes)b.onclick=()=>{mode=b.dataset.view;layout()};
  let scale=1;
  function layout(){
    for(const b of modes)b.setAttribute('aria-pressed',String(mode===b.dataset.view));
    if(streetOpen){streets?.update(mode,focus);return}
    const views=mode==='split'?[[0],[1]]:mode==='both'?[[0,1]]:[[Number(mode)]];
    panes.dataset.mode=mode;
    panes.replaceChildren();
    for(const layers of views){
      const pane=document.createElement('div');
      pane.className='road-stage';
      pane.innerHTML=`<div class="road-title">${layers.map(k=>esc(names[k])+' · '+esc(ways[k].km)+' km').join(' / ')}</div><div class="road-surface" role="group" aria-label="${layers.map(k=>esc(names[k])).join(' and ')}"><div class="road-drawing"></div></div>`;
      pane.layers=layers;
      const surface=pane.querySelector('.road-surface');
      let drag=null;
      surface.addEventListener('pointerdown',e=>{
        if(e.target.closest('button')||e.button!==0)return;
        surface.setPointerCapture(e.pointerId);
        drag={x:e.clientX,y:e.clientY,from:offset.slice(),id:e.pointerId};
      });
      surface.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        offset=[drag.from[0]+(e.clientX-drag.x)/scale,drag.from[1]+(e.clientY-drag.y)/scale];
        draw();
      };
      surface.onlostpointercapture=()=>{drag=null};
      surface.onclick=e=>{
        const b=e.target.closest('[data-stop]');
        if(!b)return;
        const index=Number(b.dataset.stop);select(index);
        surface.querySelector('[data-stop="'+index+'"]')?.focus({preventScroll:true});
      };
      panes.append(pane);
    }
    draw();
  }

  // Reserve one badge for every delivery, even at identical entrances. When
  // two badges would collide, keep the true road endpoint and add a leader.
  function place(used,x,y,w,h,half){
    let best=null,score=Infinity;
    for(let ring=0;ring<32;ring++){
      const count=ring?ring*8:1;
      for(let i=0;i<count;i++){
        const angle=i*Math.PI*2/count;
        const u=clamp(x+ring*10*Math.cos(angle),half+5,w-half-5);
        const v=clamp(y+ring*10*Math.sin(angle),18,h-20);
        const dist=(u-x)**2+(v-y)**2;
        if(dist>=score||used.some(p=>Math.abs(u-p[0])<p[2]+half+4 && Math.abs(v-p[1])<31))continue;
        best=[u,v,half];score=dist;
      }
      if(best)break;
    }
    best=best||[x,y,half];used.push(best);return best;
  }
  function draw(){
    if(!shell.isConnected||streetOpen)return;
    minus.disabled=zoom<=1;plus.disabled=zoom>=64;
    for(const pane of panes.children){
      const surface=pane.querySelector('.road-surface'),layers=pane.layers;
      const w=surface.clientWidth,h=surface.clientHeight;
      if(w<110||h<110)continue;
      const pad=layers.length===2?46:30;
      scale=Math.min((w-pad*2)/Math.max(.35,right-left),(h-104)/Math.max(.35,bottom-top))*zoom;
      offset=[clamp(offset[0],(left-right)/2-35/scale,(right-left)/2+35/scale),
              clamp(offset[1],(top-bottom)/2-35/scale,(bottom-top)/2+35/scale)];
      const xy=([x,y])=>[w/2+(x-center[0]+offset[0])*scale,h/2+(y-center[1]+offset[1])*scale];
      const num=v=>v.toFixed(1);
      let strokes='',arrows='',leaders='',buttons='';
      for(const k of layers){
        const color=palette[k];
        const dashed=layers.length===2 && k===1;
        for(const leg of traces[k].legs){
          const points=leg.map(xy);
          const d=points.map(([x,y])=>num(x)+','+num(y)).join(' ');
          if(!d)continue;
          const width=layers.length===2 && !k?6:3.5;
          if(!dashed)strokes+=`<polyline points="${d}" stroke="white" stroke-width="${width+2.8}"/>`;
          strokes+=`<polyline points="${d}" stroke="${color}" stroke-width="${width}" ${dashed?'stroke-dasharray="8 7"':''}/>`;
          // Place direction arrows away from intersections at the ends of legs.
          let len=0;
          const lens=points.map(([x,y],i)=>{if(i)len+=Math.hypot(x-points[i-1][0],y-points[i-1][1]);return len});
          if(len<62)continue;
          const t=len*(dashed ? .63 : .44),j=lens.findIndex(l=>l>=t);
          const [a,b]=points[j-1],[x,y]=points[j],f=(t-lens[j-1])/(lens[j]-lens[j-1]);
          arrows+=`<path d="M-5 -4L5 0L-5 4Z" fill="${color}" stroke="white" stroke-width="1.1" transform="translate(${num(a+f*(x-a))} ${num(b+f*(y-b))}) rotate(${Math.atan2(y-b,x-a)*180/Math.PI})"/>`;
        }
      }
      const used=[[w-20,19,20],[45,h-13,45]];
      const [wx,wy]=xy(depot);
      if(wx>=0&&wy>=0&&wx<=w&&wy<=h){
        used.push([wx,wy,15]);
        buttons+=`<span class="warehouse" title="Ajman warehouse · start" style="left:${num(wx)}px;top:${num(wy)}px">W</span>`;
      }
      // Label the warehouse and one visible stop per emirate using only
      // the order's own zone. Delivery numbers always take priority.
      const zones=new Map();
      if(wx>=0&&wy>=0&&wx<=w&&wy<=h)zones.set('Ajman',[wx,wy]);
      for(const [i,d] of details.entries()){
        const k=layers[0];
        const [x,y]=xy(traces[k].stops[d.order[k]]);
        if(x<0||x>w||y<0||y>h)continue;
        if(d.zone && !zones.has(d.zone))zones.set(d.zone,[x,y]);
        const [u,v]=place(used,x,y,w,h,layers.length===2?25:14);
        if(Math.hypot(x-u,y-v)>4)leaders+=`<line x1="${num(x)}" y1="${num(y)}" x2="${num(u)}" y2="${num(v)}" stroke="#344854" stroke-width="1.2"/><circle cx="${num(x)}" cy="${num(y)}" r="3" fill="#344854" stroke="white"/>`;
        const caption=d.ref+' · '+layers.map(j=>names[j]+' stop '+(d.order[j]+1)+' at '+ways[j].eta[d.order[j]]).join(' · ');
        buttons+=`<button type="button" class="pin" data-stop="${i}" aria-label="${esc(caption)}" title="${esc(caption)}" aria-pressed="${i===focus}" style="left:${num(u)}px;top:${num(v)}px">${layers.map(j=>'<span class="layer'+j+'">'+(d.order[j]+1)+'</span>').join('')}</button>`;
      }
      for(const [zone,[x,y]] of zones){
        const half=zone.length*4+4;
        const pos=[[0,-34],[0,34],[half+29,0],[-half-29,0],[0,-54],[0,54]]
          .map(([dx,dy])=>[x+dx,y+dy]).find(([u,v])=>u>half+3&&u<w-half-3&&v>10&&v<h-10&&
            used.every(([a,b,r])=>Math.abs(u-a)>r+half+3||Math.abs(v-b)>25));
        if(!pos)continue;
        used.push([...pos,half]);
        buttons+='<span class="road-area" style="left:'+num(pos[0])+'px;top:'+num(pos[1])+'px">'+esc(zone)+'</span>';
      }
      const unit=10**Math.floor(Math.log10(72/scale));
      const km=[5,2,1].find(k=>k*unit*scale<=72)*unit;
      surface.firstElementChild.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">${strokes}${arrows}${leaders}</svg>${buttons}<span class="north">↑ N</span><span class="distance" style="width:${num(km*scale)}px">${km>=1?km+' km':Math.round(km*1000)+' m'}</span>`;
    }
  }
  info();layout();
  const observer=new ResizeObserver(()=>draw());
  observer.observe(panes);
  return ()=>{released=true;streets?.dispose();canvas.remove();observer.disconnect();if(dialog.open)dialog.close()};
}


// Public browser identifier, HTTP referrers restricted to delivery.fitfuel.ae and
// Maps JavaScript only. The private Google Routes credential remains on Supabase.
let mapsReady;
function loadStreets(){
  if(window.google?.maps?.Map)return Promise.resolve(window.google.maps);
  if(!mapsReady)mapsReady=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const timeout=setTimeout(fail,18000);
    function fail(){clearTimeout(timeout);mapsReady=null;script.remove();reject(Error('Street maps unavailable'))}
    window.fitFuelStreetReady=()=>{
      clearTimeout(timeout);
      delete window.fitFuelStreetReady;
      if(window.google?.maps?.Map)resolve(window.google.maps);else fail();
    };
    script.async=true;
    script.onerror=fail;
    script.src='https://maps.googleapis.com/maps/api/js?key=AIzaSyC8RJqrpA_jmtOcmWOUJhITJF0QMpW4Ykw&loading=async&callback=fitFuelStreetReady&v=quarterly';
    document.head.append(script);
  });
  return mapsReady;
}

function streetView(maps,canvas,traces,details,colors,onSelect,trial=false){
  const geo=([x,y])=>({lat:26-y/111.32,lng:55+x/(111.32*Math.cos(25.25*Math.PI/180))});
  const bounds=new maps.LatLngBounds();
  const paths=traces.map(t=>t.legs.flat().map(p=>{const pos=geo(p);bounds.extend(pos);return pos}));
  const map=new maps.Map(canvas,{center:paths[0][0],zoom:10,mapTypeId:'roadmap',
    mapTypeControl:false,streetViewControl:false,fullscreenControl:false,clickableIcons:false,
    gestureHandling:'greedy',keyboardShortcuts:true,rotateControl:false,tilt:0});
  const lines=paths.map((path,i)=>new maps.Polyline({path,map,strokeColor:colors[i],strokeWeight:i?4:7,
    strokeOpacity:trial?0.55:0.9,clickable:false,zIndex:i+1}));
  let currentBounds=bounds,focusBounds=null;
  const fit=()=>map.fitBounds(currentBounds,48);
  let actualLines=[];
  function replaceActual(parts){
    actualLines.forEach(line=>line.setMap(null));actualLines=[];
    currentBounds=new maps.LatLngBounds().union(focusBounds||bounds);
    if(parts){
      for(const segment of parts){
        const path=segment.map(geo);
        for(const pos of path)currentBounds.extend(pos);
        actualLines.push(new maps.Polyline({path,map,strokeColor:colors[0],strokeWeight:5,strokeOpacity:.87,clickable:false,zIndex:1}));
      }
    }
    fit();
  }
  let layers=[0,1],selected=0;
  function position(i){
    const k=layers[0];
    return i<0?paths[0][0]:geo(traces[k].stops[details[i].order[k]]);
  }
  class Badges extends maps.OverlayView{
    onAdd(){
      this.badges=[-1,...details.keys()].map(i=>{
        const el=document.createElement(i<0?'div':'button');
        el.style.cssText='position:absolute;display:flex;transform:translate(-50%,-50%);border-radius:20px;border:2px solid white;background:#163f32;box-shadow:0 1px 6px #18243788;overflow:hidden;color:white;font:bold 12px/24px system-ui;padding:0;cursor:pointer';
        if(i<0&&!details.length)el.hidden=true;
        if(i<0){el.textContent='W';el.title='Ajman warehouse';el.style.padding='0 7px'}
        else{el.type='button';el.onclick=()=>onSelect(i)}
        maps.OverlayView.preventMapHitsAndGesturesFrom(el);
        this.getPanes().overlayMouseTarget.append(el);
        return el;
      });
      this.refresh();
    }
    refresh(){
      this.badges?.forEach((el,j)=>{
        if(!j)return;
        const d=details[j-1];
        el.replaceChildren(...layers.map(k=>{
          const v=document.createElement('span');
          v.style.cssText='width:24px;text-align:center;background:'+colors[k];
          v.textContent=String(d.order[k]+1);return v;
        }));
        el.title=(trial?'Actual stop ':'Normal stop ')+(d.order[0]+1)+' · Optimized stop '+(d.order[1]+1);
        el.setAttribute('aria-label',el.title);
        el.style.zIndex=selected===j-1?'99':'1';
        el.style.outline=selected===j-1?'3px solid #163f32':'';
      });
    }
    draw(){
      const projection=this.getProjection();
      const occupied=[];
      this.badges?.forEach((el,j)=>{
        const p=projection.fromLatLngToDivPixel(new maps.LatLng(position(j-1)));
        if(!p||!details.length){el.style.display="none";return}
        let y=p.y;
        for(let n=1;n<=52&&occupied.some(([a,b])=>Math.abs(p.x-a)<(layers.length===2?54:30)&&Math.abs(y-b)<30);n++){
          y=p.y+Math.ceil(n/2)*(n%2?-31:31);
        }
        occupied.push([p.x,y]);
        el.style.left=p.x+'px';el.style.top=y+'px';
        el.style.visibility='visible';
        if(!el.leader){
          const line=el.leader=document.createElement('div');
          line.style.cssText='position:absolute;width:1px;background:#183c33;pointer-events:none';
          this.getPanes().overlayLayer.append(line);
        }
        Object.assign(el.leader.style,{left:p.x+'px',top:Math.min(y,p.y)+'px',height:Math.abs(y-p.y)+'px'});
      });
    }
    onRemove(){this.badges?.forEach(el=>{el.leader?.remove();el.remove()});this.badges=null}
  }
  const badges=new Badges();badges.setMap(map);fit();
  function focusRoad(line,parts){
    // Reuse the loaded map. Remove all full-day badges and paths while focused.
    focusBounds=line?new maps.LatLngBounds():null;
    const path=line?line.map(p=>{const pos=geo(p);focusBounds.extend(pos);return pos}):paths[1];
    lines[1].setPath(path);
    badges.setMap(line?null:map);
    replaceActual(parts);
  }
  return {fit,replaceActual,focusRoad,update(mode,index){
    selected=index;layers=mode==='both'?[0,1]:[Number(mode)];
    lines.forEach((line,k)=>line.setVisible(layers.includes(k)&&(k!==0||!actualLines.length)));
    actualLines.forEach(line=>line.setVisible(layers.includes(0)));
    badges.refresh();if(badges.badges)badges.draw();
  },locate(i){map.panTo(position(i));if(map.getZoom()<14)map.setZoom(14)},
    dispose(){badges.setMap(null);[...lines,...actualLines].forEach(line=>line.setMap(null));maps.event.clearInstanceListeners(map)}};
}

// Parse numeric geography only. No HTML, styling or linked resources from the KML
// are inserted in the admin document. Only validated route data is sent to the owner preview.
function readFalconKml(xml,name){
  if(/<!DOCTYPE|<!ENTITY|<([\w.-]+:)?NetworkLink\b/i.test(xml))throw Error('Use a standalone playback KML without external links.');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  const all=(e,key)=>Array.from(e.getElementsByTagNameNS('*',key));
  if(doc.documentElement.localName!=='kml'||all(doc,'parsererror').length)throw Error('Invalid KML file.');
  const titles=[name,...all(doc,'name').slice(0,20).map(n=>n.textContent)];
  const vehicles=titles.flatMap(t=>[...t.matchAll(/\b([A-Z]{1,2})[- ](\d{5})\b/gi)]).map(m=>m[1].toUpperCase()+'-'+m[2]);
  if(vehicles.some(x=>x!=='A-75699'))throw Error('Choose a playback file for A-75699 only.');
  const tracks=[];
  for(const el of all(doc,'Track')){
    const times=all(el,'when').map(n=>Date.parse(n.textContent.trim()));
    const coords=all(el,'coord');
    if(coords.length!==times.length||!times.every(Number.isFinite))throw Error('Invalid GPS timestamps.');
    tracks.push(coords.map((n,i)=>{
      const [lng,lat]=n.textContent.trim().split(/\s+/).map(Number);
      return [times[i],lat,lng];
    }));
  }
  if(tracks.length)return tracks;
  const lines=all(doc,'LineString').flatMap(el=>all(el,'coordinates').map(n=>
    n.textContent.trim().split(/\s+/).map(s=>{const [lng,lat]=s.split(',').map(Number);return [null,lat,lng]})));
  if(lines.length)return lines;
  const points=[];
  for(const place of all(doc,'Placemark')){
    const point=all(place,'Point')[0],time=all(place,'when')[0];
    if(!point||!time)continue;
    const [lng,lat]=(all(point,'coordinates')[0]?.textContent||'').trim().split(',').map(Number);
    points.push([Date.parse(time.textContent),lat,lng]);
  }
  if(points.length>=2)return [points.sort((a,b)=>a[0]-b[0])];
  throw Error('No recorded path. Choose Download KML in Playback, not the current position.');
}

function falconTrack(groups,from,to,pins,local){
  if(!Number.isFinite(from)||!Number.isFinite(to)||from>=to||groups.length>2500)return null;
  const km=(a,b)=>Math.hypot((a.lat-b.lat)*111.2,(a.lng-b.lng)*100.7);
  let count=0,gaps=0,kmSeen=0,unverified=false;
  const segments=[],near=new Set();
  for(const rows of groups){
    let last=null,line=[];
    const flush=()=>{if(line.length>1)segments.push(line);last=null;line=[]};
    for(const [t,lat,lng] of rows){
      if(++count>80000)return null;
      if((t!==null&&(!Number.isFinite(t)||t<from||t>to))||
         !(lat>=24.6&&lat<=25.65&&lng>=54.8&&lng<=55.95)){flush();continue}
      if(t===null)unverified=true;
      const p={lat,lng,t};
      if(last){
        const d=km(last,p),dt=(p.t-last.t)/1000;
        if(d<.003&&dt>=0&&dt<2)continue;
        if(d>1.5||(t!==null&&(dt<=0||dt>180||d>dt*.055+.08))){
          flush();gaps++;
        }else kmSeen+=d;
      }
      last=p;line.push(p);
    }
    flush();
  }
  if(!segments.length||segments.length>1000||kmSeen<.1)return null;
  let n=0;
  for(const seg of segments)for(const point of seg){
    n++;pins.forEach((pin,i)=>{if(km(pin,point)<.55)near.add(i)});
  }
  if(near.size<Math.min(2,pins.length))return null;
  const note=(local?'KML':'Two-minute samples')+' · '+n+' plotted fixes · '+kmSeen.toFixed(1)+' km along plotted segments · near '+near.size+' of '+pins.length+' matched pins. '+
    (unverified?'File times unverified. ':'')+(gaps?gaps+' gaps omitted. ':'')+
    'GPS lines join recorded positions. They can miss turns. The trial totals still use traffic estimates.';
  return {segments,note,unverified,near:near.size,n,gaps};
}
