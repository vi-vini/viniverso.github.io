// Copiado do index.html do site (linhas de comLuz, vestir, carregaLuz, IOS e materialDe), sem mudar nada, para a escultura ter a mesma luz pré-calculada do visualizador.
function comLuz(THREE,m,lz,L,k=1){const C=THREE.ShaderChunk,a="iblIrradiance += getIBLIrradiance( geometryNormal );",b="radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );",c="clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );";
 if(!C.lights_fragment_maps.includes(a)||!C.lights_fragment_maps.includes(b))return m;
 const solo=!!lz.mpS,U={luzMapa:{value:lz.mp},luzMax:{value:L.max*k},luzCurva:{value:lz.cv},luzReflexo:{value:lz.rf},luzRMax:{value:L.rmax*1.6*k},luzMix:{value:1}};
 if(solo){Object.assign(U,{luzMapaS:{value:lz.mpS},luzMaxS:{value:L.maxSolo*k},luzCurvaS:{value:lz.cvS},luzReflexoS:{value:lz.rfS},luzRMaxS:{value:L.rmaxSolo*1.6*k}});m.defines=Object.assign({},m.defines,{LUZ_SOLO:""})}
 m.userData.luzU=U;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D luzMapa,luzCurva,luzReflexo;\nuniform float luzMax,luzRMax,luzMix;\n#ifdef LUZ_SOLO\nuniform sampler2D luzMapaS,luzCurvaS,luzReflexoS;\nuniform float luzMaxS,luzRMaxS;\n#endif")
   .replace("#include <lights_fragment_maps>","float luzOc=1.0;vec3 luzRef=vec3(0.0);\n"+C.lights_fragment_maps
    .replace(a,`{vec3 le=luzMax*texture2D(luzMapa,vAoMapUv).rgb;
#ifdef LUZ_SOLO
 le=mix(luzMaxS*texture2D(luzMapaS,vAoMapUv).rgb,le,luzMix);
#endif
 iblIrradiance+=le*envMapIntensity;}`)
    .replace(b,`{vec3 cv=texture2D(luzCurva,vAoMapUv).rgb*2.0-1.0;vec3 lr=luzRMax*texture2D(luzReflexo,vAoMapUv).rgb;
#ifdef LUZ_SOLO
 cv=mix(texture2D(luzCurvaS,vAoMapUv).rgb*2.0-1.0,cv,luzMix);lr=mix(luzRMaxS*texture2D(luzReflexoS,vAoMapUv).rgb,lr,luzMix);
#endif
 float vis=clamp(length(cv),0.0,1.0);
#ifdef USE_NORMALMAP_TANGENTSPACE
 vec3 bv=normalize(tbn*cv+1e-5);
#else
 vec3 bv=geometryNormal;
#endif
 vec3 rr=reflect(-geometryViewDir,geometryNormal);float cc=sqrt(1.0-vis),lb=0.12+0.5*material.roughness;
 luzOc=smoothstep(cc*0.5-lb,cc*0.5+lb,dot(rr,bv));luzRef=lr*envMapIntensity;
 radiance+=mix(luzRef,getIBLRadiance(geometryViewDir,geometryNormal,material.roughness),luzOc);}`)
    .replace(c,"clearcoatRadiance += mix(luzRef,getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ),luzOc);"))
   .replace("#include <aomap_fragment>","")};
 m.customProgramCacheKey=()=>"luz-bake-3"+(solo?"s":"");m.userData.luz=true;return m}
function vestir(THREE,root,nome){root.traverse(o=>{if(!o.isMesh)return;const src=o.material,m=materialDe(THREE,nome);if(!m)return;
 if(src.normalMap){m.normalMap=src.normalMap;m.normalScale.copy(src.normalScale)}if(src.aoMap){m.aoMap=src.aoMap;m.aoMapIntensity=1}
 if(src.map){m.map=src.map;m.color.set(0xffffff)}o.material=m})}
async function carregaLuz(THREE,cfg,leve){const tl=new THREE.TextureLoader(),L=cfg.luz,v=n=>leve&&L[n+"Leve"]||L[n];
 const so=!!L.mapaSolo,[mp,cv,rf,ch,mpS,cvS,rfS]=await Promise.all([tl.loadAsync(v("mapa")),tl.loadAsync(v("curva")),tl.loadAsync(v("reflexo")),tl.loadAsync(L.chao),so?tl.loadAsync(v("mapaSolo")):null,so?tl.loadAsync(v("curvaSolo")):null,so?tl.loadAsync(v("reflexoSolo")):null]);
 for(const t of [mp,cv,rf,mpS,cvS,rfS])if(t){t.flipY=false;t.anisotropy=4}mp.colorSpace=rf.colorSpace=THREE.SRGBColorSpace;if(so)mpS.colorSpace=rfS.colorSpace=THREE.SRGBColorSpace;return{mp,cv,rf,ch,mpS,cvS,rfS}}
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function materialDe(THREE,nome){if(IOS){const c={"pla-vermelho":[0xa60935,0,.38],"pla-cobre":[0xa8643a,.45,.4],"pla-creme":[0xd8c6a8,0,.5],"pla-bege":[0xc89770,0,.5]}[nome];if(c)return new THREE.MeshStandardMaterial({color:c[0],metalness:c[1],roughness:c[2]});return null}
 if(nome==="pla-vermelho")return new THREE.MeshPhysicalMaterial({color:0xa60935,metalness:0,roughness:.32,clearcoat:.15,clearcoatRoughness:.35});
 if(nome==="pla-cobre")return new THREE.MeshPhysicalMaterial({color:0xa8643a,metalness:.55,roughness:.38,clearcoat:.2,clearcoatRoughness:.35});
 if(nome==="pla-creme")return new THREE.MeshPhysicalMaterial({color:0xd8c6a8,metalness:0,roughness:.5});
 if(nome==="pla-bege")return new THREE.MeshPhysicalMaterial({color:0xc89770,metalness:0,roughness:.5});return null}
export {comLuz,vestir,carregaLuz,materialDe,IOS};
