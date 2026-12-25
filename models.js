/* 笼子里的家具和主人。和仓鼠同一套语言：圆、厚、短胖，五官小而低。
   占地和高度都是玩法定死的（木屋顶 30、木桩 4、拱门 8、花盆 12 能踩），所以“可爱”只能长在轮廓的圆角、颜色和小零件上，不能改尺寸。 */
const Models = ({ M, mesh, group, box, cyl, ball, lathe, extr, put, std }) => {
  const { E, C, X } = Sculpt, B = CAGE.bed, V = (...a) => new T.Vector3(...a);
  // 木纹：比真木头更软、更大块，远看干净，近看有年轮
  const wood = (q, k = 1) => `vec3 q=${q};float g=fbm(q*vec3(.05,.9,.9)*${k.toFixed(2)}+3.);float rg=sin((q.y+q.z*.6+g*5.)*1.5*${k.toFixed(2)})*.5+.5;float fi=vn(q*vec3(.4,9.,9.));K*=mix(vec3(.80,.73,.64),vec3(1.05),clamp(rg*.5+g*.55+.1,0.,1.));K*=.95+.08*fi;hgt=(rg*.4+fi*.3)*.01;rgh=-rg*.08;`;
  const inst = (geo, mat, list, p) => { const im = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(); list.forEach(([pos, rot, s, c], i) => { o.position.set(...pos); o.rotation.set(...rot); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (c) im.setColorAt(i, col(c)); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; p.add(im); return im; };
  const tube = (pts, r, mat, p, n = 24) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => q.isVector3 ? q : V(...q))), n, r, 8), mat, p);
  const leafG = new T.SphereGeometry(1, 12, 8), leafM = solid({ roughness: .75 }, 'K*=.9+.2*vn(vO*3.);K*=1.-.22*smoothstep(.1,.0,abs(vO.z));'), LV = ['#93a577', '#a5b487', '#82976b', '#b3bd90'];
  const cream = std('#f3e7d2', { roughness: .6 }), rose = std('#d29a88', { roughness: .65 });

  // ---------- 木屋 ----------
  function house(cage) {
    const g = group(cage, 26, B - .4, -11), wm = solid({ vertexColors: true, roughness: .62 }, wood('vO.yxz+vec3(floor((vO.x+40.)/3.95)*5.,0.,floor((vO.x+40.)/3.95)*9.)')), tone = ['#ecd9b8', '#e2caa4', '#f1e3ca', '#dcc39d', '#e8d3b0'];
    let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const wall = (n, w, sub) => Sculpt.mesh([...[...Array(n)].map((_, i) => X([(i - (n - 1) / 2) * w, 7.4, (r() - .5) * .22], [w / 2 - .03, 7.7, .82], .62, tone[(r() * 5) | 0], { k: .1, rot: [0, 0, (r() - .5) * .012] })), ...sub], { s: .3, k: .1 });
    const W1 = wall(6, 4, [E([3.5, 8.6, 0], [2.7, 2.7, 5], '#cfae7d', { sub: 1, paint: 1, k: .35, ck: .5 })]), W2 = wall(6, 4, []), W3 = wall(4, 3.95, [C([0, -6, 0], [0, 5.4, 0], 4.1, 4.1, '#cfae7d', { sub: 1, paint: 1, k: .35, ck: .5 })]), W4 = wall(4, 3.95, []);
    mesh(W1, wm, g, 0, 0, 8.65); mesh(W2, wm, g, 0, 0, -8.65); mesh(W3, wm, g, -11.2, 0, 0).rotation.y = -Math.PI / 2; mesh(W4, wm, g, 11.2, 0, 0).rotation.y = Math.PI / 2;
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { mesh(new T.CylinderGeometry(1.2, 1.35, 16, 24), solid({ color: col('#cda97c'), roughness: .65 }, wood('vO.yxz')), g, a * 11.25, 7, b * 8.75); });
    // 门：一圈胖木块拼的拱
    const blk = rbox(1.35, 1.74, 1.7, .45), bl = []; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; bl.push([[-12.15, 5.4 + Math.sin(a) * 4.75, Math.cos(a) * 4.75], [-a, 0, 0], [1, 1, 1], i % 2 ? '#d29a88' : '#f3e7d2']); } for (const z of [-1, 1]) for (let i = 0; i < 4; i++) bl.push([[-12.15, 3.75 - i * 1.62, z * 4.8], [0, 0, 0], [1, .9, 1], i % 2 ? '#f3e7d2' : '#d29a88']);
    inst(blk, solid({ roughness: .6 }, 'K*=.93+.12*vn(vO*2.5);'), bl, g);
    // 门牌：一个爪印
    const pl = group(g, -12.35, 12.35, 0); pl.rotation.set(.05, -Math.PI / 2, 0); box(4.6, 2.5, .7, cream, pl, 0, 0, 0, .34); ball(.62, rose, pl, 0, -.28, .36, 1.1, .85, .25); [[-.78, .3], [-.27, .66], [.27, .66], [.78, .3]].forEach(([x, y]) => ball(.25, rose, pl, x, y, .36, 1, 1.15, .4));
    // 圆窗、窗台花
    mesh(new T.TorusGeometry(2.95, .62, 16, 56), cream, g, 3.5, 8.6, 9.45); [0, Math.PI / 2].forEach(a => { const c = cyl(.27, .27, 5.4, cream, g, 3.5, 8.6, 9.3); c.rotation.z = a; });
    box(7, 1.5, 1.9, solid({ color: col('#cda97c'), roughness: .65 }, wood('vO')), g, 3.5, 4.75, 10.2, .5); const lv = [], bd = []; for (let i = 0; i < 34; i++) { const x = .5 + r() * 6, z = 9.7 + r() * 1.3; lv.push([[x, 5.5 + r() * .8, z], [r() - .5, r() * 6, (r() - .5) * 1.6], [.55 + r() * .3, .13, .34], LV[(r() * 4) | 0]]); } for (let i = 0; i < 9; i++) bd.push([[.7 + i * .7, 6.2 + r() * .55, 9.8 + r() * .9], [r(), r(), 0], [.34, .3, .34], ['#f6ead2', '#e7b9a5', '#efd49a'][i % 3]]);
    inst(leafG, leafM, lv, g); inst(leafG, std('#ffffff', { roughness: .8 }), bd, g);
    // 屋顶：从屋脊往两边铺的圆瓦，坡度见 roofUp，仓鼠站得住
    const sh = new T.Shape(); sh.moveTo(-1.5, 0); sh.lineTo(1.5, 0); sh.lineTo(1.5, 1.7); sh.absarc(0, 1.7, 1.5, 0, Math.PI, false); sh.lineTo(-1.5, 0); const tg = new T.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 2, curveSegments: 10 }).rotateX(Math.PI / 2), tl = [], TC = ['#93aaa8', '#85a09f', '#a1b5b0', '#7b9796', '#98aea6'];
    const up = z => roofUp(z - 11), pit = z => Math.atan((up(z) - up(z + 2.9)) / 2.9) + .1;
    for (const d of [-1, 1]) for (let k = 0; k < 6; k++) for (let i = 0; i < 10; i++) { const x = (i - 4.5 + (k % 2 ? .5 : 0)) * 3.02; if (Math.abs(x) > 13.8) continue; const z = 8.1 - k * 1.55, last = k === 0; if (last) tl.push([[x, 15.75, d * 10.75], [d > 0 ? 1.15 : -1.15, d > 0 ? 0 : Math.PI, 0], [.97, 1, .85], TC[(r() * 5) | 0]]); tl.push([[x, 16.1 + up(z), d * z], [d * pit(z), d > 0 ? 0 : Math.PI, (r() - .5) * .03], [.97, 1, .95], TC[(r() * 5) | 0]]); }
    // 欧拉角顺序是 XYZ：背面那排先绕 y 转半圈，倾角才朝外
    inst(tg, solid({ roughness: .8 }, 'float n=vn(vO*1.6);K*=.88+.2*n;K*=1.-.16*smoothstep(1.2,.2,vO.z);hgt=n*.02;'), tl.map(([p, q, s, c]) => [p, q, s, c]), g);
    box(26.6, 1.5, 21, solid({ color: col('#c8a880'), roughness: .7 }, wood('vO')), g, 0, 15.1, 0, .6);
    // 山墙和两头的封檐板，顺着坡走
    const gab = (t, b, w, dp, m, x) => { const q = new T.Shape(), n = 28; for (let i = 0; i <= n; i++) { const z = (i / n * 2 - 1) * w; i ? q.lineTo(z, up(z) + t) : q.moveTo(z, up(z) + t); } if (b === null) { q.lineTo(w, 15); q.lineTo(-w, 15); } else { const R = (t - b) / 2, nose = d => { for (let j = 1; j < 9; j++) { const a = j / 9 * Math.PI; q.lineTo(d * (w + Math.sin(a) * R), up(w) + (t + b) / 2 + d * Math.cos(a) * R); } }; nose(1); for (let i = n; i >= 0; i--) { const z = (i / n * 2 - 1) * w; q.lineTo(z, up(z) + b); } nose(-1); /* 两头收圆，不然切口是一块深色方木头，像悬在屋檐边上 */ } const e = mesh(new T.ExtrudeGeometry(q, { depth: dp - .4, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 3, curveSegments: 4 }), m, g, x - dp / 2 + .2, 0, 0); e.rotation.y = Math.PI / 2; };
    gab(15.75, null, 10.2, 26.4, solid({ color: col('#e2caa4'), roughness: .7 }, wood('vO.yxz')), 0); [-1, 1].forEach(d => gab(16.4, 14.3, 10.3, 1.3, solid({ color: col('#e9d6b6'), roughness: .65 }, wood('vO')), d * 13.7));
    const rd = mesh(new T.CylinderGeometry(.6, .6, 27, 16), std('#7b9796', { roughness: .8 }), g, 0, 15.98 + RISE, 0); rd.rotation.z = Math.PI / 2;
    // 常春藤：从右前角爬上屋檐，打断直线
    const vp = [[11.6, -.5, 10], [12.3, 3.5, 10.1], [11.5, 7, 10.2], [12.4, 10.6, 10.2], [11.7, 13.6, 10.9], [9.4, 15.2, 12], [6.2, 14.6, 12.3], [3.6, 14.9, 12.2]], cv = new T.CatmullRomCurve3(vp.map(q => V(...q))); mesh(new T.TubeGeometry(cv, 60, .16, 6), std('#8a8a5e'), g); const vl = [], P = V(); for (let i = 0; i < 30; i++) { cv.getPoint(.06 + i / 30 * .94, P); const a = r() * 6.28, q = .8 + r() * .5; vl.push([[P.x + Math.cos(a) * .5, P.y + Math.sin(a) * .5, P.z + .3 + r() * .3], [1.2 + (r() - .5) * .7, (r() - .5) * .8, a], [q * .85, .13, q * .62], LV[(r() * 4) | 0]]); } inst(leafG, leafM, vl, g);
    return g;
  }

  // ---------- 木桩：树皮是真的凹凸，根往外撑 ----------
  function stump(g) {
    const N = 168, R = 30, pos = [], cl = [], ix = [], dk = col('#5d4638'), lt = col('#b09479'), ms = col('#93a06e'), cr = col('#ecd6b0'), t = new T.Color(); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const sil = a => 1 + Math.sin(a * 3 + 1) * .022 + Math.sin(a * 5 + .4) * .016, rad = (a, y) => 5 * sil(a) + 1.25 * Math.exp(-(y + .5) * .85) * (.3 + .7 * Math.pow(.5 + .5 * Math.cos(a * 5 + .7), 1.5));
    const ridge = (a, y) => { const u = a / TAU * 24 + .42 * Math.sin(y * .9 + a * 3) + .2 * Math.sin(y * 2.3 + a * 8), v = y * .55 + Math.sin(a * 24) * .6 + Math.floor(u) * .37; return Math.pow(Math.abs(Math.sin(u * Math.PI)), .55) * (.55 + .45 * Math.pow(Math.abs(Math.sin(v * Math.PI)), .35)); };
    for (let j = 0; j <= R; j++) for (let i = 0; i < N; i++) {
      const a = i / N * TAU, q = j / R; let y, k, c = 1, w = 0; if (q <= .8) { y = -1 + q / .8 * 4.7; const e = ridge(a, y); k = rad(a, y) + e * .46 - .1; c = e; } else { const h = (q - .8) / .2 * Math.PI * .85, e = ridge(a, 3.7); y = 3.7 + Math.sin(h) * .42; k = rad(a, 3.7) + (e * .46 - .1) * Math.max(0, Math.cos(h)) - (1 - Math.cos(h)) * .28; c = lerp(e, 1, clamp(h, 0, 1)); w = clamp((h - 1) / .5, 0, 1); }
      pos.push(Math.cos(a) * k, y, Math.sin(a) * k); t.copy(dk).lerp(lt, clamp(c * 1.15 - .1, 0, 1)); const m = clamp(Math.sin(a * 1.0 - .2) * 1.3 - .55 + Math.sin(a * 13 + y * 3) * .22 - Math.abs(y - 3.4) * .25, 0, 1); t.lerp(ms, m * .75); t.lerp(cr, w); cl.push(t.r, t.g, t.b);
      if (j < R) { const b = (i + 1) % N, o = j * N; ix.push(o + i, o + i + N, o + b, o + b, o + i + N, o + b + N); }
    }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); bg.setIndex(ix); bg.computeVertexNormals(); mesh(bg, solid({ vertexColors: true, roughness: .95 }, 'float n=vn(vec3(vO.x*2.,vO.y*.9,vO.z*2.));K*=.84+.3*n;hgt=n*.05+vn(vO*7.)*.015;'), g);
    const fp = [0, 3.99, 0], fi = []; for (let j = 1; j <= 6; j++) for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, q = j / 6, k = (rad(a, 3.7) - .3) * q; fp.push(Math.cos(a) * k, 3.99 - q * q * .13, Math.sin(a) * k); const b = (i + 1) % 96, o = 1 + (j - 2) * 96; if (j === 1) fi.push(0, 1 + b, 1 + i); else fi.push(o + i, o + b, o + i + 96, o + b, o + b + 96, o + i + 96); } const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setIndex(fi); fg.computeVertexNormals();
    mesh(fg, solid({ color: col('#e9cfa2'), roughness: .8 }, 'float a=atan(vO.z,vO.x);float r=length(vO.xz-vec2(.4,-.3))+vn(vec3(cos(a)*1.6,sin(a)*1.6,1.))*.9;float s=smoothstep(.15,.95,sin(r*6.2)*.5+.5);K*=mix(vec3(.80,.68,.54),vec3(1.05),s);K*=mix(vec3(.86,.74,.6),vec3(1.),smoothstep(.2,1.3,r));float ck=smoothstep(.09,.0,abs(vO.x*.55+vO.z*.83-.1+vn(vO*2.)*.25))*smoothstep(4.4,.8,r)*step(0.,vO.x);K*=1.-ck*.45;hgt=s*.025-ck*.06;'), g);
    g.add(Fluff.moss());
    // 小蘑菇一家、一根冒出来的嫩芽、一截断枝
    [[2.62, 6.35, 2.5, 1.15, .1], [2.88, 6.75, 1.7, .8, -.12], [2.42, 6.6, 1.25, .62, .16]].forEach(([a, k, h, c, tl]) => { const m = group(g, Math.cos(a) * k, -.2, Math.sin(a) * k); m.rotation.z = tl; lathe([[0, 0], [c * .42, 0], [c * .32, h * .5], [c * .3, h], [0, h]], cream, m, 0, 0, 0, 20); lathe([[0, h + c * .78], [c * .45, h + c * .7], [c * .85, h + c * .4], [c, h + .02], [c * .9, h - .1], [c * .3, h + .02]], rose, m, 0, 0, 0, 28); [[.3, .45], [2.2, .55], [4.2, .5]].forEach(([b, q]) => ball(c * .13, cream, m, Math.cos(b) * c * q, h + c * (.76 - q * q * .55), Math.sin(b) * c * q, 1, .5, 1)); });
    const sp = group(g, Math.cos(4.3) * 4.75, 4, Math.sin(4.3) * 4.75); tube([[0, -.2, 0], [.08, .6, 0], [0, 1.25, 0]], .09, std('#9fb070'), sp, 8); [-1, 1].forEach(d => { const l = mesh(leafG, std('#adc07c', { roughness: .7 }), sp, d * .5, 1.42, 0); l.scale.set(.58, .1, .34); l.rotation.z = d * .5; });
    const br = group(g, Math.cos(5.35) * 5.2, 2, Math.sin(5.35) * 5.2); br.rotation.set(0, -5.35, -Math.PI / 2 + .35); mesh(new T.CylinderGeometry(.85, 1.25, 1.7, 20), solid({ color: col('#93755b'), roughness: 1 }, 'float n=vn(vec3(atan(vO.z,vO.x)*4.,vO.y*.8,1.));K*=.7+.5*n;hgt=n*.12;'), br, 0, .5, 0); mesh(new T.CylinderGeometry(.74, .8, .12, 20), std('#ecd6b0'), br, 0, 1.36, 0);
  }

  // ---------- 拱门：积木彩虹 ----------
  function arch(g) {
    const s = new T.Shape(), w = 6.55, t = 7.55, c = 1.5; s.moveTo(-w, -.6); s.lineTo(-w, t - c); s.quadraticCurveTo(-w, t, -w + c, t); s.lineTo(w - c, t); s.quadraticCurveTo(w, t, w, t - c); s.lineTo(w, -.6); s.lineTo(4.4, -.6); s.lineTo(4.4, 1); s.absarc(0, 1, 4.4, 0, Math.PI, false); s.lineTo(-4.4, -.6); s.lineTo(-w, -.6);
    const e = new T.ExtrudeGeometry(s, { depth: 8.1, bevelEnabled: true, bevelSize: .45, bevelThickness: .45, bevelSegments: 5, curveSegments: 36 }), paint = `float r=vO.y<1.?abs(vO.x):length(vO.xy-vec2(0.,1.));float f=smoothstep(.45,.75,abs(vON.z));vec3 P=K;float b=0.;for(int i=0;i<3;i++){float e=5.+float(i)*.95;float d=r-e;vec3 c=i==0?${v3('#d9a492')}:i==1?${v3('#ecd3a0')}:K;P=mix(P,c,smoothstep(-.03,.03,d));b=max(b,smoothstep(.09,.0,abs(d)));}P=mix(${v3('#f3e7d2')},P,smoothstep(-.03,.03,r-5.));K=mix(K,P,f);`;
    put(new T.Mesh(e, solid({ color: col('#b4c1ad'), roughness: .65 }, paint + wood('vO', .9) + 'K*=1.-b*f*.35;hgt-=b*f*.06;')), g, 0, 0, -4.05);
  }

  // ---------- 倒扣的花盆 ----------
  const pot = g => lathe([[0, 11.75], [1, 11.8], [1.15, 11.4], [1.35, 11.9], [4.3, 12], [5, 11.8], [5.28, 11.2], [5.6, 5], [5.75, 4.55], [6.15, 4.4], [6.4, 4], [6.42, .2], [6.2, -.4], [5.6, -.6]], solid({ color: col('#cf9d83'), roughness: .92 }, `float n=fbm(vO*1.1);float a=atan(vO.z,vO.x);K*=.86+.26*n;float o=0.;for(int i=0;i<2;i++){float y=vO.y-(i==0?8.9:7.1),u=a/${TAU.toFixed(5)}*11.+float(i)*.5;o=max(o,smoothstep(.62,.54,length(vec2((fract(u)-.5)*3.1,y))+.05*vn(vO*4.)));}o=max(o,smoothstep(.3,.24,abs(vO.y-2.2+sin(a*18.)*.42)));K=mix(K,${v3('#f3e6d0')}*(.92+.12*n),o*.92);hgt=vn(vO*8.)*.01+n*.04+o*.02;`), g, 0, 0, 0, 72);

  // ---------- 跑轮：背板是一朵向日葵，转起来一眼就看得见；软木跑道 ----------
  function wheel(cage, WR) {
    const w = group(cage, -30, B + 12.6, -13), sp = group(w), birch = ax => solid({ color: col('#e6d2b0'), roughness: .6 }, wood(ax));
    mesh(new T.CylinderGeometry(WR + .3, WR + .3, .8, 96).rotateX(Math.PI / 2), solid({ color: col('#ecdcc0'), roughness: .65 }, wood('vO', .8) + `if(vON.z>.5){float r=length(vO.xy),a=atan(vO.y,vO.x);float p1=3.4+5.6*pow(abs(cos(a*6.5)),.62),p2=3.2+6.6*pow(abs(sin(a*6.5)),.62);float e2=smoothstep(.1,-.1,r-p2),e1=smoothstep(.1,-.1,r-p1);vec3 Y=${v3('#e6c07c')},Z=${v3('#d8a866')};float ve=.93+.09*sin(a*78.);K=mix(K,Z*ve,e2);K=mix(K,mix(Y,Y*1.08,smoothstep(3.,9.,r))*ve,e1);float ln=max(smoothstep(.22,.0,abs(r-p1)),smoothstep(.22,.0,abs(r-p2))*(1.-e1));K*=1.-ln*.3;hgt+=e1*.05+e2*.05-ln*.05;}`), sp, 0, 0, -4.8);
    const cd = mesh(new T.SphereGeometry(3.7, 48, 24), solid({ color: col('#8a6148'), roughness: .85 }, 'float r=length(vO.xy),a=atan(vO.y,vO.x);float q=sin(a*13.+r*4.6)*sin(a*13.-r*4.6);float d=smoothstep(-.1,.5,q);K*=mix(.62,1.2,d);K=mix(K,K*1.35,smoothstep(1.4,.4,r));hgt=d*.09;'), sp, 0, 0, -4.4); cd.scale.z = .26;
    const cork = solid({ color: col('#d3ae88'), roughness: .95, side: T.DoubleSide }, `float n=vn(vO*3.2),f=vn(vO*9.);K*=.84+.26*n;K*=mix(.66,1.,smoothstep(.2,.32,f));float u=(atan(vO.y,vO.x)/${TAU.toFixed(5)}+.5)*56.;float t=smoothstep(.3,.16,abs(fract(u)-.5));K*=.84+.2*t;if(mod(floor(u),7.)<.5)K=mix(K,${v3('#f3e7d2')},t*.85);hgt=t*.16+f*.02;`);
    mesh(new T.CylinderGeometry(WR - .1, WR - .1, 9.2, 120, 1, true).rotateX(Math.PI / 2), cork, sp, 0, 0, 0); mesh(new T.CylinderGeometry(WR + .3, WR + .3, 9.2, 96, 1, true).rotateX(Math.PI / 2), birch('vec3(atan(vO.y,vO.x)*9.,vO.z,1.)'), sp, 0, 0, 0);
    const rim = mesh(new T.TorusGeometry(WR + .1, .72, 18, 110), birch('vec3(atan(vO.y,vO.x)*9.,length(vO.xy),vO.z)'), sp, 0, 0, 4.6); rim.scale.z = 1.15;
    const pegs = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pegs.push([[Math.cos(a) * (WR + .1), Math.sin(a) * (WR + .1), 5.38], [0, 0, 0], [.36, .36, .2], i % 3 ? '#c9a274' : '#d29a88']); } inst(new T.SphereGeometry(1, 16, 12), std('#ffffff', { roughness: .6 }), pegs, sp);
    [-1, 1].forEach(s => { const l = box(2.3, 17, 1.6, birch('vO.yxz'), w, s * 4.4, -6.3, -6.5, .75); l.rotation.z = s * .56; ball(1.75, rose, w, s * 9.4, -12.3, -5.6, 1.1, .8, 1.5); }); box(17.5, 1.7, 2.6, birch('vO'), w, 0, -12.2, -6, .8); const hub = cyl(1.9, 1.9, 1.4, rose, w, 0, 0, -6.4); hub.rotation.x = Math.PI / 2; ball(1.2, cream, w, 0, 0, -7.1, 1, 1, .5);
    return [w, sp];
  }

  // ---------- 主人：玩偶一样的脸。黑豆眼和仓鼠是一对 ----------
  const SK = '#f4c9ab', BL = '#eea291', HR = '#454147', HL = '#645e64' /* 墨色偏灰：跟木头、仓鼠的棕色拉开 */, dark = std('#2a1a18', { roughness: .1 }), shine = new T.MeshBasicMaterial({ color: 0xffffff });
  const skin = solid({ vertexColors: true, roughness: .62, emissive: col('#d98f72'), emissiveIntensity: .07 }, 'float n=vn(vO*2.5);K*=.97+.05*n;K+=vec3(.12,.03,.02)*pow(max(0.,1.-abs(normalize(vNormal).z)),3.);');
  const MOOD = {
    calm: { b0: 0, b1: 0, b2: 0, lid: 0, dr: 0, joy: 0, sz: 1, w: 1.5, c: .32, u: 0, d: 0, k: 0 }, // 平静
    surprise: { b0: .65, b1: 1, b2: .75, lid: 0, sz: 1.12, w: .72, c: 0, u: .5, d: .75, k0: 420 }, // 惊讶：只有它是一下子跳出来的
    relief: { b0: .95, b1: .5, b2: -.35, lid: .22, dr: .2, w: 1.35, c: .36 }, // 松一口气
    smirk: { b0: .15, b1: .4, b2: .3, lid: .16, w: 1.25, c: .62, k: .3 }, // 忍着笑
    tender: { b0: .75, b1: .35, b2: -.25, lid: .18, dr: .24, w: 1.2, c: .42 }, // 舍不得：眉心抬起来，嘴角还是往上的，不能像要哭
    sleepy: { b0: .35, b1: .1, b2: -.45, lid: .46, dr: .3, w: 1, c: .2 }, // 困
    shut: { b0: .6, b1: .2, b2: -.3, lid: 1, dr: .15, w: 1.1, c: .3 } // 闭着眼：呼一口气，或者睡着了
  }, ZN = 33, ZS = .5, ZX = -8, ZY = -10;
  let headG, earG, hairG, face, hair, zMap; const hairFlow = { value: V(0, 0, 0) }; // hairFlow：头一动，发丝往反方向飘
  function mkHead(awake) {
    if (!headG) {
      const two = f => [-1, 1].flatMap(f);
      const skull = [E([0, .8, -.2], [11.4, 10.8, 10.4], SK), E([0, -4.4, 1.6], [10, 6.6, 8.9], SK, { k: 5 }), ...two(s => [E([s * 5.8, -4.7, 5], [4.1, 3.5, 3.9], SK, { k: 3.5 }), E([s * 7.2, -4, 7], [2.1, 1.5, 1.25], '#e98f7e', { k: 1.8, ck: 4 })]), E([0, -2.5, 10.7], [1.15, .85, .85], '#efab94', { k: 1, ck: 1.6 })]; headG = Sculpt.mesh(skull, { s: .45, k: 1.5 }); // 脖子不长在头上：头低下来时脖子会从后脑勺戳出去，躺下时又会露出一大截
      /* 头发是一整片贴着头型的壳：从头顶的发旋出发，顺着头皮梳到发际线，一路变薄。上面再铺一层很细、贴着倒的发丝。
         以前是一条条粗绺子拼起来的，又圆又粗，加上棕色，看着很怪。现在分绺只靠浅浅的沟和参差的发梢，厚度始终很薄 */
      const HC = V(0, 2.2, -1.5), HR3 = V(11.9, 11.3, 11.5), u0 = V(.16, 1, -.2).normalize(), SC0 = V(0, .8, -.2);
      // 头皮的真实半径（从头心往外看，每个方向有多远），头发按它贴着走
      const GA = 64, GE = 40, RM = new Float32Array(GA * GE), RN = new Float32Array(GA * GE); { const p = headG.attributes.position, q = V(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).sub(SC0); const l = q.length(); const a = ((Math.atan2(q.x, q.z) / TAU + 1) % 1) * GA | 0, e = Math.min(GE - 1, Math.acos(q.y / l) / Math.PI * GE | 0); RM[e * GA + a] += l; RN[e * GA + a]++; } for (let k = 0; k < RM.length; k++) RM[k] = RN[k] ? RM[k] / RN[k] : 0; for (let it = 0; it < 6; it++) for (let e = 0; e < GE; e++) for (let a = 0; a < GA; a++) { const k = e * GA + a; if (!RM[k]) { let t = 0, n = 0; for (const [da, de] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = RM[clamp(e + de, 0, GE - 1) * GA + (a + da + GA) % GA]; if (v) { t += v; n++; } } if (n) RM[k] = t / n; } }
        /* 正头顶是各个方向汇到一点的地方，数值不一样就会裂出一道缝，所以越靠近越往平均值收 */ for (let e = 0; e < 6; e++) { let m = 0; for (let a = 0; a < GA; a++) m += RM[e * GA + a] / GA; const w = 1 - Math.max(0, e - 1) / 5; for (let a = 0; a < GA; a++) RM[e * GA + a] = lerp(RM[e * GA + a], m, w); } }
      /* 耳朵：一片往后倾的薄片，前缘贴着脸，后缘张开；外圈一道卷边，从耳孔前面绕过头顶收到耳垂，里面一个偏前的浅窝。
         以前是一个朝正侧面的圆饼，中间挖个同心的圆坑，像头盔上的圆盘。要点是：不对称、上宽下窄、凹的地方偏前、不朝正侧面。
         头的网格太粗，捏不出卷边，所以耳朵这一小块单独捏细的：连着头一起融合，再把纯是头皮的面扔掉，接缝处形状、颜色、法线都一样，看不出来 */
      earG = [1].map(s => {
        const fl = .5, lean = .17, cf = Math.cos(fl), sf = Math.sin(fl), at = (f, u, o = 0) => { const a = f * Math.cos(lean) - u * Math.sin(lean), b = f * Math.sin(lean) + u * Math.cos(lean); return [s * (12 - a * sf + o * cf), -2.15 + b, -.75 + a * cf + o * sf]; }; // f 往前，u 往上，o 往外
        const EAR = '#f4bfa1', IN = '#e59c84', P = [], NR = 28, rim = new T.CatmullRomCurve3([[1.3, .35, -.1], [1.35, 1.35, .05], [.75, 2.3, .22], [-.3, 2.6, .32], [-1.3, 2.05, .34], [-1.7, .85, .3], [-1.45, -.5, .22], [-.75, -1.65, .12], [.15, -2.2, -.05]].map(q => V(...q))), rad = t => lerp(.34, .52, Math.sin(Math.PI * Math.min(1, t * 1.15)) ** .7) + .1 * clamp((t - .85) / .15, 0, 1);
        for (let i = 0; i < NR; i++) { const a = rim.getPoint(i / NR), b = rim.getPoint((i + 1) / NR); P.push(C(at(a.x, a.y, a.z), at(b.x, b.y, b.z), rad(i / NR), rad((i + 1) / NR), EAR, { k: .02, ck: 1.2 })); } // 一节节之间要硬接：k 一大，每个接头都会鼓出一粒珠子
        for (const [f, u, o, r, h] of [[-.3, 1, -.2, 1.3, 1.4], [-.35, 0, -.2, 1.25, 1.5], [0, -1, -.15, .95, 1.1]]) P.push(E(at(f, u, o), [.55, h, r], EAR, { k: .6, ck: 1.2, rot: [0, -s * fl, 0] })); // 中间那层薄片
        P.push(E(at(.25, -1.8, -.05), [.62, .95, .9], EAR, { k: .6, ck: 1.2, rot: [0, -s * fl, 0] }), E(at(1.2, -.85, -.15), [.6, .85, .6], EAR, { k: .9, ck: 1.2 })); // 耳垂；耳孔前面微微鼓一点
        P.push(E(at(.1, .25, 1.2), [.95, 1.75, 1], IN, { sub: 1, paint: 1, k: .7, ck: 1.7, rot: [0, -s * fl, 0] })); // 里面只留一个偏前的浅窝，他的脸画得简单，耳朵也别太细
        const g = Sculpt.mesh([...skull, ...P], { s: LITE ? .24 : .15, k: 1.5, box: [[9.8, -5.6, -3.4], [14.1, 1.6, 2.3]] }), p = g.attributes.position, I = g.index.array, out = [], on = new Uint8Array(p.count);
        for (let i = 0; i < p.count; i++) on[i] = Sculpt.field(skull, 1.5, p.getX(i), p.getY(i), p.getZ(i)) > .008 ? 1 : 0; for (let i = 0; i < I.length; i += 3) if (on[I[i]] || on[I[i + 1]] || on[I[i + 2]]) out.push(I[i], I[i + 1], I[i + 2]); g.setIndex(out); return g; // 凹窝不能挖进头皮里，不然头的面会从窝里露出来
      });
      { const g = earG[0].clone(), I = g.index.array; for (const k of ['position', 'normal']) { const a = g.attributes[k]; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); } for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } earG.unshift(g); } // 左右对称，另一只直接镜像，省一半加载时间
      const skullR = q => { const l = q.length(), a = ((Math.atan2(q.x, q.z) / TAU + 1) % 1) * GA - .5, e = clamp(Math.acos(clamp(q.y / l, -1, 1)) / Math.PI * GE - .5, 0, GE - 1.001), a0 = Math.floor(a), e0 = Math.floor(e), fa = a - a0, fe = e - e0, g = (x, y) => RM[Math.min(GE - 1, y) * GA + (x + GA) % GA]; return lerp(lerp(g(a0, e0), g(a0 + 1, e0), fa), lerp(g(a0, e0 + 1), g(a0 + 1, e0 + 1), fa), fe); };
      const curve = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, u] = pts[i], [b, v] = pts[i + 1], t = clamp((x - a) / (b - a), 0, 1), k = t * t * (3 - 2 * t); return u + (v - u) * k; };
      // 发际线有多低（按绕头一圈的角度，0 是正前方，负的是他的右手边）：刘海从偏一侧的发缝斜着落下来，鬓角收尖，绕过耳朵，后颈收短
      const LINE = [[-Math.PI, -7.3], [-2.75, -6.9], [-2.35, -5.4], [-2.05, -2.2], [-1.82, 1], [-1.52, 1.7], [-1.31, -.6], [-1.12, 1.2], [-.85, 3.1], [-.45, 4.2], [-.05, 5], [.2, 6.3], [.36, 7.2], [.56, 6], [.85, 3.9], [1.1, 1.4], [1.31, -.6], [1.52, 1.7], [1.82, 1], [2.05, -2.2], [2.35, -5.4], [2.75, -6.9], [Math.PI, -7.3]];
      const SWEEP = [[-Math.PI, 0], [-1.9, 0], [-.5, -.5], [1.05, .35], [1.9, 0], [Math.PI, 0]]; // 不能变得太陡（每弧度别超过 1）：相邻的头发会交叉，面折起来就是一道黑缝
      // 发梢分成宽窄不一的小绺：[边界角度]，每绺中间长、两边短
      const CUT = []; { let x = -Math.PI; const R = [.62, 1.25, .8, 1.5, .7, 1.05, 1.35, .75]; for (let i = 0; x < Math.PI; i++) { CUT.push(x); x += (Math.abs(x) < 1.4 ? .17 : .24) * R[i * 5 % 8]; } if (Math.PI - CUT[CUT.length - 1] < .14) CUT.pop(); CUT.push(Math.PI); }
      const tuft = az => { let i = 0; while (i < CUT.length - 2 && az > CUT[i + 1]) i++; const w = CUT[i + 1] - CUT[i], u = (az - CUT[i]) / w * 2 - 1; return { u: 1 - Math.abs(u) ** .95, w, id: i }; /* 收成尖，不是圆头 */ };
      const NA = LITE ? 220 : 460, NT = LITE ? 26 : 44, IN = 5, hp = [], hk = [], hf = [], hi = [], kc = new T.Color(), k0 = col(HR), k1 = col(HL);
      const at = (az, y, sw, t, lift) => { const el = clamp((y - HC.y) / HR3.y, -.98, .98), ce = Math.sqrt(1 - el * el), u1 = V(Math.sin(az) * ce, el, Math.cos(az) * ce), a = az - sw * (1 - t) * (1 - t), e1 = V(Math.sin(a) * ce, el, Math.cos(a) * ce).lerp(u1, t).normalize(), th = u0.angleTo(e1), s = Math.sin(th) || 1, q = u0.clone().multiplyScalar(Math.sin((1 - t) * th) / s).addScaledVector(e1, Math.sin(t * th) / s).multiply(HR3).add(HC).sub(SC0); return q.multiplyScalar(skullR(q) / q.length() * (1 + lift)).add(SC0); };
      for (let i = 0; i <= NA; i++) {
        const az = -Math.PI + i / NA * TAU, F = tuft(az), front = 1 - clamp((Math.abs(az) - 1.1) / .5, 0, 1), y = curve(LINE, az) + (front * 1.5 + .5) * (1 - F.u) - front * .5 * Math.sin(F.id * 7.3), sw = curve(SWEEP, az), tone = Math.sin(F.id * 12.9 + 4) * .5 + .5;
        for (let j = 0; j <= NT + IN; j++) {
          const inner = j > NT, t = inner ? 1 - (j - NT) / IN * .3 : j / NT, side = clamp((Math.abs(az) - .9) / .5, 0, 1) * (1 - clamp((Math.abs(az) - 2) / .5, 0, 1)), body = (1 - clamp((t - .3) / .66, 0, 1) ** 1.6) * (1 - side * .3 * t), // 头顶蓬一点，越往发梢越贴；两侧更贴，不然像扣了个碗
            q = at(az, y, sw, t, inner ? .012 : .03 + .1 * body + (F.u - .6) * .012 * t * t + Math.sin(az * 61 + sw * t * 9) * .003 * t);
          hp.push(q.x, q.y, q.z); hf.push(inner ? 0 : lerp(1.5, 3, clamp(t * 4, 0, 1)) * lerp(1, .42, clamp((t - .7) / .3, 0, 1))); kc.copy(k0).lerp(k1, .25 + tone * .35 + .3 * body); hk.push(kc.r, kc.g, kc.b);
        }
      }
      const R1 = NT + IN + 1; for (let i = 0; i < NA; i++) for (let j = 0; j < NT + IN; j++) { const a = i * R1 + j, b = a + R1; hi.push(a, a + 1, b, a + 1, b + 1, b); }
      hairG = new T.BufferGeometry(); hairG.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); hairG.setAttribute('color', new T.Float32BufferAttribute(hk, 3)); hairG.setAttribute('fur', new T.Float32BufferAttribute(hf, 1)); hairG.setIndex(hi); hairG.computeVertexNormals();
      { const N = hairG.attributes.normal, M = new Float32Array(hp.length), a = V(), b = V(), n = V();
        for (let j = 0; j < R1; j++) { a.fromBufferAttribute(N, j).add(b.fromBufferAttribute(N, NA * R1 + j)).normalize(); N.setXYZ(j, a.x, a.y, a.z); N.setXYZ(NA * R1 + j, a.x, a.y, a.z); } // 后脑勺接缝处的法线对齐，不然有一道棱
        const top = V(); for (let i = 0; i < NA; i++) top.add(a.fromBufferAttribute(N, i * R1 + 2)); top.normalize(); for (let i = 0; i <= NA; i++) N.setXYZ(i * R1, top.x, top.y, top.z);
        for (let i = 0; i <= NA; i++) for (let j = 0; j < R1; j++) { const k = i * R1 + j, u = Math.min(j, NT - 1); a.fromBufferAttribute(hairG.attributes.position, i * R1 + u); b.fromBufferAttribute(hairG.attributes.position, i * R1 + u + 1).sub(a); n.fromBufferAttribute(N, k); b.addScaledVector(n, -b.dot(n)).normalize(); M.set([b.x, b.y, b.z], k * 3); }
        hairG.setAttribute('comb', new T.BufferAttribute(M, 3)); }
      hair = furred(hairG, { n: LITE ? 11000 : 52000, w: LITE ? .2 : .085, clump: .5, gather: .12, up: .05, lie: 1, gloss: .7, rad: 14, lod: 2.4, flow: hairFlow });
      /* 五官贴着脸的真实曲面放，不会浮起来也不会陷进去。眉毛、嘴每帧都会动，不能每次都去量脸，
         所以先把脸的正面量成一张高度表 zMap（半厘米一格），要哪一点直接查 */
      { const p = headG.attributes.position, ix = headG.index.array; zMap = new Float32Array(ZN * ZN).fill(-99); for (let t = 0; t < ix.length; t += 3) { const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]], ax = p.getX(a), ay = p.getY(a), bx = p.getX(b) - ax, by = p.getY(b) - ay, cx = p.getX(c) - ax, cy = p.getY(c) - ay, d = bx * cy - cx * by; if (d < 1e-7) continue; const lo = (v, o) => Math.max(0, Math.ceil((v - o) / ZS)), hi = (v, o) => Math.min(ZN - 1, Math.floor((v - o) / ZS)); for (let j = lo(ay + Math.min(0, by, cy), ZY); j <= hi(ay + Math.max(0, by, cy), ZY); j++) for (let i = lo(ax + Math.min(0, bx, cx), ZX); i <= hi(ax + Math.max(0, bx, cx), ZX); i++) { const x = ZX + i * ZS - ax, y = ZY + j * ZS - ay, u = (x * cy - cx * y) / d, v = (bx * y - x * by) / d; if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001) zMap[j * ZN + i] = Math.max(zMap[j * ZN + i], p.getZ(a) + u * (p.getZ(b) - p.getZ(a)) + v * (p.getZ(c) - p.getZ(a))); } } }
      const zAt = (x, y) => { const a = clamp((x - ZX) / ZS, 0, ZN - 1.001), b = clamp((y - ZY) / ZS, 0, ZN - 1.001), i = a | 0, j = b | 0, q = (m, n) => zMap[n * ZN + m]; return lerp(lerp(q(i, j), q(i + 1, j), a - i), lerp(q(i, j + 1), q(i + 1, j + 1), a - i), b - j); };
      face = (x, y) => { const z = zAt(x, y), n = V(zAt(x - .4, y) - zAt(x + .4, y), zAt(x, y - .4) - zAt(x, y + .4), .8).normalize(); return { p: V(x, y, z), n }; };
    }
    const h = new T.Group(); mesh(headG, skin, h); earG.forEach(g => mesh(g, skin, h)); { const [q, s] = hair.children, c = new T.Mesh(q.geometry, q.material); c.castShadow = c.receiveShadow = true; h.add(c, s.userData.twin()); } const line = std('#4d3029', { roughness: .6 });
    const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
    // 一根能随时改形状的软条：给它脸面上的几个点 [x, y]，就贴着脸重新铺一遍，两头是圆的
    const rod = (n, r, mat) => { const S = 7, g = new T.BufferGeometry(), P = new Float32Array((n + 1) * (S + 1) * 3), N = new Float32Array(P.length), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(ix); const m = mesh(g, mat, h); m.castShadow = false; m.frustumCulled = false; const t = V(), b = V();
      return { m, lay(pts, off) { const L = pts.length - 1, at = u => { const f = u * L, i = Math.min(L - 1, f | 0), k = f - i, q = j => pts[clamp(j, 0, L)]; return [0, 1].map(c => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return .5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k); }); }, C = Array.from({ length: n + 1 }, (_, i) => { const q = face(...at(i / n)); q.p.addScaledVector(q.n, off); return q; });
        C.forEach((q, i) => { t.subVectors(C[Math.min(n, i + 1)].p, C[Math.max(0, i - 1)].p).normalize(); b.crossVectors(q.n, t).normalize(); const w = r * Math.sqrt(Math.max(0, 1 - Math.abs(i / n * 2 - 1) ** 7)); for (let j = 0; j <= S; j++) { const a = j / S * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (S + 1) + j) * 3; for (const [d, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { N[k + d] = q.n[e] * c + b[e] * s; P[k + d] = q.p[e] + N[k + d] * w; } } }); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } }; };
    const eyes = [-1, 1].map(s => {
      const f = face(s * 4.7, -.9), e = group(h, f.p.x, f.p.y, f.p.z); e.quaternion.setFromUnitVectors(V(0, 0, 1), f.n.clone().lerp(V(0, 0, 1), .45).normalize());
      const o = group(e), eye = ball(1, dark, o, 0, 0, 0, 1.3, 1.75, .62), hi = ball(.45, shine, o, .38, .66, .5, 1, 1, .4); hi.castShadow = false; ball(.2, shine, o, -.42, -.7, .5, 1, 1, .4).castShadow = false;
      const a = mesh(new T.TorusGeometry(1.35, .2, 10, 32, Math.PI * .84).rotateZ(Math.PI * .08), line, e, 0, 0, .12, false); a.scale.y = .72;
      /* 上眼皮：眼珠从上面平平地切掉一截，切口上压一道睫毛线。试过真的做一片肉色眼皮盖下来，鼓鼓的像青蛙；
         只把眼珠整个压扁也不行，“困”和“心软”看起来都像在眯眼瞪人 */
      const bp = eye.geometry.attributes.position, b0 = bp.array.slice(), l = mesh(new T.SphereGeometry(1, 20, 8), line, o, 0, 0, 0, false);
      return { s, o, a, l, hi, bp, b0, cut: 0, brow: rod(14, .27, std(HR, { roughness: .6 })) };
    });
    const lip = rod(22, .17, std('#a65a4d', { roughness: .6 })), MW = 14, MH = 5; // 张开的嘴：上沿和下沿之间铺一片，里面深，下半截是舌头
    const maw = mesh(paint(new T.PlaneGeometry(1, 1, MW, MH), i => col('#7c3735').lerp(col('#dd8078'), clamp(((i / (MW + 1) | 0) / MH - .45) * 2.4, 0, 1))), skin, h); maw.castShadow = false; maw.frustumCulled = false;
    /* ---------- 表情 ----------
       只有六种，而且都很小：玩具一样的脸配真人的细表情会吓人。让人觉得他活着的是变化的那一下和停顿，不是表情有多细。
       b 眉毛里端、中间、外端各抬多高；lid 上眼皮盖住多少（1 是闭上，画成一道弯），dr 外眼角耷拉多少（不耷拉就像在瞪人）；joy 眼睛笑弯；
       嘴：w 半宽，c 嘴角往上弯多少，u、d 张开时往上、往下多大，k 哪边嘴角更高 */
    const now = { b0: 0, b1: 0, b2: 0, lid: 0, dr: 0, joy: 0, sz: 1, w: 1.5, c: .32, u: 0, d: 0, k: 0 }, vel = {}, KEY = Object.keys(now); let to = MOOD.calm, name = 'calm', mt = 0, clock = Math.random() * 9, wink = 2, gx = 0, gy = 0, sx = 0, sy = 0, sT = 0, talk = 0, drawn = '';
    function draw(shut = 0) {
      const n = now, lid = Math.max(n.lid, shut), joy = n.joy > .5, off = joy || lid > .9, q = v => v.toFixed(3), key = [...KEY.map(k => q(n[k])), q(shut), q(gx), q(gy), q(talk)].join(); if (key === drawn) return; drawn = key;
      eyes.forEach(q => { const { s, o, a, l, hi, bp, b0, brow } = q; o.visible = !off; a.visible = off; a.rotation.z = joy ? 0 : Math.PI; a.position.y = joy ? -.5 : -.35; o.scale.set(n.sz, n.sz, 1); o.position.set(gx * .5, gy * .5, 0);
        if (q.cut !== lid + n.dr) { q.cut = lid + n.dr; const E = 1 - 2 * lid; for (let i = 0; i < bp.count; i++) { const x = b0[i * 3], y = b0[i * 3 + 1], e = E + (.16 * (1 - x * x) - n.dr * s * x) * (lid > .02 ? 1 : 0); bp.setY(i, Math.min(y, e)); } bp.needsUpdate = true; l.visible = lid > .05; const w = Math.sqrt(Math.max(.1, 1 - E * E)); l.position.set(0, (E + .1) * 1.75, .3); l.scale.set(1.3 * w + .16, .13, .36 * w + .1); l.rotation.z = -s * Math.atan(n.dr * 1.35); const hy = Math.min(.66, E * 1.75 - .5); hi.position.y = hy; hi.visible = hy > -.35; } /* 高光跟着眼皮往下让 */ const x = s * n.k * .5; brow.lay([[3.4, 2.45 + n.b0], [4.7, 2.9 + n.b1 + x], [6, 2.35 + n.b2 + x]].map(([x, y]) => [s * x, y]), .06); });
      const open = talk * .55, w = n.w * (1 - open * .25), Y = (x, k) => -5.5 + n.c * x * x * (1 + n.k * Math.sign(x)) + k * Math.pow(Math.max(0, 1 - (x / w) ** 2), .6), u = n.u, d = n.d + open; lip.lay([-1, -.6, -.2, .2, .6, 1].map(t => [t * w, Y(t * w, u)]), .04);
      maw.visible = u + d > .06; if (maw.visible) { const P = maw.geometry.attributes.position, N = maw.geometry.attributes.normal; for (let i = 0; i <= MW; i++) { const x = (i / MW * 2 - 1) * w; for (let j = 0; j <= MH; j++) { const y = lerp(Y(x, u), Y(x, -d), j / MH), f = face(x, y), k = j * (MW + 1) + i; P.setXYZ(k, f.p.x + f.n.x * .05, f.p.y + f.n.y * .05, f.p.z + f.n.z * .05); N.setXYZ(k, f.n.x, f.n.y, f.n.z); } } P.needsUpdate = N.needsUpdate = true; }
    }
    h.mood = (m, now2) => { if (m === name) return; name = m; to = MOOD[m]; mt = 0; if (now2) { Object.assign(now, MOOD.calm, to); draw(); } };
    h.say = d => { h.sayT = d; }; h.sayT = 0; // 说话：嘴一张一合这么多秒
    // gx、gy：眼睛比头先转过去多少。人看东西是眼睛先到、头再跟上；头转到底了，眼睛还能再看过去一点
    h.tick = (dt, ex = 0, ey = 0) => {
      clock += dt; mt += dt; const g = { ...MOOD.calm, ...to }, K = to.k0 || 150, D = 2 * Math.sqrt(K) * .8;
      if (name === 'relief') { g.lid = mt < 1 ? 1 : .24; g.d = mt < 1.1 ? .5 : 0; } // 先闭上眼呼出一口气，再睁开看你
      if (name === 'smirk') { const q = (clock * .37) % 1; g.joy = mt > .5 && q < .34 ? 1 : 0; g.c += Math.sin(clock * 17) * .05 * (q < .34 ? 1 : .3); } // 憋着笑：嘴角一直在抖，隔一会儿眼睛就弯了
      if (name === 'sleepy') g.lid += Math.sin(clock * .9) * .1;
      for (const k of KEY) { let v = vel[k] || 0; const n = Math.max(1, Math.ceil(dt / .012)), d = dt / n; for (let i = 0; i < n; i++) { v += ((g[k] - now[k]) * K - v * D) * d; now[k] += v * d; } vel[k] = v; } now.w = Math.max(.3, now.w); now.u = Math.max(0, now.u); now.d = Math.max(0, now.d);
      if ((sT -= dt) < 0) { sT = .6 + Math.random() * 2.2; sx = (Math.random() - .5) * .22; sy = (Math.random() - .5) * .14; } const e = 1 - Math.exp(-dt * 22); gx = lerp(gx, clamp(ex * .95 + sx, -.62, .62), e); gy = lerp(gy, clamp(-ey * .8 + sy, -.5, .45), e);
      h.sayT = Math.max(0, h.sayT - dt); talk = lerp(talk, h.sayT > 0 ? Math.max(0, .35 + .5 * Math.sin(clock * 19) + .3 * Math.sin(clock * 7.3)) : 0, 1 - Math.exp(-dt * 26));
      if ((wink -= dt) < -.16) wink = Math.random() < .2 ? .12 : 1.8 + Math.random() * 3.6; draw(wink < 0 ? Math.sin(clamp(-wink / .16, 0, 1) * Math.PI) * 1.2 : 0);
    };
    // 直接摆一个睁眼程度，不走表情（睡着的头、拍照用）。o：0 闭 … 1 睁；joy：笑成两道弯
    h.setLids = (o, joy) => { name = ''; to = { lid: o > .24 ? clamp((.95 - o) * .8, 0, .7) : 1, joy: joy ? 1 : 0 }; Object.assign(now, MOOD.calm, to); draw(); }; h.setLids(awake ? .85 : 0); return h;
  }

  return { house, stump, arch, pot, wheel, mkHead, hairFlow, skin, SK, BL, HR };
};
