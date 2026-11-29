// Testes de segurança e regressão do site (index.html). Rode na raiz do repositório:
//   npm i -D playwright@1 && npx playwright install chromium && node tests/seguranca.mjs
// Opcional, sem rede para o CDN: NPM_LOCAL=/caminho/node_modules (com three, three-gpu-pathtracer, three-mesh-bvh)
// Sai com código 1 se algo falhar. Não usa dados reais: o carrinho e as mensagens são de teste.
import http from "node:http";import fs from "node:fs";import path from "node:path";import {fileURLToPath,pathToFileURL} from "node:url";
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
let chromium;try{({chromium}=await import("playwright"))}catch{({chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||"playwright").href))}
const NPM=process.env.NPM_LOCAL||"";
const tipos={".js":"text/javascript",".html":"text/html; charset=utf-8",".json":"application/json",".jpg":"image/jpeg",".png":"image/png",".wasm":"application/wasm",".mp4":"video/mp4",".webp":"image/webp",".mp3":"audio/mpeg"};
const srv=http.createServer((q,s)=>{let p=decodeURIComponent(new URL(q.url,"http://x").pathname);if(p.endsWith("/"))p+="index.html";const f=path.join(R,p);
 if(!f.startsWith(R)){s.writeHead(403).end();return}
 fs.readFile(f,(e,b)=>{if(e){s.writeHead(404).end();return}s.writeHead(200,{"content-type":tipos[path.extname(f)]||"application/octet-stream"});s.end(b)})}).listen(0);
const URLB=`http://127.0.0.1:${srv.address().port}/`;
const b=await chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const c=await b.newContext({viewport:{width:1280,height:800}});
if(NPM)await c.route(/cdn\.jsdelivr\.net\/npm\//,r=>{const u=new URL(r.request().url());const m=u.pathname.match(/^\/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)$/);const f=m&&path.join(NPM,m[1],m[2]);
 f&&fs.existsSync(f)?r.fulfill({status:200,contentType:"text/javascript",body:fs.readFileSync(f)}):r.abort()});
await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
// registra violações de CSP e substitui window.open para ver o que seria aberto
await c.addInitScript(()=>{window.__csp=[];document.addEventListener("securitypolicyviolation",e=>window.__csp.push(e.violatedDirective+" "+e.blockedURI));
 window.__abertos=[];window.open=(u,a,f)=>{window.__abertos.push({u:String(u),a,f});return null}});
let falhas=0;const ok=(cond,msg)=>{console.log((cond?"  ok   ":"  FALHA ")+msg);if(!cond)falhas++};
async function pagina(){const p=await c.newPage();p.erros=[];p.on("pageerror",e=>p.erros.push(e.message));
 p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|fonts\.g/.test(m.text()))p.erros.push(m.text())});p.on("dialog",d=>{p.erros.push("diálogo: "+d.message());d.dismiss()});return p}
const csp=p=>p.evaluate(()=>window.__csp.filter(x=>!/fonts\.g/.test(x)));
const espera3d=p=>p.waitForFunction(()=>{const s=document.querySelector("#vstatus");return /triângulos/.test(document.body.innerText)&&(!s||!s.textContent.trim())},null,{timeout:240000}).catch(()=>{});

console.log("1. Entradas maliciosas");
for(const [nome,hash] of [["hash com <img onerror>","modelo-%3Cimg%20src%3Dx%20onerror%3D%22window.__x%3D1%22%3E"],["modelo-constructor","modelo-constructor"],["modelo-__proto__","modelo-__proto__"],
  ["imerso-toString","imerso-toString"],["galeria com <img onerror>","galeria-%3Cimg%20src%3Dx%20onerror%3D%22window.__x%3D1%22%3E"],["hash malformado","%E0%A4%A"]]){
 const p=await pagina();await p.goto(URLB);await p.evaluate(h=>{location.hash=h},hash);await p.waitForTimeout(1500);
 const x=await p.evaluate(()=>!!window.__x);ok(!x&&!p.erros.length,`${nome}: sem script injetado e sem erro${p.erros.length?" ("+p.erros[0].slice(0,80)+")":""}`);
 if(/constructor|__proto__/.test(hash))ok(/não existe/.test(await p.textContent("#vstatus").catch(()=>"")),`${nome}: mostra "modelo não existe"`);await p.close()}
for(const [nome,val] of [["quantidade com HTML",null],["item fora do catálogo",'{"produto-removido":3}'],["JSON que não é objeto","[1,2,3]"],["JSON inválido","{"]]){
 const p=await pagina();await p.goto(URLB);
 await p.evaluate(v=>{const id=document.querySelector("#grid [data-id]").dataset.id;localStorage.setItem("cart",v??JSON.stringify({[id]:'<img src=x onerror="window.__x=1">',"__proto__":2}))},val);
 await p.reload();await p.waitForTimeout(800);const r=await p.evaluate(()=>({x:!!window.__x,n:document.querySelector("#n").textContent}));
 ok(!r.x&&!p.erros.length&&/^\d+$/.test(r.n),`carrinho envenenado (${nome}): ignorado, contador "${r.n}"`);await p.close()}

console.log("2. Loja, contato e QR codes");
{const p=await pagina();await p.goto(URLB);await p.click("#grid [data-id]");await p.waitForTimeout(300);await p.fill("#who","Cliente Teste");await p.click("#send");
 const a=await p.evaluate(()=>window.__abertos.at(-1));ok(a&&a.u.startsWith("https://wa.me/")&&/noopener/.test(a.f||""),"pedido abre o WhatsApp em aba sem acesso a esta página");
 ok(a&&decodeURIComponent(a.u).includes("Cliente Teste"),"pedido leva o nome e os itens");
 await p.evaluate(()=>{document.querySelector("#close").click()});await p.goto(URLB+"#contato");await p.fill("#nm","Teste");await p.fill("#tx","Mensagem de teste");await p.evaluate(()=>document.querySelector("#msg").requestSubmit());
 const m=await p.evaluate(()=>window.__abertos.at(-1));ok(m&&m.u.startsWith("https://wa.me/")&&/noopener/.test(m.f||""),"contato abre o WhatsApp em aba sem acesso a esta página");
 await p.goto(URLB+"#qr-codes");await p.waitForTimeout(1500);ok(await p.locator("#qrlist .qrcard svg").count()>0,"QR codes gerados com a biblioteca do próprio site");
 const v=await csp(p);ok(!v.length&&!p.erros.length,"loja, contato e QR sem bloqueio de CSP e sem erro"+(v.length?" ("+v[0]+")":p.erros.length?" ("+p.erros[0].slice(0,90)+")":""));await p.close()}

console.log("3. Galeria, gameplay, visualizador, ray tracing e imersivo");
{const p=await pagina();await p.goto(URLB);const g=await p.evaluate(()=>document.querySelector("#grid .thumb").getAttribute("href"));await p.goto(URLB+g);await p.waitForTimeout(1500);
 await p.goto(URLB+"#gameplay");await p.waitForTimeout(1500);
 for(const id of (process.env.MODELOS||"leviathan,fury").split(",")){await p.goto(URLB+"#modelo-"+id);await espera3d(p);await p.waitForTimeout(2000);
  ok(/triângulos/.test(await p.textContent("#viewer")),`visualizador abre ${id}`);
  if(id===((process.env.MODELOS||"leviathan,fury").split(",")[0])&&await p.isVisible("#vrt")){await p.click("#vrt");await p.waitForTimeout(15000);await p.click("#vrt");await p.waitForTimeout(500)}}
 await p.goto(URLB+"#imerso-"+(process.env.MODELOS||"leviathan").split(",")[0]);await p.waitForTimeout(12000);
 const v=await csp(p);ok(!v.length,"nenhum bloqueio de CSP no 3D"+(v.length?" ("+[...new Set(v)].slice(0,3).join(" | ")+")":""));
 ok(!p.erros.length,"sem erro de script no 3D"+(p.erros.length?" ("+p.erros[0].slice(0,120)+")":""));await p.close()}
await b.close();srv.close();console.log(falhas?`\n${falhas} falha(s)`:"\nTudo certo");process.exit(falhas?1:0);
