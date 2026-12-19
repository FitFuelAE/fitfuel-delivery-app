// Loaded only by the warehouse page. All route data stays in this tab's memory.
async function loadRoutePlanner(panel,api,esc,date) {
  const day=ms=>new Date(ms+14400000).toISOString().slice(0,10);
  const today=day(Date.now()), tomorrow=day(Date.now()+86400000);
  date=date || today;
  const time=m=>String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0")+(m>=1440?" +1d":"");
  const duration=m=>Math.floor(m/60)+"h "+m%60+"m";
  const call=(action,args={})=>api("/admin/route-plan",{method:"POST",body:JSON.stringify({action,date,...args})});
  const root=document.createElement("section");
  root.className="rp";
  panel.replaceChildren(root);
  const $=q=>root.querySelector(q);
  root.innerHTML=`<style>
    .rp {font-size:14px;line-height:1.45;overflow-wrap:anywhere}
    .rp h2,.rp h3,.rp p {margin:0 0 8px}
    .rp .box {background:white;border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:12px}
    .rp .line {display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .rp small,.rp summary {font-size:13px;color:#525d6b}
    .rp .item {display:grid;grid-template-columns:1fr minmax(150px,42%);gap:8px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
    .rp input,.rp select {font-size:15px;min-width:0;padding:10px}
    .rp input[readonly] {background:#f4f6f8;color:#46555e}
    .rp summary,.rp button {cursor:pointer}
    .rp .options {display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:8px;margin:14px 0}
    .rp .opt {text-align:left;background:white;border:1px solid #cbd5e1;border-radius:12px;padding:12px;line-height:1.6;color:inherit}
    .rp .opt[aria-pressed=true] {border-color:#047857;box-shadow:inset 0 0 0 1px #047857;background:#ecfdf5;color:#065f46}
    .rp .opt b {display:block;font-size:17px}
    .rp .leg {display:grid;grid-template-columns:64px 1fr;gap:8px;padding:10px 0;border-top:1px solid var(--line)}
    .rp .leg strong {font-variant-numeric:tabular-nums;color:#065f46}
    .rp .warn {color:#9a3412;margin-top:8px}
    .rp fieldset {border:0;padding:0;margin:0;min-width:0}
    @media(max-width:550px){.rp .item {grid-template-columns:1fr}}
  </style>
  <div class="box">
    <div class="line"><h2>Aravind · A-75699</h2><button class="btn sm ghost" id="refresh">Reload</button></div>
    <p>Ajman warehouse · Amr Ibn El Aas St</p>
    <label for="serviceDate">Delivery day · UAE time</label>
    <select id="serviceDate"><option value="${today}">Today · ${today}</option><option value="${tomorrow}">Tomorrow · ${tomorrow}</option></select>
    <div id="state" role="status">Checking allocated orders…</div>
  </div>
  <div id="body"></div>`;
  $("#serviceDate").value=date;
  $("#serviceDate").onchange=e=>loadRoutePlanner(panel,api,esc,e.target.value);
  $("#refresh").onclick=()=>loadRoutePlanner(panel,api,esc,date);
  let data;
  try { data=await call("list"); }
  catch(e) { $("#state").textContent=e.message; return; }
  const {rows,depot,service,publish}=data;
  const eligible=rows.filter(r=>!r.reason), held=rows.filter(r=>r.reason);
  const coords=p=>p?p.lat+", "+p.lng:"";
  const valid=eligible.length>0 && eligible.length<=25;
  $("#state").textContent=publish?"Publishing requires confirmation.":"Preview only · No changes to the driver's queue.";
  $("#body").innerHTML=`<fieldset id="editor"><div class="box">
    <h3>${eligible.length} due · ${held.length} excluded</h3>
    <p><small>Allocated, unfulfilled orders in Dubai, Sharjah and Ajman. Orders from 10:00 roll to the next day. Overdue orders are included.</small></p>
    ${held.length?`<details><summary>Review excluded orders</summary>${held.map(r=>`<p>${esc(r.name)} · ${esc(r.reason)}</p>`).join("")}</details>`:""}
    ${valid?`<label for="depot">Confirm warehouse latitude, longitude</label>
    <input id="depot" value="${coords(depot)}">
    <label for="mode">Travel times</label>
    <select id="mode"><option value="google" ${data.google?"":"disabled"}>Google traffic forecast${data.google?"":" · key required"}</option>
      <option value="history" ${data.google?"":"selected"}>Falcon historical estimate</option></select>
    <p id="modeNote"></p>
    <details id="points" ${eligible.some(r=>!r.point)?"open":""}><summary>Review pins · ${eligible.filter(r=>!r.point).length} missing</summary>
    ${eligible.map((r,i)=>`<div class="item">
      <div><b>${esc(r.name)} · ${esc(r.zone)}</b><br><small>${esc(r.address)}<br>${r.point?"Customer pin":"Enter a verified pin"}</small></div>
      <input aria-label="Pin for ${esc(r.name)}" data-index="${i}" placeholder="Latitude, longitude" value="${coords(r.point)}" ${r.point?"readonly":""}>
    </div>`).join("")}</details>
    <button class="btn" id="compare">Compare departures</button>`:
      `<p>${eligible.length?"Pilot limit is 25. Review allocations before planning.":"No eligible deliveries. Allocate orders before planning."}</p>`}
    </div></fieldset>
    <div id="results"></div>
    <div role="status" class="warn" id="message"></div>
    ${publish?'<button class="btn ghost" id="clear">Clear the saved route for this day</button>':""}`;
  const message=t=>$("#message").textContent=t;
  const results=$("#results");
  function lock(busy) {
    for(const q of ["#editor","#clear","#refresh","#serviceDate","#save"]) if($(q)) $(q).disabled=busy;
    root.querySelectorAll(".opt").forEach(b=>b.disabled=busy);
  }
  async function save(visits) {
    const action=visits?"publish":"clear";
    if(!confirm((visits?"Replace":"Clear")+" Aravind’s route for "+date+"? This only changes the order of dispatched cards.")) return;
    lock(true);
    try {
      await call(action,visits?{rows,visits}:{});
      message(visits?"Saved. Aravind can refresh after normal dispatch. No messages sent.":"Saved route cleared.");
      results.replaceChildren();
    } catch(e) { message(e.message); }
    finally { lock(false); }
  }
  if(publish) $("#clear").onclick=()=>save(null);
  if(!valid) return;
  function note(){
    $("#modeNote").textContent=$("#mode").value==="google"
      ?"Each comparison sends pins and departure times to Google for up to three billable routes."
      :"Estimated from past travel by time of day. No live traffic.";
  }
  note();
  $("#editor").oninput=()=>{note(); results.replaceChildren(); message("");};
  function readPin(el){
    const parts=el.value.split(",").map(s=>s.trim());
    if(parts.length!==2 || !parts.every(v=>/^\d+(\.\d+)?$/.test(v))){
      $("#points").open=true;
      throw Error("Check "+(el.getAttribute("aria-label")||"warehouse pin")+". Enter latitude, longitude.");
    }
    return {lat:Number(parts[0]),lng:Number(parts[1])};
  }
  $("#compare").onclick=async()=>{
    results.replaceChildren();
    lock(true);
    message("Comparing routes…");
    try {
      const visits=eligible.map((r,i)=>({id:r.id,...readPin($('[data-index="'+i+'"]'))}));
      const response=await call("preview",{rows,visits,depot:readPin($("#depot")),mode:$("#mode").value});
      message("");
      show(response,visits);
      results.scrollIntoView({block:"nearest"});
    } catch(e) { message(e.message); }
    finally { lock(false); }
  };
  function show({plans,source,failures},visits){
    results.innerHTML=`<div class="box">
      <h3>${source==="google"?"Google traffic forecast":"Falcon history"} · ${date}</h3>
      <small>Ranked by earliest return to Ajman. Allow ${service} minutes per stop. ${source==="google"?"Handoffs are added after Google calculates driving times.":""}</small>
      ${failures.length?`<p class="warn">Unavailable departures · ${failures.map(time).join(", ")}</p>`:""}
      <div class="options">${plans.map((p,i)=>`<button class="opt">
        ${i===0?"Earliest return":"Alternative"}<b>${time(p.start)} → ${time(p.finish)}</b>
        ${duration(p.drive)} driving${p.meters!=null?`<br>${(p.meters/1000).toFixed(1)} km · ${p.delay>=0?"+":""}${p.delay} min vs static`:""}
      </button>`).join("")}</div>
      <div id="legs"></div>
      ${source==="google"?'<div translate="no" style="padding:10px 0;color:#5e5e5e;font:500 14px/20px Arial,sans-serif">Google Maps</div>':""}
      ${publish?'<button class="btn" id="save">Send selected stop order to Aravind</button>':""}
    </div>`;
    const buttons=[...root.querySelectorAll(".opt")];
    function select(i){
      const p=plans[i];
      buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
      $("#legs").innerHTML=`<div class="leg"><strong>${time(p.start)}</strong>Leave Ajman warehouse</div>`
        +p.stops.map((s,index)=>{
          const r=eligible.find(r=>r.id===s.id);
          return `<div class="leg"><strong>${time(s.eta)}</strong><div><b>${index+1} · ${esc(r.name)} · ${esc(r.zone)}</b><br><small>${esc(r.address)}</small></div></div>`;
        }).join("")+`<div class="leg"><strong>${time(p.finish)}</strong>Return to Ajman warehouse</div>`;
      if(publish) $("#save").onclick=()=>save(p.stops.map(s=>visits.find(v=>v.id===s.id)));
    }
    buttons.forEach((b,i)=>b.onclick=()=>select(i));
    select(0);
  }
}

