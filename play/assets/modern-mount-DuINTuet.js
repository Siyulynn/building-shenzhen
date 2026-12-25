import{G as _,M as K,A as ue,I as he,P as xe,C as j,p as ye,a as Z,t as me,E as ge,B as J,F as U,D as fe,J as ze,V as pe,g as Me,O as ke,K as Se,s as ce,W as $e,v as Ce,H as Le,y as De,N as Fe,r as Be}from"./campaign-relief-B2Ll274w.js";const q=[{id:"kk100",zh:"蔡屋围 · 京基100 & 地王",en:"Caiwuwei · KK100 & Diwang",target:[37850,37650],dist:1400,yaw:.55,pitch:.58},{id:"luohu",zh:"罗湖口岸 · 国贸",en:"Luohu Station & Guomao",target:[38750,38150],dist:1350,yaw:.45,pitch:.62},{id:"dongmen",zh:"东门 · 深圳墟",en:"Dongmen / Shenzhenxu",target:[38950,37450],dist:1e3,yaw:.35,pitch:.68},{id:"huaqiang",zh:"华强北 · 赛格广场",en:"Huaqiangbei & SEG Plaza",target:[35750,37550],dist:1350,yaw:.6,pitch:.58},{id:"nigang",zh:"泥岗立交",en:"Nigang Interchange",target:[37100,35350],dist:1200,yaw:.5,pitch:.65},{id:"sungang",zh:"笋岗 · 洪湖公园",en:"Sungang & Honghu Park",target:[38650,35900],dist:1600,yaw:.4,pitch:.58},{id:"yinhu",zh:"银湖 · 笔架山坡地",en:"Yinhu & Bijia Hill",target:[35900,34400],dist:1850,yaw:.72,pitch:.52},{id:"basin",zh:"全核心盆地全景",en:"Full Core Basin Overview",target:[38100,36500],dist:5600,yaw:.42,pitch:.62}],He=[{wx:37810,wz:37610,h:445,zh:"京基100 (442m)",en:"KK100 (442m)"},{wx:38120,wz:37720,h:386,zh:"地王大厦 (384m)",en:"Diwang (384m)"},{wx:35740,wz:37670,h:358,zh:"赛格广场 (356m)",en:"SEG Plaza (356m)"},{wx:38920,wz:37950,h:165,zh:"国贸大厦",en:"Guomao"},{wx:38650,wz:38850,h:35,zh:"罗湖火车站",en:"Luohu Station"},{wx:38950,wz:37450,h:45,zh:"东门/深圳墟",en:"Dongmen / Shenzhenxu"},{wx:37e3,wz:37620,h:25,zh:"荔枝公园",en:"Lizhi Park"},{wx:39150,wz:35850,h:25,zh:"洪湖公园",en:"Honghu Park"},{wx:37100,wz:35350,h:45,zh:"泥岗立交",en:"Nigang Interchange"}],Ee={s:0,c:1,r:2,v:3,i:4,g:5},Pe={s:[.58,.72,.84],c:[.76,.79,.82],r:[.85,.81,.74],v:[.79,.72,.63],i:[.68,.7,.73],g:[.82,.78,.72]},Re={motorway:26,trunk:22,primary:18,secondary:13,tertiary:9.5,minor:6.5,service:4.5,rail:8,transit:7};function We(g,k){let h=Math.imul(g|0,374761393)+Math.imul(k|0,668265263);return h=Math.imul(h^h>>>13,1274126177),((h^h>>>16)>>>0)/4294967296}function ae(g){return g==="flat"?()=>0:g==="engine"?ce:(k,h)=>{const a=ce(k,h);return a/(2.4-a/640)}}function Ae(){return new ze({uniforms:{uSunDir:{value:new pe(-.55,.72,-.42).normalize()},uSlopeHighlight:{value:0},uFogColor:{value:new j("#bfd2db")},uFogNear:{value:2600},uFogFar:{value:11e3}},vertexShader:`
      attribute vec4 aMeta; // x=kind, y=seed, z=height, w=slopeDrop
      attribute vec2 aWallUV; // x=along-wall metres, y=height-from-base metres (negative => roof)
      varying vec3 vNormal;
      varying vec3 vColor;
      varying vec4 vMeta;
      varying vec2 vWallUV;
      varying float vFogDepth;
      void main() {
        vNormal = normalize(normal);
        vColor = color;
        vMeta = aMeta;
        vWallUV = aWallUV;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uSunDir;
      uniform float uSlopeHighlight;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vNormal;
      varying vec3 vColor;
      varying vec4 vMeta;
      varying vec2 vWallUV;
      varying float vFogDepth;

      void main() {
        vec3 n = normalize(vNormal);
        float kind = vMeta.x;
        float seed = vMeta.y;
        float drop = vMeta.w;
        vec3 base = vColor;

        // Procedural facade bands on walls (aWallUV.y >= 0.0)
        if (vWallUV.y >= 0.0) {
          float flH = kind < 1.5 ? 3.8 : (kind < 3.5 ? 3.0 : 4.2);
          float bayW = kind < 0.5 ? 2.4 : (kind < 1.5 ? 3.2 : (kind < 3.5 ? 2.8 : 4.5));
          float fy = fract(vWallUV.y / flH);
          float fx = fract(vWallUV.x / bayW);
          // Fade fine mullions out cleanly using screen-space derivatives (fwidth)
          float fw = max(fwidth(vWallUV.x / bayW), fwidth(vWallUV.y / flH));
          float detail = 1.0 - smoothstep(0.28, 0.75, fw);
          float winY = smoothstep(0.18, 0.24, fy) * (1.0 - smoothstep(0.76, 0.82, fy));
          float winX = smoothstep(0.14, 0.20, fx) * (1.0 - smoothstep(0.80, 0.86, fx));
          float win = winY * winX * detail;

          vec3 glass = kind < 0.5
            ? vec3(0.24, 0.42, 0.56) + 0.08 * seed
            : (kind < 1.5 ? vec3(0.28, 0.38, 0.48) : vec3(0.26, 0.31, 0.34));
          // Podium ground floor band on commercial/supertall
          if (kind < 1.5 && vWallUV.y < 8.0) {
            base = mix(base, vec3(0.74, 0.71, 0.66), 0.35);
          }
          // Subtle horizontal floor slab shadow even at distance
          float slab = (1.0 - detail) * 0.09 * sin(vWallUV.y / flH * 6.28318);
          base = mix(base - slab, glass, win * (kind < 0.5 ? 0.78 : 0.62));
        } else {
          // Roof slight darkening + rooftop equipment tint
          base *= 0.88;
        }

        // Slope drop diagnostic overlay (>3m amber, >6m red)
        if (uSlopeHighlight > 0.5) {
          if (drop > 6.0) base = mix(base, vec3(0.95, 0.22, 0.16), 0.78);
          else if (drop > 3.0) base = mix(base, vec3(0.96, 0.68, 0.18), 0.68);
          else base = mix(base, vec3(0.32, 0.38, 0.42), 0.45);
        }

        float ndl = max(dot(n, normalize(uSunDir)), 0.0);
        float hemi = 0.52 + 0.48 * n.y;
        vec3 lit = base * (0.42 * hemi + 0.72 * ndl);
        float fogT = smoothstep(uFogNear, uFogFar, vFogDepth);
        gl_FragColor = vec4(mix(lit, uFogColor, fogT), 1.0);
      }
    `,vertexColors:!0})}function Ve(g,k){const h=new _,{wx0:a,wz0:r,wx1:u,wz1:v}=g.bounds,z=u-a,f=v-r,m=Math.round(z/50),x=Math.round(f/50),i=new xe(z,f,m,x);i.rotateX(-Math.PI/2);const e=i.getAttribute("position"),n=new Float32Array(e.count*3),c=(a+u)/2,l=(r+v)/2,p=new j;for(let w=0;w<e.count;w++){const d=e.getX(w)+c,M=e.getZ(w)+l,$=k(d,M);if(e.setY(w,$),$<14)p.setRGB(.75,.74,.68);else if($<42){const S=($-14)/28;p.setRGB(.75-.25*S,.74-.14*S,.68-.26*S)}else{const S=Math.min(1,($-42)/140);p.setRGB(.5-.18*S,.6-.14*S,.42-.12*S)}n[w*3]=p.r,n[w*3+1]=p.g,n[w*3+2]=p.b}i.setAttribute("color",new ye(n,3)),i.computeVertexNormals();const o=new K(i,new Z({vertexColors:!0}));return o.position.set(c,0,l),h.add(o),h}function de(g,k,h){const a=[],r=[],u=[];let v=0;for(const{ring:f,color:m}of g){if(f.length<3)continue;const x=f.map(([e,n])=>new me(e,n)),i=ge.triangulateShape(x,[]);if(i.length){for(const[e,n]of f)a.push(e,k(e,n)+h,n),r.push(m[0],m[1],m[2]);for(const e of i)u.push(v+e[0],v+e[2],v+e[1]);v+=f.length}}const z=new J;return z.setAttribute("position",new U(a,3)),z.setAttribute("color",new U(r,3)),z.setIndex(u),z.computeVertexNormals(),new K(z,new Z({vertexColors:!0,side:fe}))}function Ne(g,k,h){const a=[],r=[],u=[],v=[],z=[],f=new j;let m=0;for(const i of g.buildings){const e=i.r;if(e.length<3)continue;const n=e.length;let c=1/0,l=-1/0,p=0,o=0;for(const[b,C]of e){const D=k(b,C);D<c&&(c=D),D>l&&(l=D),p+=b,o+=C}const w=(c+l)*.5,d=i.m?w+i.m:c-2,M=w+i.h;if(M<=d+.5)continue;const $=Ee[i.k],S=We(Math.round(p/n),Math.round(o/n)),P=i.d??l-c;if(i.col)f.set(i.col);else{const[b,C,D]=Pe[i.k],L=.88+.22*S;f.setRGB(Math.min(1,b*L),Math.min(1,C*L),Math.min(1,D*L))}let G=0;for(let b=0;b<n;b++){const[C,D]=e[b],[L,H]=e[(b+1)%n];G+=C*H-L*D}const R=G<0?[...e].reverse():e;let B=0;const W=M-d;for(let b=0;b<n;b++){const[C,D]=R[b],[L,H]=R[(b+1)%n],A=Math.hypot(L-C,H-D);if(!(A<.1)){a.push(C,d,D,L,d,H,L,M,H,C,M,D);for(let T=0;T<4;T++)r.push(f.r,f.g,f.b),u.push($,S,i.h,P);v.push(B,0,B+A,0,B+A,W,B,W),z.push(m,m+2,m+1,m,m+3,m+2),m+=4,B+=A}}const V=R.map(([b,C])=>new me(b,C)),N=ge.triangulateShape(V,[]);if(N.length){for(const[b,C]of R)a.push(b,M,C),r.push(f.r,f.g,f.b),u.push($,S,i.h,P),v.push(0,-1);for(const b of N)z.push(m+b[0],m+b[2],m+b[1]);m+=n}}const x=new J;return x.setAttribute("position",new U(a,3)),x.setAttribute("color",new U(r,3)),x.setAttribute("aMeta",new U(u,4)),x.setAttribute("aWallUV",new U(v,2)),x.setIndex(z),x.computeVertexNormals(),new K(x,h)}function Te(g,k,h){const a=()=>({pos:[],col:[],idx:[],v:0}),r=a(),u=a(),v=a(),z=a(),f=[];function m(e,n,c,l,p,o=!1){if(n.length<2)return;let w=20;for(let d=0;d<n.length-1;d++){const[M,$]=n[d],[S,P]=n[d+1],G=S-M,R=P-$,B=Math.hypot(G,R);if(B<.5)continue;const W=-R/B*c,V=G/B*c,N=k(M,$),b=k(S,P),C=N+l,D=b+l;e.pos.push(M+W,C,$+V,M-W,C,$-V,S-W,D,P-V,S+W,D,P+V);for(let H=0;H<4;H++)e.col.push(p[0],p[1],p[2]);const L=e.v;if(e.idx.push(L,L+1,L+2,L,L+2,L+3),e.v+=4,o&&l>3&&(w+=B,w>=42)){w=0;const H=(M+S)*.5,A=($+P)*.5,T=k(H,A);f.push([H,A,T-1,T+l-.4])}}}for(const e of g.roads){const n=Re[e.c]??8,c=e.c==="rail"||e.c==="transit",l=e.b==="t"||e.l<0,p=!l&&(e.b==="b"||e.l>0);if(c){const d=h&&p?Math.max(1,e.l)*6.5:.7;m(z,e.p,n*.5,d,e.c==="rail"?[.46,.3,.25]:[.22,.56,.64],h&&p);continue}if(l){m(v,e.p,n*.45,.45,[.24,.72,.85]);continue}if(p&&h){const d=Math.max(1,Math.min(4,e.l||1))*6.5;m(u,e.p,n*.5,d,e.c==="motorway"||e.c==="trunk"?[.78,.64,.44]:[.68,.66,.6],!0);continue}const o=e.c==="motorway"||e.c==="trunk"?[.3,.34,.38]:e.c==="primary"||e.c==="secondary"?[.36,.39,.42]:[.54,.55,.56],w=e.c==="motorway"||e.c==="trunk"?1.15:e.c==="primary"||e.c==="secondary"?.95:.72;m(r,e.p,n*.5,w,o)}const x=(e,n=1)=>{const c=new _;if(!e.idx.length)return c;const l=new J;l.setAttribute("position",new U(e.pos,3)),l.setAttribute("color",new U(e.col,3)),l.setIndex(e.idx),l.computeVertexNormals();const p=new Z({vertexColors:!0,side:fe,transparent:n<1,opacity:n});return c.add(new K(l,p)),c},i=x(u);if(f.length){const e=new Me(1.1,1.4,1,6),n=new Z({color:"#9c978b"}),c=new he(e,n,f.length),l=new ke;f.forEach(([p,o,w,d],M)=>{const $=Math.max(1,d-w);l.position.set(p,w+$*.5,o),l.scale.set(1,$,1),l.updateMatrix(),c.setMatrixAt(M,l.matrix)}),i.add(c)}return{surface:x(r),bridges:i,tunnels:x(v,.55),rail:x(z)}}function Ue(g,k,h,a){const{wx0:r,wz0:u,wx1:v,wz1:z}=g.bounds,f=Math.ceil((r+50)/h)*h-50,m=Math.ceil((u+50)/h)*h-50,x=[],i=100;for(let n=f;n<=v;n+=h)for(let c=u;c<z;c+=i){const l=Math.min(z,c+i);x.push(n,k(n,c)+2.2,c,n,k(n,l)+2.2,l)}for(let n=m;n<=z;n+=h)for(let c=r;c<v;c+=i){const l=Math.min(v,c+i);x.push(c,k(c,n)+2.2,n,l,k(l,n)+2.2,n)}const e=new J;return e.setAttribute("position",new U(x,3)),new ue(e,new Se({color:a,transparent:!0,opacity:.55}))}function Ie(g,k,h){const a=ae(k),r=new _,u=Ve(g,a);r.add(u);const v=new _,z=de(g.parks.map(n=>({ring:n.r,color:n.k==="wood"?[.34,.52,.3]:[.44,.64,.36]})),a,.35),f=de(g.water.map(n=>({ring:n,color:[.22,.5,.62]})),a,.55);v.add(z,f),r.add(v);const m=Ae(),x=Ne(g,a,m);r.add(x);const i=Te(g,a,h);r.add(i.surface,i.bridges,i.tunnels,i.rail);const e=Ue(g,a,100,"#ffcf5c");return e.visible=!1,r.add(e),{root:r,facadeMat:m,layers:{buildings:x,roadsSurface:i.surface,roadsBridges:i.bridges,roadsTunnels:i.tunnels,rail:i.rail,parksAndWater:v,grid100:e},dispose(){r.traverse(n=>{(n instanceof K||n instanceof ue)&&(n instanceof he&&n.dispose(),n.geometry.dispose(),Array.isArray(n.material)?n.material.forEach(c=>c.dispose()):n.material.dispose())})}}}const Ge=""+new URL("core-basin-modern-CLM6nJoZ.json",import.meta.url).href;function Oe(g){const{onCompare100m:k}=g;let h=g.lang;const a=(t,s)=>h==="zh"?s:t,r=document.createElement("dialog");r.className="modern-stress",r.innerHTML=`
    <div class="ms-head">
      <button data-ms="exit"></button>
      <h2></h2><span class="ms-badge"></span>
      <button class="go" data-ms="compare100m"></button>
      <button data-ms="camMode"></button>
      <button data-ms="relief"></button>
      <button data-ms="lang"></button>
    </div>
    <div class="ms-main">
      <canvas class="ms-canvas"></canvas>
      <div class="ms-pins"></div>
      <nav class="ms-places"></nav>
      <details class="ms-panel"><summary></summary><div class="ms-engine"></div></details>
      <div class="ms-help"></div>
      <div class="ms-loading"></div>
    </div>
  `,document.body.append(r),r.showModal();const u=r.querySelector(".ms-canvas"),v=r.querySelector(".ms-engine"),z=r.querySelector(".ms-pins"),f=r.querySelector(".ms-loading"),m=r.querySelector('[data-ms="camMode"]'),x=r.querySelector('[data-ms="relief"]'),i=new $e({canvas:u,antialias:!0});i.setPixelRatio(Math.min(devicePixelRatio,2));const e=new Ce;e.background=new j("#bfd2db"),e.add(new Le("#dfeeff","#9c8c76",1.1));const n=new De("#fff0d4",1.6);n.position.set(-2e3,2600,-1500),e.add(n);const c=new Fe(44,1,15,22e3),l=new Be(-1,1,1,-1,-4e3,18e3);let p=!1;const o={tx:g.initialCell?g.initialCell[0]*100+50:q[0].target[0],tz:g.initialCell?g.initialCell[1]*100+50:q[0].target[1],dist:q[0].dist,yaw:q[0].yaw,pitch:q[0].pitch};let w=null,d=null,M="real",$=!0,S=!1,P=!1,G=!0,R=!0,B=!0,W=!0,V=!0,N=!1,b=0,C=performance.now(),D=0,L=0;const H=He.map(t=>{const s=document.createElement("div");return s.className="ms-pin",z.append(s),{...t,el:s}});function A(){const t=(s,y,E)=>{r.querySelector(s).textContent=a(y,E)};r.lang=h==="zh"?"zh-Hans":"en",t("h2","2025 · Core Basin 3D","2025 · 核心盆地三维"),t(".ms-badge","View only · 8,312 buildings","只看不建 · 8,312 栋建筑"),t("[data-ms=exit]","← Main menu","← 主菜单"),t("[data-ms=compare100m]","⇄ Compare same spot in 100m Engine","⇄ 切到 100m 引擎同位置对比"),t("[data-ms=lang]","中文","EN"),t(".ms-help","Left-drag pan · Right-drag orbit · Scroll zoom · Click a landmark to jump","左键拖动平移 · 右键拖动旋转 · 滚轮缩放 · 点击左侧地标跳转"),t(".ms-panel summary","Layers & engine figures","图层与引擎数据"),m.textContent=p?a("Camera: Fixed, as in play","视角：同游戏内固定视角"):a("Camera: Free Perspective","视角：自由透视"),x.textContent=M==="real"?a("Relief: True 1×","地形：真实 1×"):M==="engine"?a("Relief: Engine 2.4×","地形：引擎 2.4× 夸张"):a("Relief: Flat 0m","地形：完全平坦"),w||(f.textContent=a("Loading today's core basin (8,312 buildings)…","正在加载今日核心盆地（8,312 栋建筑）…"));for(const s of H)s.el.textContent=h==="zh"?s.zh:s.en;r.querySelector(".ms-places").innerHTML=`<h3>${a("Landmarks","核心地标")}</h3>${q.map(s=>`<button data-preset="${s.id}">${h==="zh"?s.zh:s.en}</button>`).join("")}`,se()}function T(){return[Math.round(o.tx/100),Math.round(o.tz/100)]}function ve(){const t=Math.max(1,u.clientWidth),s=Math.max(1,u.clientHeight),y=ae(M)(o.tx,o.tz),E=Math.cos(o.pitch),F=Math.sin(o.pitch),te=Math.cos(o.yaw),ne=Math.sin(o.yaw);if(p){const Y=o.dist*.42,X=Y*(t/s);return l.left=-X,l.right=X,l.top=Y,l.bottom=-Y,l.position.set(o.tx+1060,y+1560,o.tz+2140),l.lookAt(o.tx,y,o.tz),l.updateProjectionMatrix(),l.updateMatrixWorld(),l}return c.aspect=t/s,c.position.set(o.tx+o.dist*E*ne,y+o.dist*F,o.tz+o.dist*E*te),c.lookAt(o.tx,y+20,o.tz),c.updateProjectionMatrix(),c.updateMatrixWorld(),c}function Q(){w&&(d&&(e.remove(d.root),d.dispose()),d=Ie(w,M,$),d.layers.buildings.visible=B,d.layers.roadsBridges.visible=G,d.layers.roadsTunnels.visible=R,d.layers.rail.visible=W,d.layers.grid100.visible=S,d.facadeMat.uniforms.uSlopeHighlight.value=P?1:0,e.add(d.root))}function se(){if(!w)return;const t=w.audit,[s,y]=T(),E=i.info.render;v.innerHTML=`
      <h3>${a("Layers","图层")}</h3>
      <div class="ms-toggles">
        <label><input type="checkbox" data-toggle="grid" ${S?"checked":""}> ${a("100m engine cell grid","叠加当前 100m 引擎网格")}</label>
        <label><input type="checkbox" data-toggle="slope" ${P?"checked":""}> ${a("Highlight slope drops (>3m / >6m)","高亮坡地落差（>3m 黄 / >6m 红）")}</label>
        <label><input type="checkbox" data-toggle="grade" ${$?"checked":""}> ${a("3D grade-separated bridges","三维高架/立交分层（取消即展平）")}</label>
        <label><input type="checkbox" data-toggle="tunnels" ${R?"checked":""}> ${a("Tunnels (cyan underground)","地下隧道（青色示意）")}</label>
        <label><input type="checkbox" data-toggle="rail" ${W?"checked":""}> ${a("Rail & metro lines","铁路与地铁线路")}</label>
        <label><input type="checkbox" data-toggle="buildings" ${B?"checked":""}> ${a("Buildings (8,312)","现代建筑体块（8,312）")}</label>
        <label><input type="checkbox" data-toggle="pins" ${V?"checked":""}> ${a("Landmark pins","地标标注")}</label>
      </div>
      <h3>${a("Live Renderer Telemetry","实时渲染指标")}</h3>
      <table class="ms-table">
        <tr><td>${a("Focus cell","当前网格")}</td><td data-stat="cell">${s}, ${y}</td></tr>
        <tr><td>${a("Draw calls","Draw Calls")}</td><td data-stat="calls">${E.calls}</td></tr>
        <tr><td>${a("Triangles","三角形数")}</td><td data-stat="tris">${E.triangles.toLocaleString("en-US")}</td></tr>
        <tr><td>${a("FPS","帧率")}</td><td data-stat="fps">${L}</td></tr>
      </table>
      <h3>${a("What the 100 m engine cannot hold","100 m 引擎装不下的部分")}</h3>
      <table class="ms-table">
        <tr><td>${a("Area covered","范围")}</td><td>${t.extent.widthKm} × ${t.extent.heightKm} km</td></tr>
        <tr><td>${a("Buildings / >100m / max","建筑 / 超百米 / 最高")}</td><td>${t.buildings.total.toLocaleString()} / ${t.buildings.over100m} / ${t.buildings.maxHeightM}m</td></tr>
        <tr><td>${a("Road density","路网密度")}</td><td>${t.roads.roadDensityKmPerKm2} km/km²</td></tr>
        <tr class="ms-warn"><td>${a("Non-orthogonal roads","非正交/曲线路段占比")}</td><td>${(t.roads.nonOrthogonalShare*100).toFixed(1)}%</td></tr>
        <tr class="ms-warn"><td>${a("Bridges / Tunnels","高架桥 / 隧道")}</td><td>${t.roads.bridgeSegments} (${t.roads.bridgeKm}km) / ${t.roads.tunnelSegments}</td></tr>
        <tr class="ms-warn"><td>${a("100m road×bldg collisions","100m 路建同格冲突")}</td><td>${t.hectareCollisions.roadAndBuildingSameCell} / ${t.hectareCollisions.playableCoreCells}</td></tr>
        <tr class="ms-warn"><td>${a("100m rail×road collisions","100m 铁公同格冲突")}</td><td>${t.hectareCollisions.railAndRoadSameCell}</td></tr>
        <tr class="ms-warn"><td>${a("Buildings slope >3m / >6m","建筑基底落差 >3m / >6m")}</td><td>${t.buildings.slopeDropOver3m} / ${t.buildings.slopeDropOver6m}</td></tr>
      </table>
    `}function we(){const t=v.querySelector('[data-stat="cell"]');if(!t)return;const[s,y]=T();t.textContent=`${s}, ${y}`,v.querySelector('[data-stat="calls"]').textContent=String(i.info.render.calls),v.querySelector('[data-stat="tris"]').textContent=i.info.render.triangles.toLocaleString("en-US"),v.querySelector('[data-stat="fps"]').textContent=String(L)}const O=new pe;function be(t){if(z.style.display=V?"":"none",!V)return;const s=u.clientWidth,y=u.clientHeight,E=ae(M);for(const F of H)O.set(F.wx,E(F.wx,F.wz)+F.h+18,F.wz).project(t),O.z<-1||O.z>1?F.el.style.display="none":(F.el.style.display="",F.el.style.left=`${(O.x*.5+.5)*s}px`,F.el.style.top=`${(-O.y*.5+.5)*y}px`)}function oe(){const t=u.clientWidth,s=u.clientHeight;t&&s&&i.setSize(t,s,!1)}function ie(){if(N)return;b=requestAnimationFrame(ie);const t=ve();i.render(e,t),be(t),D++;const s=performance.now();s-C>=500&&(L=Math.round(D*1e3/(s-C)),D=0,C=s,we())}let I=null;u.addEventListener("contextmenu",t=>t.preventDefault()),u.addEventListener("pointerdown",t=>{u.setPointerCapture(t.pointerId),I={btn:t.button,x:t.clientX,y:t.clientY},u.classList.add("dragging")}),u.addEventListener("pointermove",t=>{if(!I)return;const s=t.clientX-I.x,y=t.clientY-I.y;if(I.x=t.clientX,I.y=t.clientY,I.btn===2&&!p)o.yaw-=s*.005,o.pitch=Math.max(.18,Math.min(1.42,o.pitch+y*.005));else{const E=o.dist/Math.max(400,u.clientHeight),F=p?Math.atan2(1060,2140):o.yaw,te=Math.cos(F),ne=-Math.sin(F),Y=-Math.sin(F),X=-Math.cos(F);o.tx-=(s*te-y*Y)*E,o.tz-=(s*ne-y*X)*E}});const re=()=>{I=null,u.classList.remove("dragging")};u.addEventListener("pointerup",re),u.addEventListener("pointercancel",re),u.addEventListener("wheel",t=>{t.preventDefault(),o.dist=Math.max(180,Math.min(9500,o.dist*Math.exp(t.deltaY*.0012)))},{passive:!1});function ee(){N||(N=!0,cancelAnimationFrame(b),le.disconnect(),d==null||d.dispose(),i.dispose(),r.close(),r.remove())}r.addEventListener("click",t=>{const s=t.target.closest("[data-ms], [data-preset]");if(s){if(s.dataset.preset){const y=q.find(E=>E.id===s.dataset.preset);y&&(o.tx=y.target[0],o.tz=y.target[1],o.dist=y.dist,o.yaw=y.yaw,o.pitch=y.pitch);return}switch(s.dataset.ms){case"exit":ee();break;case"compare100m":{const y=T();ee(),k(y);break}case"camMode":p=!p,m.setAttribute("aria-pressed",String(p)),A();break;case"lang":h=h==="zh"?"en":"zh",A(),g.onLang(h);break;case"relief":M=M==="real"?"engine":M==="engine"?"flat":"real",A(),Q();break}}}),r.addEventListener("change",t=>{const s=t.target;if(!(!s.dataset.toggle||!d))switch(s.dataset.toggle){case"grid":S=s.checked,d.layers.grid100.visible=S;break;case"slope":P=s.checked,d.facadeMat.uniforms.uSlopeHighlight.value=P?1:0;break;case"grade":$=s.checked,Q();break;case"tunnels":R=s.checked,d.layers.roadsTunnels.visible=R;break;case"rail":W=s.checked,d.layers.rail.visible=W;break;case"buildings":B=s.checked,d.layers.buildings.visible=B;break;case"pins":V=s.checked;break}}),r.addEventListener("cancel",t=>{t.preventDefault(),ee()}),A();const le=new ResizeObserver(oe);le.observe(u),oe(),fetch(Ge).then(t=>{if(!t.ok)throw new Error(`HTTP ${t.status}`);return t.json()}).then(t=>{N||(w=t,Q(),f.remove(),se(),ie())}).catch(t=>{f.textContent=`Failed to load modern core-basin dataset: ${t instanceof Error?t.message:String(t)}`})}export{Oe as mountModernStress};
