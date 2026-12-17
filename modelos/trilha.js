// Trilhas sonoras originais feitas em código (Web Audio), sem arquivo de som: Lich, Chuveiro coração e Leviathan.
// A música começa ligada. Onde o navegador só deixa tocar depois de um toque (iPhone, também dentro do app do Claude), o primeiro toque em qualquer lugar da tela liga o som, inclusive com a chave do silencioso ligada; o botão ♪ (no menu ⋯) desliga e liga.
// Não mexe na câmera nem no enquadramento: só acrescenta o botão e o som.
(()=>{
const mf=m=>440*2**((m-69)/12),$=s=>document.querySelector(s);
const MAPA={"Leviathan":"leviata"}   // no site, só o Leviathan tem esta trilha (o coração tem a batida própria),META={lich:[4,1.65,.6,.38,1800],coracao:[3,1.29,.55,.35,2000],leviata:[5,.45,.55,.35,2000]};
const ALF={0:1,3:.5,6:1,8:1,11:.5,14:.5},GON={0:0,3:1,6:0,8:0,10:1,12:1};
const TR={
lich(X){const{A,M,R,D,env,osc,noise,node,mara}=X,E=.55,CH=[[50,53,57,64],[46,53,57,62],[50,55,58,62],[51,55,58,62]],RT=[38,34,31,27],MEL={0:81,3:77,6:76,12:74,16:82,19:81,22:77,28:74,32:79,35:82,38:86,44:82,48:75,51:79,54:82,58:75,60:74};
function setup(t){const f=A.createBiquadFilter(),lf=A.createGain(),dg=A.createGain(),sg=A.createGain();f.frequency.value=320;f.Q.value=4;lf.gain.value=160;dg.gain.value=.2;sg.gain.value=.22;
osc(t,.05,'sine',lf);lf.connect(f.frequency);f.connect(dg);node(dg,M,R);sg.connect(M);[[38,-7],[38,6],[45,3]].forEach(([m,d])=>osc(t,mf(m),'sawtooth',f).detune.value=d);osc(t,mf(26),'sine',sg)}
function pad(t,ch){const u=16*E,f=A.createBiquadFilter(),e=env(t,2.5,u-2.5,3.5,.07);f.frequency.value=900;f.connect(e);node(e,M,R);ch.forEach(m=>[-9,9].forEach(d=>osc(t,mf(m),'triangle',f,t+u+3.6).detune.value=d))}
function bell(t,m){const fr=mf(m),e=env(t,.004,0,3.5,.12),mg=A.createGain(),c=osc(t,fr,'sine',e,t+4);mg.gain.setValueAtTime(fr*2.2,t);mg.gain.exponentialRampToValueAtTime(1,t+1.2);osc(t,fr*3.5,'sine',mg,t+4);mg.connect(c.frequency);node(e,M,R,D)}
function toll(t,m){const fr=mf(m),e=env(t,.01,0,2.8,.35),o=osc(t,fr,'sine',e,t+3);o.frequency.setValueAtTime(fr*2,t);o.frequency.exponentialRampToValueAtTime(fr,t+.25);node(e,M,R)}
function breath(t){const s=noise(t,2),f=A.createBiquadFilter(),e=env(t,.9,0,1.1,.05);f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(1400,t+1);f.frequency.exponentialRampToValueAtTime(250,t+2);s.connect(f).connect(e);node(e,M,R)}
function play(s,t,lp){const m=MEL[s];if(s%16==0){pad(t,CH[s/16]);toll(t,RT[s/16])}if(s%16==8)breath(t);if(m&&(!lp||Math.random()<.85))bell(t,lp%2&&s>31?m-12:m);
const V=lp?{a:.38,c:.022,k:.02,g:.045,gh:620,gl:410}:{a:.38};mara(t,(s%8)*2,V);mara(t+E/2,(s%8)*2+1,V)}
return{E,N:64,setup,play}},
coracao(X){const{A,M,R,D,env,osc,noise,node,mara}=X,E=.43,CH=[[53,57,60,64],[52,57,60,64],[50,57,60,65],[52,55,60,62]],RT=[41,45,38,36],MEL={0:69,3:72,6:76,10:74,16:72,19:76,22:79,26:76,32:77,35:76,38:74,42:72,48:74,51:72,54:67,58:69,61:72};
function beat(t,f,p){const e=env(t,.004,0,.3,p),o=osc(t,f*2.3,'sine',e,t+.4),n=noise(t,.12),lp=A.createBiquadFilter(),ne=env(t,.002,0,.08,p*.6);o.frequency.exponentialRampToValueAtTime(f,t+.07);lp.frequency.value=320;n.connect(lp).connect(ne);node(e,M,R);ne.connect(M)}
function flow(t){const n=noise(t,.9),f=A.createBiquadFilter(),e=env(t,.25,0,.6,.03);f.type='bandpass';f.Q.value=1;f.frequency.setValueAtTime(520,t);f.frequency.exponentialRampToValueAtTime(220,t+.8);n.connect(f).connect(e);node(e,M,R)}
function pad(t,ch){const u=16*E,f=A.createBiquadFilter(),e=env(t,2,u-2,3,.045);f.frequency.value=1100;f.connect(e);node(e,M,R);ch.forEach(m=>[-7,7].forEach(d=>osc(t,mf(m),'sawtooth',f,t+u+3.2).detune.value=d))}
function bass(t,m){const u=16*E,f=A.createBiquadFilter(),e=env(t,.05,u-.6,.8,.13);f.frequency.value=420;osc(t,mf(m),'triangle',f,t+u+1);f.connect(e);e.connect(M)}
function keys(t,m){const fr=mf(m),e=env(t,.005,0,2.2,.11),mg=A.createGain(),c=osc(t,fr,'sine',e,t+2.6);mg.gain.setValueAtTime(fr*1.2,t);mg.gain.exponentialRampToValueAtTime(fr*.08,t+1);osc(t,fr,'sine',mg,t+2.6);mg.connect(c.frequency);node(e,M,R,D)}
function play(s,t,lp){const c=s>>4,m=MEL[s];if(s%16==0){pad(t,CH[c]);bass(t,RT[c])}if(s%2==0){beat(t,70,.55);beat(t+.22,80,.35);flow(t+.1)}
if(m&&(!lp||Math.random()<.9))keys(t,lp%2&&s>31?m+12:m);const V=lp?{a:.32,c:.03,k:.03,g:.045,gh:900,gl:600}:{a:.3,k:.03};mara(t,(s%8)*2,V);mara(t+E/2,(s%8)*2+1,V)}
return{E,N:64,play}},
leviata(X){const{A,M,R,D,env,osc,noise,node,mara}=X,E=.15,N=128,CH=[[52,55,59,66],[48,55,59,64],[57,59,60,64],[50,54,57,59]],RT=[40,36,45,38],AR=[0,1,2,3,2,1,3,2];
function setup(t){const s=noise(t),f=A.createBiquadFilter(),wg=A.createGain(),la=A.createGain(),lf=A.createGain();s.loop=true;f.frequency.value=650;wg.gain.value=.07;la.gain.value=.055;lf.gain.value=320;
osc(t,.09,'sine',la);la.connect(wg.gain);osc(t,.055,'sine',lf);lf.connect(f.frequency);s.connect(f).connect(wg);node(wg,M,R)}
function pad(t,ch){const u=32*E,f=A.createBiquadFilter(),e=env(t,1.5,u-1.5,2.5,.04);f.frequency.setValueAtTime(400,t);f.frequency.linearRampToValueAtTime(900,t+u);f.connect(e);node(e,M,R);ch.forEach(m=>[-10,10].forEach(d=>osc(t,mf(m),'sawtooth',f,t+u+2.7).detune.value=d))}
function arp(t,m,v,br){const e=env(t,.003,0,.35,.05*v),f=A.createBiquadFilter();f.Q.value=7;f.frequency.setValueAtTime(br,t);f.frequency.exponentialRampToValueAtTime(260,t+.3);osc(t,mf(m),'sawtooth',f,t+.5);f.connect(e);node(e,M,R,D)}
function bass(t,m){const e=env(t,.01,0,.45,.13),f=A.createBiquadFilter();f.frequency.value=380;osc(t,mf(m),'square',f,t+.6);f.connect(e);e.connect(M)}
function whale(t,a,b,c){const e=env(t,.8,1.4,1.6,.07),o=osc(t,mf(a),'sine',e,t+4),vb=A.createGain();vb.gain.value=5;osc(t,5,'sine',vb,t+4);vb.connect(o.frequency);o.frequency.linearRampToValueAtTime(mf(b),t+1.3);o.frequency.linearRampToValueAtTime(mf(c),t+3);e.connect(R);e.connect(M)}
function ping(t){const e=env(t,.002,0,.7,.05);osc(t,1250,'sine',e,t+.8);node(e,M,R,D)}
function play(s,t,lp){const c=s>>5,ch=CH[c];if(s%32==0)pad(t,ch);if(s%4==0)bass(t,RT[c]);
if(lp%2||s%2==0)arp(t,ch[AR[(lp%2?s:s>>1)%8]%4]+(s%16<8?12:24),s%4==0?1:.6,900+1500*(.5-.5*Math.cos(Math.PI*2*s/N)));
if(s==16||s==80)ping(t);if(s==40)whale(t,69,64,67);if(s==104&&lp%2)whale(t,72,67,62);mara(t,s%16,lp?{a:.26,c:.02,k:.035,g:.032,gh:1300,gl:880}:{a:.26,k:.035})}
return{E,N,setup,play}}};

let A,OUT,au,cur=null,nome=null,quer=true,vol=.6;
function motor(n){const[rv,dt,wg,fg,lc]=META[n],sr=A.sampleRate,t0=A.currentTime,keep=[],M=A.createGain();M.gain.setValueAtTime(0,t0);M.gain.linearRampToValueAtTime(1,t0+3);M.connect(OUT);
const node=(o,...to)=>to.forEach(x=>o.connect(x));
const env=(t,a,h,r,p)=>{const e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(p,t+a);e.gain.setValueAtTime(p,t+a+h);e.gain.exponentialRampToValueAtTime(1e-4,t+a+h+r);return e};
const osc=(t,f,ty,to,end)=>{const o=A.createOscillator();o.type=ty;o.frequency.value=f;o.connect(to);o.start(t);if(end)o.stop(end);else keep.push(o);return o};
const L=sr*rv,ir=A.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
const R=A.createConvolver();R.buffer=ir;const rw=A.createGain();rw.gain.value=wg;R.connect(rw).connect(M);
const D=A.createDelay(3);D.delayTime.value=dt;const fb=A.createGain(),lpf=A.createBiquadFilter();fb.gain.value=fg;lpf.frequency.value=lc;D.connect(lpf).connect(fb).connect(D);node(lpf,M,R);
const nb=A.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
const noise=(t,u)=>{const s=A.createBufferSource();s.buffer=nb;s.start(t);if(u)s.stop(t+u);else keep.push(s);return s};
const nz=(t,ty,f,q,d,p)=>{const n=noise(t,d+.05),b=A.createBiquadFilter(),e=env(t,.001,0,d,p);b.type=ty;b.frequency.value=f;b.Q.value=q;n.connect(b).connect(e);e.connect(M)};
const mara=(t,i,V)=>{const a=ALF[i],g=GON[i];
if(a&&V.a){const e=env(t,.002,0,a>.6?.5:.14,V.a*a),o=osc(t,125,'sine',e,t+.6);o.frequency.exponentialRampToValueAtTime(55,t+.12);node(e,M,R);nz(t,'lowpass',900,1,.04,V.a*a*.3)}
if(V.c)nz(t,'bandpass',2600,.8,.06,V.c*(i in ALF||i==10||i==12?1:.4));
if(V.k&&i%2==0)nz(t,'highpass',6500,.7,.05,V.k*(i%4==2?1:.5));
if(g!=null&&V.g){const f=g?V.gh:V.gl,e=env(t,.001,0,.35,V.g),b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=4;[1,1.47].forEach(r=>osc(t,f*r,'square',b,t+.4));b.connect(e);node(e,M,R)}};
const tr=TR[n]({A,M,R,D,env,osc,noise,node,mara});if(tr.setup)tr.setup(t0);
let step=0,loop=0,nt=t0+.1,vivo=true;
const tick=()=>{if(!vivo||A.state!='running')return;if(nt<A.currentTime)nt=A.currentTime+.05;while(nt<A.currentTime+1.5){tr.play(step%tr.N,nt,loop);if(++step%tr.N==0)loop++;nt+=tr.E}};
const iv=setInterval(tick,100);tick();
return{tick,para(){vivo=false;clearInterval(iv);const t=A.currentTime;M.gain.cancelScheduledValues(t);M.gain.setValueAtTime(M.gain.value,t);M.gain.linearRampToValueAtTime(0,t+.4);
setTimeout(()=>{keep.forEach(o=>{try{o.stop()}catch(e){}});M.disconnect()},700)}}}

const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function silencio(){const n=4000,b=new Uint8Array(44+n*2),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
w(0,'RIFF');v.setUint32(4,36+n*2,1);w(8,'WAVEfmt ');v.setUint32(16,16,1);v.setUint16(20,1,1);v.setUint16(22,1,1);v.setUint32(24,8000,1);v.setUint32(28,16000,1);v.setUint16(32,2,1);v.setUint16(34,16,1);w(36,'data');v.setUint32(40,n*2,1);
for(let i=0;i<n;i++)v.setInt16(44+i*2,i%2?1:-1,1);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}   // blob: (a política de segurança do site aceita blob: em mídia, não data:)
// toca um som mudo em loop num elemento <audio>: no iPhone isso põe a página como "mídia", e o som sai mesmo com a chave do silencioso ligada
function unlock(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}
if(!au){au=new Audio();au.loop=true;au.preload='auto';au.setAttribute('playsinline','');au.src=silencio()}
try{const p=au.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
// no iPhone, tocar um trecho vazio dentro do toque é o que de fato libera o Web Audio
function cutuca(){try{const b=A.createBuffer(1,1,A.sampleRate),s=A.createBufferSource();s.buffer=b;s.connect(A.destination);s.start(0)}catch(e){}}
function novoA(){A=new(window.AudioContext||window.webkitAudioContext)();OUT=A.createGain();OUT.gain.value=vol;const k=A.createDynamicsCompressor();OUT.connect(k).connect(A.destination);
A.onstatechange=()=>{confereSom();if(cur&&A.state==='running')cur.tick()}}
// g = chamado dentro de um toque. No iPhone o áudio só nasce dentro de um toque: antes disso a música fica armada e a dica aparece.
function liga(g){if(!nome||cur)return;if(!A&&IOS&&!g){ui();return}try{unlock();if(!A)novoA();cutuca();const p=A.resume();cur=motor(nome);setTimeout(confereSom,800);if(p&&p.then)p.then(()=>cur&&cur.tick()).catch(()=>{});if(window.batidaPara)batidaPara()}catch(e){cur=null}ui()}
function para(){if(cur){cur.para();cur=null}if(au)au.pause();ui()}
window.trilhaTocando=()=>!!cur;window.trilhaDesbloqueia=()=>{if(!A)unlock();else{unlock();A.resume()}};
window.trilhaPara=()=>{if(!cur)return false;quer=false;para();return true};

const host=$("#viewer"),btn=document.createElement("button"),pn=document.createElement("div"),st=document.createElement("style");
st.textContent='#vmus{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:calc(64px + env(safe-area-inset-top,0px));z-index:6;min-width:44px;min-height:44px;padding:0 12px;background:transparent;border:1px solid color-mix(in srgb,var(--ink,#fff) 40%,transparent);color:var(--ink,#fff);font:700 18px/1 var(--wide,sans-serif);border-radius:0;cursor:pointer;opacity:.55}#vmus:hover,#vmus:focus-visible{opacity:1}#vmus[aria-pressed="true"]{opacity:1;background:var(--sun,#fa0);color:var(--dark,#111);border-color:var(--sun,#fa0)}#vmusp{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:calc(116px + env(safe-area-inset-top,0px));z-index:6;width:min(240px,calc(100% - 24px));padding:12px;background:var(--dark,#111);border:2px solid var(--ink,#fff);color:var(--ink,#fff);font:14px/1.4 var(--wide,sans-serif)}#vmusp label{display:block}#vmusp input{width:100%;height:44px;accent-color:var(--sun,#fa0)}#viewer.ocioso #vmus,#viewer.ocioso #vmusp{opacity:0;pointer-events:none}';
document.head.append(st);
btn.id="vmus";btn.type="button";btn.textContent="♪";btn.hidden=true;btn.setAttribute("aria-label","Ligar música");btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-controls","vmusp");
pn.id="vmusp";pn.hidden=true;pn.innerHTML='<label for="vmusv">Volume da música</label><input id="vmusv" type="range" min="0" max="1" step="0.01" value="'+vol+'">';
host.append(btn,pn);const iv=pn.querySelector("#vmusv");
function confereSom(){const d=document.getElementById("vsomdica");if(d)d.hidden=!(quer&&nome&&(!cur||!A||A.state!=="running"))}
function ui(){confereSom();btn.setAttribute("aria-pressed",String(!!cur));btn.setAttribute("aria-label",cur?"Desligar música":"Ligar música");pn.hidden=!cur||btn.hidden}
btn.onclick=()=>{if(cur){quer=false;para()}else{quer=true;liga(true)}};
iv.oninput=()=>{vol=+iv.value;if(OUT)OUT.gain.setTargetAtTime(vol,A.currentTime,.05)};
document.addEventListener("visibilitychange",()=>{if(!A)return;if(document.hidden){if(cur)A.suspend()}else if(cur){unlock();A.resume()}});
const im=$("#imerso"),vt=$("#vt");
function confere(){const ativo=!host.hidden||(im&&!im.hidden),n=ativo?MAPA[(vt.textContent||"").trim()]||null:null;btn.hidden=!n;if(!n)pn.hidden=true;
if(n!==nome){para();nome=n;if(n&&quer)liga()}ui()}
const mo=new MutationObserver(confere);mo.observe(vt,{childList:true,characterData:true,subtree:true});mo.observe(host,{attributes:true,attributeFilter:["hidden"]});if(im)mo.observe(im,{attributes:true,attributeFilter:["hidden"]});
confere();ui();
// primeiro toque (ou tecla) em qualquer lugar: destrava o áudio do navegador e a música, que já estava armada, começa
// (touchend, pointerup, click e tecla contam como toque para o navegador; pointerdown não conta no iPhone)
const gesto=()=>{if(!quer||!nome)return;if(!cur){liga(true);return}if(A.state!=="running"){unlock();cutuca();A.resume().then(()=>{if(cur)cur.tick();confereSom()}).catch(()=>{})}};
["touchend","pointerup","click","keydown"].forEach(t=>addEventListener(t,gesto,true));
})();
