(function(){
var API="https://wq-license.hasmplatformsa.workers.dev/",V="1796580200",APPV="1796629446",PUB={"kty":"EC","crv":"P-256","x":"tG775jemo4X-EF4YwPATXrHkipReSvAcxJ-v91yr4rs","y":"RfzRbZkVVN5_ijeGi9NuaZubrfNbY3m5ZEqoF_rxnho"},LS="wq_lic_v2";
var root=document.getElementById("root");
function b64u(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ui(msg,err,note){
 root.innerHTML='<div dir="rtl" style="font-family:Cairo,Tahoma,sans-serif;max-width:440px;margin:8vh auto;padding:24px;border:1.5px solid #1f3a6e;border-radius:10px;background:#fff;color:#111">'+
 '<div style="text-align:center;color:#1f3a6e;font-weight:800;font-size:22px">مساعد المعلم</div>'+
 '<div style="text-align:center;margin:6px 0 14px;font-size:14px">للمعلمين فقط. أدخل كود التفعيل الذي وصلك.</div>'+
 '<textarea id="wq-code" data-testid="gate-code" rows="3" dir="ltr" style="width:100%;box-sizing:border-box;font-size:13px;padding:8px;border:1px solid #9fb0cc;border-radius:6px" placeholder="الكود"></textarea>'+
 '<button id="wq-go" data-testid="gate-go" style="width:100%;margin-top:10px;padding:10px;background:#1f3a6e;color:#fff;font-weight:800;border:0;border-radius:6px;font-size:16px">تفعيل</button>'+
 (msg?'<div data-testid="gate-msg" style="margin-top:10px;text-align:center;font-weight:700;color:'+(err?'#b91c1c':'#166534')+'">'+esc(msg)+'</div>':'')+
 (note?'<div style="margin-top:8px;text-align:center;font-size:12px;color:#475569">'+esc(note)+'</div>':'')+'</div>';
 document.getElementById("wq-go").onclick=function(){var v=document.getElementById("wq-code").value.replace(/\s+/g,"");activate(v)};
}
function load(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("net");return r.text()})}
function verify(code){
 var p=code.split(".");if(p.length!==3||p[0]!=="WQ2")return Promise.reject("bad");
 var pl;try{pl=JSON.parse(new TextDecoder().decode(b64u(p[1])))}catch(e){return Promise.reject("bad")}
 return crypto.subtle.importKey("jwk",PUB,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]).then(function(k){
  return crypto.subtle.verify({name:"ECDSA",hash:{name:"SHA-256"}},k,b64u(p[2]),new TextEncoder().encode(p[1]))
 }).then(function(ok){if(!ok)throw "bad";return pl});
}
function devId(){var d="";try{d=localStorage.getItem("wq_dev")||""}catch(e){}if(!d){d=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)),function(x){return ("0"+x.toString(16)).slice(-2)}).join("");try{localStorage.setItem("wq_dev",d)}catch(e){}}return d}
function ask(code){
 return fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code:code,dev:devId()}),cache:"no-store"}).then(function(r){return r.json()});
}
function run(K,pl){
 return crypto.subtle.importKey("raw",b64u(K),"AES-GCM",false,["decrypt"]).then(function(key){
  function dec(urls){return Promise.all(urls.map(load)).then(function(ts){var t=ts.join("");var a=b64u(t.replace(/\s+/g,""));return crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(0,12)},key,a.slice(12))}).then(function(b){return new TextDecoder().decode(b)})}
  return Promise.all([dec(["wq-e5-1796579900.txt"]),dec(["wq-e6a-"+V+".txt","wq-e6b-"+V+".txt"]),dec(["wq-ep-1796590000.txt"])])
 }).then(function(r){
  r.forEach(function(src){var s=document.createElement("script");s.text=src;document.head.appendChild(s)});
  root.innerHTML="";
  var f=document.createElement("link");f.rel="stylesheet";f.href="wq-fonts-1796587754.css";document.head.appendChild(f);var l=document.createElement("link");l.rel="stylesheet";l.href="wq-css-"+APPV+".css";document.head.appendChild(l);
  var a=document.createElement("script");a.type="module";a.src="wq-app-"+APPV+".js";document.head.appendChild(a);
 });
}
function activate(code){
 if(!code){ui("أدخل الكود",true);return}
 if(code.indexOf(".")<0){
  code=code.toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(code.length<6||code.length>12){ui("الكود غير صحيح",true);return}
  return ask(code).then(function(r){
   if(!r.ok){try{localStorage.removeItem(LS)}catch(e){}ui(r.r==="revoked"?"تم إيقاف هذا الكود. تواصل مع الإدارة.":"الكود غير صحيح",true);return}
   try{localStorage.setItem(LS,JSON.stringify({code:code,at:Date.now()}))}catch(e){}
   return run(r.K,{}).catch(function(){ui("تعذر تحميل البيانات. تأكد من الاتصال وحاول مرة أخرى.",true)});
  },function(){ui("تعذر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.",true)});
 }
 verify(code).then(function(pl){
  if(Date.now()/1000>pl.e){try{localStorage.removeItem(LS)}catch(e){}ui("انتهت صلاحية الكود. اطلب كودًا جديدًا.",true);return}
  return ask(code).then(function(r){
   if(!r.ok){
    var m={expired:"انتهت صلاحية الكود. اطلب كودًا جديدًا.",device:"هذا الكود مفعّل على جهاز آخر. كل كود يعمل على جهاز واحد فقط.",revoked:"تم إيقاف هذا الكود. تواصل مع الإدارة.",bad:"الكود غير صحيح"}[r.r]||"الكود غير صحيح";
    if(r.r!=="device"){try{localStorage.removeItem(LS)}catch(e){}}
    ui(m,true);return}
   try{localStorage.setItem(LS,JSON.stringify({code:code,at:Date.now()}))}catch(e){}
   return run(r.K,pl).catch(function(){ui("تعذر تحميل البيانات. تأكد من الاتصال وحاول مرة أخرى.",true)});
  },function(){ui("تعذر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.",true)});
 },function(){ui("الكود غير صحيح",true)});
}
if(/[#&]s=/.test(location.hash)){
 root.innerHTML="";
 var f0=document.createElement("link");f0.rel="stylesheet";f0.href="wq-fonts-1796587754.css";document.head.appendChild(f0);var l0=document.createElement("link");l0.rel="stylesheet";l0.href="wq-css-"+APPV+".css";document.head.appendChild(l0);
 var a0=document.createElement("script");a0.type="module";a0.src="wq-app-"+APPV+".js";document.head.appendChild(a0);
 return}
if(!window.crypto||!crypto.subtle){root.innerHTML='<p dir="rtl" style="padding:24px;font-family:sans-serif">افتح الصفحة من متصفح حديث عبر رابط https.</p>';return}
var h=location.hash.match(/c=([^&]+)/),code=h&&decodeURIComponent(h[1]);
if(h){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
if(!code){try{var s=JSON.parse(localStorage.getItem(LS)||"null");if(s)code=s.code}catch(e){}}
if(code)activate(code);else ui("");
})();
