(function(){
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const fmt=n=>Number(n).toLocaleString("en-US");
const norm=s=>String(s||"").toLowerCase().replace(/[\u064B-\u065F\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه");
let M=null,FILT="all",Q="";
function chips(){const t=$("tabList");t.innerHTML="";
  [["all","الكل"],...M.categories.map(c=>[c.id,c.ar])].forEach(([id,n])=>{const b=el("button",id===FILT?"on":"",n);b.onclick=()=>{FILT=id;chips();draw()};t.appendChild(b)})}
function draw(){
  const box=$("menu");box.innerHTML="";let any=false;
  M.categories.forEach(c=>{
    if(FILT!=="all"&&c.id!==FILT)return;
    const its=c.items.filter(i=>!Q||norm(i.ar+" "+(i.en||"")+" "+(i.d||"")).includes(Q));if(!its.length)return;any=true;
    const s=el("section","cat");const h=el("div","chead");h.append(el("h2",null,c.ar),el("span","en",c.en||""));s.appendChild(h);
    const ul=el("ul","items");
    its.forEach(it=>{const li=el("li",it.a===false?"sold":"");
      if(it.img){const im=el("img","thumb");im.src=it.img+"?v="+(it.v||0);im.alt=it.ar;im.loading="lazy";li.appendChild(im)}
      const n=el("div","n"),l=el("div","l");l.append(el("b",null,it.ar),el("span","en",it.en||""));n.appendChild(l);if(it.d)n.appendChild(el("p","d",it.d));
      const p=el("div","p");
      if(it.a===false)p.appendChild(el("small",null,"غير متوفر"));else if(it.p){p.appendChild(el("b",null,fmt(it.p)));p.appendChild(el("small",null,M.currency||""))}
      li.append(n,el("i","dots"),p);ul.appendChild(li)});
    s.appendChild(ul);box.appendChild(s)});
  if(!any)box.appendChild(el("p","load","لا توجد نتائج مطابقة."));
}
fetch("menu.json?t="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(m=>{M=m;$("note").textContent=m.note||"";chips();draw()})
.catch(()=>{$("menu").innerHTML="";$("menu").appendChild(el("p","load","تعذّر تحميل القائمة. حدّث الصفحة."))});
$("q").addEventListener("input",e=>{Q=norm(e.target.value.trim());if(M)draw()});
if(typeof CAFE!=="undefined"){
  $("addr").textContent=CAFE.address||"";
  if(CAFE.hours){$("hours").textContent=CAFE.hours;$("hours").hidden=false}
  if(CAFE.map){const a=$("mapBtn");a.href=CAFE.map;a.hidden=false}
  if(CAFE.phone){const a=$("waBtn");a.href="https://wa.me/"+CAFE.phone.replace(/\D/g,"");a.hidden=false}
  if(CAFE.instagram){const a=$("igBtn");a.href="https://instagram.com/"+CAFE.instagram.replace(/^@/,"");a.hidden=false}
}
})();
