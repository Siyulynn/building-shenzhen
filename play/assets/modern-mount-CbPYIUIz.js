import{G as _,M as K,L as de,I as ue,P as be,C as j,q as xe,a as Z,l as he,r as me,B as J,F as N,D as ge,s as ye,V as fe,e as Me,O as ze,t as ke,W as Se,m as $e,H as Ce,o as De,u as Fe,k as Be}from"./three.module-uyUk1zhQ.js";import{s as le}from"./campaign-relief-CucqZfRF.js";const O=[{id:"kk100",zh:"蔡屋围 · 京基100 & 地王",en:"Caiwuwei · KK100 & Diwang",target:[37850,37650],dist:1400,yaw:.55,pitch:.58},{id:"luohu",zh:"罗湖口岸 · 国贸",en:"Luohu Station & Guomao",target:[38750,38150],dist:1350,yaw:.45,pitch:.62},{id:"dongmen",zh:"东门 · 深圳墟",en:"Dongmen / Shenzhenxu",target:[38950,37450],dist:1e3,yaw:.35,pitch:.68},{id:"huaqiang",zh:"华强北 · 赛格广场",en:"Huaqiangbei & SEG Plaza",target:[35750,37550],dist:1350,yaw:.6,pitch:.58},{id:"nigang",zh:"泥岗立交（曲线与立交）",en:"Nigang Interchange (Curves/Bridges)",target:[37100,35350],dist:1200,yaw:.5,pitch:.65},{id:"sungang",zh:"笋岗 · 洪湖公园",en:"Sungang & Honghu Park",target:[38650,35900],dist:1600,yaw:.4,pitch:.58},{id:"yinhu",zh:"银湖 · 笔架山坡地",en:"Yinhu / Bijia Hill (Spare Terrain)",target:[35900,34400],dist:1850,yaw:.72,pitch:.52},{id:"basin",zh:"全核心盆地全景",en:"Full Core Basin Overview",target:[38100,36500],dist:5600,yaw:.42,pitch:.62}],Le=[{wx:37810,wz:37610,h:445,zh:"京基100 (442m)",en:"KK100 (442m)"},{wx:38120,wz:37720,h:386,zh:"地王大厦 (384m)",en:"Diwang (384m)"},{wx:35740,wz:37670,h:358,zh:"赛格广场 (356m)",en:"SEG Plaza (356m)"},{wx:38920,wz:37950,h:165,zh:"国贸大厦",en:"Guomao"},{wx:38650,wz:38850,h:35,zh:"罗湖火车站",en:"Luohu Station"},{wx:38950,wz:37450,h:45,zh:"东门/深圳墟",en:"Dongmen / Shenzhenxu"},{wx:37e3,wz:37620,h:25,zh:"荔枝公园",en:"Lizhi Park"},{wx:39150,wz:35850,h:25,zh:"洪湖公园",en:"Honghu Park"},{wx:37100,wz:35350,h:45,zh:"泥岗立交",en:"Nigang Interchange"}],Pe={s:0,c:1,r:2,v:3,i:4,g:5},He={s:[.58,.72,.84],c:[.76,.79,.82],r:[.85,.81,.74],v:[.79,.72,.63],i:[.68,.7,.73],g:[.82,.78,.72]},Ee={motorway:26,trunk:22,primary:18,secondary:13,tertiary:9.5,minor:6.5,service:4.5,rail:8,transit:7};function Re(v,y){let m=Math.imul(v|0,374761393)+Math.imul(y|0,668265263);return m=Math.imul(m^m>>>13,1274126177),((m^m>>>16)>>>0)/4294967296}function ae(v){return v==="flat"?()=>0:v==="engine"?le:(y,m)=>{const a=le(y,m);return a/(2.4-a/640)}}function We(){return new ye({uniforms:{uSunDir:{value:new fe(-.55,.72,-.42).normalize()},uSlopeHighlight:{value:0},uFogColor:{value:new j("#bfd2db")},uFogNear:{value:2600},uFogFar:{value:11e3}},vertexShader:`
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
    `,vertexColors:!0})}function Ae(v,y){const m=new _,{wx0:a,wz0:c,wx1:d,wz1:f}=v.bounds,M=d-a,p=f-c,h=Math.round(M/50),x=Math.round(p/50),o=new be(M,p,h,x);o.rotateX(-Math.PI/2);const e=o.getAttribute("position"),n=new Float32Array(e.count*3),r=(a+d)/2,i=(c+f)/2,g=new j;for(let b=0;b<e.count;b++){const u=e.getX(b)+r,z=e.getZ(b)+i,$=y(u,z);if(e.setY(b,$),$<14)g.setRGB(.75,.74,.68);else if($<42){const S=($-14)/28;g.setRGB(.75-.25*S,.74-.14*S,.68-.26*S)}else{const S=Math.min(1,($-42)/140);g.setRGB(.5-.18*S,.6-.14*S,.42-.12*S)}n[b*3]=g.r,n[b*3+1]=g.g,n[b*3+2]=g.b}o.setAttribute("color",new xe(n,3)),o.computeVertexNormals();const s=new K(o,new Z({vertexColors:!0}));return s.position.set(r,0,i),m.add(s),m}function ce(v,y,m){const a=[],c=[],d=[];let f=0;for(const{ring:p,color:h}of v){if(p.length<3)continue;const x=p.map(([e,n])=>new he(e,n)),o=me.triangulateShape(x,[]);if(o.length){for(const[e,n]of p)a.push(e,y(e,n)+m,n),c.push(h[0],h[1],h[2]);for(const e of o)d.push(f+e[0],f+e[2],f+e[1]);f+=p.length}}const M=new J;return M.setAttribute("position",new N(a,3)),M.setAttribute("color",new N(c,3)),M.setIndex(d),M.computeVertexNormals(),new K(M,new Z({vertexColors:!0,side:ge}))}function Te(v,y,m){const a=[],c=[],d=[],f=[],M=[],p=new j;let h=0;for(const o of v.buildings){const e=o.r;if(e.length<3)continue;const n=e.length;let r=1/0,i=-1/0,g=0,s=0;for(const[w,C]of e){const B=y(w,C);B<r&&(r=B),B>i&&(i=B),g+=w,s+=C}const b=(r+i)*.5,u=o.m?b+o.m:r-2,z=b+o.h;if(z<=u+.5)continue;const $=Pe[o.k],S=Re(Math.round(g/n),Math.round(s/n)),P=o.d??i-r;if(o.col)p.set(o.col);else{const[w,C,B]=He[o.k],D=.88+.22*S;p.setRGB(Math.min(1,w*D),Math.min(1,C*D),Math.min(1,B*D))}let I=0;for(let w=0;w<n;w++){const[C,B]=e[w],[D,H]=e[(w+1)%n];I+=C*H-D*B}const E=I<0?[...e].reverse():e;let L=0;const R=z-u;for(let w=0;w<n;w++){const[C,B]=E[w],[D,H]=E[(w+1)%n],T=Math.hypot(D-C,H-B);if(!(T<.1)){a.push(C,u,B,D,u,H,D,z,H,C,z,B);for(let G=0;G<4;G++)c.push(p.r,p.g,p.b),d.push($,S,o.h,P);f.push(L,0,L+T,0,L+T,R,L,R),M.push(h,h+2,h+1,h,h+3,h+2),h+=4,L+=T}}const A=E.map(([w,C])=>new he(w,C)),V=me.triangulateShape(A,[]);if(V.length){for(const[w,C]of E)a.push(w,z,C),c.push(p.r,p.g,p.b),d.push($,S,o.h,P),f.push(0,-1);for(const w of V)M.push(h+w[0],h+w[2],h+w[1]);h+=n}}const x=new J;return x.setAttribute("position",new N(a,3)),x.setAttribute("color",new N(c,3)),x.setAttribute("aMeta",new N(d,4)),x.setAttribute("aWallUV",new N(f,2)),x.setIndex(M),x.computeVertexNormals(),new K(x,m)}function Ve(v,y,m){const a=()=>({pos:[],col:[],idx:[],v:0}),c=a(),d=a(),f=a(),M=a(),p=[];function h(e,n,r,i,g,s=!1){if(n.length<2)return;let b=20;for(let u=0;u<n.length-1;u++){const[z,$]=n[u],[S,P]=n[u+1],I=S-z,E=P-$,L=Math.hypot(I,E);if(L<.5)continue;const R=-E/L*r,A=I/L*r,V=y(z,$),w=y(S,P),C=V+i,B=w+i;e.pos.push(z+R,C,$+A,z-R,C,$-A,S-R,B,P-A,S+R,B,P+A);for(let H=0;H<4;H++)e.col.push(g[0],g[1],g[2]);const D=e.v;if(e.idx.push(D,D+1,D+2,D,D+2,D+3),e.v+=4,s&&i>3&&(b+=L,b>=42)){b=0;const H=(z+S)*.5,T=($+P)*.5,G=y(H,T);p.push([H,T,G-1,G+i-.4])}}}for(const e of v.roads){const n=Ee[e.c]??8,r=e.c==="rail"||e.c==="transit",i=e.b==="t"||e.l<0,g=!i&&(e.b==="b"||e.l>0);if(r){const u=m&&g?Math.max(1,e.l)*6.5:.7;h(M,e.p,n*.5,u,e.c==="rail"?[.46,.3,.25]:[.22,.56,.64],m&&g);continue}if(i){h(f,e.p,n*.45,.45,[.24,.72,.85]);continue}if(g&&m){const u=Math.max(1,Math.min(4,e.l||1))*6.5;h(d,e.p,n*.5,u,e.c==="motorway"||e.c==="trunk"?[.78,.64,.44]:[.68,.66,.6],!0);continue}const s=e.c==="motorway"||e.c==="trunk"?[.3,.34,.38]:e.c==="primary"||e.c==="secondary"?[.36,.39,.42]:[.54,.55,.56],b=e.c==="motorway"||e.c==="trunk"?1.15:e.c==="primary"||e.c==="secondary"?.95:.72;h(c,e.p,n*.5,b,s)}const x=(e,n=1)=>{const r=new _;if(!e.idx.length)return r;const i=new J;i.setAttribute("position",new N(e.pos,3)),i.setAttribute("color",new N(e.col,3)),i.setIndex(e.idx),i.computeVertexNormals();const g=new Z({vertexColors:!0,side:ge,transparent:n<1,opacity:n});return r.add(new K(i,g)),r},o=x(d);if(p.length){const e=new Me(1.1,1.4,1,6),n=new Z({color:"#9c978b"}),r=new ue(e,n,p.length),i=new ze;p.forEach(([g,s,b,u],z)=>{const $=Math.max(1,u-b);i.position.set(g,b+$*.5,s),i.scale.set(1,$,1),i.updateMatrix(),r.setMatrixAt(z,i.matrix)}),o.add(r)}return{surface:x(c),bridges:o,tunnels:x(f,.55),rail:x(M)}}function Ne(v,y,m,a){const{wx0:c,wz0:d,wx1:f,wz1:M}=v.bounds,p=Math.ceil((c+50)/m)*m-50,h=Math.ceil((d+50)/m)*m-50,x=[],o=100;for(let n=p;n<=f;n+=m)for(let r=d;r<M;r+=o){const i=Math.min(M,r+o);x.push(n,y(n,r)+2.2,r,n,y(n,i)+2.2,i)}for(let n=h;n<=M;n+=m)for(let r=c;r<f;r+=o){const i=Math.min(f,r+o);x.push(r,y(r,n)+2.2,n,i,y(i,n)+2.2,n)}const e=new J;return e.setAttribute("position",new N(x,3)),new de(e,new ke({color:a,transparent:!0,opacity:.55}))}function Ue(v,y,m){const a=ae(y),c=new _,d=Ae(v,a);c.add(d);const f=new _,M=ce(v.parks.map(n=>({ring:n.r,color:n.k==="wood"?[.34,.52,.3]:[.44,.64,.36]})),a,.35),p=ce(v.water.map(n=>({ring:n,color:[.22,.5,.62]})),a,.55);f.add(M,p),c.add(f);const h=We(),x=Te(v,a,h);c.add(x);const o=Ve(v,a,m);c.add(o.surface,o.bridges,o.tunnels,o.rail);const e=Ne(v,a,100,"#ffcf5c");return e.visible=!1,c.add(e),{root:c,facadeMat:h,layers:{buildings:x,roadsSurface:o.surface,roadsBridges:o.bridges,roadsTunnels:o.tunnels,rail:o.rail,parksAndWater:f,grid100:e},dispose(){c.traverse(n=>{(n instanceof K||n instanceof de)&&(n instanceof ue&&n.dispose(),n.geometry.dispose(),Array.isArray(n.material)?n.material.forEach(r=>r.dispose()):n.material.dispose())})}}}const Ie=""+new URL("core-basin-modern-CLM6nJoZ.json",import.meta.url).href;function qe(v){const{lang:y,onCompare100m:m}=v,a=(t,l)=>y==="zh"?l:t,c=document.createElement("dialog");c.className="modern-stress",c.innerHTML=`
    <div class="ms-head">
      <h2>${a("Modern Core Basin · Vector 3D Stress Test","现代核心盆地 · 矢量三维压力测试")}</h2>
      <button data-ms="exit">${a("← Main menu","← 主菜单")}</button>
      <button class="go" data-ms="compare100m">${a("⇄ Compare same spot in 100m Engine","⇄ 切到当前 100m 引擎同位置对比")}</button>
      <button data-ms="camMode">${a("Camera: Free Perspective","视角：自由透视")}</button>
      <button data-ms="relief">${a("Relief: True 1×","地形：真实 1×")}</button>
    </div>
    <div class="ms-main">
      <canvas class="ms-canvas"></canvas>
      <div class="ms-pins"></div>
      <aside class="ms-panel"></aside>
      <div class="ms-help">${a("Left-drag pan · Right-drag orbit · Scroll zoom · Click preset to jump","左键拖动平移 · 右键拖动旋转 · 滚轮缩放 · 点预设跳转")}</div>
      <div class="ms-loading">${a("Loading modern Shenzhen OSM core basin (8,312 buildings, 7,689 road segments)…","正在加载现代深圳核心盆地矢量数据（8,312 栋建筑、7,689 条路段）…")}</div>
    </div>
  `,document.body.append(c),c.showModal();const d=c.querySelector(".ms-canvas"),f=c.querySelector(".ms-panel"),M=c.querySelector(".ms-pins"),p=c.querySelector(".ms-loading"),h=c.querySelector('[data-ms="camMode"]'),x=c.querySelector('[data-ms="relief"]'),o=new Se({canvas:d,antialias:!0});o.setPixelRatio(Math.min(devicePixelRatio,2));const e=new $e;e.background=new j("#bfd2db"),e.add(new Ce("#dfeeff","#9c8c76",1.1));const n=new De("#fff0d4",1.6);n.position.set(-2e3,2600,-1500),e.add(n);const r=new Fe(44,1,15,22e3),i=new Be(-1,1,1,-1,-4e3,18e3);let g=!1;const s={tx:v.initialCell?v.initialCell[0]*100+50:O[0].target[0],tz:v.initialCell?v.initialCell[1]*100+50:O[0].target[1],dist:O[0].dist,yaw:O[0].yaw,pitch:O[0].pitch};let b=null,u=null,z="real",$=!0,S=!1,P=!1,I=!0,E=!0,L=!0,R=!0,A=!0,V=!1,w=0,C=performance.now(),B=0,D=0;const H=Le.map(t=>{const l=document.createElement("div");return l.className="ms-pin",l.textContent=y==="zh"?t.zh:t.en,M.append(l),{...t,el:l}});function T(){return[Math.round(s.tx/100),Math.round(s.tz/100)]}function G(){const t=Math.max(1,d.clientWidth),l=Math.max(1,d.clientHeight),k=ae(z)(s.tx,s.tz),W=Math.cos(s.pitch),F=Math.sin(s.pitch),te=Math.cos(s.yaw),ne=Math.sin(s.yaw);if(g){const Y=s.dist*.42,X=Y*(t/l);return i.left=-X,i.right=X,i.top=Y,i.bottom=-Y,i.position.set(s.tx+1060,k+1560,s.tz+2140),i.lookAt(s.tx,k,s.tz),i.updateProjectionMatrix(),i.updateMatrixWorld(),i}return r.aspect=t/l,r.position.set(s.tx+s.dist*W*ne,k+s.dist*F,s.tz+s.dist*W*te),r.lookAt(s.tx,k+20,s.tz),r.updateProjectionMatrix(),r.updateMatrixWorld(),r}function Q(){b&&(u&&(e.remove(u.root),u.dispose()),u=Ue(b,z,$),u.layers.buildings.visible=L,u.layers.roadsBridges.visible=I,u.layers.roadsTunnels.visible=E,u.layers.rail.visible=R,u.layers.grid100.visible=S,u.facadeMat.uniforms.uSlopeHighlight.value=P?1:0,e.add(u.root))}function pe(){if(!b)return;const t=b.audit,[l,k]=T(),W=o.info.render;f.innerHTML=`
      <h3>${a("Camera Presets","地标与压力测试视角")}</h3>
      <div class="ms-presets">${O.map(F=>`<button data-preset="${F.id}">${y==="zh"?F.zh:F.en}</button>`).join("")}</div>
      <h3>${a("Engine Diagnostics & Toggles","引擎诊断图层")}</h3>
      <div class="ms-toggles">
        <label><input type="checkbox" data-toggle="grid" ${S?"checked":""}> ${a("100m engine cell grid","叠加当前 100m 引擎网格")}</label>
        <label><input type="checkbox" data-toggle="slope" ${P?"checked":""}> ${a("Highlight slope drops (>3m / >6m)","高亮坡地落差（>3m 黄 / >6m 红）")}</label>
        <label><input type="checkbox" data-toggle="grade" ${$?"checked":""}> ${a("3D grade-separated bridges","三维高架/立交分层（取消即展平）")}</label>
        <label><input type="checkbox" data-toggle="tunnels" ${E?"checked":""}> ${a("Tunnels (cyan underground)","地下隧道（青色示意）")}</label>
        <label><input type="checkbox" data-toggle="rail" ${R?"checked":""}> ${a("Rail & metro lines","铁路与地铁线路")}</label>
        <label><input type="checkbox" data-toggle="buildings" ${L?"checked":""}> ${a("Buildings (8,312)","现代建筑体块（8,312）")}</label>
        <label><input type="checkbox" data-toggle="pins" ${A?"checked":""}> ${a("Landmark pins","地标标注")}</label>
      </div>
      <h3>${a("Live Renderer Telemetry","实时渲染指标")}</h3>
      <table class="ms-table">
        <tr><td>${a("Focus cell","当前网格")}</td><td data-stat="cell">${l}, ${k}</td></tr>
        <tr><td>${a("Draw calls","Draw Calls")}</td><td data-stat="calls">${W.calls}</td></tr>
        <tr><td>${a("Triangles","三角形数")}</td><td data-stat="tris">${W.triangles.toLocaleString("en-US")}</td></tr>
        <tr><td>${a("FPS","帧率")}</td><td data-stat="fps">${D}</td></tr>
      </table>
      <h3>${a("Core Basin Engine Stress Audit","现代核心盆地引擎压力统计")}</h3>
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
    `}function ve(){const t=f.querySelector('[data-stat="cell"]');if(!t)return;const[l,k]=T();t.textContent=`${l}, ${k}`,f.querySelector('[data-stat="calls"]').textContent=String(o.info.render.calls),f.querySelector('[data-stat="tris"]').textContent=o.info.render.triangles.toLocaleString("en-US"),f.querySelector('[data-stat="fps"]').textContent=String(D)}const q=new fe;function we(t){if(M.style.display=A?"":"none",!A)return;const l=d.clientWidth,k=d.clientHeight,W=ae(z);for(const F of H)q.set(F.wx,W(F.wx,F.wz)+F.h+18,F.wz).project(t),q.z<-1||q.z>1?F.el.style.display="none":(F.el.style.display="",F.el.style.left=`${(q.x*.5+.5)*l}px`,F.el.style.top=`${(-q.y*.5+.5)*k}px`)}function se(){const t=d.clientWidth,l=d.clientHeight;t&&l&&o.setSize(t,l,!1)}function oe(){if(V)return;w=requestAnimationFrame(oe);const t=G();o.render(e,t),we(t),B++;const l=performance.now();l-C>=500&&(D=Math.round(B*1e3/(l-C)),B=0,C=l,ve())}let U=null;d.addEventListener("contextmenu",t=>t.preventDefault()),d.addEventListener("pointerdown",t=>{d.setPointerCapture(t.pointerId),U={btn:t.button,x:t.clientX,y:t.clientY},d.classList.add("dragging")}),d.addEventListener("pointermove",t=>{if(!U)return;const l=t.clientX-U.x,k=t.clientY-U.y;if(U.x=t.clientX,U.y=t.clientY,U.btn===2&&!g)s.yaw-=l*.005,s.pitch=Math.max(.18,Math.min(1.42,s.pitch+k*.005));else{const W=s.dist/Math.max(400,d.clientHeight),F=g?Math.atan2(1060,2140):s.yaw,te=Math.cos(F),ne=-Math.sin(F),Y=-Math.sin(F),X=-Math.cos(F);s.tx-=(l*te-k*Y)*W,s.tz-=(l*ne-k*X)*W}});const ie=()=>{U=null,d.classList.remove("dragging")};d.addEventListener("pointerup",ie),d.addEventListener("pointercancel",ie),d.addEventListener("wheel",t=>{t.preventDefault(),s.dist=Math.max(180,Math.min(9500,s.dist*Math.exp(t.deltaY*.0012)))},{passive:!1});function ee(){V||(V=!0,cancelAnimationFrame(w),re.disconnect(),u?.dispose(),o.dispose(),c.close(),c.remove())}c.addEventListener("click",t=>{const l=t.target.closest("[data-ms], [data-preset]");if(l){if(l.dataset.preset){const k=O.find(W=>W.id===l.dataset.preset);k&&(s.tx=k.target[0],s.tz=k.target[1],s.dist=k.dist,s.yaw=k.yaw,s.pitch=k.pitch);return}switch(l.dataset.ms){case"exit":ee();break;case"compare100m":{const k=T();ee(),m(k);break}case"camMode":g=!g,h.setAttribute("aria-pressed",String(g)),h.textContent=g?a("Camera: Campaign Ortho (Fixed)","视角：引擎固定正交"):a("Camera: Free Perspective","视角：自由透视");break;case"relief":z=z==="real"?"engine":z==="engine"?"flat":"real",x.textContent=z==="real"?a("Relief: True 1×","地形：真实 1×"):z==="engine"?a("Relief: Engine 2.4×","地形：引擎 2.4× 夸张"):a("Relief: Flat 0m","地形：完全平坦"),Q();break}}}),c.addEventListener("change",t=>{const l=t.target;if(!(!l.dataset.toggle||!u))switch(l.dataset.toggle){case"grid":S=l.checked,u.layers.grid100.visible=S;break;case"slope":P=l.checked,u.facadeMat.uniforms.uSlopeHighlight.value=P?1:0;break;case"grade":$=l.checked,Q();break;case"tunnels":E=l.checked,u.layers.roadsTunnels.visible=E;break;case"rail":R=l.checked,u.layers.rail.visible=R;break;case"buildings":L=l.checked,u.layers.buildings.visible=L;break;case"pins":A=l.checked;break}}),c.addEventListener("cancel",t=>{t.preventDefault(),ee()});const re=new ResizeObserver(se);re.observe(d),se(),fetch(Ie).then(t=>{if(!t.ok)throw new Error(`HTTP ${t.status}`);return t.json()}).then(t=>{V||(b=t,Q(),p.remove(),pe(),oe())}).catch(t=>{p.textContent=`Failed to load modern core-basin dataset: ${t instanceof Error?t.message:String(t)}`})}export{qe as mountModernStress};
