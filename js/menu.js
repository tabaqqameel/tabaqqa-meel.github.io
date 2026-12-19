(function(){
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const fmt=n=>Number(n).toLocaleString("en-US");
fetch("menu.json?t="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(M=>{
  const box=$("menu"),tabs=$("tabList");box.innerHTML="";
  $("note").textContent=M.note||"";
  M.categories.forEach((c,i)=>{
    const a=el("a",i?"":"on",c.ar);a.href="#c-"+c.id;a.dataset.id=c.id;tabs.appendChild(a);
    const s=el("section","cat");s.id="c-"+c.id;
    const h=el("div","chead");h.append(el("h2",null,c.ar),el("span","en",c.en));s.appendChild(h);
    const ul=el("ul","items");
    c.items.forEach(it=>{
      const li=el("li");const l=el("div","l");l.append(el("b",null,it.ar),el("span","en",it.en||""));
      const r=el("div","r");
      const left=el("div","n");left.append(l);if(it.d)left.appendChild(el("p","d",it.d));
      const dots=el("i","dots");
      const p=el("div","p");p.appendChild(el("b",null,it.p?fmt(it.p):""));if(it.p)p.appendChild(el("small",null,M.currency||""));
      li.append(left,dots,p);ul.appendChild(li)});
    s.appendChild(ul);box.appendChild(s)});
  const links=[...tabs.children],secs=[...document.querySelectorAll(".cat")];
  if("IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle("on","c-"+l.dataset.id===e.target.id));
      const on=tabs.querySelector(".on");if(on){const L=tabs.getBoundingClientRect(),O=on.getBoundingClientRect();tabs.scrollTo({left:tabs.scrollLeft+(O.left-L.left)-(L.width-O.width)/2,behavior:"smooth"})}}})},{rootMargin:"-30% 0px -65% 0px"});
    secs.forEach(s=>io.observe(s))}
}).catch(()=>{$("menu").innerHTML="";$("menu").appendChild(el("p","load","تعذّر تحميل القائمة. حدّث الصفحة."))});
if(typeof CAFE!=="undefined"){
  $("addr").textContent=CAFE.address||"";
  if(CAFE.hours){$("hours").textContent=CAFE.hours;$("hours").hidden=false}
  if(CAFE.map){const a=$("mapBtn");a.href=CAFE.map;a.hidden=false}
  if(CAFE.phone){const a=$("waBtn");a.href="https://wa.me/"+CAFE.phone.replace(/\D/g,"");a.hidden=false}
  if(CAFE.instagram){const a=$("igBtn");a.href="https://instagram.com/"+CAFE.instagram.replace(/^@/,"");a.hidden=false}
}
})();
