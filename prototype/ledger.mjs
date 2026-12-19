export const schools = Object.freeze({halli:"Al-Hoda Public School — Halli",hsc:"Al-Hoda Hearing & Speech Center — Abbottabad"});
export const categories = Object.freeze({income:["School fees","Donation","Grant","Other income"],expense:["Salaries","Transport","School supplies","Utilities","Maintenance","Other expense"]});
const methods=["Cash","Bank","Mobile transfer"];
export const dateOK = s => typeof s==="string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s+"T00:00:00Z")) && new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
export function amountToPaisa(raw) {
  const s=String(raw).trim();
  if(!/^\d{1,10}(\.\d{1,2})?$/.test(s)) throw Error("Enter a positive PKR amount with at most two decimals.");
  const [whole,frac=""]=s.split(".");
  const n=Number(whole)*100+Number(frac.padEnd(2,"0"));
  if(n<=0 || !Number.isSafeInteger(n)) throw Error("Amount must be positive.");
  return n;
}
export function addEntry(entries,input,id,now=new Date().toISOString()) {
  const ref=String(input.reference??"").trim(), memo=String(input.memo??"").trim();
  if(!id || entries.some(e=>e.id===id)) throw Error("Duplicate entry ID.");
  if(!Object.hasOwn(schools,input.school)||!dateOK(input.date)) throw Error("Select a valid school and date.");
  if(!Object.hasOwn(categories,input.type)||!categories[input.type].includes(input.category)) throw Error("Choose a valid category.");
  if(!methods.includes(input.method)) throw Error("Choose a payment method.");
  if(!ref || ref.length>80 || memo.length>160) throw Error("Receipt reference required (max 80 characters); note max 160.");
  if(entries.some(e=>e.school===input.school && e.reference.toLowerCase()===ref.toLowerCase())) throw Error("This receipt reference already exists for this school.");
  return [...entries,{id,school:input.school,date:input.date,type:input.type,category:input.category,method:input.method,reference:ref,memo,paisa:amountToPaisa(input.amount),status:"Submitted",history:[{action:"Submitted",at:now}]}];
}
export function transition(entries,id,next,reason="",now=new Date().toISOString()) {
  const entry=entries.find(e=>e.id===id);
  if(!entry || entry.status!=="Submitted" || !["Approved","Returned"].includes(next)) throw Error("Only submitted entries can be reviewed.");
  if(next==="Returned"&&!reason.trim()) throw Error("Provide a return reason.");
  return entries.map(e=>e.id===id?{...e,status:next,history:[...e.history,{action:next,at:now,reason:reason.trim()}]}:e);
}
export function report(entries,school,period) {
  if(school!=="all"&&!Object.hasOwn(schools,school)) throw Error("Invalid school.");
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period) && !dateOK(period)) throw Error("Invalid reporting period.");
  const scoped=entries.filter(e=>school==="all"||e.school===school);
  const rows=scoped.filter(e=>e.date.startsWith(period));
  const signed=e=>e.type==="income"?e.paisa:-e.paisa;
  const opening=scoped.filter(e=>e.date<period&&e.status==="Approved").reduce((a,e)=>a+signed(e),0);
  const approved=rows.filter(e=>e.status==="Approved");
  const income=approved.filter(e=>e.type==="income").reduce((a,e)=>a+e.paisa,0);
  const expense=approved.filter(e=>e.type==="expense").reduce((a,e)=>a+e.paisa,0);
  return {opening,income,expense,net:income-expense,closing:opening+income-expense,pending:rows.filter(e=>e.status==="Submitted").length,returned:rows.filter(e=>e.status==="Returned").length,rows};
}
export const money=n=>new Intl.NumberFormat("en-PK",{style:"currency",currency:"PKR",minimumFractionDigits:2}).format(n/100);
function csvCell(x) { let s=String(x??""); if(/^[\s]*[=+\-@\t\r]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"'; }
export function csv(rows) {
 const fields=["school","date","type","category","method","reference","memo","paisa","status"];
 return [fields.join(","),...rows.map(e=>fields.map(k=>csvCell(e[k])).join(","))].join("\r\n");
}
