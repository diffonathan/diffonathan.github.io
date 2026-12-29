var e={ivoire:[.66,.635,.76,.8,.77,.86,.955,.94,.925,.075],violet:[.1,.07,.32,.2,.16,.52,.45,.4,.9,.3],nila:[.05,.05,.22,.12,.12,.4,.27,.28,.68,.32],tarz:[.68,.62,.6,.84,.79,.75,.965,.945,.9,.07],qamar:[.3,.31,.37,.5,.51,.57,.78,.79,.84,.24],derb:[.05,.13,.24,.12,.24,.4,.29,.46,.67,.28],safran:[.6,.42,.17,.78,.6,.3,.96,.84,.56,.12],fajr:[.55,.51,.42,.72,.68,.58,.92,.89,.8,.08]};function t(e){let t=e.getContext(`webgl`,{premultipliedAlpha:!0,alpha:!0,antialias:!0,powerPreference:`low-power`});if(!t)return null;let n=t.createProgram();for(let[e,r]of[[t.VERTEX_SHADER,`
attribute vec2 a; uniform float T, C, V, R; varying vec2 p; varying float z;
void main() {
  p = a;
  float u = a.x, v = a.y, bord = abs(v - .5) * 2.;
  // Le souffle : des vagues qui remontent le tissu, plus libres vers les ourlets.
  z = sin(v * 5.2 - T * 1.5 + u * 2.1) * .5 + sin(u * 4.3 + T * 1.05 - v * 2.) * .5;
  float y = (v - .5) * 1.5;
  y += (sin(u * 3.4 * R + T * 1.15) * .034 + sin(u * 6.1 * R - T * 1.7 + v * 4.) * .017) * (.35 + bord);
  // Vitesse du défilement : le milieu avance, les côtés traînent.
  y += V * (cos((u - .5) * 3.1416) - .55) * .22 * (.4 + bord);
  float x = (u - .5) * 1.3 + sin(v * 4.4 + T * .9) * .022;
  gl_Position = vec4(vec2(x * 2., 1. - 2. * (C + y)) * (1. + z * .045) , 0., 1.);
  gl_Position.y += (C * 2. - 1.) * z * .045;
}`],[t.FRAGMENT_SHADER,`
precision highp float;
uniform float T, R, O, B; uniform vec3 S, M, K, D; uniform vec4 G[5]; varying vec2 p; varying float z;
vec2 versQ(vec2 s) { return vec2(s.x * R * 1.3, s.y * 1.5) * max(1., 1.25 / sqrt(R)); }
// Un pli : crête arrondie, creux serré.
float pli(float g) { float a = .5 + .5 * sin(g); return a * a * (3. - 2. * a) * .6 + a * .4; }
float plis(vec2 q) {
  float o = 0.;
  // Le doigt pince la soie : les plis convergent vers lui.
  vec2 e = q - versQ(D.xy); float pince = D.z * exp(-dot(e, e) * 3.2);
  o += pince * .26; q += e * pince * .8;
  // Chaque toucher envoie une onde qui s'éloigne et s'éteint.
  for (int i = 0; i < 5; i++) if (G[i].w > 0.) {
    float l = distance(q, versQ(G[i].xy)), t = G[i].z, f = l - t * .85;
    o += G[i].w * .15 * exp(-t * 1.3) * smoothstep(0., .25, t) * exp(-f * f * 13.) * cos(f * 11.);
  }
  q += .13 * vec2(sin(q.y * 2.9 + T * .55), sin(q.x * 2.3 - T * .4));
  float g = q.x * 7.5 + q.y * 2.2 + 1.3 * sin(q.y * 2.1 - T * .8) + .8 * sin(q.x * 2.7 + T * .5);
  float ici = .55 + .45 * sin(q.x * 1.9 - q.y * 2.4 + T * .35);
  return pli(g) * .5 + pli(g * 1.9 + q.y * 3. - T * .9 + 1.3) * .24 * ici
    + pli(g * 4.1 - q.y * 4. + 1.2 * sin(q.y * 4. + T * .7)) * .062 * (1.1 - ici) + .16 * sin(q.y * 4.2 - T * 1.3 + q.x * 1.4) + o;
}
void main() {
  vec2 q = versQ(p);
  float dehors = max(-p.y, p.y - 1.);
  if (dehors > 0.) { // ombre portée, juste après l'ourlet
    float o = smoothstep(.13, 0., dehors); gl_FragColor = vec4(vec3(.05, .035, .16) * o * o * .42, o * o * .42); return;
  }
  float e = .006, h = plis(q);
  vec2 d = vec2(plis(q + vec2(e, 0.)) - h, plis(q + vec2(0., e)) - h) / e;
  vec3 n = normalize(vec3(-d * .26, 1.));
  vec3 l = normalize(vec3(-.55, .5, .95));
  float jour = dot(n, l), reflet = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 40.);
  vec3 c = mix(S, K, smoothstep(.05, .97, jour));
  c = mix(c, M, smoothstep(.32, -.1, h) * .35) + reflet * B + z * .015;
  c *= 1. + .012 * sin(q.x * 700.) * sin(q.y * 700.); // la trame
  float bord = min(p.y, 1. - p.y);
  // Le fil d'or de l'ourlet, cousu point par point.
  float fil = smoothstep(.0022, .0008, abs(bord - .014)) * smoothstep(-.2, .2, sin(q.x * 190.));
  c = mix(c, vec3(.83, .6, .24) * (.65 + jour * .5), max(fil, smoothstep(.0035, .0022, bord)));
  // Opaque au centre (la tenue change derrière), léger vers les bords.
  float al = mix(.7 + .22 * smoothstep(.85, .2, jour), 1., max(O, smoothstep(.05, .3, bord)));
  al = max(al, fil);
  gl_FragColor = vec4(min(c, 1.) * al, al);
}`]]){let i=t.createShader(e);t.shaderSource(i,r),t.compileShader(i),t.attachShader(n,i)}if(t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))return null;t.useProgram(n);let r=[],i=[];for(let e=0;e<=60;e++)for(let t=0;t<=60;t++)r.push(t/60,-.14+1.28*e/60);for(let e=0;e<60;e++)for(let t=0;t<60;t++){let n=e*61+t;i.push(n,n+1,n+60+1,n+1,n+60+2,n+60+1)}t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array(r),t.STATIC_DRAW),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),t.STATIC_DRAW);let a=t.getAttribLocation(n,`a`);t.enableVertexAttribArray(a),t.vertexAttribPointer(a,2,t.FLOAT,!1,0,0);let o=Object.fromEntries([`T`,`C`,`V`,`R`,`O`,`B`,`S`,`M`,`K`,`D`,`G`].map(e=>[e,t.getUniformLocation(n,e)])),s=(e,t,n)=>[(e-.5)/1.3+.5,(t-n)/1.5+.5];return(n,{centre:r,vitesse:a=0,teinte:c,plein:l,doigt:u=[0,0,0],ondes:d=[]})=>{let f=Math.min(devicePixelRatio,1.5,1600/e.clientWidth),p=Math.round(e.clientWidth*f),m=Math.round(e.clientHeight*f);(e.width!==p||e.height!==m)&&(e.width=p,e.height=m,t.viewport(0,0,p,m)),t.clear(t.COLOR_BUFFER_BIT),t.uniform1f(o.T,n),t.uniform1f(o.C,r),t.uniform1f(o.V,a),t.uniform1f(o.R,p/m),t.uniform1f(o.O,+!!l),t.uniform1f(o.B,c[9]),t.uniform3f(o.S,c[0],c[1],c[2]),t.uniform3f(o.M,c[3],c[4],c[5]),t.uniform3f(o.K,c[6],c[7],c[8]),t.uniform3fv(o.D,[...s(u[0],u[1],r),u[2]]);let h=new Float32Array(20);d.slice(-5).forEach(([e,t,n,i],a)=>h.set([...s(e,t,r),n,i],a*4)),t.uniform4fv(o.G,h),t.drawElements(t.TRIANGLES,i.length,t.UNSIGNED_SHORT,0)}}export{t as n,e as t};