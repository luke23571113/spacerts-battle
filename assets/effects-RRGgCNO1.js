import{$ as e,Bt as t,D as n,E as r,L as i,O as a,St as o,f as s,i as c,m as l,n as u,o as d,pt as f,st as p,x as m,y as h}from"./thing-C3pz4ihH.js";import{r as g}from"./ships-64rPRpfZ.js";var _={drawCalls:8,shots:16384,beams:512,missiles:1024,missileTrailPoints:8,shields:256,sparks:4096,blasts:512,engineTrails:512},v={hitSparks:1,missileDown:1,beamLight:2,shieldFlare:2,missileHit:3,shieldCollapse:4,sectionDestroyed:5,shipDestroyed:6,shipSplit:7};function y(e){return e.kind===`laser`?Math.log10(1+e.beamStrength):0}function b(e){return .18+.1*e}function x(e){return .3+.35*e}function S(e,t,n){return e.time+(t.time-e.time)*n}function C(e,t){for(let n=0;n<e.high;n++)if(e.id[n]===t&&e.alive[n]===1)return n;return-1}function w(e,t,n,r){return C(t[n],r)===-1?C(e[n],r)===-1?void 0:e:t}function T(e){let t=new Float32Array(6);return e.loadouts.forEach((e,n)=>{new l(e.colour).toArray(t,n*3)}),t}var E=class{capacity;alive;born;life;importance;live=0;skipped=0;cursor=0;constructor(e){this.capacity=e,this.alive=new Uint8Array(e),this.born=new Float32Array(e),this.life=new Float32Array(e),this.importance=new Uint8Array(e)}claim(e,t,n){let r=-1;if(this.live<this.capacity){for(r=this.cursor;this.alive[r]===1;)r=r+1===this.capacity?0:r+1;this.cursor=r+1===this.capacity?0:r+1,this.live++}else{this.skipped++;let t=e;for(let e=0;e<this.capacity;e++){let n=this.importance[e],i=r!==-1&&this.born[e]<this.born[r];(n<t||n===t&&i)&&(t=n,r=e)}if(r===-1)return-1}return this.alive[r]=1,this.born[r]=t,this.life[r]=n,this.importance[r]=e,r}age(e,t){let n=Math.max(0,t-this.born[e])/this.life[e];return n>=1?(this.alive[e]=0,this.live--,1):n}retire(e){for(let t=0;t<this.capacity;t++)this.alive[t]===1&&e-this.born[t]>=this.life[t]&&(this.alive[t]=0,this.live--)}clear(){this.alive.fill(0),this.live=0,this.cursor=0}},D=new p,O=class{mesh;capacity;count=0;attributes=[];uploads=[];constructor(e,t,r,o,s){this.capacity=t;let c=new a;c.index=r.index,c.setAttribute(`position`,r.getAttribute(`position`));for(let e of o){let t=new n(e.array,4);t.setUsage(h),c.setAttribute(e.name,t),this.attributes.push(t),this.uploads.push({start:0,count:0})}c.instanceCount=0,this.mesh=new i(c,s),this.mesh.name=e,this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.onBeforeRender=e=>{let t=s.uniforms.uViewportHeight;t!==void 0&&(t.value=e.getDrawingBufferSize(D).y)}}commit(){if(this.mesh.geometry.instanceCount=this.count,this.mesh.visible=this.count>0,this.count!==0)for(let e=0;e<this.attributes.length;e++){let t=this.attributes[e],n=this.uploads[e];n.count=this.count*4,t.updateRanges.length=0,t.updateRanges.push(n),t.needsUpdate=!0}}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}};function k(t,n,r,i=0){return new e({uniforms:t,vertexShader:n,fragmentShader:r,side:i,blending:2,transparent:!0,depthWrite:!1})}function A(e,t){let n=new s;return n.setAttribute(`position`,new m([e,-1,0,t,-1,0,t,1,0,e,1,0],3)),n.setIndex([0,1,2,0,2,3]),n}var j=`
attribute vec4 aStart;
attribute vec4 aEnd;
attribute vec4 aColour;
uniform float uTaper;
uniform float uMinPixels;
uniform float uFarBrightness;
uniform float uViewportHeight;
varying vec3 vAt;
varying vec4 vColour;

void main() {
  vec3 from = (modelViewMatrix * vec4(aStart.xyz, 1.0)).xyz;
  vec3 to = (modelViewMatrix * vec4(aEnd.xyz, 1.0)).xyz;
  vec3 line = to - from;
  float lineLength = length(line);
  vec3 along = lineLength > 1e-5 ? line / lineLength : vec3(1.0, 0.0, 0.0);
  vec3 middle = mix(from, to, position.x);
  vec3 across = cross(along, normalize(middle));
  float acrossLength = length(across);
  across = acrossLength > 1e-4 ? across / acrossLength : vec3(0.0, 1.0, 0.0);
  float onePixel = 2.0 * abs(middle.z) / (projectionMatrix[1][1] * uViewportHeight);
  float pixelFloor = uMinPixels * onePixel;
  float halfWidth = max(aStart.w * mix(1.0, uTaper, position.x), pixelFloor);
  float spreadOverTheFloor = sqrt(min(1.0, aStart.w / max(pixelFloor, 1e-6)));
  vec3 corner = middle + across * position.y * halfWidth + along * (position.x * 2.0 - 1.0) * halfWidth;
  float widths = lineLength / halfWidth;
  vAt = vec3(position.x * (widths + 2.0) - 1.0, position.y, widths);
  vColour = vec4(aColour.rgb, aColour.a * max(uFarBrightness, spreadOverTheFloor));
  gl_Position = projectionMatrix * vec4(corner, 1.0);
}
`,M=`
uniform float uFade;
uniform float uHeat;
varying vec3 vAt;
varying vec4 vColour;

void main() {
  float pastTheEnds = vAt.x < 0.0 ? vAt.x : max(0.0, vAt.x - vAt.z);
  float fromTheLine = length(vec2(pastTheEnds, vAt.y));
  float glow = pow(max(0.0, 1.0 - fromTheLine), 2.0);
  float core = 1.0 - smoothstep(0.35, 0.8, fromTheLine);
  float alongTheLine = clamp(vAt.x / max(vAt.z, 1e-4), 0.0, 1.0);
  float kept = mix(1.0, pow(1.0 - alongTheLine, 1.5), uFade);
  gl_FragColor = vec4((vColour.rgb * glow + vec3(core * uHeat)) * vColour.a * kept, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,N=class extends O{start;end;colour;constructor(e,t,n){let r=new Float32Array(t*4),i=new Float32Array(t*4),a=new Float32Array(t*4);super(e,t,A(0,1),[{name:`aStart`,array:r},{name:`aEnd`,array:i},{name:`aColour`,array:a}],k({uFade:{value:n.fade},uTaper:{value:n.taper},uHeat:{value:n.heat},uMinPixels:{value:n.minPixels},uFarBrightness:{value:n.farBrightness},uViewportHeight:{value:900}},j,M)),this.start=r,this.end=i,this.colour=a}put(e,t,n,r,i,a,o,s,c,l,u){if(this.count>=this.capacity)return!1;let d=this.count++*4;return this.start[d]=e,this.start[d+1]=t,this.start[d+2]=n,this.start[d+3]=o,this.end[d]=r,this.end[d+1]=i,this.end[d+2]=a,this.end[d+3]=0,this.colour[d]=s,this.colour[d+1]=c,this.colour[d+2]=l,this.colour[d+3]=u,!0}};function P(){let e=_.beams,t=new N(`effects:beams`,e,{fade:0,taper:1,heat:.25,minPixels:1.5,farBrightness:.6}),n=new E(e),r=new Float32Array(e),i=new Float32Array(e),a=new Float32Array(e),o=new Float32Array(e),s=new Float32Array(e),c=new Float32Array(e),l=new Float32Array(e),u=new Uint8Array(e),d={drawn:0,skipped:0},p=new Float32Array(6),m=new Float32Array,h=-1/0;return{name:`beams`,stats:d,start(e,n){p=T(n),m=Float32Array.from(n.weapons,y),e.add(t.mesh)},frame(g,_,v,y){let C=S(g,_,v);C<h&&n.clear(),h=C,n.retire(C),n.skipped=0;for(let e=0;e<y.count;e++){let t=m[y.weapon[e]]??0;if(y.type[e]!==f.shotFired||t===0)continue;let d=n.claim(Math.ceil(t),y.time[e],b(t));d!==-1&&(r[d]=y.x[e],i[d]=y.y[e],a[d]=y.z[e],o[d]=y.toX[e],s[d]=y.toY[e],c[d]=y.toZ[e],l[d]=x(t),u[d]=y.fleet[e])}t.count=0;for(let d=0;d<e;d++){if(n.alive[d]!==1)continue;let e=n.age(d,C);if(e>=1)continue;let f=1-e,m=u[d]*3;t.put(r[d],i[d],a[d],o[d],s[d],c[d],l[d]*(.5+.5*f),p[m],p[m+1],p[m+2],1.7*f*f)}t.commit(),d.drawn=t.count,d.skipped=n.skipped},dispose(){t.dispose()}}}var F=.12,I=.5;function L(e){return Math.max(...e.sections.map(e=>e.place.z+e.size.z/2))-Math.min(...e.sections.map(e=>e.place.z-e.size.z/2))}function ee(e){let t=new Uint16Array(e.classes.length+1),n=[],r=Math.max(...e.classes.map(L));return e.classes.forEach((e,i)=>{let a=L(e),o=a*(F+I*a/r);e.sections.forEach((t,r)=>{if(t.role===`engines`)for(let t of g(e,r))n.push(t.x,t.y,t.exitZ,.8*t.radius,o)}),t[i+1]=n.length/5}),{first:t,nozzles:Float32Array.from(n)}}function te(){let e=new N(`effects:engine-trails`,_.engineTrails,{fade:1,taper:.2,heat:.3,minPixels:1,farBrightness:1}),t={drawn:0,skipped:0},n=new Float32Array(6),r=new Uint16Array(1),i=new Float32Array;return{name:`engine-trails`,stats:t,start(t,a){n=T(a),{first:r,nozzles:i}=ee(a),t.add(e.mesh)},frame(a,o,s){let c=o.ships,l=a.ships,d=0;e.count=0;for(let t=0;t<c.high;t++){let a=c.thrust[t];if(c.alive[t]!==1||c.enginesWorking[t]!==1||a<=0)continue;let o=c.posX[t],f=c.posY[t],p=c.posZ[t];u(l,c,t)&&(o=l.posX[t]+(o-l.posX[t])*s,f=l.posY[t]+(f-l.posY[t])*s,p=l.posZ[t]+(p-l.posZ[t])*s);let m=c.heading[t],h=Math.sin(m),g=Math.cos(m),_=c.fleet[t]*3,v=c.classCode[t],y=r[v+1]??0;for(let t=r[v]??0;t<y;t++){let r=t*5,s=i[r],c=i[r+2],l=o+s*g+c*h,u=f+i[r+1],m=p+c*g-s*h,v=a*i[r+4];d++,e.put(l,u,m,l-h*v,u,m-g*v,i[r+3],n[_],n[_+1],n[_+2],.45+.55*a)}}e.commit(),t.drawn=e.count,t.skipped=d-e.count},dispose(){e.dispose()}}}function ne(e){let t=new Float32Array(e.classes.length*3),n=new Float32Array(e.classes.length);return e.classes.forEach((e,r)=>{for(let n of e.sections)t[r*3]=Math.max(t[r*3],Math.abs(n.place.x)+n.size.x/2),t[r*3+1]=Math.max(t[r*3+1],Math.abs(n.place.y)+n.size.y/2),t[r*3+2]=Math.max(t[r*3+2],Math.abs(n.place.z)+n.size.z/2);n[r]=2*Math.max(t[r*3],t[r*3+1],t[r*3+2])}),{reach:t,span:n}}var re=`
attribute vec4 aCentre;
attribute vec4 aColour;
attribute vec4 aShape;
varying vec2 vAt;
varying vec4 vColour;
varying float vShape;

void main() {
  vec3 centre = (modelViewMatrix * vec4(aCentre.xyz, 1.0)).xyz;
  vAt = position.xy;
  vColour = aColour;
  vShape = aShape.x;
  vec3 towardTheEye = -normalize(centre) * min(aShape.y, 0.9 * length(centre));
  gl_Position = projectionMatrix * vec4(centre + towardTheEye + vec3(position.xy * aCentre.w, 0.0), 1.0);
}
`,ie=`
varying vec2 vAt;
varying vec4 vColour;
varying float vShape;

void main() {
  float fromCentre = length(vAt);
  float ball = 0.7 * pow(max(0.0, 1.0 - fromCentre), 5.0);
  float heart = 1.0 - smoothstep(0.0, 0.3, fromCentre);
  float soft = pow(max(0.0, 1.0 - fromCentre), 2.0);
  vec3 fireball = vColour.rgb * ball + vec3(1.0, 0.94, 0.8) * heart * 1.2;
  vec3 shape = vShape < 0.5 ? fireball : (vColour.rgb + vec3(0.25) * soft) * soft;
  gl_FragColor = vec4(shape * vColour.a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,ae=class extends O{centre;colour;shape;constructor(e,t){let n=new Float32Array(t*4),r=new Float32Array(t*4),i=new Float32Array(t*4);super(e,t,A(-1,1),[{name:`aCentre`,array:n},{name:`aColour`,array:r},{name:`aShape`,array:i}],k({},re,ie)),this.centre=n,this.colour=r,this.shape=i}put(e,t,n,r,i,a,o,s,c,l){if(this.count>=this.capacity)return!1;let u=this.count++*4;return this.centre[u]=e,this.centre[u+1]=t,this.centre[u+2]=n,this.centre[u+3]=r,this.colour[u]=o,this.colour[u+1]=s,this.colour[u+2]=c,this.colour[u+3]=l,this.shape[u]=i,this.shape[u+1]=a,!0}},oe=0,se=[1,.62,.22],ce=.05,le=30,R=1024,ue=1,de=.2,fe=.04;function z(){let e=new N(`effects:sparks`,_.sparks,{fade:.6,taper:.4,heat:.7,minPixels:1.2,farBrightness:.5}),n=new E(_.sparks),r=new Float32Array(_.sparks),i=new Float32Array(_.sparks),a=new Float32Array(_.sparks),o=new Float32Array(_.sparks),s=new Float32Array(_.sparks),l=new Float32Array(_.sparks),p=new Float32Array(_.sparks),m=new Uint8Array(_.sparks),h=new ae(`effects:blasts`,_.blasts),g=new E(_.blasts),x=new Float32Array(_.blasts),D=new Float32Array(_.blasts),O=new Float32Array(_.blasts),k=new Float32Array(_.blasts),A=new Uint8Array(_.blasts),j=new Float32Array(_.blasts),M=new Float32Array(_.blasts),P=new Float32Array(_.blasts),F=new Float32Array(_.blasts),I=new Int32Array(_.blasts).fill(-1),L=new Uint32Array(_.blasts),ee=new Float32Array(_.blasts),te=new Float32Array(_.blasts),re=new Float32Array(_.blasts),ie=new Uint32Array(R),z=new Uint8Array(R),B=new Uint8Array(R),V=t(15),H={drawn:0,skipped:0},U=null,W=new Float32Array,pe=60,me=new Float32Array,he=new Float32Array,G=new Float32Array(6),ge=-1/0,K=-1,q=0,_e=0,J=0,Y=0;function ve(e,t,n,r,i){let a=t.ships;if(n>=a.high||a.alive[n]!==1||a.id[n]!==r)return!1;let o=u(e.ships,a,n)?e.ships:a;return q=c(o.posX[n],a.posX[n],i),_e=c(o.posY[n],a.posY[n],i),J=c(o.posZ[n],a.posZ[n],i),Y=d(o.heading[n],a.heading[n],i),!0}function ye(e,t,n,r,i,a,o,s,c,l,u,d){let f=g.claim(e,n,s);return f!==-1&&(I[f]=-1,x[f]=r,D[f]=i,O[f]=a,k[f]=o,A[f]=t,j[f]=c,M[f]=l,P[f]=u,F[f]=d),f}function X(e,t,n,r,i,a){ye(e,0,t,n,r,i,a,Math.min(1.8,.35+a/200),.6*a,ue,de,fe)}function Z(e){let t=e.ships;for(let e=0;e<t.high;e++){if(t.alive[e]!==1)continue;let n=t.id[e],r=n%R;ie[r]=n,z[r]=t.classCode[e],B[r]=1}}function Q(e,t,n,r=0){let i=w(e,t,`ships`,n)?.ships;if(i!==void 0)return W[i.classCode[C(i,n)]];let a=n%R;if(B[a]===1&&ie[a]===n)return W[z[a]];if(r!==0){let n=C(t.wrecks,r)===-1?e.wrecks:t.wrecks,i=C(n,r);if(i!==-1)return W[n.classCode[i]]}return pe}function be(e,t,c,u,d,f,h,g,_,v,y,b){for(let x=0;x<e;x++){let e=n.claim(t,u,V.range(.3,.6)),x=g*1.1+V.range(-1,1),S=_*1.1+V.range(-1,1),C=v*1.1+V.range(-1,1),w=y*V.range(.4,1)/Math.max(.001,Math.hypot(x,S,C));e!==-1&&(r[e]=d,i[e]=f,a[e]=h,o[e]=x*w,s[e]=S*w,l[e]=C*w,p[e]=b,m[e]=c)}}function $(e,t,c,u,d,f,h,g){let _=Math.min(2.5,Math.max(.4,.004*g));for(let g=0;g<e;g++){let e=n.claim(t,c,V.range(.9,1.8)),g=V.range(-1,1),v=V.range(-1,1),y=V.range(-1,1),b=h*V.range(.7,1.5)/Math.max(.001,Math.hypot(g,v,y));e!==-1&&(r[e]=u,i[e]=d,a[e]=f,o[e]=g*b,s[e]=v*b,l[e]=y*b,p[e]=_,m[e]=oe)}}function xe(e,t,n){let r=w(e,t,`sections`,n)?.sections,i=r===void 0?-1:C(r,n),a=r===void 0?void 0:U?.classes[r.classCode[i]]?.sections[r.index[i]];return a===void 0?le:Math.max(a.size.x,a.size.y,a.size.z)}function Se(e,t,n,r){let i=n.x[r],a=n.y[r],o=n.z[r],s=n.time[r],c=n.weapon[r],l=w(e,t,`ships`,n.subject[r])?.ships,u=0,d=0,f=0;if(l!==void 0){let e=C(l,n.subject[r]);u=i-l.posX[e],d=a-l.posY[e],f=o-l.posZ[e];let t=Math.max(.001,Math.hypot(u,d,f));u/=t,d/=t,f/=t}let p=he[c]??0;if(p>0){let c=xe(e,t,n.other[r]),l=Math.max(3,Math.min(.5,.2+.08*p)*c),u=n.fleet[r]*3,d=ye(v.beamLight,1,s,i,a,o,l,b(p),c,G[u]??1,G[u+1]??1,G[u+2]??1),f=C(t.ships,n.subject[r]),m=t.time-e.time,h=m>0?Math.min(1,Math.max(0,(s-e.time)/m)):1;if(d!==-1&&f!==-1&&ve(e,t,f,n.subject[r],h)){let e=Math.sin(Y),t=Math.cos(Y);I[d]=f,L[d]=n.subject[r],ee[d]=(i-q)*t-(o-J)*e,te[d]=a-_e,re[d]=(i-q)*e+(o-J)*t}return}be(2+Math.min(4,Math.floor(n.amount[r]/100)),v.hitSparks,oe,s,i,a,o,u,d,f,150,.5);let m=me[c]??0;m>0&&X(v.missileHit,s,i,a,o,m)}function Ce(e,t,n,r){let i=n.type[r],a=n.x[r],o=n.y[r],s=n.z[r],c=n.time[r];if(i===f.hit&&n.other[r]!==0)Se(e,t,n,r);else if(i===f.sectionDestroyed){let i=Q(e,t,n.subject[r]),l=Math.min(.6*xe(e,t,n.other[r]),.3*i);X(v.sectionDestroyed,c,a,o,s,l),$(3,v.sectionDestroyed,c,a,o,s,l,i)}else if(i===f.shipDestroyed){let i=Q(e,t,n.subject[r]),l=6+.2*i;X(v.shipDestroyed,c,a,o,s,l),$(3+Math.min(5,Math.round(i/120)),v.shipDestroyed,c,a,o,s,l,i)}else if(i===f.shipSplit){let i=Q(e,t,n.subject[r],n.other[r]),l=6+.28*i;X(v.shipSplit,c,a,o,s,l),$(8+Math.min(8,Math.round(i/80)),v.shipSplit,c,a,o,s,l,i)}}function we(e,t){let n=e.missiles,r=t.missiles;for(let e=0;e<n.high;e++){let i=e<r.high&&r.alive[e]===1&&r.id[e]===n.id[e];n.alive[e]===1&&!i&&X(v.missileDown,t.time,n.posX[e],n.posY[e],n.posZ[e],9)}}function Te(t){e.count=0;for(let c=0;c<n.capacity;c++){if(n.alive[c]!==1)continue;let u=n.age(c,t);if(u>=1)continue;let d=Math.max(0,t-n.born[c])*(1-.4*u),f=1-u,h=o[c],g=s[c],_=l[c],v=r[c]+h*d,y=i[c]+g*d,b=a[c]+_*d,x=ce*f,S=m[c]*3;e.put(v,y,b,v-h*x,y-g*x,b-_*x,p[c],se[S],se[S+1],se[S+2],1.8*f*Math.sqrt(f))}e.commit()}function Ee(e,t,n,r){h.count=0;for(let i=0;i<g.capacity;i++){if(g.alive[i]!==1)continue;let a=g.age(i,r);if(a>=1)continue;let o=1-a,s=1-o*o*o,c=k[i];if(A[i]===1){let r=I[i];if(r!==-1&&ve(e,t,r,L[i],n)){let e=Math.sin(Y),t=Math.cos(Y),n=ee[i],r=re[i];x[i]=q+n*t+r*e,D[i]=_e+te[i],O[i]=J-n*e+r*t}h.put(x[i],D[i],O[i],c,1,j[i],M[i],P[i],F[i],1.4*o)}else h.put(x[i],D[i],O[i],c*(.35+.65*s),0,j[i],M[i],P[i]+.5*o,F[i]+.26*o*o,1.9*o*Math.sqrt(o))}h.commit()}return{name:`impacts`,stats:H,start(t,n){U=n,W=ne(n).span,pe=W.reduce((e,t)=>Math.min(e,t),1/0),me=Float32Array.from(n.weapons,e=>e.kind===`missile`?10+1.4*Math.cbrt(e.warhead):0),he=Float32Array.from(n.weapons,y),G=T(n),t.add(e.mesh,h.mesh)},frame(t,r,i,a){let o=S(t,r,i);o<ge&&(n.clear(),g.clear(),B.fill(0)),ge=o,n.retire(o),g.retire(o),n.skipped=0,g.skipped=0,r.step!==K&&(Z(t),Z(r));for(let e=0;e<a.count;e++)Ce(t,r,a,e);r.step!==K&&(K=r.step,t!==r&&we(t,r)),Te(o),Ee(t,r,i,o),H.drawn=e.count+h.count,H.skipped=n.skipped+g.skipped},dispose(){e.dispose(),h.dispose()}}}var B=_.missileTrailPoints,V=1.2,H=1,U=.5;function W(){let e=_.missiles,t=new N(`effects:missiles`,e*(B+1),{fade:0,taper:1,heat:.3,minPixels:1.5,farBrightness:.6}),n=new Uint32Array(e),r=new Uint8Array(e),i=new Uint8Array(e),a=new Float32Array(e*B*3),o={drawn:0,skipped:0},s=new Float32Array(6),c=-1/0,l=-1;return{name:`missiles`,stats:o,start(e,n){s=T(n),e.add(t.mesh)},frame(d,f,p){let m=f.missiles,h=d.missiles,g=Math.min(m.high,e),_=f.time<c,v=_||f.step!==l&&f.time-c>=.0999;v&&(c=f.time,l=f.step);let y=0;for(let t=e;t<m.high;t++)y+=m.alive[t];t.count=0;for(let e=0;e<g;e++){if(m.alive[e]!==1){n[e]=0;continue}let o=m.id[e];(n[e]!==o||_)&&(n[e]=o,r[e]=0);let c=m.posX[e],l=m.posY[e],d=m.posZ[e],f=e*B*3;if(v){let t=(i[e]+1)%B;i[e]=t,r[e]=Math.min(B,r[e]+1),a[f+t*3]=c,a[f+t*3+1]=l,a[f+t*3+2]=d}let g=c,y=l,b=d;u(h,m,e)&&(g=h.posX[e]+(g-h.posX[e])*p,y=h.posY[e]+(y-h.posY[e])*p,b=h.posZ[e]+(b-h.posZ[e])*p);let x=m.fleet[e]*3,S=s[x],C=s[x+1],w=s[x+2];t.put(g,y,b,g,y,b,V,.7+.3*S,.7+.3*C,.7+.3*w,2.2);let T=g,E=y,D=b,O=r[e];for(let n=0;n<O;n++){let r=f+(i[e]-n+B)%B*3,o=a[r],s=a[r+1],c=a[r+2];if(o!==T||s!==E||c!==D){let e=1-n/(B+1);t.put(T,E,D,o,s,c,H+2.5*(1-e),U+.08*S,U+.08*C,U+.08*w,.4*e*e)}T=o,E=s,D=c}}t.commit(),o.drawn=t.count,o.skipped=y},dispose(){t.dispose()}}}var pe=`
attribute vec4 aCentre;
attribute vec4 aRadii;
attribute vec4 aHit;
attribute vec4 aColour;
varying vec3 vOnShell;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec4 vHit;
varying vec4 vColour;
varying float vBreaking;

vec3 turned(vec3 v, float heading) {
  float c = cos(heading);
  float s = sin(heading);
  return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s);
}

void main() {
  vec3 world = aCentre.xyz + turned(position * aRadii.xyz, aCentre.w);
  vec4 seen = modelViewMatrix * vec4(world, 1.0);
  vOnShell = position;
  vNormal = normalMatrix * turned(normalize(position / aRadii.xyz), aCentre.w);
  vToEye = -seen.xyz;
  vHit = aHit;
  vColour = aColour;
  vBreaking = aRadii.w;
  gl_Position = projectionMatrix * seen;
}
`,me=`
varying vec3 vOnShell;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec4 vHit;
varying vec4 vColour;
varying float vBreaking;

float fromTheWall(vec2 at) {
  const vec2 cell = vec2(1.0, 1.7320508);
  vec2 one = mod(at, cell) - 0.5 * cell;
  vec2 other = mod(at - 0.5 * cell, cell) - 0.5 * cell;
  vec2 nearest = abs(dot(one, one) < dot(other, other) ? one : other);
  return 0.5 - max(nearest.x, dot(nearest, 0.5 * cell));
}

float cellOf(vec3 direction) {
  vec3 cell = floor(direction * 5.0 + 0.5);
  return fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
}

void main() {
  vec3 direction = normalize(vOnShell);
  float towardsTheHit = dot(direction, vHit.xyz);
  float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vToEye))), 2.0);
  vec3 across = normalize(cross(vHit.xyz, abs(vHit.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec2 onTheShell = vec2(dot(direction, across), dot(direction, cross(vHit.xyz, across)));
  float walls = 1.0 - smoothstep(0.0, 0.09, fromTheWall(onTheShell * 11.0));
  float nearTheHit = smoothstep(vHit.w, 1.0, towardsTheHit);
  float flare = nearTheHit * (0.12 + 0.5 * nearTheHit * nearTheHit + 0.9 * walls) * (0.6 + 0.8 * rim);
  float pieces = step(vBreaking, cellOf(direction)) * (0.08 + 0.5 * walls) * (0.4 + 1.1 * rim);
  float lit = vBreaking > 0.0 ? pieces : flare;
  gl_FragColor = vec4((vColour.rgb + vec3(0.2) * lit) * lit * vColour.a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,he=class extends O{centre;radii;hit;colour;constructor(e,t){let n=new Float32Array(t*4),i=new Float32Array(t*4),a=new Float32Array(t*4),o=new Float32Array(t*4);super(e,t,new r(1,3),[{name:`aCentre`,array:n},{name:`aRadii`,array:i},{name:`aHit`,array:a},{name:`aColour`,array:o}],k({},pe,me,2)),this.centre=n,this.radii=i,this.hit=a,this.colour=o}put(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){if(this.count>=this.capacity)return!1;let g=this.count++*4;return this.centre[g]=e,this.centre[g+1]=t,this.centre[g+2]=n,this.centre[g+3]=r,this.radii[g]=i,this.radii[g+1]=a,this.radii[g+2]=o,this.radii[g+3]=d,this.hit[g]=s,this.hit[g+1]=c,this.hit[g+2]=l,this.hit[g+3]=u,this.colour[g]=f,this.colour[g+1]=p,this.colour[g+2]=m,this.colour[g+3]=h,!0}},G=1.15,ge=.45,K=Math.cos(38*Math.PI/180),q=.9,_e=-1,J=.25,Y=.7,ve=1;function ye(){let e=_.shields,t=new he(`effects:shields`,e),n=new E(e),r=new Int32Array(e),i=new Uint32Array(e),a=new Uint8Array(e),o=new Float32Array(e),s=new Float32Array(e),c=new Float32Array(e),l=new Float32Array(e),d=new Float32Array(e),p=new Float32Array(e),m=new Float32Array(e),h=new Float32Array(e),g=new Uint8Array(e),y={drawn:0,skipped:0},b=new Float32Array,x=-1/0;function T(e,t,u,d,f){let p=w(e,t,`ships`,u.subject[d])?.ships;if(p===void 0)return-1;let m=C(p,u.subject[d]),h=n.claim(f?v.shieldCollapse:v.shieldFlare,u.time[d],f?q:ge);return h!==-1&&(r[h]=m,i[h]=p.id[m],a[h]=p.classCode[m],o[h]=p.posX[m],s[h]=p.posY[m],c[h]=p.posZ[m],l[h]=p.heading[m],g[h]=+!!f),h}function D(e,t,n){let r=t.x[n]-o[e],i=t.y[n]-s[e],u=t.z[n]-c[e],f=Math.sin(l[e]),g=Math.cos(l[e]),_=a[e]*3,v=(r*g-u*f)/b[_],y=i/b[_+1],x=(r*f+u*g)/b[_+2],S=Math.hypot(v,y,x);d[e]=S>0?v/S:0,p[e]=S>0?y/S:1,m[e]=S>0?x/S:0,h[e]=1.3+Math.min(.8,t.amount[n]/600)}return{name:`shields`,stats:y,start(e,n){b=ne(n).reach.map(e=>e*G),e.add(t.mesh)},frame(_,v,C,w){let E=S(_,v,C);E<x&&n.clear(),x=E,n.retire(E),n.skipped=0;for(let e=0;e<w.count;e++){let t=w.type[e];if(t===f.hit&&w.other[e]===0){let t=T(_,v,w,e,!1);t!==-1&&D(t,w,e)}else if(t===f.shieldDown){let t=T(_,v,w,e,!0);t!==-1&&(d[t]=0,p[t]=1,m[t]=0,h[t]=1.6)}}let O=v.ships,k=_.ships;t.count=0;for(let f=0;f<e;f++){if(n.alive[f]!==1)continue;let e=n.age(f,E);if(e>=1)continue;let _=r[f];if(_<O.high&&O.alive[_]===1&&O.id[_]===i[f]){let e=u(k,O,_)?k:O;o[f]=e.posX[_]+(O.posX[_]-e.posX[_])*C,s[f]=e.posY[_]+(O.posY[_]-e.posY[_])*C,c[f]=e.posZ[_]+(O.posZ[_]-e.posZ[_])*C,l[f]=O.heading[_]}let v=1-e,y=g[f]===1,x=y?1+.3*e:1+.03*e,S=a[f]*3;t.put(o[f],s[f],c[f],l[f],b[S]*x,b[S+1]*x,b[S+2]*x,d[f],p[f],m[f],y?_e:K,y?.04+.96*e:0,J,Y,ve,h[f]*(y?v:v*v))}t.commit(),y.drawn=t.count,y.skipped=n.skipped},dispose(){t.dispose()}}}var X=.05,Z=4e-4,Q=.35,be=1,$=.9,xe=.5;function Se(e){return .3+.1*Math.cbrt(e)}function Ce(){let e=new N(`effects:kinetic-shots`,_.shots,{fade:.7,taper:.5,heat:.3,minPixels:1.5,farBrightness:.5}),t=new N(`effects:point-defence`,_.shots,{fade:0,taper:1,heat:.4,minPixels:1.5,farBrightness:.45}),n={drawn:0,skipped:0},r=new Float32Array(6),i=new Float32Array;return{name:`shots`,stats:n,start(n,a){r=T(a),i=Float32Array.from(a.weapons,e=>e.kind===`laser`?0:Se(e.shotMass)),n.add(e.mesh,t.mesh)},frame(a,s,c){let l=s.shots,d=a.shots,f=(s.time-a.time)*(1-c),p=0,m=0;e.count=0,t.count=0;for(let n=0;n<l.high;n++){if(l.alive[n]!==1)continue;let a=l.velX[n],s=l.velY[n],h=l.velZ[n],g=l.posX[n],_=l.posY[n],v=l.posZ[n];if(u(d,l,n)?(g=d.posX[n]+(g-d.posX[n])*c,_=d.posY[n]+(_-d.posY[n])*c,v=d.posZ[n]+(v-d.posZ[n])*c):(g-=a*f,_-=s*f,v-=h*f),l.kind[n]===o.pointDefence)m++,t.put(g,_,v,g-a*Z,_-s*Z,v-h*Z,Q,be,$,xe,1.5);else{p++;let t=l.fleet[n]*3;e.put(g,_,v,g-a*X,_-s*X,v-h*X,i[l.weapon[n]]??Se(1),r[t],r[t+1],r[t+2],1.6)}}t.count=Math.min(t.count,_.shots-e.count),e.commit(),t.commit(),n.drawn=e.count+t.count,n.skipped=p+m-n.drawn},dispose(){e.dispose(),t.dispose()}}}function we(){return[te(),Ce(),W(),P(),ye(),z()]}export{P as a,ne as i,Ce as n,_ as o,z as r,we as t};