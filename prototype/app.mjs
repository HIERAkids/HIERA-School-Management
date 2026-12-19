import {schools,categories,addEntry,transition,report,money,csv} from "./ledger.mjs";
const $=id=>document.getElementById(id), key="hiera-fictional-ledger-v1";
const form=$("entry"), today=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Karachi",year:"numeric",month:"2-digit",day:"2-digit"});
const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Karachi",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
const get=t=>parts.find(p=>p.type===t).value, date=get("year")+"-"+get("month")+"-"+get("day");
let entries=[]; try{const stored=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(stored))entries=stored;}catch{}
const save=next=>{try{localStorage.setItem(key,JSON.stringify(next));}catch{throw Error("Browser storage unavailable; changes were not saved.");} entries=next;render();};
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x;};
const updateCategories=()=>{form.elements.category.replaceChildren(...categories[form.elements.type.value].map(c=>new Option(c,c)));};
form.elements.type.addEventListener("change",updateCategories);updateCategories();
form.elements.date.value=date;$("month").value=date.slice(0,7);$("reportDate").value=date;
function render(){
 const month=$("month").value,school=$("school").value,day=$("reportDate").value;if(!month||!day)return;
 const r=report(entries,school,month);
 $("metrics").replaceChildren(...[["Opening balance",r.opening],["Approved income",r.income],["Approved expenses",r.expense],["Closing balance",r.closing]].map(([label,value])=>{const m=el("div",undefined,"metric");m.append(el("span",label),el("strong",money(value)));return m;}));
 $("statusline").textContent="Net movement: "+money(r.net)+" · "+r.pending+" awaiting review · "+r.returned+" returned";
 const box=$("register");box.replaceChildren();
 if(!r.rows.length)box.append(el("p","No transactions in this period.","muted"));
 for(const e of [...r.rows].sort((a,b)=>b.date.localeCompare(a.date))){
  const row=el("article",undefined,"entryrow"),left=el("div"),right=el("div",undefined,"right");
  left.append(el("strong",e.category+" · "+e.type),el("small",e.date+" · "+(e.school==="halli"?"Halli":"Abbottabad HSC")),el("small",e.reference+" · "+e.method),el("small",e.memo),el("details"));
  const details=left.lastChild;details.append(el("summary","Review history"),...e.history.map(h=>el("small",h.action+" · "+h.at+(h.reason?" · "+h.reason:""))));
  right.append(el("strong",money(e.paisa)),el("div",e.status,"state "+e.status.toLowerCase()));
  if(e.status==="Submitted"){const actions=el("div",undefined,"actions"); for(const next of ["Approved","Returned"]){const b=el("button",next==="Approved"?"Approve":"Return","secondary");b.onclick=()=>{const reason=next==="Returned"?prompt("Reason for return (fictional only):"): "";if(reason===null)return;try{save(transition(entries,e.id,next,reason));}catch(err){$("message").textContent=err.message;}};actions.append(b);}right.append(actions);}
  row.append(left,right);box.append(row);
 }
 $("daily").textContent=["HIERA | Fictional daily report | "+day,...Object.keys(schools).map(s=>{const d=report(entries,s,day);return schools[s]+"\nOpening: "+money(d.opening)+"\nApproved income: "+money(d.income)+"\nApproved expense: "+money(d.expense)+"\nClosing: "+money(d.closing)+"\nPending review: "+d.pending+" | Returned: "+d.returned;})].join("\n\n");
}
form.onsubmit=ev=>{ev.preventDefault();try{const input=Object.fromEntries(new FormData(form));save(addEntry(entries,input,crypto.randomUUID()));$("message").textContent="Fictional entry submitted for review.";form.reset();form.elements.school.value=input.school;form.elements.date.value=input.date;updateCategories();$("month").value=input.date.slice(0,7);$("school").value=input.school;render();}catch(err){$("message").textContent=err.message;}};
for(const id of ["school","month","reportDate"])$(id).addEventListener("change",render);
$("seed").onclick=()=>{try{let next=entries;const batch=Date.now();for(const [i,s,t,c,a] of [[1,"halli","income","Donation","10000"],[2,"halli","expense","School supplies","2500"],[3,"hsc","income","School fees","8000"],[4,"hsc","expense","Transport","2000"]]){const id=crypto.randomUUID();next=addEntry(next,{school:s,date,type:t,category:c,method:"Cash",reference:"DEMO-"+batch+"-"+i,memo:"Fictional example",amount:a},id);if(i!==4)next=transition(next,id,"Approved");}save(next);$("school").value="all";$("month").value=date.slice(0,7);render();}catch(err){$("message").textContent=err.message;}};
$("export").onclick=()=>{const r=report(entries,$("school").value,$("month").value);const url=URL.createObjectURL(new Blob([csv(r.rows)],{type:"text/csv;charset=utf-8"}));const a=el("a");a.href=url;a.download="fictional-hiera-ledger-"+$("month").value+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("daily").textContent);$("copyMessage").textContent="Fictional summary copied.";}catch{$("copyMessage").textContent="Select and copy the summary manually.";}};render();