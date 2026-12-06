"use strict";
const rooms={
 cafe:{label:"Café au Lait",title:"What have you changed your mind about lately?",description:"Sit with the question, or write a few words for your next visit.",view:"draft-form"},
 cabinet:{label:"Curiosity Cabinet",title:"Something real, just out of sight.",description:"Open a drawer and follow a source. No autoplay, no endless scroll.",view:"drawers"},
 crossroads:{label:"The Crossroads",title:"Does a quiet room make disagreement easier?",description:"Two possible readings, written by WIDEN. Neither is a visitor’s post.",view:"perspectives"},
 quiet:{label:"Quiet Corner",title:"You can stay without speaking.",description:"There is no task waiting for you here.",view:"quiet-space"}
};
const drawers=[
 ["An image can outlive the instrument that made it. What would a future reader need to know to make sense of today’s view of space?","NASA Astronomy Picture of the Day","https://science.nasa.gov/apod/"],
 ["Open a print, poster or lost photograph. What could someone infer about its era from the part nobody meant to preserve?","Library of Congress: Free to Use and Reuse","https://www.loc.gov/free-to-use/"],
 ["Meet an old idea that was once new. What seems strange because the evidence changed, and what seems strange because we did?","The Public Domain Review: Collections","https://publicdomainreview.org/collections/"]
];
const views=[
 "A quiet place can make room for voices drowned out by a busy one.",
 "A quiet place may also hide disagreement if nobody wants to be the first to disturb the peace."
];
const byId=(id)=>document.getElementById(id);
const buttons=[...document.querySelectorAll("[data-room]")];
function showRoom(key){
 const cfg=rooms[key];if(!cfg)return;
 buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.room===key)));
 byId("room-panel").dataset.tone=key;
 byId("room-label").textContent=cfg.label;byId("room-question").textContent=cfg.title;
 byId("room-description").textContent=cfg.description;
 Object.values(rooms).forEach(r=>{byId(r.view).hidden=r.view!==cfg.view});
}
buttons.forEach(b=>b.addEventListener("click",()=>showRoom(b.dataset.room)));
let drawer=0,view=0;
function showDrawer(){
 const [text,label,url]=drawers[drawer];
 byId("drawer-copy").textContent=text;byId("drawer-link").textContent=label;byId("drawer-link").href=url;
}
byId("open-drawer").addEventListener("click",()=>{drawer=(drawer+1)%drawers.length;showDrawer()});
byId("flip").addEventListener("click",()=>{view=(view+1)%views.length;byId("view-copy").textContent=views[view];byId("flip").textContent=view?"Show the first perspective":"Show another perspective"});
const storageKey="widen.revival.cafe.note.v1";
const thought=byId("thought"),status=byId("draft-status");
try{thought.value=(localStorage.getItem(storageKey)||"").slice(0,800)}catch{}
byId("draft-form").addEventListener("submit",ev=>{
 ev.preventDefault();
 const note=thought.value.trim().slice(0,800);
 if(!note){status.textContent="Nothing to save.";return}
 try{localStorage.setItem(storageKey,note);status.textContent="Saved in this browser."}
 catch{status.textContent="This browser could not keep the note."}
});
byId("erase").addEventListener("click",()=>{
 try{localStorage.removeItem(storageKey);thought.value="";status.textContent="Local note erased."}
 catch{status.textContent="This browser could not erase the saved note."}
});
showRoom("cafe");showDrawer();

