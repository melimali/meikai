// Berry sayfalarını şifreyle kilitler.
// Düz (şifresiz) kaynaklar depoda DEĞİL, proje dosyalarında durur.
// Kullanım: BERRY_SIFRE='...' node scripts/berry-kilit.mjs <kaynak-klasörü> Berry
// Kaynak klasördeki her index.html, aynı göreli yola şifreli bir giriş sayfası olarak yazılır.
// Şifre: küçük harfe çevrilir (Türkçe), ı→i, boşluk ve noktalama atılır. Yani "Seni seviyorum" da açar.
import { webcrypto as crypto } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const [src, out] = process.argv.slice(2);
const pw = process.env.BERRY_SIFRE;
if (!src || !out || !pw) { console.error("BERRY_SIFRE='...' node scripts/berry-kilit.mjs <kaynak> <hedef>"); process.exit(1); }

const ITER = 310000;
const norm = (s) => s.normalize("NFC").toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/[^a-z0-9çğöşü]/g, "");
const b64 = (u) => Buffer.from(u).toString("base64");

async function lock(html) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(pw)), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(html)));
  return { s: b64(salt), v: b64(iv), c: b64(ct), n: ITER };
}

const gate = (d) => `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; frame-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="theme-color" content="#14030d">
<title>Berry</title>
<style>
:root{--v:#64113F;--r:#DE4D86;--c:#F29CA3;--p:#F7CACD;--b:#84E6F8;--n:#14030d;
  --serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:var(--n);color:#fff4f6;font:16px/1.5 var(--sans);overflow:hidden;-webkit-tap-highlight-color:transparent}
/* 3B BERRY koridoru */
.room{position:fixed;inset:0;perspective:300px;perspective-origin:50% 50%;overflow:hidden;
  background:radial-gradient(60% 45% at 50% 50%,#64113F 0%,#2a0820 45%,#14030d 80%)}
.spin{position:absolute;inset:0;transform-style:preserve-3d;animation:roll 16s ease-in-out infinite alternate}
@keyframes roll{0%{transform:rotateZ(-4deg)}100%{transform:rotateZ(4deg)}}
.pl{position:absolute;left:50%;top:50%;width:220vmax;height:120vmax;margin:-60vmax 0 0 -110vmax;display:flex;flex-direction:column;justify-content:space-between;transform-style:preserve-3d}
.pl.fl{transform:translateY(38vh) translateZ(-60vmax) rotateX(90deg)}
.pl.ce{transform:translateY(-38vh) translateZ(-60vmax) rotateX(-90deg)}
.pl.fl2{transform:translateY(22vh) translateZ(-60vmax) rotateX(90deg);opacity:.45}
.pl.ce2{transform:translateY(-22vh) translateZ(-60vmax) rotateX(-90deg);opacity:.45}
.pl.lw{width:120vmax;height:220vmax;margin:-110vmax 0 0 -60vmax;transform:translateX(-46vw) translateZ(-60vmax) rotateY(90deg);flex-direction:row}
.pl.rw{width:120vmax;height:220vmax;margin:-110vmax 0 0 -60vmax;transform:translateX(46vw) translateZ(-60vmax) rotateY(-90deg);flex-direction:row}
.row{white-space:nowrap;font:900 9vmax/1 var(--sans);letter-spacing:-.02em;display:flex;width:max-content;animation:mx var(--t,9s) linear infinite}
.row.rv{animation-direction:reverse}
.row span{padding:0 .25em}
.row.o{color:transparent;-webkit-text-stroke:2px var(--r)}
.row.f{color:var(--r)}
.row.b{color:transparent;-webkit-text-stroke:2px var(--b)}
.row.p{color:var(--p);opacity:.85}
.pl.lw .row,.pl.rw .row{writing-mode:vertical-rl;flex-direction:column;width:auto;height:max-content;animation-name:my}
@keyframes mx{to{transform:translateX(-50%)}}
@keyframes my{to{transform:translateY(-50%)}}
.fog{position:fixed;inset:0;pointer-events:none;background:radial-gradient(28% 22% at 50% 50%,#F7CACD55 0%,#DE4D8633 30%,transparent 70%),radial-gradient(120% 90% at 50% 50%,transparent 40%,#14030dcc 100%)}
.flash{position:fixed;inset:0;pointer-events:none;background:#F7CACD;opacity:0;animation:fl 1.2s 2.5s ease-out}
@keyframes fl{0%{opacity:0}8%{opacity:.75}100%{opacity:0}}
/* ortadaki büyük 3B yazı */
.hero{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;perspective:800px;transition:transform 1s cubic-bezier(.2,1,.3,1)}
.big::before{content:attr(data-t);position:absolute;inset:0;z-index:-1;-webkit-text-fill-color:#64113F;color:#64113F;background:none;
  text-shadow:0 1px 0 #DE4D86,0 2px 0 #c43a72,0 3px 0 #a3245f,0 4px 0 #8a1a55,0 6px 0 #64113F,0 18px 24px #000a,0 0 40px #DE4D8688}
.big span{position:relative;display:inline-block;background:linear-gradient(180deg,#fff 0%,var(--p) 35%,var(--c) 60%,var(--r) 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;padding-top:.1em;margin-top:-.1em}
.big{position:relative;font:900 clamp(4.4rem,25vw,12rem)/.9 var(--sans);letter-spacing:-.04em;transform-style:preserve-3d;
  color:var(--p);

  opacity:0;animation:zin 2.2s .4s cubic-bezier(.2,1.2,.3,1) forwards,wob 6s 2.6s ease-in-out infinite}
@keyframes zin{0%{opacity:0;transform:translateZ(-1400px) rotateY(-120deg) rotateX(30deg)}60%{opacity:1}100%{opacity:1;transform:none}}
@keyframes wob{0%,100%{transform:rotateY(-10deg) rotateX(6deg)}50%{transform:rotateY(10deg) rotateX(-4deg)}}
.tag{margin-top:10px;font:italic 1.15rem/1.3 var(--serif);color:var(--c);opacity:0;animation:up .9s 2.4s forwards}
@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
body.ask .hero{transform:translateY(-16vh) scale(.62)}
/* şifre */
#g{position:fixed;left:50%;bottom:max(9vh,calc(env(safe-area-inset-bottom) + 24px));width:min(calc(100% - 36px),340px);translate:-50% 0;text-align:center;
  padding:22px 18px 18px;border-radius:28px;background:linear-gradient(160deg,#ffffff1f,#ffffff08);border:1px solid #ffffff2e;
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 30px 70px -20px #000,0 0 60px -20px #DE4D86;
  opacity:0;transform:translateY(40px) scale(.9);pointer-events:none;transition:opacity .8s,transform .9s cubic-bezier(.2,1.3,.4,1)}
body.ask #g{opacity:1;transform:none;pointer-events:auto}
#g p{margin:0 0 14px;color:var(--p);font:italic 1.1rem/1.35 var(--serif)}
input{width:100%;min-height:52px;padding:12px 18px;border-radius:999px;border:1px solid #ffffff3a;background:#14030d88;color:#fff;font:inherit;font-size:17px;text-align:center;outline:none;letter-spacing:.1em}
input::placeholder{color:#F29CA3aa;letter-spacing:.05em}
input:focus{border-color:var(--b);box-shadow:0 0 0 4px #84E6F833}
button{margin-top:10px;width:100%;min-height:52px;border:0;border-radius:999px;font:700 1rem/1 var(--sans);letter-spacing:.06em;color:#fff;cursor:pointer;
  background:linear-gradient(90deg,var(--r),var(--v),var(--r));background-size:200% 100%;animation:sh 3s linear infinite;box-shadow:0 12px 30px -10px var(--r)}
@keyframes sh{to{background-position:-200% 0}}
button[disabled]{opacity:.6}
#e{min-height:1.4em;margin-top:10px;color:var(--c);font-size:.95rem}
.no{animation:s .4s}
@keyframes s{20%,60%{translate:-58% 0}40%,80%{translate:-42% 0}}
.skip{position:fixed;inset:0;z-index:0}
body.go .room,body.go .hero,body.go #g{transition:opacity .7s,transform .9s cubic-bezier(.7,0,.3,1)}
body.go .hero{transform:translateZ(0) scale(3);opacity:0}
body.go #g{opacity:0;transform:scale(.8)}
body.go .room{opacity:0;transform:scale(1.6)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}.big,.tag{opacity:1}}
</style>
</head>
<body>
<div class="room" aria-hidden="true"><div class="spin" id="spin"></div></div>
<div class="fog" aria-hidden="true"></div>
<div class="flash" aria-hidden="true"></div>
<div class="hero" aria-hidden="true"><div class="big" data-t="BERRY"><span>BERRY</span></div><div class="tag">sadece berrak için</div></div>
<form id="g" autocomplete="off">
  <p>şifreyi biliyorsun güzelim</p>
  <label for="k" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Şifre</label>
  <input id="k" type="password" placeholder="şifre" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go">
  <button id="o" type="submit">gir</button>
  <div id="e" role="status" aria-live="polite"></div>
</form>
<script>
(function(){
  "use strict";
  var D=${JSON.stringify(d)};
  var SK="berry-k";
  function u8(b){var s=atob(b),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
  function norm(s){return s.normalize("NFC").toLocaleLowerCase("tr-TR").replace(/ı/g,"i").replace(/[^a-z0-9çğöşü]/g,"")}
  function dec(pw){
    var enc=new TextEncoder();
    return crypto.subtle.importKey("raw",enc.encode(norm(pw)),"PBKDF2",false,["deriveKey"]).then(function(b){
      return crypto.subtle.deriveKey({name:"PBKDF2",salt:u8(D.s),iterations:D.n,hash:"SHA-256"},b,{name:"AES-GCM",length:256},false,["decrypt"]);
    }).then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:u8(D.v)},k,u8(D.c))}).then(function(buf){return new TextDecoder().decode(buf)});
  }
  function show(html,pw){
    try{sessionStorage.setItem(SK,pw)}catch(e){}
    document.open();document.write(html);document.close();
  }
  var saved=null;try{saved=sessionStorage.getItem(SK)}catch(x){}
  var framed=window.top!==window.self;
  if(saved){document.body.style.visibility="hidden";dec(saved).then(function(h){show(h,saved)}).catch(function(){document.body.style.visibility="";build();ask()});return}
  build();
  function build(){
    var sp=document.getElementById("spin"),W="BERRY",cls=["o","f","b","p"];
    ["fl","ce","fl2","ce2"].forEach(function(pl,pi){
      var d=document.createElement("div");d.className="pl "+pl;
      for(var r=0;r<5;r++){var row=document.createElement("div");row.className="row "+cls[(r+pi)%4]+(r%2?" rv":"");row.style.setProperty("--t",(7+((r*3+pi)%5)*1.6)+"s");
        var t="";for(var i=0;i<12;i++)t+="<span>"+W+"</span><span>✦</span>";row.innerHTML=t;d.appendChild(row)}
      sp.appendChild(d);
    });
  }
  var g=document.getElementById("g"),k=document.getElementById("k"),o=document.getElementById("o"),e=document.getElementById("e");
  var asked=false;
  function ask(){if(asked)return;asked=true;document.body.classList.add("ask");if(!framed)setTimeout(function(){k.focus({preventScroll:true})},600)}
  setTimeout(ask,framed?300:3300);
  document.addEventListener("pointerdown",function(ev){if(!ev.target.closest("form"))ask()});
  if(!window.crypto||!crypto.subtle){e.textContent="Bu tarayıcı sayfayı açamıyor, Safari ya da Chrome ile dene.";o.disabled=true;return}
  g.addEventListener("submit",function(ev){
    ev.preventDefault();if(!k.value)return;
    o.disabled=true;e.textContent="açılıyor…";var pw=k.value;
    dec(pw).then(function(h){k.blur();document.body.classList.add("go");setTimeout(function(){show(h,pw)},framed?0:750)})
    .catch(function(){o.disabled=false;e.textContent="olmadı bir daha dene 🙈";g.classList.remove("no");void g.offsetWidth;g.classList.add("no");k.select()});
  });
})();
</script>
</body>
</html>
`;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name === "index.html" ? [p] : [];
  });
}

for (const f of walk(src)) {
  const rel = path.relative(src, f);
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, gate(await lock(fs.readFileSync(f, "utf8"))));
  console.log("kilitlendi:", rel);
}
