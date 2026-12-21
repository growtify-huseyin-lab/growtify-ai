// Ham katalog taraması (1.28.0): CRM sekmesinde İNGİLİZCE modda her sayfanın i18n kataloğunu toplar, bu bilgisayardaki
// alıcıya (raw-receive.py, 127.0.0.1:8799) gönderir. Yeni + İNGİLİZCESİ DEĞİŞEN anahtarlar raw-process.py ile çıkar.
// Hız: 3 sekme aynı anda (~4 dk). localStorage.gai_sweep4_paths = {"a": ["/v2/location/<ID>/dashboard", …], "b": […], "c": […]}
// Kullanım (sekme başına): (BU_FONKSİYON)(0, 0, "a")   · ilerleme: window.__s3
(function(from,to,tag){
var paths=JSON.parse(localStorage.gai_sweep4_paths)[tag]; // {sekme: [yol…]}
var wk=new Worker(URL.createObjectURL(new Blob(["onmessage=function(e){setTimeout(function(){postMessage(e.data)},e.data.ms)}"],{type:"text/javascript"}))),sq=0,ww={};
wk.onmessage=function(e){var f=ww[e.data.id];if(f){delete ww[e.data.id];f()}};
var sleep=function(ms){return new Promise(function(r){var id=++sq;ww[id]=r;wk.postMessage({id:id,ms:ms})})};
var router=document.querySelector("#app").__vue_app__.config.globalProperties.$router;
function ast(n,d){if(n==null||d>12)return"";if(typeof n==="string")return n;var t=n.type!=null?n.type:n.t,it=n.items||(Array.isArray(n.i)?n.i:null),s=n.static!=null?n.static:n.s;
if(t===0)return ast(n.body||n.b,d+1);if(t===1)return(n.cases||n.c||[]).map(function(x){return ast(x,d+1)}).join(" | ");if(t===2)return s!=null?s:(it||[]).map(function(x){return ast(x,d+1)}).join("");
if(t===3||t===7)return n.value!=null?n.value:n.v;if(t===4)return"{"+(n.key!=null?n.key:n.k)+"}";if(t===5)return"{"+(n.index!=null?n.index:n.k!=null?n.k:n.i)+"}";if(t===9)return"{'"+(n.value!=null?n.value:n.v)+"'}";if(t===6)return"@:"+ast(n.key||n.k,d+1);return""}
function leaf(v){if(typeof v==="string")return v;if(typeof v==="function")return typeof v.source==="string"?v.source:"[fn]";if(v&&typeof v==="object"&&(v.type===0||v.t===0))return ast(v,0);return null}
function flat(o,p,out,d){if(d>9)return out;for(var k in o){if(!Object.prototype.hasOwnProperty.call(o,k))continue;var v=o[k],q=p?p+"."+k:k,s=leaf(v);if(s!==null)out[q]=s;else if(v&&typeof v==="object"&&!Array.isArray(v)&&!(v instanceof Node))flat(v,q,out,d+1)}return out}
function sig(m){var n=0,t=Object.keys(m);for(var i=0;i<t.length;i++){var v=m[t[i]];n+=v&&typeof v==="object"?Object.keys(v).length:1}return t.length+":"+n}
var seen=new WeakMap(),sent={},links={};var st=window.__s3={i:0,n:paths.length,keys:0,posts:0,done:false,err:[]};
async function grab(path){var els=document.querySelectorAll("#app,[data-v-app]");for(var i=0;i<els.length;i++){var app=els[i].__vue_app__;if(!app||!app._context)continue;var sy=Object.getOwnPropertySymbols(app._context.provides);
for(var j=0;j<sy.length;j++){var pv=app._context.provides[sy[j]];if(!(pv&&pv.global&&typeof pv.global.getLocaleMessage==="function"))continue;var g=pv.global,loc=g.locale&&(g.locale.value||g.locale);var m=g.getLocaleMessage(typeof loc==="string"?loc:"en");var top=Object.keys(m).sort();if(!top.length)break;
var sg=sig(m);if(seen.get(g)===sg)break;seen.set(g,sg);var root=(els[i].id||String(els[i].className||"")).slice(0,60);var key=root+":"+top.slice(0,10).join(",");var was=sent[key]||(sent[key]={});var f=flat(m,"",{},0),nw={},c=0;for(var k in f)if(!(k in was)){was[k]=1;if(f[k]&&f[k]!=="[fn]"){nw[k]=f[k];c++}}
if(c){st.keys+=c;await fetch("http://127.0.0.1:8799/"+tag,{method:"POST",body:JSON.stringify({root:root,top:top,locale:loc,path:path,msgs:nw})});st.posts++}break}}
document.querySelectorAll('a[href*="/location/"]').forEach(function(a){try{links[new URL(a.href).pathname]=1}catch(e){}})}
(async function(){for(var p=0;p<paths.length;p++){st.i=p+1;try{await router.push(paths[p])}catch(e){}for(var q=0,last=0,quiet=0;q<8;q++){await sleep(q?1500:2500);var b4=st.keys;try{await grab(paths[p].replace(/location\/[A-Za-z0-9]+/,"location/~"))}catch(e){}quiet=st.keys===b4?quiet+1:0;var sub=[].some.call(document.querySelectorAll('[data-v-app]:not(#app)'),function(e){var a=e.__vue_app__;return a&&a.config.globalProperties.$i18n});if(q>=2&&quiet>=2&&sub)break}try{}catch(e){st.err.push(paths[p].slice(-30)+" "+String(e).slice(0,80))}}
try{await fetch("http://127.0.0.1:8799/links-"+tag,{method:"POST",body:JSON.stringify(Object.keys(links))})}catch(e){}st.done=true})();return"basladi "+paths.length})
