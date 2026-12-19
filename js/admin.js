(function(){
const $=id=>document.getElementById(id);
const OWNER=location.hostname.split(".")[0];
const seg=location.pathname.split("/").filter(Boolean)[0];
const REPO=(seg&&seg!=="admin.html")?seg:OWNER+".github.io";
const REPOURL="https://api.github.com/repos/"+OWNER+"/"+REPO,API=REPOURL+"/contents/";
let tok="",M=null,editing=null;
function save(t,rem){try{sessionStorage.removeItem("tk");localStorage.removeItem("tk");(rem?localStorage:sessionStorage).setItem("tk",t)}catch(e){}}
function clear(){try{sessionStorage.removeItem("tk");localStorage.removeItem("tk")}catch(e){}}
function stored(){try{return sessionStorage.getItem("tk")||localStorage.getItem("tk")}catch(e){return null}}
const gh=(u,o)=>{o=o||{};return fetch(u.startsWith("http")?u:API+u,{...o,headers:{Authorization:"Bearer "+tok,Accept:"application/vnd.github+json",...(o.headers||{})}})};
const b64=t=>{const u=new TextEncoder().encode(t);let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,"")),c=>c.charCodeAt(0)));
async function getFile(p){const r=await gh(p+"?ref=main&t="+Date.now());if(r.status===404)return null;if(!r.ok)throw Error("r"+r.status);const j=await r.json();return{sha:j.sha,text:unb64(j.content)}}
async function put(p,c,msg,raw){const o=await getFile(p).catch(()=>null);const r=await gh(p,{method:"PUT",body:JSON.stringify({message:msg,content:raw?c:b64(c),branch:"main",...(o?{sha:o.sha}:{})})});if(!r.ok)throw Error("w"+r.status)}
const say=(id,t,bad)=>{const e=$(id);e.textContent=t;e.className=(id==="lerr"?"err":"msg")+(bad?" bad":"")};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
async function login(){
  say("lerr","");const t=$("tok").value.trim();if(!t){say("lerr","الصق الرمز أولاً.",1);return}
  tok=t;try{const r=await gh(REPOURL);if(!r.ok)throw 0;const j=await r.json();if(!j.permissions||!j.permissions.push)throw 1;save(t,$("rem").checked);$("tok").value="";start()}
  catch(e){tok="";say("lerr","الرمز غير صحيح أو لا يملك صلاحية الكتابة على هذا الموقع.",1)}}
async function start(){
  $("login").hidden=true;$("app").hidden=false;$("out").hidden=false;
  try{const f=await getFile("menu.json");M=JSON.parse(f.text)}catch(e){M={currency:"ل.س",note:"الأسعار بالليرة السورية الجديدة",categories:[]}}
  render()}
function render(){
  const L=$("list");L.innerHTML="";const q=$("s").value.trim();
  M.categories.forEach(c=>{const its=c.items.filter(i=>!q||(i.ar+" "+(i.en||"")).includes(q));if(!its.length)return;
    L.appendChild(el("div","cat",c.ar));
    its.forEach(i=>{const d=el("div","it");let im;if(i.img){im=el("img");im.src="./"+i.img+"?v="+(i.v||0);im.alt=""}else im=el("div","ph");
      const t=el("div","t");t.appendChild(el("b",null,i.ar));const s=el("span",null,(i.en?i.en+" · ":"")+(i.p?i.p+" ل.س":"بدون سعر"));t.appendChild(s);if(i.a===false)t.appendChild(el("span","off"," · غير متوفر"));
      const e=el("button",null,"تعديل");e.onclick=()=>openForm(c,i);const x=el("button","del","حذف");x.onclick=()=>del(c,i);
      d.append(im,t,e,x);L.appendChild(d)})});
  if(!L.children.length)L.appendChild(el("p","fine","لا توجد أصناف."))}
function fillCats(sel){const c=$("fc");c.innerHTML="";M.categories.forEach(k=>{const o=el("option",null,k.ar);o.value=k.id;c.appendChild(o)});const o=el("option",null,"+ قسم جديد");o.value="__new";c.appendChild(o);c.value=sel||(M.categories[0]?M.categories[0].id:"__new");chg()}
function chg(){$("newCatL").hidden=$("fc").value!=="__new"}
function openForm(c,i){editing=i?{c,i}:null;$("f").hidden=false;$("fTitle").textContent=i?"تعديل الصنف":"صنف جديد";
  $("fa").value=i?i.ar:"";$("fe").value=i?i.en||"":"";$("fp").value=i?i.p||"":"";$("fd").value=i?i.d||"":"";$("fv").checked=i?i.a!==false:true;$("fi").value="";$("fnc").value="";
  fillCats(c?c.id:null);say("fMsg","");$("f").scrollIntoView({behavior:"smooth"})}
function resize(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.82).split(",")[1])};im.onerror=no;im.src=u})}
async function saveItem(){
  const ar=$("fa").value.trim();if(!ar){say("fMsg","اكتب اسم الصنف.",1);return}
  let catSel=$("fc").value,newName=$("fnc").value.trim();if(catSel==="__new"&&!newName){say("fMsg","اكتب اسم القسم الجديد.",1);return}
  $("fs").disabled=true;say("fMsg","جارٍ الحفظ...");
  try{const f=await getFile("menu.json");let cur;try{cur=JSON.parse(f.text)}catch(e){cur=M}
    let cat;if(catSel==="__new"){cat={id:"c"+Date.now().toString(36),ar:newName,en:"",items:[]};cur.categories.push(cat)}else cat=cur.categories.find(x=>x.id===catSel);
    let it;if(editing){for(const c of cur.categories){const k=c.items.findIndex(x=>x.id&&x.id===editing.i.id||(!editing.i.id&&x.ar===editing.i.ar));if(k>=0){it=c.items[k];if(c!==cat)c.items.splice(k,1);break}}}
    if(!it)it={};if(!it.id)it.id="i"+Date.now().toString(36);
    Object.assign(it,{ar,en:$("fe").value.trim(),d:$("fd").value.trim(),p:+$("fp").value||0,a:$("fv").checked});
    const file=$("fi").files[0];if(file){const data=await resize(file);await put("images/"+it.id+".jpg",data,"صورة "+ar,true);it.img="images/"+it.id+".jpg";it.v=Date.now()}
    if(!cat.items.includes(it))cat.items.push(it);
    await put("menu.json",JSON.stringify(cur,null,1),"صنف: "+ar);M=cur;render();$("f").hidden=true;editing=null}
  catch(e){say("fMsg","تعذّر الحفظ، حاول مرة أخرى.",1)}
  $("fs").disabled=false}
async function del(c,i){
  if(!confirm("حذف \""+i.ar+"\" ؟"))return;
  try{const f=await getFile("menu.json");const cur=JSON.parse(f.text);cur.categories.forEach(k=>{k.items=k.items.filter(x=>!(x.id?x.id===i.id:x.ar===i.ar))});cur.categories=cur.categories.filter(k=>k.items.length||k.id===c.id&&false);
    await put("menu.json",JSON.stringify(cur,null,1),"حذف: "+i.ar);M=cur;render()}catch(e){alert("تعذّر الحذف")}}
$("go").onclick=login;$("tok").addEventListener("keydown",e=>{if(e.key==="Enter")login()});
$("add").onclick=()=>openForm(null,null);$("fs").onclick=saveItem;$("fx").onclick=()=>{$("f").hidden=true};$("fc").onchange=chg;$("s").addEventListener("input",()=>M&&render());
$("out").onclick=()=>{clear();tok="";location.reload()};
const t0=stored();if(t0){tok=t0;gh(REPOURL).then(r=>r.ok?start():clear()).catch(()=>{})}
})();
