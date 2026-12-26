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

  // ---------- 主人的头在 girl.js ----------
  const girl0 = Girl({ mesh, group, std }), { hairFlow, skin, SK, BL, HR } = girl0, mkHead = VRM.on ? VRM.mkHead : girl0.mkHead; // 试验：头换成 VRoid 模型的

  return { house, stump, arch, pot, wheel, mkHead, hairFlow, skin, SK, BL, HR };
};
