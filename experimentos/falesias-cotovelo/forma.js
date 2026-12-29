// A forma da falésia, em GLSL. H(x,y) = quanto o barro avança na direção da praia, em metros.
// Usada para assar as texturas: altura e máscaras (passo A), normal, oclusão e sombra (passo B).
export const RUIDO=`
uniform float semente;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+semente*.0137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float crista(float n){return 1.-abs(2.*n-1.);}
`;
export const FORMA=`
uniform float tempo;
const float MEIA=55.;
float xDe(float s){return MEIA*(.3*s+.7*s*s*s);}          // mais detalhe no centro
float dxDe(float s){return MEIA*(.3+2.1*s*s);}
float topo(float x){return 14.+.9*cos(x*.055-.2)+.8*(n2(vec2(x*.09,3.))-.5)+.35*(n2(vec2(x*.6,9.))-.5)+.12*(n2(vec2(x*3.1,5.))-.5);}
// onde a parede em pé termina e começa o barro escorrido
float pe(float x){return 5.1+6.2*(n2(vec2(x*.16+2.,17.))-.45)+3.*(n2(vec2(x*.42,21.))-.5)+.8*(n2(vec2(x*1.5,23.))-.5)+tempo*3.;}
float altura(vec2 p,out float barro,out float faixa){
  float x=p.x,y=p.y,b=pe(x),t=tempo;
  float w=n2(vec2(x*.35,y*.16))*1.1+n2(vec2(x*.9,y*.35))*.22;                // os sulcos ondulam ao descer
  float z=5.2*(n2(vec2(x*.05+7.,1.))-.5)+2.4*(n2(vec2(x*.17,4.))-.5)-t*3.4*(.6+.8*n2(vec2(x*.12,8.)));
  z+=(14.-y)*.07;
  float alto=smoothstep(b-.5,b+.9,y);
  // sulcos verticais: colunas largas, médias e o escorrido fino
  float abre=.42+1.25*t;
  float q=(n2(vec2(x*1.7,y*.9+12.))-.5)*.75;                                  // quebra os sulcos em pedaços
  float c1=crista(n2(vec2(x*.7+w+q*.3,y*.13+2.)));
  float c2=crista(n2(vec2(x*2.1+w*1.5+q,y*.42+5.)));
  float c3=crista(n2(vec2(x*5.2+w*1.6+q*2.,y*1.25+8.)));
  float c4=n2(vec2(x*12.+q*3.,y*4.2))-.5;
  float desce=smoothstep(14.5,8.,y);
  z+=alto*abre*((c1-.5)*(.55+.9*desce)+(c2*c2-.35)*(.34+.42*desce)+(c3*c3-.35)*.22+c4*.13);
  z+=(n2(vec2(x*1.4,y*1.1+70.))-.5)*.62+(n2(vec2(x*3.3,y*2.6))-.5)*.42+(n2(vec2(x*8.,y*6.5))-.5)*.20+(n2(vec2(x*17.,y*15.))-.5)*.085;            // torrões
  // faixa escura que sobra por cima do barro mole, com pontas pendentes
  float fim=b+1.7+1.5*(c2-.5)+.9*(c3-.5);
  faixa=smoothstep(fim-1.,fim+.1,y)*(1.-smoothstep(fim+1.2,fim+3.4,y));
  z+=(.75+.5*(c3-.5)+.5*(c2-.5))*faixa*(.4+1.1*n2(vec2(x*.7,31.)));
  // barro escorrido: leques com sulcos de chuva
  float d=max(b-y,0.),leque=crista(n2(vec2(x*.3+n2(vec2(x*.2,y*.2))*.8,y*.05+40.)));
  float g1=crista(n2(vec2(x*1.25+w*.8,y*.16+44.))),g2=crista(n2(vec2(x*3.6+w*1.4,y*.5+47.)));
  barro=smoothstep(-.3,.7,b-y);
  z+=pow(d,1.12)*(.5+.75*leque)*(.8+.45*t);
  z-=barro*(1.-g1)*(.25+1.9*t)*min(d*.45,1.1);
  z-=barro*(1.-g2)*(.26+.26*t);
  z+=barro*((crista(n2(vec2(x*.9+q,y*.8+90.)))-.5)*.6+(n2(vec2(x*2.2,y*2.+33.))-.5)*.5+(n2(vec2(x*5.5,y*5.+35.))-.5)*.26);
  z-=smoothstep(.5,0.,topo(x)-y)*.35;                                        // borda arredondada
  z+=smoothstep(.75,.45,topo(x)-y)*smoothstep(.0,.3,topo(x)-y)*.22;          // crosta que sobressai
  return z;}
float altura(vec2 p){float a,b;return altura(p,a,b);}
`;
