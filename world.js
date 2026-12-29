/* a model is stored as differences inside a lossless picture (see build/bake.py). This reads the file itself, byte for byte, then takes N points of light from its surface, by area */
async function cook(buf,N){const F=new Uint8Array(buf),dv=new DataView(buf),parts=[];let q=8,W=0,H=0;while(q<F.length){const l=dv.getUint32(q),t=String.fromCharCode(F[q+4],F[q+5],F[q+6],F[q+7]);if(t=='IHDR'){W=dv.getUint32(q+8);H=dv.getUint32(q+12)}if(t=='IDAT')parts.push(F.subarray(q+8,q+8+l));q+=12+l}
 const raw=new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),L=W*3,R=new Uint8Array(L*H);for(let y=0;y<H;y++)R.set(raw.subarray(y*(L+1)+1,(y+1)*(L+1)),y*L);
 const[nv,ni]=new Uint32Array(R.slice(0,8).buffer),B=[...new Float32Array(R.slice(8,24).buffer)],V=new Uint8Array(nv*16),d=new DataView(V.buffer),I=new Uint32Array(ni),un=v=>v&1?-(v+1>>1):v>>1;let o=24;
 for(let j=0;j<3;j++){let p=0;for(let i=0;i<nv;i++){p+=un(R[o+i]|R[o+nv+i]<<8);d.setUint16(i*16+j*2,p,true)}o+=2*nv}
 for(const c of[8,9,10,12,13,14]){let p=0;for(let i=0;i<nv;i++){p=p+R[o+i]&255;V[i*16+c]=p}o+=nv}for(let i=0;i<nv;i++)V[i*16+11]=R[o+i];o+=nv;
 let m=0;for(let i=0;i<ni;i++){const v=m+un(R[o+i]|R[o+ni+i]<<8|R[o+2*ni+i]<<16);I[i]=v;if(v>m)m=v}B[3]*=65535/16383;
 const nt=ni/3,U=new Uint16Array(V.buffer),S=B[3]/65535,cdf=new Float32Array(nt);let s=0,top=0;const X=(i,k)=>U[i*8+k]*S+B[k];
 for(let t=0;t<nt;t++){const a=I[t*3],b=I[t*3+1],c=I[t*3+2],ax=X(a,0),ay=X(a,1),az=X(a,2),ux=X(b,0)-ax,uy=X(b,1)-ay,uz=X(b,2)-az,vx=X(c,0)-ax,vy=X(c,1)-ay,vz=X(c,2)-az,e=a*16,sand=V[e+11]==4&&ay<1?.22:1;s+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*(.25+(V[e+12]+V[e+13]+V[e+14])/510)*sand;cdf[t]=s;if(ay>top)top=ay}
 const p=new Float32Array(N*3),c=new Uint8Array(N*4),G=new Int8Array(V.buffer);for(let i=0;i<N;i++){const r=Math.random()*s;let lo=0,hi=nt-1;while(lo<hi){const h=lo+hi>>1;cdf[h]<r?lo=h+1:hi=h}const a=I[lo*3],b=I[lo*3+1],e=I[lo*3+2];let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v}for(let k=0;k<3;k++){const x=X(a,k);p[i*3+k]=x+(X(b,k)-x)*u+(X(e,k)-x)*v+G[a*16+8+k]/127*.02;c[i*4+k]=Math.min(255,V[a*16+12+k]*1.15+18)}c[i*4+3]=255}
 return{V,I,B,H:top,p,c}}
/* the world of light: a night sky over still water. Models stand on it, dissolve into points of light and gather into the next shape. */
function makeWorld(canvas,{phone,calm,quality=1}){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const K=glKit(gl),N=Math.round((phone?46000:120000)*quality),PI=Math.PI;
 const COMMON=`
 const vec3 SUN=vec3(-.8893,.2223,.4002);
 float h1(float n){return fract(sin(n*91.3458)*47453.5453);} vec3 h3(float n){return fract(sin(vec3(n,n+1.7,n+3.1)*vec3(91.34,47.21,73.15))*vec3(47453.5,38211.3,29873.1));}
 float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 vec3 sky(vec3 d){float h=clamp(d.y,0.,1.),g=pow(max(dot(d,SUN),0.),5.),k=pow(1.-h,3.);vec3 c=mix(vec3(.006,.027,.046),vec3(.040,.086,.104),pow(1.-h,5.))+pow(1.-h,11.)*vec3(.062,.027,.017);return c+g*vec3(.46,.20,.085)*pow(1.-h,3.5)+pow(max(dot(d,SUN),0.),28.)*vec3(.5,.24,.10)*pow(1.-h,6.);}
 `;
 const FS='out vec4 o;';
 const quad=`const vec2 Q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 v;void main(){v=Q[gl_VertexID]*.5+.5;gl_Position=vec4(Q[gl_VertexID],.99999,1.);}`;
 const pSky=K.prog(quad,COMMON+`in vec2 v;uniform mat4 I;uniform vec3 E;uniform float T,F,L;${FS}
 void main(){vec4 q=I*vec4(v*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-E);if(F>.5)d.y=-d.y;vec3 c=sky(normalize(vec3(d.x,max(d.y,0.),d.z)));
  vec3 a=abs(d);vec2 s=a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.zy/a.x:d.xy/a.z;float st=0.;for(int i=0;i<2;i++){vec2 g=s*(90.+float(i)*70.)+float(i)*17.,id=floor(g);float r=h2(id);vec2 o2=vec2(h2(id+7.),h2(id+13.))-.5;float b=smoothstep(.965,1.,r);st+=b*smoothstep(.22,.0,length(fract(g)-.5-o2*.5))*(.55+.45*sin(T*(1.+r*2.)+r*90.));}
  vec3 gn=normalize(vec3(.75,.45,.44));float bd=dot(d,gn),bw=exp(-bd*bd*9.);vec2 mp=vec2(dot(d,normalize(cross(gn,vec3(0,1,0)))),bd);float cl=vn(mp*3.+2.)*.5+vn(mp*7.)*.3+vn(mp*17.)*.2,dk=smoothstep(.38,.75,vn(mp*vec2(4.,9.)+5.)*.6+vn(mp*vec2(11.,22.))*.4)*exp(-bd*bd*40.);c+=bw*(cl*cl*1.3)*(1.-dk*.8)*mix(vec3(.10,.17,.24),vec3(.26,.19,.16),exp(-bd*bd*30.)*.8)*smoothstep(.0,.5,d.y)*L*1.15;st*=1.+bw*1.2;c+=st*vec3(.75,.88,1.)*.9*smoothstep(.02,.35,d.y)*L;o=vec4(c*mix(.25,1.,L),1.);}`);
 const pMesh=K.prog(COMMON+`in vec3 p,n;in float k;in vec4 c;uniform mat4 V,M;uniform vec4 B;uniform float T,F,H;centroid out vec3 w,nn,cc;centroid out float kk,yy;
 void main(){vec3 q=B.xyz+p*B.w;yy=(q.y)/H;if(k>.5&&k<1.5){float s=max(0.,q.y-1.4);q.x+=sin(T*.9+q.x*1.3+q.z)*.016*s;q.z+=cos(T*.7+q.z*1.1)*.012*s;}
  vec4 g=M*vec4(q,1.);if(F>.5)g.y=-g.y;w=g.xyz;nn=mat3(M)*n;cc=c.rgb*c.rgb*4.;kk=k;gl_Position=V*vec4(w,1.);}`,
 COMMON+`centroid in vec3 w,nn,cc;centroid in float kk,yy;uniform sampler2D mud;uniform vec3 E;uniform float D,F,T,G,U,Q;${FS}
 void main(){if(F>.5&&w.y>0.02)discard;if(F<.5&&w.y<-.02&&U<.5)discard;vec3 c=clamp(cc,0.,4.);vec3 n=normalize(nn),a=abs(n);
  float nz=vn(w.xz*6.+w.y*5.)*.55+vn(w.xy*19.+w.z*13.)*.45;
  if(kk<.5){vec2 t=(a.y>.6?w.xz:a.x>a.z?w.zy:w.xy)*.55;float m=dot(texture(mud,t).rgb,vec3(.33)),m2=dot(texture(mud,t*3.7+.3).rgb,vec3(.33));c*=clamp(.34+1.25*m,.5,1.5)*clamp(.55+.85*m2,.6,1.4);}
  if(kk>1.5&&kk<2.5){vec3 d=normalize(w-E),r=reflect(d,n);float fr=pow(1.-abs(dot(d,n)),3.);c+=sky(vec3(r.x,abs(r.y),r.z))*(1.1+3.5*fr)*vec3(1.,.80,.52);vec3 hf=normalize(SUN-d);c+=pow(max(dot(n,hf),0.),40.)*vec3(1.,.55,.25)*1.4;c*=.8+.4*vn(w.xy*40.+w.z*31.);}
  if(kk>2.5&&kk<3.5)c*=1.+Q*1.6;if(kk>1.5&&kk<2.5)c*=1.+Q*.9;if(kk>2.5&&kk<3.5)c*=.88+.12*sin(T*2.1+floor(w.x*1.3)*3.+floor(w.z*1.3)*5.);
  if(kk>3.5){float b=length(w-E),ph=w.x*5.2+w.z*2.4+vn(w.xz*.9)*5.+vn(w.xz*3.)*1.2;float rp=sin(ph*3.)*.5+.5;c*=mix(1.,.74+.52*rp,exp(-b*.10));c*=.86+.28*vn(w.xz*60.);c+=step(.9965,h2(floor(w.xz*70.)))*exp(-b*.25)*vec3(.9,.6,.35)*.5*(.5+.5*sin(T*2.+w.x*90.));}
  float lim=1.-D*1.35;float v=yy*.75+nz*.25;if(v>lim+.0001&&D>.001)discard;float ed=D>.001?exp(-max(lim-v,0.)*26.):0.;c+=ed*vec3(1.6,.86,.36)*1.5*min(1.,D*8.);
  float ds=length(w-E),fg=1.-exp(-pow(max(ds-6.,0.)*G,1.4));vec3 dir=normalize(w-E);c=mix(c,sky(vec3(dir.x,abs(dir.y)*.4,dir.z)),fg);o=vec4(clamp(c,0.,14.),1.);}`);
 const pWater=K.prog(`uniform mat4 V;uniform vec3 E;out vec3 w;out vec4 s;const vec2 Q[4]=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1));void main(){w=vec3(Q[gl_VertexID].x*160.+E.x,0.,Q[gl_VertexID].y*160.+E.z);s=V*vec4(w,1.);gl_Position=s;}`,
 COMMON+`in vec3 w;in vec4 s;uniform sampler2D R;uniform vec3 E;uniform float T,W,Q;uniform vec4 d[6];${FS}
 float hh(vec2 p){float z=.5*vn(p*1.1+T*.10)+.25*vn(p*2.7-T*.16)+.10*vn(p*6.3+T*.3);for(int i=0;i<6;i++){float t=T-d[i].z;if(t>0.&&t<7.){float r=distance(p,d[i].xy),x=(r-t*1.5)*5.;z+=d[i].w*cos(x)*exp(-x*x*.06-t*.6)*.6;}}return z;}
 void main(){float ds=length(w-E);vec2 p=w.xz;float e=.03+ds*.002;float z=hh(p);vec2 n=vec2(hh(p+vec2(e,0))-z,hh(p+vec2(0,e))-z)/e;n*=(.052+.035*Q)/(1.+ds*.045);
  vec2 uv=s.xy/s.w*.5+.5;uv+=vec2(n.x,n.y*2.2)*.55/(1.+ds*.05);uv=clamp(uv,.002,.998);vec3 r=texture(R,uv).rgb;r=r*.6+.2*texture(R,uv+vec2(0,.006)).rgb+.2*texture(R,uv-vec2(0,.006)).rgb;
  vec3 v=normalize(E-w),nr=normalize(vec3(-n.x,1.,-n.y));float f=.10+.90*pow(1.-max(dot(v,nr),0.),2.4);vec3 c=mix(vec3(.004,.022,.030),r,min(f*1.12,.93));if(Q>0.){float g=clamp(-n.x*1.4-n.y*2.2,0.,1.);vec3 t=vec3(.003,.034,.046)*(.7+2.2*g)+vec3(.9,.62,.32)*pow(g,3.)*.9+r*(.10+.5*f);vec2 sg=floor(w.xz*26.);float sr=h2(sg);t+=smoothstep(.93,1.,sr)*smoothstep(.45,.0,length(fract(w.xz*26.+n*2.)-.5))*vec3(.8,.95,1.)*(.6+.4*sin(T*2.+sr*80.));c=mix(c,t,Q);}
  vec3 dir=-v;float fg=1.-exp(-pow(ds*.021,2.));c=mix(c,sky(normalize(vec3(dir.x,.0,dir.z))),fg);o=vec4(c,W);}`);
 const pPts=K.prog(COMMON+`in vec3 a0,a1,a2;in vec4 c0,c1,c2;uniform mat4 V;uniform vec3 E;uniform vec2 m,X;uniform vec4 P;uniform float T,F,Z,O,J,Y;uniform vec3 S;uniform vec3 rest,spin,ang,gain;out vec4 c;out float bl;
 vec3 tw(vec3 p,float s){if(s==0.)return p;float r=length(p.xz),a=T*s/(.6+r*.35);float q=sin(a),w=cos(a);return vec3(p.x*w-p.z*q,p.y+sin(T*.6+r*2.+p.x*3.)*.05*abs(s)*4.,p.x*q+p.z*w);}
 vec3 ry(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
 float ez(float x){return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)*.5;}
 vec3 flow(vec3 p){return vec3(sin(p.y*1.3+T*.35)+cos(p.z*1.7-T*.2),sin(p.z*1.1-T*.3)+cos(p.x*1.5+T*.25),sin(p.x*1.4+T*.2)+cos(p.y*1.2-T*.35));}
 void main(){float id=float(gl_VertexID);vec3 h=h3(id*.0137+.3);float t1=ez(clamp((m.x-h.x*.34)/.66,0.,1.)),t2=ez(clamp((m.y-h.y*.34)/.66,0.,1.));
  vec3 q0=ry(tw(a0,spin.x),ang.x),q1=ry(tw(a1,spin.y),ang.y),q2=ry(tw(a2,spin.z),ang.z);vec3 q=mix(mix(q0,q1,t1),q2,t2);float fly=max(sin(t1*3.14159),sin(t2*3.14159));vec4 k=mix(mix(c0,c1,t1),c2,t2);k.rgb*=sqrt(mix(mix(gain.x,gain.y,t1),gain.z,t2));float rs=mix(mix(rest.x,rest.y,t1),rest.z,t2);
  q+=flow(q*.55+h*2.)*fly*J*(.35+h.z);q.y+=fly*fly*J*.9*h.x;q.y=mix(q.y,abs(q.y)+.02,fly);
  q+=(h-.5)*.012*sin(T*(.5+h.x)+h*6.28);
  if(F>.5)q.y=-q.y;vec4 g=V*vec4(q,1.);
  vec2 sc=g.xy/g.w;vec2 dd=(sc-P.xy)*vec2(X.x/X.y,1.);float r=length(dd),near=exp(-r*r*26.)*P.z;g.xy+=normalize(dd+1e-5)*near*.05*g.w*(.4+h.y)*(.25+rs);
  gl_Position=g;float ds=max(g.w,.05);float coc=abs(ds-Z)/ds*O;float base=(.0125+.016*h.z*h.z)*(1.+fly*.6)*Y;float px=base*X.y/ds;float sz=max(px+coc*X.y*.008,1.15*X.y/900.);
  float tk=.72+.28*sin(T*(1.3+h.x*2.6)+h.y*40.);float spark=smoothstep(.955,1.,h.y);
  float al=min(1.,px*px/(sz*sz)*1.9)*smoothstep(.25,2.6,ds);float vis=mix(rs,1.,fly);vis=max(vis,spark*S.x*step(rs,.5));
  c=vec4(k.rgb*k.rgb*3.2*(1.+fly*.35+near*2.2+spark*2.2)*tk*al*vis*S.y,1.);gl_PointSize=min(sz*1.7,64.*X.y/900.);bl=coc;if(vis*S.y<.004)gl_Position=vec4(2,2,2,1);}`,
 `in vec4 c;in float bl;${FS}void main(){float r=length(gl_PointCoord-.5)*2.;float a=mix(exp(-r*r*3.6)-.027,smoothstep(1.,.8,r)*.55,clamp(bl*1.4,0.,1.));if(a<=0.)discard;o=vec4(c.rgb*a,0.);}`);
 const pPhoto=K.prog(COMMON+`uniform mat4 V;uniform sampler2D De;uniform vec4 A;uniform float N,Dz,F;out vec2 v;out vec3 w;out float dd;
 void main(){int i=gl_VertexID/6,j=gl_VertexID%6;int nx=int(N);vec2 q=vec2(float(i%nx),float(i/nx));q+=j==1||j==3?vec2(1,0):j==2||j==5?vec2(0,1):j==4?vec2(1,1):vec2(0);v=q/vec2(N,N*.75);dd=textureLod(De,v,0.).r;w=vec3((v.x-.5)*A.x,(.5-v.y)*A.y+A.z,0.);float s=dd*Dz;w.z+=s;w.xy-=(w.xy-vec2(0.,A.z))*s*A.w;if(F>.5)w.y=-w.y;gl_Position=V*vec4(w,1.);}`,
 COMMON+`in vec2 v;in vec3 w;in float dd;uniform sampler2D Im,De;uniform float D,T,F;${FS}void main(){vec3 c=texture(Im,v).rgb;c=pow(c,vec3(2.));vec2 e=min(v,1.-v);if(w.y*(F>.5?-1.:1.)<-.07)discard;float ed=smoothstep(0.,.33,min(e.x,e.y*1.3+step(.5,v.y)*.3));float nz=vn(v*vec2(90.,70.))*.6+vn(v*vec2(260.,200.))*.4;float a=ed*1.18-nz*.32;a=smoothstep(.0,.8,a)*texture(De,v).g;float lim=1.35-D*1.7;float k=v.y*.0+nz*.5+(1.-dd)*.5;float s=smoothstep(lim,lim-.12,k);c+=exp(-abs(lim-.06-k)*30.)*vec3(1.,.55,.22)*step(.001,D)*step(D,.999)*1.4;o=vec4(c*2.1*a*s,a*s);}`);
 const pDown=K.prog(quad,`in vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;${FS}void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 q=vec2(i%2,i/2)*2.-1.;c+=min(texture(t,v+q*px).rgb,vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));c*=th>0.?max(l-th,0.)/max(l,.001):1.;o=vec4(c,1.);}`);
 const pUp=K.prog(quad,`in vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float k;${FS}void main(){vec3 c=texture(t,v).rgb*4.;for(int i=0;i<4;i++){vec2 q=vec2(i%2,i/2)*2.-1.;c+=texture(t,v+q*px).rgb+2.*texture(t,v+(i<2?vec2(q.x,0.):vec2(0.,q.x))*px*1.4).rgb;}o=vec4(c/16.*k+texture(b,v).rgb,1.);}`);
 const pEnd=K.prog(quad,COMMON+`in vec2 v;uniform sampler2D t,b;uniform float T,fade,veil;uniform vec2 X;uniform vec4 side;${FS}
 void main(){vec2 q=v-.5;float r2=dot(q,q);vec2 ab=q*r2*.006;vec3 c=vec3(texture(t,v+ab).r,texture(t,v).g,texture(t,v-ab).b);c+=texture(b,v).rgb*.62;c*=1.-r2*.75;
  float s=smoothstep(side.z,side.w,dot(v-.5,side.xy));c*=1.-s*.94*veil;c*=1.18;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.1));c+=(h2(v*X+fract(T)*61.)-.5)*.016;o=vec4(c*fade,1.);}`);

 /* ---------- shapes ---------- */
 const meshes={},clouds={},photos={},rnd=(()=>{let s=1234567;return()=>(s=Math.imul(s^s>>>15,2246822519)+s^s<<13,((s^s>>>16)>>>0)/4294967296)})();
 /* models are unpacked beside the page, in a worker, so nothing on the screen waits for them */
 let hand=null,calls={},id=0;try{hand=new Worker(URL.createObjectURL(new Blob([`const cook=${cook};onmessage=async e=>{const{id,buf,N}=e.data;try{const r=await cook(buf,N);postMessage({id,r},[r.V.buffer,r.I.buffer,r.p.buffer,r.c.buffer])}catch(x){postMessage({id,bad:String(x)})}}`],{type:'text/javascript'})));hand.onmessage=e=>{const c=calls[e.data.id];delete calls[e.data.id];c&&(e.data.bad?c[1](e.data.bad):c[0](e.data.r))};hand.onerror=()=>{hand=null;for(const k in calls)calls[k][1]('worker');calls={}}}catch{hand=null}
 async function loadMesh(name){const f=await fetch(asset('img/'+name+'.png'));if(!f.ok)throw f.status;const buf=await f.arrayBuffer();let r;if(hand)try{r=await new Promise((ok,no)=>{calls[++id]=[ok,no];hand.postMessage({id,buf,N})})}catch{}if(!r)r=await cook(buf,N);
  const{V,I,B,H,p,c}=r,vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);const at=(n,c,t,nm,o)=>{const l=pMesh.at(n);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nm,16,o)};at('p',3,gl.UNSIGNED_SHORT,true,0);at('n',3,gl.BYTE,true,8);at('k',1,gl.UNSIGNED_BYTE,false,11);at('c',4,gl.UNSIGNED_BYTE,true,12);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);
  meshes[name]={vao,n:I.length,B,H};addCloud(name,p,c)}
 function addCloud(name,p,c,o={}){const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,p,gl.STATIC_DRAW);const cb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,c,gl.STATIC_DRAW);if(clouds[name]){gl.deleteBuffer(clouds[name].pb);gl.deleteBuffer(clouds[name].cb)}return clouds[name]={pb,cb,spin:0,rest:1,...o}}
 function build(name,f,o){const p=new Float32Array(N*3),c=new Uint8Array(N*4),q=[0,0,0,1,1,1];for(let i=0;i<N;i++){f(i,rnd,q);p[i*3]=q[0];p[i*3+1]=q[1];p[i*3+2]=q[2];for(let k=0;k<3;k++)c[i*4+k]=Math.min(255,Math.sqrt(Math.max(0,q[3+k])/3.2)*255);c[i*4+3]=255}return addCloud(name,p,c,o)}
 /* any drawing (the logo, a program's calligraphy, a word) as standing light */
 function glyph(name,draw,{w=6,y=2.6,d=.16,W=900,H=600,o,tint}={}){const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d',{willReadFrequently:true});draw(x,W,H);const D=x.getImageData(0,0,W,H).data,L=[];for(let i=0;i<W*H;i++)if(D[i*4+3]>110)L.push(i);if(!L.length)L.push(0);
  return build(name,(i,r,q)=>{const j=L[r()*L.length|0],u=(j%W+r())/W-.5,v=.5-((j/W|0)+r())/H;const e=r()<.13;q[0]=u*w+(e?(r()-.5)*.10:0);q[1]=y+v*w*H/W+(e?(r()-.5)*.10:0);q[2]=(r()-.5)*d+(e?(r()-.5)*.8:0);const a=D[j*4]/255,b=D[j*4+1]/255,c=D[j*4+2]/255,g=e?.3:1;q[3]=a*g;q[4]=b*g;q[5]=c*g},o)}
 async function loadPhoto(name,{w=11,y}={}){const[a,d]=await Promise.all([K.image(asset('img/'+name+'.jpg')),K.image(asset('img/'+name+'-d.jpg'))]);const h=w*a.h/a.w,Dz=w*.30;y??=h*.40;const A=[w,h,y,.075];photos[name]={im:a.t,de:d.t,A,Dz};
  const W=700,H=Math.round(W*a.h/a.w),k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(a.i,0,0,W,H);const C=x.getImageData(0,0,W,H).data;x.drawImage(d.i,0,0,W,H);const Q=x.getImageData(0,0,W,H).data;
  build(name,(i,r,q)=>{let u,v,j,l,n=0;do{u=r();v=r();j=((v*H|0)*W+(u*W|0))*4;l=(C[j]+C[j+1]+C[j+2])/765*(Q[j+1]>128)}while(r()>l*1.6&&n++<24);const s=Q[j]/255*Dz;let X=(u-.5)*w,Y=(.5-v)*h;q[0]=X-X*s*A[3];q[1]=Y-Y*s*A[3]+y;q[2]=s;const f=x=>Math.pow(x/255,2)*2.1;q[3]=f(C[j]);q[4]=f(C[j+1]);q[5]=f(C[j+2])},{rest:0});}

 /* ---------- drawing ---------- */
 let R={},W=1,H=1,mud=null,blank;{blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([150,150,150,255]))}
 K.image(asset('img/mud.jpg'),true).then(t=>mud=t.t).catch(()=>{});
 const best=Math.min(devicePixelRatio||1,phone?1.6:1.5)*(quality<1?.6:1);let scale=best;
 function size(){const w=Math.max(2,Math.round(canvas.clientWidth*scale)),h=Math.max(2,Math.round(canvas.clientHeight*scale));if(w==W&&h==H)return;W=canvas.width=w;H=canvas.height=h;Object.values(R).flat().forEach(t=>t.free&&t.free());const ms=quality<1?0:Math.min(4,gl.getParameter(gl.MAX_SAMPLES));R={main:K.target(W,H,true,ms),mir:K.target(W>>1,H>>1,true),b:[]};let a=W>>1,b=H>>1;for(let i=0;i<(phone?5:6)&&Math.min(a,b)>6;i++){R.b.push([K.target(a,b),K.target(a,b)]);a>>=1;b>>=1}}
 const vao=gl.createVertexArray(),empty=gl.createVertexArray(),bound=[];
 function bind(i,c){if(bound[i]==c)return;bound[i]=c;gl.bindVertexArray(vao);let l=pPts.at('a'+i);gl.bindBuffer(gl.ARRAY_BUFFER,c.pb);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);l=pPts.at('c'+i);gl.bindBuffer(gl.ARRAY_BUFFER,c.cb);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.UNSIGNED_BYTE,true,0,0)}
 const ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),drops=Array.from({length:6},()=>[0,0,-99,0]);let di=0;
 /* state: slots A and B follow the story's scroll, C is where a change of page is heading */
 const S={A:null,B:null,C:null,m1:0,m2:0,cam:null,want:null,t:5,ptr:[0,0,0],pt:[0,0],fade:0,veil:0,side:[0,-1,.1,.6],lag:2.2,mir:1,tint:0,water:1,stars:1,dur:2.6};
 const spin=c=>c.spin||0;
 function mats(cam){const as=W/H,f=cam.f*PI/180,V=M4.look(cam.e,cam.c);let P=M4.persp(f,as,.12,260,cam.s[0]*2,cam.s[1]*2);return{V,P,VP:M4.mul(P,V)}}
 function meshOf(sc){return sc&&sc.mesh&&meshes[sc.mesh]}
 function vis(k){/* how gone each slot's model is */const a=S.m1,b=S.m2,s=(x,l,h)=>Math.min(1,Math.max(0,(x-l)/(h-l)));const out=x=>s(x,0,.45),inn=x=>1-s(x,.58,1);return k=='A'?Math.max(out(a),out(b)):k=='B'?Math.max(inn(a),out(b)):inn(b)}
 const drawn=[];
 function scene(vp,cam,F,inv){
  gl.disable(gl.BLEND);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);pSky.use({I:inv,E:cam.e,T:S.t,F,L:S.stars});gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  for(const k of'ABC'){const sc=S[k],m=meshOf(sc);if(!m||F&&sc.high)continue;const D=vis(k);if(D>=1)continue;const a=(sc.turn||0)*S.t+(sc.ang||0),c=Math.cos(a),q=Math.sin(a),y=(sc.lift||0)+(sc.bob?Math.sin(S.t*.7)*sc.bob:0),M=new Float32Array([c,0,-q,0,0,1,0,0,q,0,c,0,0,y,0,1]);pMesh.use({V:vp,M,B:m.B,T:calm?0:S.t,F,H:m.H,mud:mud||blank,E:cam.e,D,G:sc.fog||.03,U:sc.under?1:0,Q:sc.pulse||0});gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
 }
 function points(vp,cam,F){if(!S.A)return;const B=S.B||S.A,C=S.C||(S.B&&S.m1>=1?S.B:S.A),a=clouds[S.A.cloud],b=clouds[B.cloud],c=clouds[C.cloud];if(!a||!b||!c)return;bind(0,a);bind(1,b);bind(2,c);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.enable(gl.DEPTH_TEST);
  const r=s=>s.rest??clouds[s.cloud].rest;pPts.use({V:vp,E:cam.e,m:[S.B?S.m1:0,S.C?S.m2:0],X:[W,H],P:[S.ptr[0],S.ptr[1],S.ptr[2],0],T:S.t,F,Z:cam.z||V3.len(V3.sub(cam.e,cam.c)),O:cam.o??.6,J:S.swirl??1,Y:phone?1.25:1,S:[.55,F?S.mir:1,0],rest:[r(S.A),r(B),r(C)],ang:[S.A,B,C].map(s=>(s.turn||0)*S.t+(s.ang||0)),gain:[a.gain||1,b.gain||1,c.gain||1],spin:calm?[0,0,0]:[a.spin||0,b.spin||0,c.spin||0]});gl.bindVertexArray(vao);gl.drawArrays(gl.POINTS,0,N);gl.depthMask(true)}
 function photo(vp,F){for(const k of'ABC'){const sc=S[k],p=sc&&sc.photo&&photos[sc.photo];if(!p)continue;const D=vis(k);if(D>=1)continue;const n=phone?140:220;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(empty);pPhoto.use({V:vp,De:p.de,Im:p.im,A:p.A,N:n,Dz:p.Dz,D,T:S.t,F});gl.drawArrays(gl.TRIANGLES,0,n*Math.round(n*.75)*6)}}
 function frame(dt){
  size();if(!calm)S.t+=dt;if(!S.want)return;const w=S.want();if(!S.cam)S.cam={...w,e:[...w.e],c:[...w.c],s:[...w.s]};const c=S.cam,k=1-Math.exp(-dt*S.lag);c.e=V3.mix(c.e,w.e,k);c.c=V3.mix(c.c,w.c,k);c.s=[c.s[0]+(w.s[0]-c.s[0])*k,c.s[1]+(w.s[1]-c.s[1])*k];c.f+=(w.f-c.f)*k;c.o=(c.o??.6)+((w.o??.6)-(c.o??.6))*k;const wz=w.z||V3.len(V3.sub(w.e,w.c));c.z=(c.z||wz)+(wz-(c.z||wz))*k;
  S.water+=((w.water??1)-S.water)*k;S.stars+=((w.stars??1)-S.stars)*k;S.veil+=((w.veil??0)-S.veil)*k;S.mir+=((w.mir??1)-S.mir)*k;S.tint+=((w.tint??0)-S.tint)*k;if(w.side)S.side=S.side.map((x,i)=>x+(w.side[i]-x)*k);
  /* the view leans gently towards the pointer */
  const L=V3.sub(c.e,c.c),d=V3.len(L),fr=V3.norm(V3.cross([0,1,0],L)),a=S.pt[0]*(w.lean??.10),b=S.pt[1]*(w.lean??.10)*.5;let e=V3.add(c.e,V3.add(V3.mul(fr,a*d),[0,-b*d,0]));if(S.water>.02)e[1]=Math.max(e[1],.18);const cam={...c,e},{V,P,VP}=mats(cam),inv=M4.inv(VP);
  const wat=S.water>.02;
  if(wat){gl.bindFramebuffer(gl.FRAMEBUFFER,R.mir.f);gl.viewport(0,0,R.mir.w,R.mir.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(VP,cam,1,inv);photo(VP,1);points(VP,cam,1)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.main.d||R.main.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(VP,cam,0,inv);
  if(wat){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(empty);pWater.use({V:VP,E:cam.e,R:R.mir.t,T:calm?2:S.t,W:S.water,Q:S.tint,d:drops.flat()});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  photo(VP,0);points(VP,cam,0);K.resolve(R.main);
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);const go=(t,p,u)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.f:null);gl.viewport(0,0,t?t.w:W,t?t.h:H);p.use(u);gl.drawArrays(gl.TRIANGLES,0,3)};
  const b_=R.b;let src=R.main;b_.forEach(([x],i)=>{go(x,pDown,{t:src.t,px:[.5/x.w,.5/x.h],th:i?0:.55});src=x});let up=b_[b_.length-1][0];for(let i=b_.length-2;i>=0;i--){go(b_[i][1],pUp,{t:up.t,b:b_[i][0].t,px:[1/up.w,1/up.h],k:.92});up=b_[i][1]}
  go(null,pEnd,{t:R.main.t,b:up.t,T:S.t,fade:S.fade,veil:S.veil,X:[W,H],side:S.side});S.vp=VP}
 /* where a place in the world falls on the screen, for labels */
 const project=p=>{const m=S.vp;if(!m)return null;const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return w<.1?null:[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*canvas.clientWidth,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*canvas.clientHeight,w]};
 function drop(x,y,f=.5){if(!S.vp||S.water<.5)return;const I=M4.inv(S.vp),t=(z)=>{const a=x*2-1,b=1-y*2,w=I[3]*a+I[7]*b+I[11]*z+I[15];return[(I[0]*a+I[4]*b+I[8]*z+I[12])/w,(I[1]*a+I[5]*b+I[9]*z+I[13])/w,(I[2]*a+I[6]*b+I[10]*z+I[14])/w]},p=t(-1),q=t(1),k=p[1]/(p[1]-q[1]);if(k>0&&k<1){drops[di]=[p[0]+(q[0]-p[0])*k,p[2]+(q[2]-p[2])*k,S.t,f];di=(di+1)%6}}
 const ring=(x,z,f)=>{drops[di]=[x,z,S.t,f];di=(di+1)%6};
 return{ring,gl,N,S,meshes,clouds,photos,loadMesh,addCloud,build,glyph,loadPhoto,frame,project,drop,best,setScale(k){scale=Math.min(best,scale*k)},get scale(){return scale}}
}
