"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const note = $("notice");
  let token = "";
  let pilot = null;
  const requiredId = /^[0-9a-f-]{36}$/i;
  function write(message) { note.textContent = message; }
  async function request(path, method="GET", body) {
    if (!token) throw new Error("Unlock the host desk first.");
    const response = await fetch(path, {
      method, redirect:"error", cache:"no-store", credentials:"same-origin",
      headers:{Accept:"application/json",Authorization:"Bearer "+token,
               ...(body ? {"Content-Type":"application/json"} : {})},
      ...(body ? {body:JSON.stringify(body)} : {})
    });
    if (!response.ok) throw new Error("Host request was refused ("+response.status+").");
    return response.json();
  }
  function text(tag, value) { const el=document.createElement(tag); el.textContent=String(value??""); return el; }
  function button(label, action) {
    const el=text("button",label); el.type="button";
    el.addEventListener("click",async () => {
      el.disabled=true;
      try {await action(); await refresh(); write("Saved.");}
      catch(error) {write(error.message);}
      finally {el.disabled=false;}
    });
    return el;
  }
  async function change(id, action) {
    if (!requiredId.test(id)) throw new Error("Invalid note reference.");
    return request("/api/host/messages/"+encodeURIComponent(id)+"/"+action,"POST",{});
  }
  function controls() {
    const ready = pilot?.proof && $("moderatorReady").checked;
    $("startPilot").disabled = !(ready && pilot.status.invite_only && pilot.status.writing==="paused");
    $("startGuest").hidden = !pilot?.status.guest_available;
    $("startGuest").disabled = !(ready && pilot.status.guest_available &&
      (!pilot.status.guest_intake || pilot.status.writing==="paused"));
    $("invite").disabled = !(pilot?.proof && pilot.status.invite_only && pilot.status.writing==="moderated");
  }
  async function refresh() {
    pilot=null; controls();

    const statusResponse=await fetch("/api/status",{cache:"no-store",redirect:"error"});
    if(!statusResponse.ok) throw new Error("Room status unavailable.");
    const readyResponse=await fetch("/ready",{cache:"no-store",redirect:"error"});
    const [status,pending,reports,ready]=await Promise.all([
      statusResponse.json(),request("/api/host/pending"),request("/api/host/reports"),readyResponse.json()
    ]);
    pilot={status,proof:readyResponse.ok && ready.ok===true && ready.storage==="postgresql" &&
      status.mode==="beta" && status.pilot_room==="cafe-au-lait"};
    controls();
    $("mode").textContent="Writing: "+status.writing+". Room: "+(status.pilot_room||"not restricted")+".";
    $("pending").replaceChildren();
    $("reports").replaceChildren();
    for (const item of pending.messages??[]) {
      const row=document.createElement("article");
      row.append(text("strong",item.author?.display_name??"Unknown"),text("p",item.body));
      row.lastChild.className="note";
      if (requiredId.test(item.message_id)) row.append(
        button("Approve note",()=>change(item.message_id,"approve")),
        button("Hide note",()=>change(item.message_id,"hide")));
      $("pending").append(row);
    }
    for (const report of reports.reports??[]) {
      if (!requiredId.test(report.message_id)) continue;
      const row=document.createElement("article");
      const item=await request("/api/messages/"+encodeURIComponent(report.message_id)).catch(()=>null);
      row.append(text("strong","Report: "+report.reason),text("p",item?.body??"Not visible on the wall."));
      row.lastChild.className="note";
      row.append(button("Hide reported note",()=>change(report.message_id,"hide")),
        button("Dismiss flag",()=>request("/api/host/reports/"+encodeURIComponent(report.message_id)+"/"+encodeURIComponent(report.reason),"DELETE")));
      $("reports").append(row);
    }
  }
  function lock() {
    token=""; pilot=null; $("credential").value=""; $("desk").hidden=true;
    $("moderatorReady").checked=false; $("inviteOutput").textContent=""; controls();
    $("pending").replaceChildren(); $("reports").replaceChildren(); $("mode").textContent="";
  }
  $("unlock").addEventListener("submit",async e=>{
    e.preventDefault(); token=$("credential").value.trim(); $("credential").value="";
    try {await refresh(); $("desk").hidden=false; write("Host desk unlocked.");}
    catch (error){lock(); write(error.message);}
  });
  $("refresh").addEventListener("click",()=>refresh().catch(e=>write(e.message)));
  $("pause").addEventListener("click",async()=>{try{await request("/api/host/pause","POST",{});await refresh();write("Submissions paused.");}catch(e){write(e.message);}});
  $("moderatorReady").addEventListener("change",controls);
  $("startPilot").addEventListener("click",async()=>{
    $("startPilot").disabled=true;
    try {
      await refresh();
      if ($("startPilot").disabled) throw new Error("The pilot is not ready to open.");
      await request("/api/host/resume","POST",{}); await refresh();
      write("Invited submissions are open; every post still needs review.");
    } catch(e) {write(e.message);}
  });
  $("startGuest").addEventListener("click",async()=>{
    $("startGuest").disabled=true;
    try {
      await refresh();
      if ($("startGuest").disabled) throw new Error("The pilot is not ready to open.");
      await request("/api/host/open-guest-intake","POST",{}); await refresh();
      write("Anyone can submit. Every note still waits for you to review it.");
    } catch(e) {write(e.message);}
  });
  $("invite").addEventListener("click",async()=>{
    $("invite").disabled=true; $("inviteOutput").textContent="";
    try {
      await refresh();
      if ($("invite").disabled) throw new Error("The pilot is not open.");
      const data=await request("/api/host/invite-codes","POST",{});
      $("inviteOutput").textContent="Single-use code. Share privately only: "+data.invite_code;
    } catch(e) {write(e.message);}
    finally {controls();}
  });
  $("lock").addEventListener("click",()=>{lock();write("Host desk locked.");});
  addEventListener("pagehide",lock);
})();
