/* 玩法说明（给以后改这个原型的人）
   目标：越狱。她在收拾行李，仓鼠以为她要走了、以后没人喂，外面又是冬天，所以要先攒够一个冬天的口粮（GOAL），趁她出发前走掉。夜里出笼找吃的，天亮前带回窝才算数。
   所有台词只讲这一条因果：她要走 → 没人喂 → 先攒粮 → 粮够了就走。“其实她一直打算带你走”不预告，留到最后一晚，看见门口那只铺好木屑的小提笼才明白（见 room.js 的 trip）。
   第 3 天傍晚她会当着你的面收拾箱子，拿起快空的粮袋又放下（见 evening）：这个误会要演出来，不能只靠仓鼠猜。
   - 大门第 5 晚才开（OPEN）。粮早早攒满也要等到那天，第 5 晚还没满就接着攒，她的出发日往后挪一天。流程长短不能交给攒粮的快慢：
     高手和新手一晚搬回来的差三倍多，模拟下来只调 GOAL 的话，高手头一两晚就通关，后面几天的内容全看不到。
   - 一晚的节奏：搭台阶、顶天窗出去 → 在地上、桌上、床头翻找 → 塞着腮帮子爬回来 → 吐进窝里 → 睡到天亮。
   - 核心取舍在腮帮子：越满越慢、越响，天窗也得开得越大。越远越高的地方，吃的越值钱。
   - 白天为夜晚服务，不是另一套养成：
     信任（trust）→ 主人带你出去散步，能提前看清吃的在哪；再高一点，她会在笼边留饼干。
     在外面被抓 → 没收嘴里的粮（摆在她床头柜上，下一晚能拿回来，见 seize），天窗压上一本书；重新让她摸，她才拿走。
     压力（stress）→ 被敲玻璃、被手电照、被抓都会涨；太高会看不清、会咬人。跑轮、沙浴、刨坑、躲在窝里能降。
     信任和压力都不给数字：用书、饼干、心跳、视野来表示。信任满了（5），天窗整晚开着：她早就知道，是故意不管的。
   - 目标定在 40：屋里一晚大约有 20–26，坚果袋另算 15，只有一次，第 2 天才出现。只管“有没有压力”，不管流程多长（那是 OPEN 的事）。
     粗略模拟（带回的比例是猜的）：熟手第 2 晚满，一般人第 3 晚，都在第 5 晚迎来结局；新手多半晚一两天。塞之前会写明值多少粮、占哪几格，“带哪样回去”才真的是选择。
   - 每晚不一样，不然第二晚就是重复第一晚：
     最值钱的那一样每晚换地方（见 PLAN）。白天散步时她就坐在屋里，坐在地上能提前看清今晚在哪，散步才有用。
     麻烦也换着来（S.ev）：手机响（快躲）、起夜（躲过几秒，换十几秒没人）、雷雨（跟着闪电走）。三种都不加新规则，只是把“吵→醒”和“光照不到就安全”换个节奏。
     整局收在五个晚上：前三晚各教一种，第 4 晚反过来：她睡不着，得在跑轮上把她哄睡了才出得去（见 restless），之后照常会起夜；台阶那天早上也刚被清空。
     第 5 晚是最后一晚。到时还没攒够的人才有第 6 天，没有新东西了，所以不拉长：笼子跟前多放吃的，让人尽快攒够（见 LATE）。每天都差不多的话，短比长好。
   - 坏事清单（DEEDS）：给通关以后一个再来一次的理由，也让人知道自己错过了什么。没有奖励，不挡进度。
   - 不出笼也能过，但必须是最慢的：每天碗里一颗、摸摸一颗、垫料里埋的一两颗，粗算要七八天。以前光蹲在笼里四天就满，和出去冒险一样快，那就没人需要越狱了。
   - 结局是一个选择，不是一张成绩单（见 lastNight）：游戏叫“越狱”，主线却是每晚回笼子攒粮，两件事以前碰不到一起。
     粮攒够以后不马上切走：白天照常过，她傍晚来看一眼那堆粮（见 farewell），自己回窝睡下才到最后一晚。夜里攒够的，照常看录像、过到第二天，也是睡下才到。
     这一晚没有危险、没有吃的，天窗和门都开着。走出去是离开，粮塞进腮帮子带走，处得好就给她留一颗；爬上她的手心、钻进门口的小提笼、或者回窝睡觉，都是跟她一起走。
     不弹选项，用脚选。想让人关掉游戏时舍不得她，所以重点放在她跪下来、只把手摊在地上的那几秒。
   - 平时的夜里从门缝走，是提前到来的隐藏结局：粮不够就走了，结尾只说一句“冬天还很长”。两种离开都要按住，再在门槛上停一拍，这一拍往回走就不算（见 PART）。
   - 亚克力咬不动、爬不上，唯一的出口是头顶的喂食天窗。所以出笼 = 变高：
     木桩(4) → 拱门(8) → 花盆(12) → 木屋屋顶(16)，每级 4 厘米，仓鼠一次最多爬 4.9。
     没有"正确摆法"：刨垫料会在身后堆出土坡，可以代替矮的那几级。
   - 全局只有一条规则：吵 → 主人醒。屋里屋外是同一套动静。
   - 她睡得多沉，不给条、不给字，只能听。条太准：盯着它跑到 95 再停，就没有险可冒了。
     分三档，每档换一种动静（见 doze）：呼吸又长又匀 → 抽一口气、呼吸变浅变快 → 呼吸声停了、翻身。
     是很轻的呼吸，不是呼噜：她是个安静的女生，打呼噜很怪。
     声音关着也要能玩：声波的样子跟着变，最后一档没有声波，视野边缘会暗下来。
   - 爬是一个看得见的过程：扒住边 → 蹬腿 → 翻上去，要一直往前用力，松手就滑回来。
     不能做成“瞬间上去”，那样读起来是跳，玩家不会知道自己能爬。太高的东西会扒着挠两下，表示够不着。
     外面多一条：布和绳子抓得住，多高都能爬，也能顺着滑下来（见 room.js）。
   - 躲手电只有一条规则：光照不到就安全。有三种办法：
     钻进去：裤腿、袜子、拖鞋（room.js 的 dens），钻进去就一定安全，能一直待着；
     躲在后面：任何东西挡在你和手电中间都算，床底、纸箱、书、拖鞋背后都一样。手电有真影子，黑的地方就是安全的地方；
     趴平：只在软的地方（地毯、衣服、床）管用，而且不能动，是没处可躲时的办法。
     她醒着时，顶上会睁开一只眼睛，直接写“照不到你”，因为鼠眼视角里自己判断不了露没露。
     她不会来翻：躲进去的代价是时间（一次十几秒，天会亮），再加一个“她掀不掀”的随机，玩家学不到东西。
   - 画面里只有三样东西可以最显眼：仓鼠、吃的、那盏蘑菇灯（家）。家具的颜色故意都退一步，别再往上加。
   - 默认是第三人称：先让人喜欢上这只仓鼠，也看得见她摸你、捧你。鼠眼留在 V 和暂停页里。
   - 仓鼠看不远，但听得见、闻得到（见 sense.js）。眼睛管脚下，耳朵管她在哪，鼻子管吃的在哪和回家的路。
     站着不动最灵，跑起来几乎没有，所以“停一下”和“赶时间”是一对取舍。
     这些感官是仓鼠的，不是镜头的：第三人称里一样有，只是以它的身体为圆心。V 只换“从哪儿看”，不换难度。
     色盲（红橙发灰）默认关：画面靠暖色突出吃的和蘑菇灯。开了以后，香气是唯一还有颜色的东西，得靠鼻子找。
   - 跑轮是主人听惯的声音，跑过之后会靠惯性再响一阵，是拖家具的掩护。
     攒满以后还接着跑，轮子会越转越急，最后带着你翻一圈、把你甩出去。养过仓鼠的人都见过这一幕。
     这不是惩罚，是一次“见好就收”的选择：转得越急，惯性越久（13 秒 → 18 秒），甩飞的代价只是晕一秒多，不受伤、不掉吃的。
     同一天甩飞过两次，第三次会抓得住：轮子接着加速、整架晃起来，再不松手才真的飞出去（见 splat）。
     声音、转速、身子往后滑，三样一起提醒，松手就没事，所以不用再写提示。
   - 挠角落的玻璃会吵，所以能叫主人：白天她会过来（喂食、摸、带出去），不用干等；夜里就是把她吵醒。
     亚克力笼没有栏杆可咬，挠角落是同一个意思。一天最多应两次，不然会变成刷好感的按钮。它会出声，所以要按住 E。
   - 饭碗：一天一次，一颗瓜子、三粒饲料，吃完不补。饲料占腮帮子又不算过冬的粮；碗里有剩，她就不加新的。
     碗的作用是教人塞腮帮子，再让人发现“好吃的就这一颗”，从而想出去。它不能是粮食来源。
   - 纸巾带回窝会撕成条铺上去，窝看得见地变厚，也更安心（压力更低）。不用棉花：真的棉絮会缠住仓鼠的脚，懂的人看到会难受。
   - 白天什么都能动手，不把按键锁死：让玩家自己撞上“她醒着”，比写一句“等天黑再搬”更像仓鼠，也更服气。规则只有一条：
     她听见就过来，看见不对就复原（见 fuss / nosy）。搬家具、顶天窗约一秒她就听见，再走两秒半到，听到脚步声马上停手就没事；
     正动手时被看见，家具全部复原；动的是天窗，再压一本书；人已经钻出去了，还掉一点信任、没收嘴里的粮。
     夜里只收最高的一件，白天全收：所以夜里仍然是更好的时机。但白天不断档，这一天接着过。
     跑轮的响声白天也盖得住，可她隔十几秒就会路过看一眼。赶在她路过之前睡下，搬好的才留得到夜里：能赌，但一次只赌得起一小步。
     只和“今天早上的样子”比：前几晚搭好的台阶，她早就看惯了。刨垫料不算，仓鼠刨坑很正常。
     散步时也一样：咬坚果袋、钻门缝、多拿一样，都能做，但她就坐在旁边看着，会马上把你抱回去，散步提前结束。
   - 被抓的代价是主人把最高的一件家具放回原位；垫料保持你刨过的样子，窝里的粮不会丢。
   - 忘掉的瓜子、换垫料、水桶（养过仓鼠的人会认出来，没养过的也玩得懂，所以都不加解说）：
     水壶滴水，那一圈垫料是潮的，瓜子放在那里两天会发芽，苗值两颗瓜子：现在吃，还是叼过去种？
     每四天换一次垫料，把“等”和“囤”都截断：地里的全没了，窝里的奶酪、草莓干也扔掉，只留干粮。前一晚会预告。
     在外面被抓两次以后，她夜里会摆一个水桶：书搭的台阶、桶底一颗很香的花生。掉进去就等天亮被捞，
     这一晚没了，但不掉好感，花生归你。它是玩笑，不是惩罚。
     地上那袋坚果封着口，得跟着她的呼吸声一口口咬开：全屋最大的收获，风险也最大。第二天她会夹上，只此一次。
     不做低温假死、吃便便、饥饿和清洁的数值，也不弹小知识：解释了就不好笑了。
   - 吃的要一口口塞进嘴里（见 stuffing）：捡起来、转一转、塞进腮帮子。占几格就塞多久（约 0.9 / 1.8 / 2.8 秒），塞的时候走不了。
     大的更值钱，也更危险：想拿就得先听清楚她睡得沉不沉。回窝也是一样一样吐出来，看得见今晚带回了什么。
   - 她是一个人，不是巡逻的机器。羁绊靠看得懂的动作，不靠好感条、爱心、对话框，也不解释：
     表情只有六种（models.js 的 MOOD），变化之间留停顿；停顿比五官更像活人。
     抚摸（petting）：头一回她从头顶抓下来，你会缩；之后学会了，手放低、从旁边慢慢过来。你往哪边蹭，她就摸哪边。毛会被压下去再弹起来。
     送吃的（giving）：她摊开手心时，可以把嘴里过冬的粮分她一份。真的少一份，所以才算送。她舍不得吃，摆在床头那排里；夜里爬上去会自己看见，结局里也还在。
     名字（talk / chat）：她说的话只是嗡嗡声，第三天起能听懂一个词。夜里打手电、把你捧起来时叫的都是它：她不是在抓贼，是在找你。
     被抓（grab）：慌 → 捧到脸前 → 呼一口气。没收照旧，规则没变软，变的是玩家怎么理解它。
     每天早上一个小片段（daily），十几秒，没有台词。跑出去被抓的第二天，她一定趴在笼边睡着：守了一夜。
     她脸上有戏时，仓鼠会抬头看她（lookUp），镜头跟着抬起来；玩家自己在转镜头或走路时就不抢。
   原型捷径：她的说话声是合成的嗡嗡声，不是录音；本机打开时，在控制台输入 HAM.jump(3)～HAM.jump(12) 直接跳到发芽、换垫料、水桶、坚果袋、起夜、雷雨、最后一晚、她睡不着的那晚、她收拾箱子的傍晚、粮攒够那天的傍晚（见 jump）；主人是脚本状态机，不会真的"看见"你；散步的路线固定；进度每天早上存一次，存在这台设备的浏览器里，没有账号、不能换设备接着玩；每晚录像的截图也存在这儿（见 petcam.js 的 keep），清了浏览器数据，结局里就只剩第 1 晚那段。 */
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NIGHT = 330, MAXC = 6, R = 2, GOAL = 40, OPEN = 5; // MAXC：还算舒服的量，不是上限，见 load
const EYE = 3.6, EYE_UP = 8.6;
const B = CAGE.bed, ROOF = CAGE.roof, TOPY = CAGE.top + 1.6, CL = 4.9; // CL：一次能爬多高
const ITEMS = World.items, soil = World.bedding, SPEED = { 木桩: 7.5, 拱门: 6, 花盆: 4.6 };
const cv = $('cv');

// 吃的：s 占多少腮帮子，v 值多少粮
const FOOD = { seed: { n: '瓜子', s: 1, v: 1 }, worm: { n: '面包虫干', s: 1, v: 2 }, pellet: { n: '饲料粮', s: 1, v: 0 }, tissue: { n: '纸巾', s: 1, v: 1 }, sprout: { n: '瓜子苗', s: 1, v: 2 }, berry: { n: '草莓干', s: 1, v: 2 }, peanut: { n: '花生', s: 2, v: 3 }, almond: { n: '杏仁', s: 2, v: 3 }, cookie: { n: '威化饼干', s: 3, v: 6 }, cheese: { n: '奶酪', s: 3, v: 7 }, tie: { n: '发圈', s: 2, v: 0 }, tie2: { n: '发圈', s: 2, v: 0 }, eraser: { n: '橡皮', s: 2, v: 0 }, ...Object.fromEntries(['pa', 'pb', 'pc', 'pd', 'pe'].map((k, i) => [k, { n: i < 3 ? '铅笔' : '圆珠笔', s: 3, v: 0 }])) };
/* 腮帮子没有上限：再贪一颗，脸就再大一圈，最后比身子还宽。拦住你的不是一条规则，是你自己的脸：
   过了 MAXC 就走得慢、走到哪都有声音、左摇右晃，钻天窗得一下一下硬挤，每挤一下都响（见 wedge）；被抓还会全部没收。所以“再塞一样”每次都是一个赌。
   load：算快慢用的，超出的部分打对折、封顶，再贪也走得动；face：脸画多大，1 是以前塞满的样子。 */
const load = (top = 13) => Math.min(top, S.cheeks <= MAXC ? S.cheeks : MAXC + (S.cheeks - MAXC) * .5), over = () => clamp((S.cheeks - MAXC) / 9, 0, 1), face = c => c <= MAXC ? c / MAXC : Math.min(2.6, 1 + (c - MAXC) / 7);
/* 她的小东西：发圈、橡皮、笔。夜里能塞进腮帮子偷回窝，一粒粮都不值。
   目标以外的乐子：不提示、不奖励，只有她的反应。第二天早上她趴在地上找，找着找着看向你（daily 的 seek）；换垫料时她看见了，原样放回窝里；结局也带着。
   笔是横着塞的，两头戳在脸外面（见 gnawed）。白天她看着，只能拖。 */
const PENS = ['pa', 'pb', 'pc', 'pd', 'pe'], OWN = ['tie', 'tie2', 'eraser', ...PENS], mine = k => OWN.includes(k), SAME = { tie2: 'tie', pb: 'pa', pc: 'pa', pe: 'pd' }; // 名字一样的合起来数
const HOLE = { tie: [18.2, 0, -5.2], tie2: [23.8, 0, -5.4], eraser: [21, 1.5, -5.4], pa: [12.6, 0, -9, 1.5], pb: [11.6, 0, -10.5, 1.62], pc: [13.6, 0, -13, 1.4], pd: [12.1, .7, -9.6, 1.36], pe: [12.4, .8, -12, 1.7] }; // 窝里靠门的角落，第三件叠在上面。粮堆在另一头，纸窝占了右半边。笔太长，进不了窝，靠在窝外面的墙根
const ROT = ['cheese', 'berry'], bedDay = n => n > 1 && n % 4 === 0 && !ready4(n); // 放不住的；每四天换一次垫料。粮已经够了就不换：明天就走，再把奶酪扔掉，刚攒满又不够了
const ready4 = n => n >= OPEN && worth(S.stash) >= GOAL; // 粮够了，门也开了：今晚就是最后一晚
const worth = l => l.reduce((a, k) => a + FOOD[k].v, 0), names = l => Object.entries(l.reduce((o, k) => (k = SAME[k] || k, o[k] = (o[k] || 0) + 1, o), {})).sort((a, b) => FOOD[b[0]].v - FOOD[a[0]].v).map(([k, n]) => tr(FOOD[k].n) + (n > 1 ? `${Lang.gap}×${n}` : '')).join(Lang.sep);
const S = { cargo: [] /* 车斗里的吃的 */, mode: 'title', phase: 'day', day: 1, t: 0, night: 0, wake: 0, cover: 0, gap: 0, bite: 0, drag: null, dug: 0, cheeks: 0, pats: 0, petDays: 0, gifts: [], loot: [], lootDay: 0, hoard: [], missing: [], hugs: 0, hugDay: 0, giveDay: false, named: false, spoke: false, worry: false, life: null, zone: 'cage', wheel: false, wheelT: 0, wheelOut: 0, squeeze: null, den: null, sip: null, daze: null, fling: null, stuff: null, gv: null, rev: 0, hot: 0, hotN: 0, flung: 0, calls: 0, fed: 0, coat: 'caramel', hid: false, tp: true, stage: null, own: { f: {}, /* 首页还没进任何状态，镜头就已经在读它 */ st: 'sleep', t: 0 }, seen: new Set(), buzz: 99, visited: false, bag: [], stash: [], haul: [], trust: 0, stress: .3, guard: false, outN: 0, baited: false, pailT: 0, nut: { p: 0, open: false, clip: false }, showAt: 0, walk: null, hang: null, roll: 0, landed: false, big: null, ev: 'phone', evL: '', peed: false, both: false, boom: 0, sky: null, gift: false, stuck: 0, sens: 1, tissue: 3, trips: 0, caughtN: 0, snack: false };
/* 走多快、跑多快（厘米一秒）。真仓鼠一窜就出去了，所以起跑那一下再快三成，零点几秒后落回来。
   LOUD：走和跑中间的一条线，过了才算在跑（地板会响、耳朵顾不上听）；改速度时要一起挪，不然走路也会吵醒她 */
const WALK = 26, RUN = 64, LOUD = 36;
const P = { x: 0, z: 0, y: 0, yaw: Math.PI / 2, pitch: 0, h: EYE, f: 14, vy: 0, step: 0, speed: 0, grip: 0, lift: 0, bump: 0, dig: 0, cl: CL, cg: 0, scr: 0, cp: 0, cr: 0, hp: 0, buf: 0, f0: 0, spT: 1, air: false, fear: 0, by: Math.PI / 2, tk: 0, wa: 0, shake: 0, flat: 0, dist: 15, py: 0, back: 0 };
const CHEW = 14; // 坚果袋总共要咬多少秒
const BUSY = ['grab', 'shell', 'sniff', 'ride', 'fetch', 'swap', 'peer', 'home']; // 她正抱着你、或者正动你的家：这时没有什么可按的
const key = {}, stick = { x: 0, y: 0, on: false };
let seeds = [], hold = 0, holdId = '', eLock = false, cur = null;

// ---------- 渲染 ----------
const ren = new T.WebGLRenderer({ canvas: cv, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.autoClear = false; // 调色和输出都在 post.js
const cam = new T.PerspectiveCamera(80, 1, .4, 1100); cam.rotation.order = 'YXZ';
/* 画质三档。画面的时间八成花在给每个像素上色，剩下大半是毛，所以就减这两样：
   先减清晰度和地毯、拖鞋这些没人盯着看的毛，仓鼠的毛到「低」才少一点。只改「画多少」，不重建模型、不重编程序，随时能换。
   默认自动：开场量一次，玩的时候跟不上再降（见 pace）。暂停菜单里可以固定一档 */
const GRADES = [{ sharp: 1, fur: 1, mine: 1, shade: 2 }, { sharp: .8, fur: .6, mine: 1, shade: 2 }, { sharp: .6, fur: LITE ? .5 : .36, mine: .8, shade: 3 }];
let tier = 0, slow = 16, fr = 0, gap0 = 0, was = 0, kept = false;
function grade(i) { tier = i; THIN.fur = GRADES[i].fur; THIN.mine = GRADES[i].mine; fr = 0; size(); }
ren.shadowMap.autoUpdate = false;
const FOV = () => innerWidth > innerHeight ? 80 : 96;
/* 两种视角，同一套玩法。
   第三人称是默认：看得见自己（毛、腮帮子、被摸的样子），也看得见手电离自己多远。
   鼠眼按 V 换：世界巨大、只知道眼前这一点。
   只有一种时刻替玩家做主——趴平和打滚：这时最想知道的是“我露出来没有”，鼠眼答不了，所以镜头自动拉出来，松手就回去。
   除此之外不动玩家选的视角，钻天窗、被捧在手心也一样：选了第三人称，就是想看见自己在她手里。 */
const third = () => S.tp || S.lay || S.roll > 0 || own.st === 'shell'; World.scene.add(Shell.root);
const F = () => third() ? P.by : P.yaw; // 身体朝哪边。第三人称里镜头和身体是分开的
function size() { const q = Math.max(.75, Math.min(devicePixelRatio, LITE ? 1.5 : 1.75, Math.max(1, Math.sqrt(2.6e6 / (innerWidth * innerHeight)))) * GRADES[tier].sharp); ren.setPixelRatio(q); ren.setSize(innerWidth, innerHeight, false); Post.size(innerWidth * q, innerHeight * q); cam.aspect = bcam.aspect = innerWidth / innerHeight; bcam.fov = FOV(); bcam.updateProjectionMatrix(); body.g.position.y = innerWidth > innerHeight ? 0 : -.42; cam.updateProjectionMatrix(); }

// 自己的身体单独画一层，贴着墙走时爪子才不会插进墙里
const bs = new T.Scene(), bcam = new T.PerspectiveCamera(80, 1, .05, 50);
const bh = new T.HemisphereLight(0xffffff, 0xffffff, 1), bd = new T.DirectionalLight(0xffffff, 1); bd.position.set(-2, 4, 1); bs.add(bh, bd);
// 胡子贴着眼睛，对不上焦，所以是一条边缘虚掉的软带子，不是一根清楚的线。根在画面外，梢变细变淡
const wm = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'), d = x.createImageData(128, 32);
  for (let j = 0; j < 32; j++) for (let i = 0; i < 128; i++) { const v = (j - 15.5) / 16, u = i / 127, k = (j * 128 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 255 * Math.exp(-v * v * 7) * (1 - v * v) * Math.min(1, (1 - u) * 1.9); }
  x.putImageData(d, 0, 0); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0xfff6e4, transparent: true, opacity: .6, fog: false, depthWrite: false, side: T.DoubleSide });
})();
const body = (() => {
  const { E, C, mesh } = Sculpt, { group, FC, FD, PK } = World, FU = '#c58f5c', TO = '#' + new T.Color(FU).lerp(new T.Color(PK), .12).getHexString() /* 毛足：手指手背也长白短毛，皮里只掺一点肉色。和 hamster.js 的脚一个做法 */, g = group(bs), o = { len: .2, n: LITE ? 2400 : 7000, w: .02, clump: .12, fall: [0, -.35, -1] /* 顺着胳膊往指尖倒，手指头才盖得住 */, mine: true };
  const paws = [-1, 1].map(s => {
    const P1 = [C([s * .5, -.42, 1.5], [s * .06, -.08, .2], .52, .3, FU, { k: .3 }), E([0, -.02, -.12], [.3, .17, .32], TO, { k: .16, ck: .3, fur: .6 })];
    [-.21, -.07, .08, .21].forEach((x, i) => P1.push(C([x, .02, -.32], [x * 1.55, .03, -.62 + Math.abs(i - 1.5) * .05], .09, .078, TO, { k: .06, fur: .42 }), E([x * 1.6, .05, -.7 + Math.abs(i - 1.5) * .05], [.03, .03, .09], '#fbe9dc', { k: .03, fur: 0 })));
    const p = group(g, s * 1.15, -1.75, -2.6); p.add(furred(mesh(P1, { s: .05, k: .12 }), o)); Hamster.limb(p, FU, 'arm'); return p;
  });
  // 鼠眼里不画鼻子和嘴：眼睛长在头两侧，正中间杵着一个鼻子像戴了面具。胡子的根也就不能露出来，不然是断的；几根也别聚到一点，不然像从胳膊肘里长出来。
  // 所以胡子从画面下边外面长进来，往两侧撇，只占左右两个下角，中间留给路
  const whisk = [];
  [-1, 1].forEach(s => { for (let k = 0; k < 7; k++) {
    const [ex, ey, bx, by] = [[.7, 1.56, .22, 1], [.92, 1.42, .34, .92], [1.06, 1.16, .42, .8], [.9, 1.02, .36, .7], [1.08, .8, .44, .6], [.92, .64, .4, .5], [1.04, .44, .44, .38]][k]; // 梢和弯的位置。长短、角度都不一样：排得太整齐会像一圈圈声波，和 sense.js 里的弧线混在一起
    const c = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(s * bx, by, -.1), new T.Vector3(s * ex, ey, .1)), n = 20, p = [], uv = [], ix = [], a = new T.Vector3(), b = new T.Vector3();
    for (let i = 0; i <= n; i++) { const t = i / n, w = .019 * (1 - t * .85); c.getPoint(t, a); c.getTangent(t, b); const l = Math.hypot(b.x, b.y) || 1, nx = -b.y / l * w, ny = b.x / l * w; p.push(a.x + nx, a.y + ny, a.z, a.x - nx, a.y - ny, a.z); uv.push(t, 0, t, 1); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix);
    const m = new T.Mesh(G, wm); m.position.set(s * (1.44 + k * .1), -1.9, -1.75); m.renderOrder = 5; m.userData = { s, k }; g.add(m); whisk.push(m);
  } });
  const cg = mesh([E([0, 0, 0], [1, 1, 1], FC), E([0, .55, .3], [.8, .6, .8], FU, { k: .3, ck: .5 })], { s: .11, k: .2 }), cheeks = [-1, 1].map((_, i) => { const c = furred(cg, { ...o, len: i ? 0 : .24, n: LITE ? 9000 : 26000, w: LITE ? .036 : .026, clump: .16, up: .5 }); g.add(c); return c; });
  return { g, paws, whisk, cheeks, k: 0, up: 0 };
})();

const tmpP = new T.Vector3();

// ---------- 声音（除了主人的咿呀声、仓鼠的几句独白和配乐，都是现场合成） ----------
const A = (() => {
  let c, out, far, skin, noise, on = true, dst = null; const bus = {};
  // 每个声源一条线路：左右声道、远近、在背后时闷一点。跟着头实时转，所以转头真的能找到声音
  const line = k => { if (!c) return null; if (bus[k]) return bus[k]; const g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner?.(); f.type = 'lowpass'; f.frequency.value = 12000; g.connect(f); if (p) f.connect(p).connect(out); else f.connect(out); return bus[k] = { g, f, p }; };
  const later = (f, ms) => { const d = dst; setTimeout(() => { const k = dst; dst = d; f(); dst = k; }, ms); };
  const env = (g, v, d, a = .004) => { const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const n = (f, q, d, v, type = 'bandpass', a) => { if (!c) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; s.loopStart = Math.random(); b.type = type; b.frequency.value = f; b.Q.value = q; env(g, v, d, a); s.connect(b).connect(g).connect(dst || out); s.start(0, Math.random()); s.stop(c.currentTime + d + .05); return b; };
  const o = (f1, f2, d, v, type = 'sine', a) => { if (!c) return; const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f1, c.currentTime); s.frequency.exponentialRampToValueAtTime(f2, c.currentTime + d); env(g, v, d, a); s.connect(g).connect(dst || out); s.start(); s.stop(c.currentTime + d + .05); };
  // 一口气：起来、撑住、落下。呼吸盖得住你多久，听起来就得响多久（doze 里的 snL），不然玩家跟不准
  const huh = (at, d, f1, f2, v, type = 'bandpass', q = .6) => later(() => { if (!c) return; const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.linearRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.setValueAtTime(v, t + d * .75); g.gain.linearRampToValueAtTime(0, t + d); s.connect(b).connect(g).connect(dst || out); s.start(0, Math.random()); s.stop(t + d + .02); }, at);
  /* 她说话：《动物之森》那种，听不出字，只有语调。音节是真的录音（tex/voice.dat，来自 animalese-js，见 README），音高事先都拉平在 VREF；
     放的时候改快慢，把每个音节对到五声音阶上，一秒八九个。自己从零合成的试过三版，都有电子味。四种语言共用这一套：仓鼠本来就听不懂。
     名字的音节和调子永远不变（先扬后落），别的话每次随机，所以还没听懂之前，耳朵就先认得它了。
     l 里每一项：[几秒开始, 多长, 起音, 收音, 固定念哪个音节（不写就随机念一串）]。录音没取到就不出声，字幕照常 */
  const SYL = 'n to zu a ra e na mo ni ta ko mu ne ho ka yo te wa shi nu so ma ki re'.split(' '), VLEN = 6240, VRATE = 24000, VREF = 174.61, PENTA = [0, 2, 4, 7, 9]; let vox;
  const near5 = f => { const m = 12 * Math.log2(f / 261.63); let b = 99; for (let o = -1; o < 3; o++) for (const p of PENTA) if (Math.abs(p + 12 * o - m) < Math.abs(b - m)) b = p + 12 * o; return 261.63 * 2 ** (b / 12); };
  const voices = (c, u) => SYL.map((_, k) => { const b = c.createBuffer(1, VLEN, VRATE), d = b.getChannelData(0); for (let i = 0; i < VLEN; i++) { const y = u[k * VLEN + i] / 127.5 - 1; d[i] = Math.abs(y) < .005 ? 0 : Math.sign(y) * (256 ** Math.abs(y) - 1) / 255; } return b; });
  const sing = (c, to, vox, l, v, t0) => {
    const one = (t, d, a, b, y, v) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = vox[SYL.indexOf(y)]; s.playbackRate.setValueAtTime(a / VREF, t); s.playbackRate.exponentialRampToValueAtTime(b / VREF, t + d); g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + d - .014); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g).connect(to); s.start(t); s.stop(t + d + .01); };
    let last = '', w = 0; for (const [at, d, a, b, y] of l) {
      if (y) { const p = near5(a * 2.2), q = near5(b * 2.2); one(t0 + at, d, p, p === q ? p * .935 : q, y, v); continue; } // 每个音节末尾微微往下掉一点，录音里量出来就是这样
      const k = Math.max(1, Math.round(d / .112)); for (let i = 0; i < k; i++) { let q; do q = SYL[2 + Math.random() * (SYL.length - 2) | 0]; while (q === last || q === 'zu'); last = q; w = Math.max(-2, Math.min(2, w + (Math.random() < .7 ? Math.random() < .5 - w * .2 ? 1 : -1 : 0))); const f = near5((a + (b - a) * i / k) * 2.2 * 2 ** (w * 2.4 / 12)); one(t0 + at + d * i / k, d / k * (i === k - 1 ? 1.5 : .94), f, f * .935, q, v * (.85 + .15 * Math.random())); }
    }
  };
  const gn = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, flt = (type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  // 配乐在 music.js。她一有动静，配乐让一让（duck）：dip 压到几成、压多久、多慢回来
  let mu, duck, rn; const dip = (v, sec, back) => { if (!duck) return; const G = duck.gain, t = c.currentTime; G.cancelScheduledValues(t); G.setTargetAtTime(v, t, .04); G.setTargetAtTime(1, t + sec, back); };
  /* 仓鼠心里的话念出声（voice/，事先生成好的录音，见 README）。只给它自己配：主人的话它听不懂，所以她只有咿呀声，别给她配人声。
     接在 skin 上：声音在它自己脑袋里，不分左右远近，钻进东西里也不会变闷。没有录音、没取到，就只有字幕。 */
  let th, words = {}, wid = '';
  function learn(id, keys) { wid = id; words = {}; if (c && VOICED.includes(id)) for (const k of keys) fetch(`voice/${id === 'tw' && !TW.includes(k) ? 'zh' : id}-${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => { if (wid === id) words[k] = b; }).catch(() => {}); } // 一百多句全解码要占几十 MB，所以先存着 mp3 原样，念的时候才解码
  const VOICED = ['zh', 'tw', 'ja', 'en'], TW = ['pat', 'name', 'seeds', 'blur', 'smell', 'wheel', 'fling', 'snap', 'innocent', 'feed', 'pencil', 'snow', 'sprout', 'fresh', 'relief', 'pail2', 'open', 'den', 'fool', 'boing', 'alarm', 'wait', 'stay', 'nap', 'dawn', 'gap', 'rustle', 'keepon', 'never', 'nutbag', 'walk', 'yawn', 'out', 'first', 'flick', 'book', 'peeup', 'knock', 'fresh2', 'iToilet', 'iFly', 'iLure', 'iDecoy', 'iFace']; // 繁体说法不同的（麻糬、還滿、葵瓜子……）单独录；其余和简体念法一样，共用
  function think(k, soft) { // 不写 k：只收声。soft：夜里她睡着，小声一点，别盖住她的呼吸
    if (!c) return; if (th) { if (th.s) { th.g.gain.setTargetAtTime(0, c.currentTime, .02); th.s.stop(c.currentTime + .12); } th = null; }
    const b = words[k]; if (!on || !b) return; const g = gn(soft ? .4 : .55, skin), me = th = { g }, end = () => { if (th === me) th = null; };
    c.decodeAudioData(b.slice(0)).then(d => { if (th !== me) return; const s = me.s = c.createBufferSource(); s.buffer = d; s.connect(g); s.onended = end; s.start(); }).catch(end); return b.byteLength / 8000; // 录音都是 64 kbps，字节数就是时长
  }
  // 雨：一整晚铺在底下，从窗户那边来
  function rain(v) { if (!c || !rn && !v) return; if (!rn) { const l = line('win'), s = c.createBufferSource(), g = gn(0, l.g); s.buffer = noise; s.loop = true; s.connect(flt('highpass', 500, .3, flt('lowpass', 2600, .3, g))); s.start(); rn = g; } rn.gain.cancelScheduledValues(c.currentTime); rn.gain.setTargetAtTime(v * .055, c.currentTime, v ? 1.2 : .3); }
  return {
    score(...a) { mu?.night(...a); }, box(...a) { mu?.day(...a); }, win() { mu?.win(); }, rain, think, learn(id) { learn(id, Object.values(THINK)); }, start() { if (c) return c.resume(); try { c = new (window.AudioContext || webkitAudioContext)(); } catch { return; } out = c.createGain(); out.gain.value = on ? .9 : 0; far = flt('lowpass', 20000, .4, c.destination); out.connect(far); duck = gn(1, out); mu = Music(c, duck); mu.load().catch(e => console.warn('配乐没取到', e)); skin = gn(on ? .9 : 0, c.destination); fetch('tex/voice.dat').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => vox = voices(c, new Uint8Array(b))).catch(() => {}); learn(Lang.id, Object.values(THINK)); noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; },
    from(k, fn, soft) { const l = line(k), d = dst; dst = l && l.g; fn(); dst = d; if (!soft && (k === 'him' || k === 'phone')) dip(.45, .7, .35); }, hold() { dip(.07, 1.6, .5); }, place(k, pan, gain, cut) { const l = bus[k]; if (!l) return; const t = c.currentTime; l.g.gain.setTargetAtTime(gain, t, .06); l.f.frequency.setTargetAtTime(cut, t, .06); l.p?.pan.setTargetAtTime(pan, t, .04); },
    foot() { o(74, 40, .16, .5); n(240, .8, .1, .22, 'lowpass'); }, drip() { o(1300, 620, .07, .09); later(() => o(1700, 900, .05, .035), 70); },
    toggle() { on = !on; if (!on) think(); if (out) out.gain.value = skin.gain.value = on ? .9 : 0; return on; },
    /* 舒服的时候，外面的声音像隔了一层棉花；自己的心跳和咕噜声在身体里，不变远（skin 那一路不经过它） */
    dull(k) { if (far) far.frequency.setTargetAtTime(20000 * (.035 ** k), c.currentTime, .35); }, inner(fn) { const d = dst; dst = skin || null; fn(); dst = d; }, pet(v) { n(rnd(620, 820), .7, .5, .05 * v, 'bandpass', .16); },
    step(s) { s === 'wood' ? (n(1900, 3, .05, .1), o(320, 180, .04, .03)) : s === 'rug' ? n(300, 1, .06, .035) : s === 'foil' ? (n(5200, .7, .22, .5), n(2600, 2, .12, .4)) : s === 'keys' ? (n(3200, 3, .035, .3), o(900, 500, .03, .05)) : s === 'paper' ? n(2100, 1, .07, .08) : s === 'plate' ? o(1900, 1850, .12, .05, 'triangle') : s === 'cloth' ? n(420, .8, .08, .06) : n(900, .8, .09, .075); },
    drag(m) { const v = m ? .14 : .32; n(rnd(260, 420), 1.4, .16, v, 'bandpass', .03); n(rnd(1100, 1700), 2, .1, v * .35, 'bandpass', .02); }, dig() { n(rnd(1300, 2300), .9, .1, .17, 'bandpass', .02); }, creak(m) { o(rnd(380, 520), rnd(560, 700), .16, m ? .05 : .13, 'sawtooth', .04); n(2400, 3, .06, m ? .08 : .2); },
    scrib(w) { n(rnd(1500, 2100), 1.2, w ? .13 : .09, w ? .075 : .05, 'bandpass', .02); }, /* 笔在纸上划 */
    /* 自己叫的一声“吱”。嘴里塞得越满，越像含着东西：低一点、闷一点 */ chirp(k) { const q = 1 - .42 * k, v = .11 * (1 - .35 * k); o(2050 * q, 3150 * q, .075, v, 'triangle', .012); later(() => o(3000 * q, 2250 * q, .1, v * .8, 'triangle', .012), 78); },
    snap() { n(3000, 3, .06, .4); o(700, 420, .12, .12, 'triangle'); }, ring(d) { o(3500, 3380, d + .7, .03, 'sine', .06); o(5250, 5100, d + .3, .012, 'sine', .1); }, thud(v) { o(150, 48, .2, .75 * v); n(500, .8, .12, .4 * v); }, soft() { n(420, .6, .32, .42, 'bandpass', .02); n(2600, .7, .28, .14, 'bandpass', .03); }, bonk() { o(240, 170, .07, .1); }, tap(v) { n(2700, 3, .035, .4 * v); o(1500, 1150, .035, .12 * v, 'triangle'); }, squeak(v, k = 0) { o(1250 * (1 + k * .45), 1700 * (1 + k * .6), .09, .035 * v * (1 + k * .8), 'triangle', .02); }, claw() { n(rnd(2900, 4300), 1.6, .07, .2, 'bandpass', .01); n(rnd(700, 1000), 3, .05, .12); }, rung(v) { n(520, 2, .05, .12 * v); },
    /* 她说话：听不清字，只有高低起伏，像隔着一层东西。名字永远是同一个调子（先扬后落），所以还没听懂之前，耳朵就先认得它了 */
    voice(l, v = .16) { if (c && vox) sing(c, dst || out, vox, l, v * 2.9, c.currentTime + .02); },
    // 把脸埋进毛里：长长地吸一口，再短短地补一口；whew 是满足地呼出来
    huff(k) { huh(0, k ? .8 : 1.5, 520, 1500, k ? .075 : .1, 'bandpass', .5); huh(60, k ? .7 : 1.35, 2500, 4300, .028, 'bandpass', .5); }, whew() { huh(0, 1.35, 1150, 400, .1, 'bandpass', .6); },
    // 打哈欠：吸得又深又长，再慢慢呼出来
    yawn() { huh(0, 1.15, 480, 1350, .1); huh(1180, 1.4, 1150, 380, .13); },
    sigh() { huh(0, .5, 950, 1450, .035, 'bandpass', .7); huh(620, 1.5, 1750, 720, .105, 'bandpass', .6); }, slurp() { n(2300, 1.4, .5, .07, 'bandpass', .12); later(() => n(3100, 1.8, .22, .06, 'bandpass', .05), 380); },
    // 睡熟的一口气：轻轻吸进来，再慢慢呼出去。低频和颤音都不要，一有就成了呼噜。整间屋最要紧的提示音，所以轻归轻，夜里要听得清
    breathe() { huh(0, 1.3, 640, 1180, .13); huh(1330, 1.27, 1050, 480, .16); },
    // 她睡觉的几档：抽一口气 / 又浅又快的呼吸 / 翻身带一口鼻息 / 咂咂嘴又睡沉 / 快醒时又轻又快的鼻息
    gasp() { huh(0, .34, 900, 2100, .2); huh(520, .8, 1200, 560, .11); }, shallow() { huh(0, .5, 820, 1350, .11); huh(500, .5, 1200, 700, .1); huh(1000, .5, 820, 1350, .11); huh(1500, .5, 1200, 700, .1); },
    turn() { n(620, .5, .8, .36, 'bandpass', .1); later(() => n(430, .5, .7, .28, 'bandpass', .12), 380); huh(760, .6, 900, 480, .13); }, smack() { n(1800, 2, .04, .14); later(() => n(1500, 2, .05, .12), 170); later(() => n(500, .7, .9, .1, 'bandpass', .3), 430); }, sniff() { n(1400, .8, .38, .035, 'bandpass', .12); },
    rattle(k = 5) { for (let i = 0; i < k; i++) later(() => n(rnd(2300, 4300), 2.6, .035, rnd(.1, .2), 'bandpass', .002), i * 46 + rnd(0, 24)); }, trolley() { n(130, .7, 1.7, .5, 'lowpass', .25); n(420, .8, 1.6, .1, 'bandpass', .25); for (let i = 0; i < 9; i++) later(() => n(rnd(240, 330), 3, .05, .3, 'bandpass', .01), 160 * i + rnd(0, 30)); },
    rustle() { n(700, .5, .7, .28, 'bandpass', .12); later(() => n(500, .5, .6, .2, 'bandpass', .1), 330); }, buzz() { [0, 420].forEach(d => later(() => o(165, 160, .3, .22, 'square', .02), d)); },
    heart(v = 1) { o(74, 44, .075, .34 * v, 'sine', .004); }, click() { n(3000, 4, .04, .4); }, crunch() { n(2600, 1.2, .07, .35); later(() => n(1900, 1.2, .07, .28), 90); }, pop() { o(300, 760, .1, .2); },
    gulp() { o(420, 700, .09, .16); later(() => o(360, 620, .09, .13), 130); }, clank() { n(1700, 9, .3, .4); o(880, 860, .3, .06, 'triangle'); }, purr() { for (let i = 0; i < 9; i++) later(() => n(190, 2, .08, .22, 'lowpass'), i * 85); },
    whoosh() { n(420, .7, .9, .4, 'bandpass', .3); }, squeeze() { n(640, 1, .6, .2, 'bandpass', .15); o(900, 1500, .16, .06, 'triangle'); }, bird() { const f = rnd(2600, 3600); [0, 130, 260].forEach(d => later(() => o(f, f * 1.25, .08, .018), d)); }, cricket() { [0, 60, 120].forEach(d => later(() => o(4300, 4350, .035, .01), d)); },
    nib(h) { n(rnd(3600, 5400), 1.3, .07, h ? .13 : .42); n(rnd(1700, 2500), 2, .05, h ? .07 : .22); }, tear() { n(4300, .6, .5, .5); n(2300, .8, .7, .35); later(() => n(5200, .7, .45, .3), 160); [240, 330, 400, 520, 610].forEach(d => later(() => { n(1500, 5, .05, .3); o(rnd(300, 420), 180, .05, .12); }, d)); },
    thunder() { n(2400, .4, .3, .3); n(210, .5, 2.4, .75, 'lowpass', .05); n(95, .7, 3.6, 1, 'lowpass', .3); [500, 1150, 1900, 2600].forEach((d, i) => later(() => n(rnd(80, 150), .6, .9, .6 - i * .12, 'lowpass', .15), d)); }, hinge() { o(310, 420, .5, .035, 'sawtooth', .15); later(() => o(400, 330, .4, .025, 'sawtooth', .1), 330); }, latch() { n(1200, 3, .05, .3); o(150, 80, .12, .35); },
    flush() { n(520, .5, 2.6, .34, 'bandpass', .25); later(() => n(300, .7, 2.4, .24, 'lowpass', .4), 700); [1500, 1900, 2250].forEach(d => later(() => o(rnd(260, 330), 170, .16, .06), d)); },
    knock() { o(190, 120, .1, .5); n(1500, 5, .05, .35); }, servo() { o(290, 335, .42, .03, 'triangle', .07); n(2400, 7, .4, .025, 'bandpass', .07); }, shutter() { n(4200, 2.5, .025, .16); later(() => n(2700, 3, .035, .11), 55); }, flash() { n(6000, 2, .05, .3); o(2400, 5200, .5, .03); }, breath(v) { n(1900, .9, .12, .06 * v, 'bandpass', .04); later(() => n(1300, .9, .14, .045 * v, 'bandpass', .05), 165); }, lick() { n(2600, 3, .025, .05); o(rnd(1900, 2200), 1700, .03, .012, 'triangle'); }, cloth() { n(rnd(600, 1000), 1, .12, .13, 'bandpass', .03); }, hop() { o(330, 620, .09, .05, 'triangle', .01); n(700, .8, .09, .05, 'bandpass', .02); },
    belt() { n(150, .8, 1.9, .3, 'lowpass', .2); n(900, 3, 1.7, .03, 'bandpass', .2); }, alarm() { [0, 190, 380].forEach(d => later(() => o(1480, 1480, .13, .07, 'square', .006), d)); }, item() { o(1980, 1980, .08, .06, 'square', .004); },
    /* 玩具 */ ratchet(k) { n(2500 + k * 900, 4, .03, .2); o(430 + 420 * k, 400 + 420 * k, .035, .05, 'square', .003); }, zip(k) { n(1100, .8, .4, .2 * k + .05, 'bandpass', .02); o(180, 420 + 260 * k, .28, .05, 'sawtooth', .02); }, whirr(k) { n(900 + 900 * k, 3, .1, .05 + .11 * k, 'bandpass', .02); o(110 + 150 * k, 105 + 150 * k, .09, .012 + .018 * k, 'sawtooth', .02); }, paper() { n(2500, .9, .1, .15); later(() => n(3300, .9, .14, .08), 70); }, glide() { n(620, .5, .6, .045, 'bandpass', .22); }, boing(k) { o(150 + 50 * k, 270 + 170 * k, .2, .15, 'sine', .01); n(420, .8, .12, .12); }, cup(k) { n(760, 2, .05, .16 * k); o(330, 235, .08, .13 * k, 'sine', .003); }, beep() { o(1960, 1960, .09, .07, 'square', .004); }
  };
})();

// ---------- 文字 ----------
let sayT = 0;
/* 配了音的几句：简体原文 → voice/ 里的文件名。
   关键剧情和它的感想都配；教操作的提示、报数的反馈（“窝里的粮：3 / 40”）不配。
   一局里一句只念一次（记在 S.seen 里，跟着存档走），以后再出现只有字幕：天天听同一句会烦。
   夜里她睡浅了、快醒了的时候不出声，玩家这时要听她的呼吸。这次没念成的，下次还会念。
   撞在一起时（见 once）：剧情和危险提示直接插进来；顺口的闲话等前一句念完，等太久就算了，下次再说。
   改了 lang.js 里这几句，录音也得重做，做法见 tools/voice/README.md */
const THINK = { '醒了。木屑味，很安全。': 'wake', '……还挺舒服的。': 'pat', '……团子。她是在叫我？': 'name', '越描越胖。……这是我？': 'draw', '……别看我。': 'away', '起飞了——': 'lift', '……她是要带我一起走？': 'crate', '她在闻我？……我有那么好闻吗。': 'sniff', '给你。……你也要过冬的。': 'give', '腿上很暖和。她一动也不敢动。': 'lap', '她的头顶！……这里最高。她一动也不敢动。': 'top', '瓜子！塞进腮帮子带走。': 'seeds', '鼻子跟前才看得清。远的，靠听、靠闻。': 'blur', '好吃的就这一颗。想要更多，得出去找。': 'bowl', '这底下有瓜子味。': 'smell', '咕噜。铁味的水。': 'drink', '沙子从毛里漏下去。舒服多了。': 'bath', '吱嘎吱嘎。跑起来，心就不慌了。': 'wheel', '……谁把地转起来了。': 'fling', '唔。……嘴里塞着东西，叫不出来。': 'mute', '她把手放得很低，从旁边慢慢过来的。': 'low', '从头顶下来的，都没好事。': 'above', '咔嚓咔嚓咔嚓。……她要拍多少张？': 'snap', '她拍了好多张。全是我的屁股。': 'butt', '天窗……她每次都不扣。': 'hatch', '没忍住，咬了她一口。她把手缩回去了。': 'bite', '呼……装睡成功。': 'play', '我什么也没干。': 'innocent', '笼子外面多了个大箱子。空的。': 'box1', '箱子里全是她的衣服。……她要走了？': 'box2', '那以后，谁来喂我？……得快点攒。': 'feed', '大箱子合上了。……没几天了。': 'box3', '我的粮袋。……快空了。': 'sack', '……她没放进去。': 'sack2', '铅笔。……头发还能这么绑？': 'pencil', '雪地里那只仓鼠，被打了个叉。……不许玩雪？': 'snow', '湿木屑里冒了棵苗。……是我忘了吃的那颗瓜子。': 'sprout', '屋顶……飞走了。': 'roof', '全是新木屑味。这是……谁家？': 'fresh', '我的脸，比我还宽了。': 'face', '还塞得下！……走路有点晃。': 'over', '满了。够吃一个冬天。……可以走了。': 'full', '粮够了。……今晚就走。': 'ready', '她在看我的粮。': 'stare', '……看了好久。': 'stare2', '……不给。': 'stare3', '她松了一口气。……她以为我丢了。': 'relief', '滑进来了。……壁好滑，爬不上去。': 'pail', '明知道是圈套。可是真的很香。': 'pail2', '天窗……她今晚没关。是给我留的？': 'open', '她睡前在笼子外面放了块饼干。给我的？': 'snack', '床底下。谁也看不见我。': 'under', '又黑又暖。光照不进来，还能往里走。': 'den', '躲在仓鼠拖鞋里。她分不清哪只是真的。': 'slip', '刚好装得下一个我。': 'sock', '亮了！……好多字在跳。': 'phone', '软的。全是她的味道。……好困。': 'case', '有她的味道。……带回去。': 'own', '横着。……进门怎么办？': 'pen', '……一股泡面味。能顶着走。': 'cup', '光走了。……我只是个杯子。': 'cup2', '……粘住了。甩不掉。': 'memo', '光停了一下，又走了。……我是一张便利贴。': 'memo2', '光从背上扫过去了。她以为是团毛。': 'fool', '箱子上有只黑眼睛。……它跟着我转。': 'eye', '我给她的那颗。……她没吃。': 'row1', '都摆在这儿。……她一颗也没吃。': 'row3', '她出去了。……现在怎么吵都行！': 'gone', '哗啦——！……好多。': 'nuts', '脸卡住了！……使劲！': 'jam', '……弹起来了。再高点！': 'boing', '直接到家。……以后都这么走。': 'flyhome', '跑得比我还快。': 'car', '坐车回家。……脚都没沾地。': 'ride', '嘀。……明天她起不来了。': 'alarm', '她还醒着。……今晚好安静。': 'still', '我一跑，她就困了。': 'run', '她睡着了。……今晚睡得好沉。': 'deep', '天窗开着。……门也开着。': 'door', '小笼子。……里面铺的是我的木屑。': 'crate1', '旁边是我的粮袋。……新的，满满一袋。': 'bag', '……她醒了。': 'awake', '她没有抓我。只是把手摊在地上。': 'palm', '外面好大。……她的手也好大。': 'big', '她的手在抖。': 'shake', '还是这么暖。': 'warm', '她又把脸埋进来了。': 'nuzzle', '门开着。粮也够了。……走吗？': 'leave', '……她还在睡。': 'asleep', '她没有追过来。……手还伸着。': 'reach', '屁股还在屋里。……现在回头，还来得及。': 'butt2', '是家里的味道。……就在这儿等她。': 'wait', '外面有风。……还是这儿暖和。': 'stay', '就睡一小会儿……': 'nap', '天亮了。……我还在这儿。': 'dawn', '……再想想。': 'think', '门缝。外面好冷。……粮还没攒够。': 'gap', '塑料袋哗啦哗啦的……她拎着什么过来了。': 'rustle', '她把我的房子端走了。': 'house', '她在那儿。……今天起得真早。': 'early', '新的一天。继续装乖。': 'good', '脸还麻着。……早知道，就吐一颗了。': 'numb', '她摸了摸手腕。……空的。': 'wrist', '她在画什么？……老是抬头看我。': 'sketch', '画错了。……她在地上摸什么？': 'oops', '擦不掉，她干脆接着画。': 'keepon', '她在地上摸来摸去。笔不见了。': 'penlost', '……那支是画眉毛的。': 'brow', '她画了一支笔，还有个问号。……来问我？': 'ask', '……没见过。': 'never', '她看过来了。': 'glance', '……不是我。': 'notme', '……她在笑。': 'laugh', '她举着咬破的坚果袋，又看看我。': 'nutbag', '她把手心摊开了。要带我出去？': 'hand', '她让我自己走走。看好路，晚上再来。': 'walk', '她打了个哈欠。快该回去了。': 'yawn', '床响了一下。': 'creak', '有风。从门那边吹来的。': 'wind', '天亮了。': 'morning', '出来了！那条毛巾一直垂下去，勾得住。回来也走这儿。': 'out', '出来了！……她听见了。': 'heard', '她把脸埋进来，吸了好大一口气。': 'breath', '她把脸埋进来了……！': 'huff', '又来了。……我也闻闻她。嗯，泡面味。': 'huff2', '她没想到，我已经回家了。': 'fooled', '……没找到。她回去睡了。': 'safe', '她从办公室回来了。……盯着我看。': 'office', '踩到什么了？……字自己跑出去了。': 'letters', '她睡了。出去找吃的，天亮前回窝。得先垫高，够到天窗。': 'first', '她拨了一下跑轮。……又看看我。': 'flick', '……她想听我跑？': 'listen', '一停，她又睁眼了。': 'stopped', '她自己回去睡了。': 'alone', '墙上那张纸。她用红笔圈了一个日子。': 'circle', '她把红圈往后挪了一天。……还来得及。': 'circle2', '那以后，谁来喂我？': 'feed2', '够吃一个冬天了。……得等门打开。': 'enough', '困了。回木屋里睡一觉，等天黑。': 'sleepy', '昨晚被收走的，还在她床头。……去拿回来。': 'takeback', '笼子前面多了一段台阶。有花生味，好浓。': 'steps', '地上那个大袋子……全是坚果的味道！': 'bigbag', '她把天窗上那本书拿走了。': 'nobook', '她在天窗上压了本书。沉多了。': 'book', '她往小车里看了一眼，笑了。……没拿走。': 'truck', '闹钟没响，她睡过头了。……不是我。': 'overslept', '她趴在地上。……在找什么？': 'seek', '那只大手又来了。': 'bighand', '冲水声停了。她要回来了！': 'flush', '吵醒她了！快躲起来！': 'woke', '手机响了……她醒了！快躲起来！': 'rang', '她掀开被子了……要起夜！快躲起来！': 'peeup', '她要醒了！别动！': 'stir', '她要醒了！快下去装乖！': 'stir2', '她过来了！': 'coming', '啊。': 'caught', '天亮了——': 'dawned', '啪。……什么？！': 'clap', '一下。': 'one', '两下。': 'two', '三下……': 'three', '啵——！快跑！躲起来！': 'pop', '她在找了……': 'search', '……又睡着了。': 'again', '到家了。': 'home', '天快亮了。该往回走了。': 'late', '天快亮了。该回窝了。': 'late2', '咚咚咚！又在敲玻璃。': 'knock', '闪光灯！': 'flash', '下雨了。雨天她睡得浅，一点动静就会醒。': 'rain', '「嗯？」\n我叫了一声，她抬头了。': 'call1', '「团子？」\n我叫她，她也叫我。': 'call2', '全是新木屑味。只有旧纸巾，还是自己的味道。': 'fresh2', '她睡前喝了好大一杯水。……夜里会起来吧？': 'iToilet', '她的发圈掉在地上，毛茸茸的。……好想要。': 'iSteal', '她吃完的泡面杯，倒扣在地上。……我钻得进去。': 'iCup', '那辆小车后面有个斗。……能装不少吃的吧？': 'iHaul', '她折了只纸飞机，摆在桌角。……正对着我家。': 'iFly', '我叫一声，她的手电会照过来吧。……那我要是已经跑了呢？': 'iLure', '她的拖鞋跟我长得一模一样。……躲进去，她分得出来吗？': 'iSlip', '哪儿响，她就往哪儿照。……那我可以挑地方。': 'iDecoy', '她的手机就放在床头。……踩两脚会怎样？': 'iGroup', '腮帮子到底能塞多少？……还没试过。': 'iFace', '趴着不动，我就是一团毛。……她会信吗？': 'iFuzz' };
const unsay = keep => { $('thought').classList.remove('on'); wait1 = null; if (!keep) { cutOff(); A.think(); } }; // 字幕被打断，声音也一起停。keep：闭眼的时候只收字幕，让它把这句念完，不然像被掐断了
let voE = 0, wait1 = null; const vo = () => voE - performance.now() / 1000; // vo()：这句录音还要念几秒（按真实时间算，画面卡了、眼睛闭上了，声音都照样在走）；wait1：等着它念完的那句闲话
let voL = '', voK = '', voD = 0; // 正在念的那句：原文、记在 S.seen 里的名字、一共几秒
const cutOff = () => { if (vo() > voD * .4) S.seen.delete(voK); voE = 0; }; // 刚开头就被打断的不算念过，下次再碰到还会念
function say(t, d = 3.8) { if (vo() > 0 && t === voL) return; /* 同一句又来一遍：别把正在念的掐了 */ cutOff(); voL = t; const k = 'v:' + THINK[t], nap = own.st === 'sleep' && !S.last, v = A.think(S.seen.has(k) || nap && zz > 0 ? null : THINK[t], nap) || 0; if (v) S.seen.add(k); voK = k; voD = v; voE = performance.now() / 1000 + v; wait1 = null; $('thought').textContent = t = tr(t); $('thought').classList.add('on'); sayT = Math.max(d, Lang.read(t), v && v + .4); /* 字幕等声音念完 */ }
const HUSH = new Set(['loud', 'nutLoud', 'chips', 'keys', 'run', 'clawN']); // “轻点”“太响了”这些话：最后一晚吵不醒她，说了反而让人紧张
function once(k, t, d) { if (S.seen.has(k) || S.last && HUSH.has(k) || S.fin || own.st === 'life' && (S.life === 'look' || S.life === 'pack')) return false; /* 演要紧的事时，顺口的闲话先别插进来；没说成的不算说过 */ if (vo() > 0 && !RUSH.has(k)) { wait1 = { k, t, d, x: 2.5 }; return true; } S.seen.add(k); say(t, d); return true; }
const RUSH = new Set(['z1', 'z2', 'fuss', 'boom', 'bolt', 'jam', 'loud', 'nutLoud', 'chips', 'keys', 'run', 'cupE', 'fly', 'drive']); // 等不得的：她要醒了、声音太响、正在发生的事
function talkOn(dt) { // 前一句念完了，轮到等着的那句。最多等 x 秒，再晚就对不上眼前的事了
  if (!wait1) return; const w = wait1; if (vo() > 0) { if ((w.x -= dt) < 0) wait1 = null; return; } wait1 = null; once(w.k, w.t, w.d);
}
const IC = { // 腮帮子里的东西，占几格就画几格宽
  tie: '<path d="M10 5c5 0 8 3 8 7.500S15 20 10 20 2 17 2 12.500 5 5 10 5z" fill="none" stroke="#8a78b0" stroke-width="4.600"/><path d="M10 5c5 0 8 3 8 7.500S15 20 10 20 2 17 2 12.500 5 5 10 5z" fill="none" stroke="#6d5c94" stroke-width="4.600" stroke-dasharray="1.200 2.400"/>', tie2: '<path d="M10 5c5 0 8 3 8 7.500S15 20 10 20 2 17 2 12.500 5 5 10 5z" fill="none" stroke="#dd7a68" stroke-width="4.600"/><path d="M10 5c5 0 8 3 8 7.500S15 20 10 20 2 17 2 12.500 5 5 10 5z" fill="none" stroke="#bb5b4b" stroke-width="4.600" stroke-dasharray="1.200 2.400"/>', eraser: '<g transform="rotate(-18 10 12)"><rect x="1" y="7.500" width="18" height="10" rx="1.600" fill="#d2443c"/><path d="M14.500 7.500h1.800v10h-1.800z" fill="#f0dfc0"/></g>',
  pa: '<g transform="rotate(-24 10 12)"><path d="M-3 9.500h20v5H-3z" fill="#e6a53a"/><path d="M17 9.500l5 2.500-5 2.500z" fill="#f1dcb4"/><path d="M20.200 11.100L22 12l-1.800.900z" fill="#2b2430"/><path d="M-3 9.500h3v5h-3z" fill="#e08d8d"/></g>', pd: '<g transform="rotate(-24 10 12)"><path d="M-3 9.300h18v5.400H-3z" fill="#5f86c9"/><path d="M15 9.900l5 2.100-5 2.100z" fill="#e8e2d4"/><path d="M-1 7.800h8v1.500h-8z" fill="#dfe4ee"/></g>',
  seed: '<path d="M10 2C14 8 16 12 16 16a6 6.500 0 0 1-12 0C4 12 6 8 10 2z" fill="#2b2430" stroke="#fff3dc" stroke-width="1.400"/><path d="M10 6v14M7 11v8M13 11v8" stroke="#efe4cc" stroke-width="1.300"/>', worm: '<path d="M3 17C5 8 13 5 17 9" fill="none" stroke="#b9782f" stroke-width="6.200" stroke-linecap="round"/><path d="M3 17C5 8 13 5 17 9" fill="none" stroke="#e2a955" stroke-width="4.200" stroke-linecap="round" stroke-dasharray="1.500 1.300"/>', pellet: '<rect x="4" y="5" width="12" height="15" rx="2.600" fill="#a98f62"/><path d="M4 9.500h12M4 15.500h12" stroke="#8b7349" stroke-width="1.200"/>', tissue: '<path d="M3 16l3-9 4 3 4-6 4 9-3 6H6z" fill="#fff"/>', berry: '<path d="M10 22C4 17 3 12 5 9h10c2 3 1 8-5 13z" fill="#d8434d"/><path d="M5 9l3-4 2 3 2-3 3 4z" fill="#7cae66"/>',
  sprout: '<path d="M10 22c-.5-5 .5-8 0-12" fill="none" stroke="#dfe6b4" stroke-width="2.200" stroke-linecap="round"/><path d="M10 11C7 12 2 10 1 5c5-.5 9 1.500 9 6z" fill="#93b863"/><path d="M10 11c0-4 3-6.500 8-7 0 4.500-3.500 7.500-8 7z" fill="#7fa653"/><path d="M13.500 6.500C15 3 17 2 19.500 2.500 19.500 5 18 7 15 8z" fill="#2b2430" stroke="#fff3dc" stroke-width=".9"/>',
  peanut: '<path d="M7 3c4-1 5 2 4 5-.5 2 3 4 2.500 8-.6 5-7.500 5-8.500 1-.8-3 1-5 .5-7.500S4 4 7 3z" fill="#dca866"/>', almond: '<path d="M10 2c5 5 6 10 5 14-1.500 5-8.500 5-10 0C4 12 5 7 10 2z" fill="#b06c36"/>', cookie: '<g transform="rotate(-14 10 12)"><path d="M1 7h18v11H1z" fill="#ebbf7a"/><path d="M1 10h18M1 15h18" stroke="#fffaea" stroke-width="2.100"/><path d="M4.500 7v2M8.200 7v2M11.900 7v2M15.600 7v2M4.500 16v2M8.200 16v2M11.900 16v2M15.600 16v2M4.500 11.200v2.600M8.200 11.200v2.600M11.900 11.200v2.600M15.600 11.200v2.600" stroke="#c8924c" stroke-width="1"/></g>', cheese: '<path d="M1 14L15 5l4 4v10H1z" fill="#f2bd45"/><circle cx="7" cy="15" r="1.800" fill="#c98a24"/><circle cx="13" cy="12" r="1.500" fill="#c98a24"/>' };
const total = () => S.bag.reduce((a, k) => a + FOOD[k].s, 0);
let want = 0; const markSeeds = () => $('seeds').querySelectorAll('i:not(.f)').forEach((q, i) => q.classList.toggle('w', i < want)); // 塞进去要占哪几格，先亮给你看
function drawSeeds() { S.cheeks = total(); for (const k of OWN) if (![S.hoard, S.bag, S.cargo, S.stuff ? [S.stuff.kind] : []].some(l => l.includes(k)) && !seeds.some(s => s.kind === k)) Loose.home(k); /* 不在嘴里、不在窝里，就是被她捡回去了 */ const on = S.cheeks || S.zone === 'room'; $('seeds').innerHTML = on ? S.bag.map(k => `<i class="f" style="--n:${FOOD[k].s}"><svg viewBox="0 0 20 24">${IC[SAME[k] || k]}</svg></i>`).join('') + '<i></i>'.repeat(Math.max(0, MAXC - S.cheeks)) : ''; $('seeds').setAttribute('aria-label', S.bag.length ? tr('腮帮子里：{0}', names(S.bag)) : tr('腮帮子空着')); markSeeds(); }
function blink(h, p, cb, ms = 2600) { S.mode = 'cut'; $('cardH').textContent = tr(h); $('cardP').textContent = p = tr(p); if (p) ms = Math.max(ms, 1400 + Lang.read(p) * 1000); document.body.classList.add('shut'); unsay(true); setTimeout(cb, 950); setTimeout(() => { document.body.classList.remove('shut'); S.mode = 'play'; }, ms); }

// 过一会儿再说。卡片还没收起来就先等着：以前长卡片后面的开场白都被吞掉了
/* 坏事清单：这个游戏最好玩的是一堆小意外（甩飞、发芽、水桶、趁打雷跑……），可玩家不知道自己错过了什么，通关一次就没理由再来。
   写成“仓鼠干过的坏事”，不是成就：没有奖励，不挡进度。做到那一刻左上角闪一下；想看全部，在首页、暂停、结局里点开。
   没做过的也直接写出来，当成“还能试试这个”；只有真结局、出糗这些提前说了就没意思的，先盖住。单独存，重新开始也不会清掉。 */
const DEEDS = [['nut', '咬破坚果袋'], ['steal', '把她的东西藏进窝里'], ['fling', '被跑轮甩飞'], ['fuzz', '在手电底下装成一团毛'], ['slip', '躲在仓鼠拖鞋里骗过她'], ['toilet', '趁她上厕所，闹个够'], ['boom', '趁着打雷，弄出大动静'], ['lap', '爬上她的腿'], ['sprout', '种出一棵瓜子苗'], ['full', '攒够过冬的粮'], ['face', '把脸塞得比身子还宽'], ['jam', '顶着一张大脸，硬挤过天窗'], ['pop', '从扭蛋壳里撞出来'], ['pail', '掉进她的圈套', 1], ['gift', '发现她没关天窗', 1], ['door', '真的走了', 1], ['xray', '过了一次安检', 1], ['splat', '糊在了玻璃上', 1], ['ball', '卡在坚果袋里，死也不吐', 1], ['group', '把她送进了班级群'], ['lure', '叫一声，把手电骗到别处'], ['decoy', '弄响别的东西，把手电引开'], ['fly', '骑着纸飞机飞回笼顶'], ['memo', '装成一张便利贴，骗过手电'], ['cup', '顶着泡面杯，从她眼皮底下走过去'], ['haul', '用小车把吃的运到家门口'], ['drive', '坐着小车一路冲到家门口'], ['late', '按掉她的闹钟']];
const done = new Set(); let pinT = 0;
function found(k) {
  if (done.has(k) || !DEEDS.some(d => d[0] === k)) return; done.add(k); put(LOG, [...done]); deeds();
  pinUp(tr('坏事 {0} / {1}：{2}', done.size, DEEDS.length, tr(DEEDS.find(d => d[0] === k)[1])));
}
function pinUp(t) {
  const p = $('pin'); p.textContent = t; p.classList.add('on'); clearTimeout(pinT); pinT = setTimeout(() => p.classList.remove('on'), 4200);
}
function deeds() {
  document.querySelectorAll('.logB').forEach(b => { b.textContent = tr('坏事清单 {0} / {1}', done.size, DEEDS.length); }); $('logT').hidden = !done.size; // 首页：一件都没做过的人不用看见它
  $('deeds').innerHTML = DEEDS.map(([k, n, hush]) => `<li class="${done.has(k) ? 'on' : ''}">${done.has(k) || !hush ? tr(n) : '???'}</li>`).join('');
}
let logFrom = null; const openLog = b => { logFrom = b.closest('.panel'); logFrom.hidden = true; $('log').hidden = false; deeds(); $('logX').focus(); }, closeLog = () => { if ($('log').hidden) return; $('log').hidden = true; logFrom.hidden = false; logFrom.querySelector('.logB').focus(); };

const later = (ms, f) => setTimeout(function w() { if (['cut', 'reel', 'pause', 'gag'].includes(S.mode)) setTimeout(w, 500); else if (S.mode === 'play') f(); }, ms);

/* 慢慢合眼，再做 f。给回不了头的事收尾用：平时的黑屏是 .8 秒，用在结局上像被人关了灯。ok：合上的这会儿事情还作不作数 */
function nod(f, ok) { $('cardH').textContent = $('cardP').textContent = ''; document.body.classList.add('slow', 'shut'); unsay(true); later(calm ? 400 : 2000, () => { document.body.classList.remove('slow'); if (!ok || ok()) f(); else document.body.classList.remove('shut'); }); }

// ---------- 碰撞与地形：每个实体都有高度，够高就能踩上去，不够高就是墙 ----------
const [cx, cz] = World.W(0, 0), H = HATCH;
const L = (x0, x1, z0, z1, top) => [cx + x0, cx + x1, cz + z0, cz + z1, top];
const cageBox = [L(14, 38, -2.6, -1.5, ROOF), L(14, 38, -20.5, -19.4, ROOF), L(36.9, 38, -20, -2, ROOF), L(14, 15.4, -20.5, -15, ROOF), L(14, 15.4, -7, -1.5, ROOF), L(-42, -18, -18.6, -7.8, 60), L(-49.5, -43.6, -1.5, 3.5, 60)];
const cageRound = [[cx + 36, cz + 17, 4.8, B + 7.5]];
const inBox = (b, x, z) => x > b[0] && x < b[1] && z > b[2] && z < b[3];
const onSoft = () => S.zone === 'cage' || onRug() && P.f < 3 || Room.surface(P.x, P.z, P.f) === 'cloth';
// 光照不照得到：从背顶往手电方向看 45 厘米，中间有东西就是在影子里。趴平时背低，矮的东西也挡得住
const shaded = () => { const q = World.torch.position, y0 = P.f + lerp(4, 1.9, clamp(P.flat, 0, 1)), dx = q.x - P.x, dy = q.y - y0, dz = q.z - P.z, l = Math.hypot(dx, dy, dz); for (let s = 2; s < 45; s += 1.1) if (Room.block(P.x + dx / l * s, y0 + dy / l * s, P.z + dz / l * s)) return true; return false; };
const hidden = () => S.zone === 'room' && (!!S.den || S.hid); // S.hid 每帧算一次，见 update
const blob = () => S.cup ? P.speed < 1.2 : P.flat >= .7 && P.speed < 1.2 && (onSoft() || noted()); // 趴在软的上面不动：照到了也像一团毛
const onRug = (x = P.x, z = P.z) => Math.hypot(x + 8, z + 14) < 58;
const inNest = () => S.zone === 'cage' && P.f < ROOF - 6 && inBox(L(15, 37, -19.5, -2.5), P.x, P.z);
const high = () => S.zone === 'cage' && P.f > B + 6;                                  // 主人检查时，站在这个高度就露馅
const atLid = () => S.zone === 'cage' && P.f > ROOF - 1 && inBox(L(20, 38, -14, 0), P.x, P.z);
const mouth = () => S.zone === 'room' && P.f > TOPY - 2 && P.x < cx + 46 && P.x > cx + 34 && Math.abs(P.z - cz + 5) < 12;           // 从外面站在天窗口
const cap = () => S.gap * 2;                                                           // 天窗顶开 1/2/3 档，最多带 2/4/6 颗出去
const soilAt = (u, w) => u > -42 && u < -22 && w > 9 && w < 21 ? B - .7 : soil.height(u, w); // 沙浴盆里是沙面
function ground(x, z, f) {
  if (S.zone === 'cage') {
    const u = x - cx, w = z - cz; let g = soilAt(u, w);
    for (const t of ITEMS) { const top = t.y + t.h; if (top > g && top <= f + P.cl && Math.abs(u - t.x) < t.tx + .9 && Math.abs(w - t.z) < t.tz + .9) g = top; }
    if (ROOF <= f + P.cl && u > 12.6 && u < 39.4 && w > -21.8 && w < -.1) g = ROOF + roofUp(w); return g; /* 够不够得着按屋檐算，不按屋脊：从哪一面搭台阶上来都一样 */
  }
  return Math.max(onRug(x, z) ? 1 : 0, Room.top(x, z, f, P.cl));
}
// 土坡挨着家具的那一侧总会塌下去一点；后脚还踩在坡顶，就按坡顶的高度去够，否则“刨垫料代替台阶”这条路永远差一口气
const reach = dt => { P.cl = Math.max(CL, P.cl - dt * 2); if (S.zone !== 'cage' || P.f > soilAt(P.x - cx, P.z - cz) + 2.6) return; let top = P.f; for (const d of [1.5, 2.5, 3.5]) { const u = P.x - cx + Math.sin(F()) * d, w = P.z - cz + Math.cos(F()) * d; if (Math.abs(u) < 48 && Math.abs(w) < 24) top = Math.max(top, soilAt(u, w)); } P.cl = Math.max(P.cl, CL + Math.min(2.5, top - P.f)); };
// 房间里：绕身体一圈探 16 个方向，碰到墙就沿着法线推开。形状再歪也能顺着滑过去
const lidOpen = (x, z, f) => S.gap > 0 && f > TOPY - 3 && f < TOPY + 6 && x > cx + 13 && x < cx + 36.5 && z > cz - 13.5 && z < cz + 15.5;
const solidAt = (x, z, f) => Room.wall(x, z, f) || (lidOpen(x, z, f) ? { hatch: true } : null);
let lastX = 0, lastZ = 0;
function roomCollide() {
  let hit = null; P.x = clamp(P.x, -186, 186); P.z = clamp(P.z, -156, 155);
  for (let it = 0; it < 3; it++) {
    let ax = 0, az = 0; const H = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, c = Math.cos(a), s = Math.sin(a); for (const r of [.6, 1.3, R]) { const w = solidAt(P.x + c * r, P.z + s * r, P.f); if (!w) continue; hit = hit || w; let lo = r - .7, hi = r; for (let q = 0; q < 4; q++) { const m = (lo + hi) / 2; if (m > 0 && !solidAt(P.x + c * m, P.z + s * m, P.f)) lo = m; else hi = m; } H.push([c, s, R - Math.max(0, lo)]); ax -= c * (R - lo); az -= s * (R - lo); break; } }
    if (!H.length) break; const l = Math.hypot(ax, az); if (l < .05) break; ax /= l; az /= l; let d = 0; for (const [c, s, k] of H) d = Math.max(d, -(c * ax + s * az) * k); P.x += ax * (d + .01); P.z += az * (d + .01);
  }
  if (solidAt(P.x, P.z, P.f)) { P.x = lastX; P.z = lastZ; } else { lastX = P.x; lastZ = P.z; }
  P.x = clamp(P.x, -186, 186); P.z = clamp(P.z, -156, 155); return hit;
}
function collide(skip) {
  if (S.zone !== 'cage') return roomCollide();
  const cage = true; let hit = null;
  const push = (a, b, c, d, top, id) => {
    if (top !== undefined && top <= P.f + (skip ? 1 : id || top === ROOF ? 2.4 : P.cl)) return; // 家具先挡住，停在边上，才来得及选“拖”还是“爬”
    const nx = clamp(P.x, a, b), nz = clamp(P.z, c, d), dx = P.x - nx, dz = P.z - nz, q = dx * dx + dz * dz; if (q >= R * R) return; hit = top || 99;
    if (q > 1e-6) { const k = R / Math.sqrt(q); P.x = nx + dx * k; P.z = nz + dz * k; } else { const o = [P.x - a, b - P.x, P.z - c, d - P.z], i = o.indexOf(Math.min(...o)); i === 0 ? P.x = a - R : i === 1 ? P.x = b + R : i === 2 ? P.z = c - R : P.z = d + R; }
  };
  for (const b of cageBox) push(...b);
  if (cage) for (const t of ITEMS) if (t !== skip) push(cx + t.x - t.hx, cx + t.x + t.hx, cz + t.z - t.hz, cz + t.z + t.hz, t.y + t.h, 1);
  for (const [x, z, r, top] of cageRound) { if (top <= P.f + P.cl) continue; const dx = P.x - x, dz = P.z - z, q = Math.hypot(dx, dz) || .01; if (q < r + R) { P.x = x + dx / q * (r + R); P.z = z + dz / q * (r + R); hit = 99; } }
  if (cage) { P.x = clamp(P.x, cx - 47.6, cx + (P.f > ROOF - 1 ? 37.4 : 47.6)); // 往天窗外挤的时候不会从屋顶另一边掉下去
    P.z = clamp(P.z, cz - 23.6, cz + 23.6); }
  return hit;
}

// ---------- 拖家具：抓住以后相对位置不变，往哪走就往哪推或拉 ----------
const clear = (t, x, z) => { if (Math.abs(x) > CAGE.hw - t.hx || Math.abs(z) > CAGE.hd - t.hz) return false; for (const b of Object.values(FIX)) if (x + t.hx > b[0] && x - t.hx < b[1] && z + t.hz > b[2] && z - t.hz < b[3]) return false; return ITEMS.every(o => o === t || Math.abs(o.x - x) >= o.hx + t.hx || Math.abs(o.z - z) >= o.hz + t.hz); };
let dragT = 0;
function dragging(vx, vz, dt) {
  const t = S.drag, v = SPEED[t.name] * (1 - load() * .03), ox = P.x, oz = P.z;
  for (const [dx, dz] of [[vx * v * dt, 0], [0, vz * v * dt]]) { // 两个方向分开试，贴着墙也能滑
    if (!dx && !dz) continue; const px = P.x, pz = P.z; P.x += dx; P.z += dz; const qx = P.x, qz = P.z; collide(t); if (Math.abs(P.x - qx) + Math.abs(P.z - qz) > .02 || !clear(t, t.x + dx, t.z + dz)) { P.x = px; P.z = pz; } else { t.x += dx; t.z += dz; }
  }
  const real = Math.hypot(P.x - ox, P.z - oz) / dt; World.settle(t);
  if (real > .8) { const m = S.cover > 0; noise(m ? 2.5 : 27, dt); S.moved = 2; if ((dragT -= dt) < 0) { dragT = .17; A.drag(m); puff(cx + t.x, t.y + .6, cz + t.z, 1, World.M.curl, 6); if (!calm) P.shake = .07; } if (!m && S.wake > 24) once('loud', '太响了，她睡得不安稳了！跑轮转着的时候，她就听不见。', 5); }
  return real;
}

// ---------- 瓜子 ----------
const addFood = (kind, x, y, z, vy = 0, vx = 0, vz = 0) => { const zone = Math.abs(x - cx) < 51 && Math.abs(z - cz) < 27 && y < TOPY ? 'cage' : 'room', s = { kind, m: Room.food(kind, x, y, z, zone === 'room'), vy, vx, vz, air: true, zone, up: Room.rest(kind), born: S.day }; seeds.push(s); return s; };
const addSeed = (...a) => addFood('seed', ...a);
const seedIn = (x, z) => addSeed(cx + x, soil.height(x, z) + .5, cz + z);
const bury = (x, z, d) => { const s = addSeed(cx + x, B - d, cz + z); s.bury = true; s.air = false; }; // 埋着的瓜子，刨到了才露出来
const floorAt = s => { const p = s.m.position; if (s.grow) return soilAt(p.x - cx, p.z - cz) - .1; if (s.zone === 'room') return Math.max(onRug(p.x, p.z) ? 1 : 0, Room.top(p.x, p.z, p.y, 1.2)) + s.up; const x = p.x - cx, z = p.z - cz; if (Math.hypot(x - 36, z - 17) < 4) return B + 1.3; let g = soilAt(x, z) + (inBox(FIX.bath, x, z) ? 0 : .55); /* 吃的搁在蓬起来的刨花上面，不陷进去看不见 */ if (p.y > ROOF - 1 && x > 13 && x < 39 && z > -21.5 && z < -.5) g = ROOF + roofUp(z); for (const t of ITEMS) if (Math.abs(x - t.x) < t.hx && Math.abs(z - t.z) < t.hz && p.y > t.y + t.h - 1.5) g = t.y + t.h; return g + s.up; };
/* 水壶底下的瓜子，过两天会发芽。
   瓜子发芽不要土，但一定要水，所以只有水嘴滴水的那一圈会长，干垫料上放多久都还是瓜子。
   苗值两颗瓜子：想要，就得自己叼一颗过去吐下，这才是“种”。换垫料日会把等的全收走，不能无限等下去。
   不写说明。第一天和每次换新垫料，那圈里都先埋好一颗，第三天去喝水时正好撞见；垫料颜色深一圈，看得出是湿的。
   挨着长的只活一棵（SPACE），地方又小，种不出一片田，也就没法靠它刷粮。
   （两天是为了好玩，真的大概要一周。） */
const wet = (x, z) => Math.hypot(x - World.damp.x, z - World.damp.z) < World.damp.r, SPACE = 4.5;
const sow = () => bury(-37.6 + rnd(-.8, .8), 4.9 + rnd(-.8, .8), rnd(1.8, 2.4)); // 埋在喝水站的位置旁边，不在脚底下
function growing() {
  for (const s of seeds) {
    if (s.zone !== 'cage') continue; const p = s.m.position, x = p.x - cx, z = p.z - cz, n = S.day - s.born; if (s.grow) { s.m.scale.setScalar(Math.min(1.12, .84 + .14 * (n - 2))); continue; }
    if (s.kind !== 'seed' || n < 2 || !wet(x, z) || seeds.some(o => o.grow && Math.hypot(o.m.position.x - p.x, o.m.position.z - p.z) < SPACE) || !s.bury && p.y - soil.height(x, z) > 1.7 || ITEMS.some(t => Math.abs(x - t.x) < t.hx + 1 && Math.abs(z - t.z) < t.hz + 1)) continue;
    World.scene.remove(s.m); Object.assign(s, { kind: 'sprout', grow: true, bury: false, air: false, quiet: true, m: Room.plant(Room.food('sprout', p.x, 0, p.z, false)) }); s.m.position.y = floorAt(s); s.m.scale.setScalar(.84); s.ry = s.m.rotation.y;
  }
}
function spit() {
  if (ferry()) return;
  if (!S.cheeks || S.den || S.daze || S.stuff || S.fling || S.ride || S.mode !== 'play' || S.wheel || S.squeeze || S.climb || S.hang || own.st === 'ride') return;
  const kind = S.bag.pop(); drawSeeds(); A.pop(); Hamster.bump(1.6); let x = P.x - Math.sin(F()) * 5, z = P.z - Math.cos(F()) * 5;
  if (S.zone === 'cage') { x = clamp(x, cx - 48, cx + 48); z = clamp(z, cz - 24, cz + 24); } const s = addFood(kind, x, P.y - 1, z, 6); s.wait = 1.2; if (S.walk && S.walk.got) S.walk.got = 0;
}
/* 外面的吃的怎么摆。每天早上重新摆一次，散步时看到的就是今晚的。
   量过：熟手来回一趟不到一分钟，一晚能跑四五趟。以前书桌、床头每天都有大件，第一晚就能攒满，后面几天的内容根本没人看得到。所以现在：
   - 大件（威化饼干、奶酪）每天最多一样，前四晚的地方是定好的（见 PLAN）。散步因此才有用：能提前看清今晚该往哪儿跑（见 LOOK 和 ride 里的台词）。
   - 笼子附近每天至少有两样小的，胆小的玩家也不会空手回家。
   - 一晚总共约 25 粮，加上白天的，熟手两三晚、第一次玩四到六晚攒满。 */
const BIG = [['books', -12, 17, 106], ['desk', -152, 88, 40], ['plate', -128, 77, 134], ['stand', 53, 51, -131], ['bed', 86, 60, -52]];
const MID = [['almond', -128.6, 77, 132.6], ['almond', -12, 17, 106], ['almond', 150, 2, -104], ['peanut', 49.5, 2, 15], ['peanut', -150, 2, 108], ['peanut', 6, 3, -105], ['peanut', 56, 2, 92]];
const NEAR = [['seed', 22, 2, -38], ['seed', -30, 3, -36], ['worm', -26, 2, -70], ['worm', 18, 2, 6]], SMALL = [['berry', -146, 80, 98], ['berry', 96, 2, 14], ['berry', -90, 22, 42], ['seed', -166, 24, -20], ['berry', -170, 24, -9], ['worm', 104, 3, 82], ['worm', 118, 3, 101], ['worm', 86, 60, -52], ['berry', 53, 51, -131]];
/* 第 5 天起，下了毛巾就有：新内容到第 4 天就讲完了，还没攒够的多半是不太会玩的人，让他们一两晚内收尾，不要重复刷日子。不提示，也不说是谁放的 */
/* 每晚一个招牌目的地，和当晚的麻烦配成一对，让人觉得“原来可以这样”：
   1 书堆（最近、最好爬）；2 坚果袋（要咬 14 秒，她上厕所也正好走开 14 秒，所以这晚没有别的大件，袋子也是这天才有）；
   3 书桌（键盘很响，拿雷声盖）；4 她的床头（离她的脸最近）。第 3 晚给饼干不给奶酪：第二天早上就换垫料，奶酪会被扔掉，等于白跑。第 5 天起才随机。 */
const PLAN = { 1: 'books', 2: 'books', 3: 'desk', 4: 'stand' };
const LATE = [['peanut', -44, 2, -82], ['almond', -21, 2, -86], ['peanut', -20, 2, -112]];
function restock() {
  for (const s of [...seeds]) if (s.zone === 'room') { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); }
  const some = (l, n) => l.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]), first = S.day === 1, nutty = S.day === 2, want = PLAN[S.day], [id, x, y, z] = want ? BIG.find(q => q[0] === want) : some(BIG.filter(q => q[0] !== S.big?.id), 1)[0], put = (k, x, y, z) => addFood(k, x, y, z).quiet = true, free = q => nutty || Math.hypot(q[1] - x, q[3] - z) > 9;
  if (nutty) S.big = null; else { S.big = { id, x, y, z, kind: S.day === 4 || S.day > 4 && Math.random() < .5 ? 'cheese' : 'cookie' }; put(S.big.kind, x, y, z); }
  for (const l of [some(MID.filter(free), first ? 2 : 3), S.day > 4 ? NEAR.concat(LATE) : some(NEAR, 2), some(SMALL.filter(free), 4)]) l.forEach(q => put(...q)); S.tissue = 3; Room.tissue(3);
}

// ---------- 碎屑 ----------
const chip = Litter.chip.clone().scale(.8, .8, .8), dust = [...Array(36)].map(() => { const m = new T.Mesh(chip, World.M.curl); m.visible = false; World.scene.add(m); return { m, v: new T.Vector3(), l: 0 }; });
function puff(x, y, z, n, mat, f = 9) { for (const d of dust) { if (d.l > 0) continue; if (n-- <= 0) break; d.l = rnd(.3, .7); d.m.material = mat; d.m.visible = true; d.m.position.set(x, y, z); d.v.set(rnd(-f, f), rnd(2, f * 1.6), rnd(-f, f)); } }

// ---------- 主人 ----------
const own = S.own, { person, head, hand, hand2, torch, beam, sleeper, lid } = World;
/* 她睡得多沉，分三档。玩家看不到 S.wake，只能从动静里听出来：
   0 熟睡：呼吸又长又匀，能盖住你 2.6 秒。
   1 浅了：先抽一口气，呼吸断掉；之后又浅又快，间隔也不准，只盖得住 2 秒。
   2 快醒：呼吸声没了，她翻个身。配乐跟着憋一口气，视野边缘暗下来，听得见自己的心跳。
   安静下来会按原路退回去，听见呼吸又匀了就是没事了。
   进一档的线比退一档的高，不然会在边上来回抖。第 2 档离睁眼留了两三秒，够停下来，不够再跑一段 */
const UP = [26, 58], DOWN = [16, 46]; let zz = 0, snT = 1, snA = 9, snL = 2.6, tense = 0, turnTo = -.5, turnK = -.5, turnA = 9;
const under = () => own.st === 'sleep' && zz < 2 && snA < snL; // 呼吸声正响着，小动静盖得住
const setOwn = st => { if (S.stuff && BUSY.includes(st)) gulp(true); if (BUSY.includes(st)) S.fin = null; own.st = st; own.t = 0; own.f = {}; own.out = false; if (st === 'sleep') { zz = S.wake > DOWN[0] ? 1 : 0; snT = 1.2; snA = 9; } };
function doze(dt) {
  S.wake = Math.max(0, S.wake - dt * 4.5); snA += dt; let z = zz; while (z < 2 && S.wake > UP[z]) z++; while (z > 0 && S.wake < DOWN[z - 1]) z--;
  if (z > zz) { snA = 9; if (z === 2) { hear('him', .9, A.turn); A.hold(); turnTo = -turnTo; turnA = 0; snT = 1.5; once('z2', '呼吸声停了……先别动。', 4); } else { hear('him', .7, A.gasp); snT = 1.9; if (sayT <= 0) once('z1', '她抽了口气。睡浅了。', 4); } }
  else if (z < zz && z === 1) { hear('him', .45, A.smack); snT = 1.4; if (sayT <= 0) once('z3', '呼吸又匀了。', 3.5); }
  zz = z; if ((snT -= dt) > 0) return;
  if (z === 2) { snT = 1.3; hear('him', 0, A.sniff); return; }
  snA = 0; snL = z ? 2 : 2.6; snT = z ? rnd(3, 5) : 4.3; if (z) { hear('him', .45, A.shallow); later(640, () => own.st === 'sleep' && zz === 1 && Sense.hear(SRC.him, .3)); } else hear('him', .9, A.breathe);
  if (S.zone === 'room' && sayT <= 0) once('ear', '停下来，竖起耳朵听。', 5);
}
const at = (k, t) => own.t >= t && !own.f[k] && (own.f[k] = true); // 每个状态里的一次性事件
const ez = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// 离床越近、塞得越满、越紧张，同样的动静越响
const nearK = () => S.zone === 'room' ? clamp(1.65 - Math.hypot(P.x - 118, P.z + 118) / 230, .8, 1.6) * (1 + load() * .05) * (S.stress > .65 ? 1.25 : 1) : 1;
function noise(rate, dt) { rate *= nearK(); if (S.phase === 'day') { if (own.st === 'away' && S.zone === 'cage' && (S.drag || lifting())) fuss(rate * dt); return; } if (S.phase !== 'night' || S.last) return; if (rate > 15) { if (S.boom > 0 && (S.boomN += rate * dt) > 30) found('boom'); if (own.out && (S.outNs += rate * dt) > 40) found('toilet'); } if (own.st === 'sleep' && !(S.boom > 0)) { S.wake = Math.min(100, S.wake + rate * (S.ev === 'storm' ? 1.35 : deepen()) * dt); if (S.wake >= 100) rouse(); } }
function rouse(phone, pee) { if (own.st !== 'sleep') return; setOwn('warn'); S.lure = null; S.lureN = 0; own.phone = phone; own.pee = pee; S.stress = Math.min(1, S.stress + .12); if (phone) { hear('phone', 1, A.buzz); Room.phone(true); setTimeout(() => Room.phone(false), 5000); } hear('him', .85, A.rustle); S.wake = 100; say(pee ? '她掀开被子了……要起夜！快躲起来！' : S.zone === 'cage' ? high() || S.drag ? '她要醒了！快下去装乖！' : '她要醒了！别动！' : phone ? '手机响了……她醒了！快躲起来！' : '吵醒她了！快躲起来！', 3); }
// ---------- 白天动手，她醒着 ----------
let liftAt = -9; const lifting = () => S.t - liftAt < .3;
const moved = () => S.morn ? ITEMS.filter((t, i) => Math.hypot(t.x - S.morn[i][0], t.z - S.morn[i][1]) > 1.5) : []; // 今天动过的
const odd = () => S.gap > 0 || moved().length > 0, red = () => !!(S.drag || S.squeeze || lifting() || atLid() && S.gap > 0); // odd：留下了痕迹；red：正在动手，或者就站在开着的天窗边上
const near2 = () => !!S.nosyAt && S.nosyAt - S.t < 2.6; // 脚步声已经响了
function fuss(v) { S.fuss += v; if (S.fuss < 26 || near2()) return; S.fuss = 0; S.nosyAt = S.t + 2.5; if (!once('fuss', '脚步声……她听见了！', 3)) say('她过来了！', 2); }
function restore(l) { // 摆回今天早上的样子。人正好站在那儿，就挪回窝里，免得卡进家具
  for (const t of l) [t.x, t.z] = S.morn[ITEMS.indexOf(t)]; ITEMS.forEach(World.settle);
  if (S.zone === 'cage' && ITEMS.some(t => Math.abs(cx + t.x - P.x) < t.hx + R && Math.abs(cz + t.z - P.z) < t.hz + R && P.f < t.y + t.h - .5)) { P.x = cx + 26; P.z = cz - 11; P.f = B; P.vy = 0; P.air = false; P.warp = true; }
}
const thing = l => Lang.list(l.map(t => tr(t.name)));
function lesson() { S.nosyAt = S.fuss = 0; if (!S.visitedDay) S.visitAt = Math.max(S.visitAt, S.t + 6); S.peekAt = 0; sayT = Math.max(sayT, 1.3); /* 先别让“心跳好快”抢话 */ later(700, () => S.phase === 'day' && once('lesson', '她醒着，一动就露馅。等她睡了再说。', 5)); }
function putBack() { // 没当场抓到，但看出来了：只复原，不罚
  const l = moved(); if (S.gap > 0) { S.gap = S.bite = 0; A.snap(); own.f.ok = true; if (!l.length) { say('她把天窗按了回去。没扣。'); return false; } }
  blink('她看出来了', tr('她把{0}摆回了原位。', thing(l)), () => { restore(l); own.px = null; person.hide(); setOwn('away'); lesson(); }, 3000); return true;
}
/* 没收的粮不会消失，就摆在她床头柜上，下一晚还在：被抓变成“明晚去拿回来”，不是白干一场。只留一晚，不然越堆越多。
   n：哪一天能拿。白天散步被抓，当晚就能拿。返回卡片上的那句话。 */
const LOOT = [[59.6, -127.6], [59.6, -132.6], [62.4, -130], [62.4, -127.4], [62.4, -132.8], [59.6, -130]];
function seize(n) {
  const lost = names(S.bag.filter(k => !mine(k))), back = S.bag.filter(mine), l = S.bag.filter(k => FOOD[k].v && k !== 'tissue'); S.bag = []; if (S.lootDay !== n) S.loot = []; S.loot.push(...l); S.lootDay = n;
  return [lost && tr(l.length ? '嘴里的{0}被没收，摆在了她床头柜上。' : '嘴里的{0}被没收了。', lost), back.length && tr('她的{0}，也被拿回去了。', names(back))].filter(Boolean).join('\n');
}
function layLoot() { for (const s of [...seeds]) if (s.loot) { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); } if (S.lootDay !== S.day) S.loot = []; S.loot.slice(0, 14).forEach((k, i) => Object.assign(addFood(k, LOOT[i % 6][0] + (i / 6 | 0) * 1.1, 51 + (i / 6 | 0) * 1.6, LOOT[i % 6][1] + (i / 6 | 0) * .8), { quiet: true, loot: true })); }
function takenDay() { // 当场抓到。这一天接着过，不跳到明天
  const l = moved(), out = S.zone === 'room', lost = out ? seize(S.day) : '', book = own.hatch && !S.guard;
  if (out) { S.trust = Math.max(0, S.trust - 1); S.outN++; } if (own.hatch) S.guard = true; S.caughtN++;
  const txt = [lost, l.length ? tr(book ? '她把{0}摆回了原位，又在天窗上压了一本书。' : '她把{0}摆回了原位。', thing(l)) : book ? '她在天窗上压了一本书。' : '她把你放回了窝里。'].map(t => t && tr(t)).filter(Boolean).join('\n');
  blink('被抓个正着', txt, () => { restore(l); reset(); setOwn('away'); Room.guard.visible = S.guard; layLoot(); drawSeeds(); lesson(); }, 3600);
}
// 散步时当着她的面干坏事：她伸手抱起来就走
function tut(k) { if (own.st !== 'sit' || S.walk.bad) return; S.walk.bad = k; own.back = true; }

// 听觉：声源的位置。loud 决定声波走多远、弧线多亮；0 = 只分左右，不画
const SRC = { him: [118, 62, -112], door: [122, 40, 165], home: [cx - 43, B + 9, cz + 1], wheel: [cx - 30, B + 14, cz - 13], phone: [41, 50, -147], win: [-150, 130, -98] };
let stepT = 0, dripT = 4, wheelT = 0;
function hear(k, loud, fn, at) { if (at) SRC[k] = at; A.from(k, fn, !loud); if (loud) { Sense.hear(SRC[k], loud); if (SRC[k] && k !== 'me') P.heard = { x: SRC[k][0], z: SRC[k][2], v: Math.min(1, .4 + loud), t: 1.6 }; } } // P.heard：耳朵和头会转向最近一次响动
function listen(dt) { // 停下来才听得清；跑起来只剩自己的脚步声
  const busy = P.speed > LOUD ? 0 : P.speed > 1.5 ? .35 : S.hang || S.climb || S.drag || P.dig > .1 ? .2 : P.h > 6 ? 1 : .85; P.ear = lerp(P.ear ?? .5, busy, Math.min(1, dt * (busy > (P.ear ?? .5) ? 1.6 : 5)));
  const yaw = third() ? P.yaw : cam.rotation.y; for (const k in SRC) { const q = SRC[k], dx = q[0] - P.x, dz = q[2] - P.z, d = Math.hypot(dx, dz), a = yaw - Math.atan2(-dx, -dz); A.place(k, Math.sin(a) * .85 * Math.min(1, d / 25), (.5 + .7 * P.ear) / (1 + d / 260), Math.cos(a) < 0 ? 5200 + 5000 * (1 + Math.cos(a)) : 12000); }
  if (S.mode !== 'play') return;
  if (S.zone === 'room' && S.phase === 'night' && (dripT -= dt) < 0) { dripT = rnd(5, 7.5); hear('home', .42, A.drip); }
  if (S.zone === 'cage' && (dripT -= dt) < 0) { dripT = rnd(5, 8); World.drip(); if (Math.hypot(P.x - SRC.home[0], P.z - SRC.home[2]) < 20) later(1150, () => S.zone === 'cage' && hear('home', 0, A.drip)); } // 看见水嘴在滴，才知道那圈为什么是湿的。走近了才听得到，不然一直滴答很烦
  const come = own.st === 'warn' && !own.pee && S.zone === 'cage' && own.t > .7 ? own.t / 2.6 : coming()?.k ?? -1; // 脚步声和人是一起来的
  if (come >= 0 && (stepT -= dt) < 0) { stepT = .5; const k = clamp(come, 0, 1), far = S.phase === 'night' ? [118, -112] : [120, 60]; hear('he', .5 + k * .4, A.foot, [lerp(far[0], cx + 4, k), 6, lerp(far[1], cz + 52, k)]); } else if (come < 0) stepT = 0;
}
// 手电照哪里，看你在哪一层弄出的动静：地板、书桌、床
const flat = (y, pts) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, y, z)));
const sweeps = { floor: flat(0, [[-140, -50], [-50, -70], [-30, -120], [10, -90], [40, -30], [-60, 10], [0, 50], [20, 110], [80, 70], [130, 80], [140, 130], [80, 135], [10, 140], [-60, 90]]), desk: flat(76, [[-122, 34], [-150, 50], [-130, 80], [-152, 104], [-124, 132], [-156, 138], [-130, 100], [-126, 40]]), bed: flat(52, [[52, -146], [54, -130], [80, -118], [90, -66], [80, -24], [98, 8], [84, 16], [88, -40]]) };
const level = () => P.f > 60 && P.x < -110 ? 'desk' : P.f > 42 && P.x > 34 ? 'bed' : 'floor';
// 散步：手心托着你，从书桌飞到床头柜，再放到地毯上。LOOK 只是轻轻带一下视线，玩家一动鼠标就让开
/* 她抱着你走的路。身体先走，手跟着身体：站起来 → 转过身走到书桌前 → 转向书桌站住 → 走到能看见床的地方站住 → 原地坐下。
   以前只定了手的路线，身体是照着手反推出来的：手一转弯，她就倒退着、横着被拖过去。
   y：手捧得多高（刚出活门、书桌前、床边、跪下时） */
const TOUR = { at: [{ x: cx + 13, z: cz + 62 }, { x: -59, z: 26 }, Room.LAP], y: VRM.on ? [68, 112, 99, 54] : [62, 97, 80, 34], near: 41 };
const tourAt = (t, l) => {
  const [a, b, c] = TOUR.at, to = (p, x, z) => Math.atan2(x - p.x, z - p.z), n = (r, q) => r + angle(q - r), r1 = n(Math.PI, to(a, b.x, b.z)), r2 = n(r1, to(b, l[1][1], l[1][3])), r3 = n(r2, to(b, c.x, c.z)), r4 = n(r3, to(c, l[3][1], l[3][3])), r5 = n(r4, Math.PI), k1 = glide((t - 2.7) / 1.9, .15), k2 = glide((t - 9.7) / 1.5, .18);
  const q = { x: lerp(lerp(a.x, b.x, k1), c.x, k2), z: lerp(lerp(a.z, b.z, k1), c.z, k2), ry: Math.PI + (r1 - Math.PI) * ez((t - 1.8) / 1.5) + (r2 - r1) * ez((t - 4.1) / 1.2) + (r3 - r2) * ez((t - 8.7) / 1.5) + (r4 - r3) * ez((t - 10.8) / 1.2) + (r5 - r4) * ez((t - 16.2) / 1.1) }, Y = TOUR.y, m = ez((t - 1) / 1), e = ez((t - 18) / 2.4);
  q.hx = lerp(lerp(cx + 25, q.x + Math.sin(q.ry) * TOUR.near, m), c.x, e); q.hz = lerp(lerp(cz + 3, q.z + Math.cos(q.ry) * TOUR.near, m), c.z - 50, e); q.hy = lerp(lerp(lerp(lerp(lerp(25, Y[0], ez(t / 1.2)), Y[1], ez((t - 1) / 1.6)), Y[2], ez((t - 9.7) / 1.8)), Y[3], ez((t - 17.5) / 2)), 5, ez((t - 19.3) / 1.3)); return q; };
// 大件今天在书桌那边或床那边，就一直看着它：散步的用处是告诉你今晚往哪儿跑
/* 捧着你逛的时候，讲到哪就停在哪：先走到书桌前站住、讲完，再走到能看见床的地方站住、讲完，最后坐下。
   以前是一边走一边讲，镜头还一直对着她的脸，字幕说“书桌”时画面里根本没有书桌。站住了，镜头才能一动不动地对着说的那样东西。
   STOPS：[第几秒, 走到路线的哪里]；中间两段数字不变的就是站着讲。最后那一秒多是坐下来 */
const STOPS = [[0, 0], [5, .37], [8.6, .37], [12.4, .66], [15.8, .66], [20.6, 1]], SAY = [5, 12.2], SIT = 3.6; // SIT：坐下那一整套动作比原来晚几秒
const rideAt = t => { let i = 1; while (i < STOPS.length - 1 && t > STOPS[i][0]) i++; const [a, x] = STOPS[i - 1], [b, y] = STOPS[i]; return lerp(x, y, ez((t - a) / (b - a))); };
const shotAt = t => { const l = own.f.looks; return t > 3 && t < 9.3 ? l[1] : t > 9.3 && t < 16.2 ? l[3] : null; }; // 这一刻镜头该对着什么；没有就看着她和你
/* 箱子在床头柜前面，从窝里看不见，所以由她抱着你经过时看到；没散步的人夜里自己撞见（见 packing） */
const luggage = () => S.day === 2 || S.day === 3;
const LOOKS = () => { const b = S.big, on = (...l) => b && l.includes(b.id), d = on('desk', 'plate') ? [b.x, b.y - 5, b.z] : S.day === 1 ? [-101, 134, 148] : S.day === 4 ? [38, 30, -105] : null, s = on('stand', 'bed') ? [b.x, b.y - 5, b.z] : luggage() ? [38, 14, -108] : [54, 46, -131]; return [[0, -40, 80, -60], [.2, ...d || [-152, 82, 40]], [.38, ...d || [-150, 78, 84]], [.56, ...s], [.82, ...s], [.92, -8, 56, 26]]; };
const tour = () => { const b = S.big, n = b && FOOD[b.kind].n, is = k => b?.id === k; return [is('desk') ? tr('书桌。书堆上那块，是{0}。', tr(n)) : is('plate') ? tr('书桌。盘子里那块，是{0}。', tr(n)) : S.day === 1 ? '墙上那张纸。她用红笔圈了一个日子。' : S.day === 4 ? PACK[4][0] : '书桌。今天只有零碎的。', luggage() ? PACK[S.day][0] : is('stand') ? tr('她睡觉的地方。旁边有{0}。', tr(n)) : is('bed') ? tr('她睡觉的地方。{0}……就在她被子上！', tr(n)) : '她睡觉的地方。今天没放什么吃的。', is('books') ? tr('地上那堆书顶上，有{0}的味道。', tr(n)) : S.day === 2 ? '地上那个大袋子……全是坚果的味道！' : S.day === 3 ? whoFeeds() : '']; };
const canWalk = () => S.trust >= 1 && !S.walkedDay;
/* 她的姿势都在这一段里定：胯在哪、弯多少、手碰哪。骨头和关节的规矩在 body.js，这里不用管会不会拧。
   KP：喂食时跪在活门正前面；活门整个翻平在笼顶上，她才俯得下身子。
   z 不能再近：裙摆在膝盖前面还撑出一截，跪近了会整片伸进玻璃里。上身从笼边上面弯过去。
   x 让右肩正对天窗中间：偏了的话，袖子会蹭进旁边的网里。 */
const PO = person.POSE, KP = { x: cx + 17, z: cz + 46, ry: Math.PI, ...VRM.on && { m0: .95, m1: 1.42 } /* 腿长、胯高，伸手进笼子得多弯一点 */ }, LID = 2.95, DOOR_P = { x: 118, z: 66 }, hq = person.hq, dirV = (x, y, z) => new T.Vector3(x, y, z);
const kneelIn = k => person.mix(PO.stand({ ...KP, z: cz + 64 }), PO.kneel(KP), ez(k)); // 0 站在笼子前，1 跪好
// 跪在笼子跟前时左手扶着笼边：闲着垂下去的话，她一弯腰手就伸进玻璃里。x：人跪在哪
const brace = (x, k = 1) => putHand(hand2, x - 15, 46 + 24 * (1 - k), lerp(OUTZ + 14, cz + 27, ez((k - .7) / .3)), dirV(.5, .04, -.86), dirV(0, -1, 0), .16); // k：扶稳了几成。没扶稳时手在笼边外面、高一点，不从玻璃里抬上来
const from2 = (o, k) => { if (!o.hp2 || k >= 1) return; hand2.position.copy(gzP.copy(o.hp2).lerp(hand2.position, k)); hand2.quaternion.copy(lkQ.copy(o.hq2).slerp(hand2.quaternion, k)); }; // 左手从笼边上直接过来托你
const OUTZ = cz + 36; // 右手进出笼子都绕过笼边：先在笼子外面抬高，再从上面过去；收回来也一样
const bowAt = x => PO.kneel({ x, z: cz + 97, ry: Math.PI, hy: 20, p0: 1.08, p1: 1.36, lap: 0, floor: 1, fl: [dirV(-16, 2.6, 41), dirV(16, 2.6, 41)] }); // 跪趴着，脸凑到玻璃跟前
const putHand = (h, x, y, z, f, n, c) => { h.position.set(x, y, z); h.quaternion.copy(hq(f, n)); if (c != null) h.curl(c); };
// 双手捧成一个窝：两只手的小指贴着，拇指在外侧高一点。o：离手心多远；ph：人朝哪边
const CUP = { w: -.9, tw: .36, roll: .3, up: 0, curl: .2 }; // 两手靠拢多少、指尖往中间收多少、往里翻多少、整体高低、手指多弯一点
function cup(x, y, z, ph, w = 4.8, tw = CUP.tw) { // tw：指尖往中间收。两手平行伸着，从背后看像一双脚丫
  w += CUP.w * clamp((w - 2) / 2, 0, 1); y += CUP.up; const s = Math.sin(ph), c = Math.cos(ph), near = clamp((7.5 - w) / 3, 0, 1), dn = near * clamp(y - Math.max(0, Room.peak(x, z, y - 6)) - 2.3, 0, .85); /* 靠拢以后，一只手的小指侧垫在另一只下面（手贴着地面、桌面时不往下垫，会陷进去），再往回错一点。两只手完全对称的话，正中间是一条笔直的缝，像照了镜子 */ [hand, hand2].forEach((h, i) => { const o = i ? -w + .7 * near : w, f = 1.5 - (i ? 1.5 * near : 0); h.position.set(x + c * o + s * f, y - (i ? dn : 0), z - s * o + c * f); h.rotation.set(-1.5, Math.PI + ph + (i ? -tw : tw), 0); h.rotateY(i ? -CUP.roll : CUP.roll); }); }
/* 她要凑到你身边时站哪儿：地上得是空的，尽量在 pref 那个方向。以前是直接站过去，会站进床和墙里。 */
function spotBy(x, z, pref, D) {
  let b = null, bc = 1e9; for (const d of [D, D + 9, D + 20]) for (let i = 0; i < 16; i++) { const a = pref + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 16, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, hit = (q, w) => Room.peak(x + Math.sin(a) * d * q + Math.cos(a) * w, z + Math.cos(a) * d * q - Math.sin(a) * w, 40) > 9; let c = Math.ceil(i / 2) * .22 + (d - D) * .03; if (px < -172 || px > 172 || pz < -142 || pz > 150) c += 9; [0, -11, 11].forEach(w => { if (hit(1, w)) c += 2.2; }); if (hit(1.35, 0)) c += .8; if (P.f < 12 && hit(.6, 0)) c += .8; if (c < bc) { bc = c; b = { x: px, z: pz, ry: a + Math.PI }; } } return b;
}
const pickUp = (x, z, f, pref) => f < 18 ? PO.kneel({ ...spotBy(x, z, pref, VRM.on ? 49 : 43), hy: 21, p0: .35, p1: .55 }) : PO.stand({ ...spotBy(x, z, pref, 38), hy: VRM.on ? clamp(48 + f * .42, 52, 82) : clamp(33 + f * .38, 40, 55.8), p0: .15, p1: .3, m0: .8, bend: 1 }); // 地上的东西跪着够，桌上、床上的站着够
// 白天她要过来：脚步声响的那两秒里，人真的从门那边走过来。k 0–1；to 走到哪
const glide = (k, s = 0) => { k = clamp(k, 0, 1); const a = .62, v = 2 / (1 + a - s); return v * (k < s ? k * k / (2 * s) : k < a ? k - s / 2 : k - s / 2 - (k - a) ** 2 / (2 * (1 - a))); }; // 走路的快慢：匀速走，后面四成慢慢减下来，到了刚好停住。s：从站着起步时，用前几成时间慢慢快起来（走着进画面的不用）
// 她的脚这一帧刚踩到地：脚步声跟着脚走，不另外掐秒表
const trod = () => { const n = person.steps, y = n !== own.stp; own.stp = n; return y; };
function coming() {
  if (S.phase !== 'day' || own.st !== 'away') return null; let b = null; for (const [t, to] of [[S.nosyAt, { x: peekX(), z: cz + 106 }], ...S.zone !== 'cage' ? [] : [[S.visitedDay ? 0 : S.visitAt, { x: KP.x, z: cz + 64 }], [S.peekAt, { x: peekX(), z: cz + 106 }], [S.showAt, { x: cx + 12, z: cz + 72 }]]]) if (t && t > S.t && t - S.t < 2.5 && (!b || t < b.t)) b = { t, k: glide(1 - (t - S.t) / 2.5), to, bag: t === S.showAt }; return b;
}
const peekX = () => clamp(P.x, cx - 34, cx + 34), stride = (k, a, b) => { const x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k), h = Math.atan2(b.x - a.x, b.z - a.z); return { x, z, h }; };
/* 拿粮袋：左手从上面捏住袋口，四根手指扣在正面；右手掌心朝上，托着袋底。只在两边虚搭着的话，袋子像自己浮在那儿。这样也不挡正面那张脸和剩粮的窗。
   数是量着手的网格试出来的：再往里一点，或者手指换个弯度，指尖就会从东西里穿出来。
   每只手 [往右, 往上, 往你这边（负）, 手指朝向 xyz, 手心朝向 xyz, 握多紧, 松手时往哪边让（右、上）]，都从东西的中心（粮袋是底边中间）算，跟着它一起歪。
   手机只用左手拿：手掌托在背面，竖着、横着各一套。右手空出来点快门。两只手都去抓边的话，像夹着一块板子。 */
const GRIP = { bag: [[4.14, -3.08, 2.22, -.68, .1, -.33, -.11, 1.03, -.24, .35, .8, -.6], [-2.7, 24, 2.69, -.12, -.41, -1.02, -.19, -1, -.4, .93, -.15, 1]], tall: [-5.52, -3.7, -2.63, .99, .49, .03, -.14, .26, .96, .27], wide: [-7.17, -2.94, -2.5, .91, .43, -.06, -.04, .03, .96, .27] };
const gripAt = (g, p, q, out = 0) => { const A = (x, y, z) => dirV(-x, y, -z).applyQuaternion(q); return { p: A(g[0] + (g[10] || 0) * out, g[1] + (g[11] || 0) * out, g[2]).add(p).toArray(), f: A(g[3], g[4], g[5]).toArray(), n: A(g[6], g[7], g[8]).toArray(), c: Math.max(.15, g[9] - out * .1) }; }; // out：离开边多远，手指跟着张开
const BAG = 2.2, bgA = new T.Vector3(), bgQ = new T.Quaternion(), bagUp = () => { const q = person.J.palm[0], w = hand.w, ry = person.now.ry, k = 1 - w, a = .2 * k, o = BAG * k + 17 * Math.sin(a); Room.nuts.show(q.x - Math.cos(ry) * o, q.y - 17 * Math.cos(a), q.z + Math.sin(ry) * o - 4 * w, calm ? 0 : Math.sin(own.t * 7) * .05 * clamp(2.4 - own.t, 0, 1) * w); Room.nuts.g.quaternion.premultiply(bgQ.setFromAxisAngle(bgA.set(0, 1, 0), angle(Math.atan2(Math.cos(ry), -Math.sin(ry))) * k)).premultiply(bgQ.setFromAxisAngle(bgA.set(Math.sin(ry), 0, Math.cos(ry)), -a)); }; // 袋子一直拎在她手里。垂着手走的时候，平的那面贴着腿外侧，鼓的一面朝外，底下被裙摆顶开一点，不陷进裙子里
/* 名字。仓鼠听不懂人话：她的话一开始只是嗡嗡声。
   第三天起能从里面听出一个词，因为她每次对着你说的都是它。之后她拿手电找你、把你抱起来的时候，叫的也是它。
   最后一晚她什么都没说，只叫了这一声。名字的调子从第一天起就没变过。 */
const NAME = [[0, .108, 178, 178, 'to'], [.112, .108, 238, 238, 'n'], [.224, .2, 150, 150, 'zu']], HUM = [[0, .56, 178, 160]], after = (l, d) => l.map(q => [q[0] + d, ...q.slice(1)]);
function talk(kind, text, sec = 3.5) { // name：只叫名字；mid：一串话里夹着名字；hum：全是嗡嗡声（名字的调子其实已经在里面了）
  const l = kind === 'name' ? NAME : [...HUM, ...after(NAME, .72), ...after(HUM, 1.3)], p = head.getWorldPosition(gzP), e = l[l.length - 1]; hear('he', .45, () => A.voice(l), [p.x, p.y, p.z]); head.say(e[0] + e[1]); if (text) say(text, sec);
}
/* “吱”：随时能叫一声。没有奖励，规则也不解释，只有她的反应：
   - 她在跟前：抬头看你，应一声。一天应三次，再叫就只是笑，不出声：不能变成刷好感的按钮；
   - 白天她不在跟前：远远应一声，不过来。要她过来得挠玻璃（见 callHim）；
   - 她睡着：就是一次动静，笼子里连着三声、离床近两声就醒；
   - 她正打着手电：光会转去刚才出声的地方（见 sweep）。叫完赶紧跑，就把她骗走了。光转过去再转回来，扫得也更久，所以不是白赚。 */
function squeak() {
  if (S.mode !== 'play' || ['grab', 'shell', 'home', 'swap'].includes(own.st) || S.fling || S.daze || Math.abs(S.t - (S.sqT ?? -9)) < .42) return;
  const k = Math.min(1, S.cheeks / MAXC), st = own.st, p = [P.x, P.y, P.z]; S.sqT = S.t; S.seen.add('sq'); P.sq = 1; P.hit = (P.hit || 0) + 1; hear('me', .55, () => A.chirp(k), p); if (k > .7) once('sqFull', '唔。……嘴里塞着东西，叫不出来。', 3.5);
  if (S.phase === 'night' && st === 'sleep') {
    if (S.last || S.boom > 0) return; S.wake = Math.min(100, S.wake + 37 * nearK() * (S.ev === 'storm' ? 1.35 : deepen())); if (S.wake >= 100) return rouse(); if (sayT <= 0 || !S.seen.has('sqN')) once('sqN', '嘘！……太响了。', 3.5); return;
  }
  if (own.out) return void (S.outNs = (S.outNs || 0) + 14);
  if (st === 'warn' || st === 'sweep') { if (S.zone === 'room' && !own.pee && (S.lureN || 0) < 2 && !(st === 'sweep' && own.t > 7.6)) { S.lureN = (S.lureN || 0) + 1; S.lure = { p: new T.Vector3(P.x, Math.max(0, P.f), P.z), t: 0 }; } return; }
  if (st === 'away') { if (S.phase === 'day' && (S.sqA = (S.sqA || 0) + 1) < 3) later(620, () => { if (own.st !== 'away') return; hear('he', .5, () => A.voice(S.named ? NAME : HMM, .1), [118, 60, 70]); once('sqA', '她在那边应了一声。……没过来。', 4); }); return; }
  if (!person.visible || st === 'life' && (S.life === 'pack' || S.life === 'doze' && own.t < 10)) { if (S.life === 'doze') once('sqD', '她睡得好沉，没听见。', 3.5); return; }
  S.sqN = (S.sqN || 0) + 1; own.an = { t: 0, n: S.sqN };
}
const HMM = [[0, .22, 150, 205, 'n']]; // 嗯？
function answer(dt) { // 在 owner 的最后、算姿势之前：不管她正演到哪，头先转过来看你一眼，再接着做她的事
  const q = own.an; if (!q || !person.visible) return; q.t += dt; if (q.st && q.st !== own.st || q.t > 2.3) return void (own.an = null); q.st = own.st;
  if (q.t > .22) { person.look(P.x, P.y, P.z); if (!own.pat) head.mood(q.n > 3 ? 'smirk' : q.t < 1.1 ? 'surprise' : 'smirk'); }
  if (q.t > .45 && !q.said) { q.said = true; if (q.n > 3) { if (q.n === 4) once('sqZ', '她只是笑，不应了。', 3.5); return; } const p = head.getWorldPosition(gzP), l = S.named ? NAME : HMM; hear('he', .4, () => A.voice(l), [p.x, p.y, p.z]); head.say(l[l.length - 1][0] + l[l.length - 1][1]); if (sayT <= 0 || q.n === 1) once(S.named ? 'sqY' : 'sqH', S.named ? '「团子？」\n我叫她，她也叫我。' : '「嗯？」\n我叫了一声，她抬头了。', 4); }
}
function chat() { // 每天摸你的时候说几句
  S.spoke = true; if (S.named) return talk('mid', S.day % 2 ? '「团子，嗡嗡嗡。」' : '「嗡嗡……团子？」'); if (S.day < 3) return talk('hum', '「嗡嗡嗡……嗡嗡？」');
  S.named = true; talk('mid', '「嗡嗡……团子，嗡嗡。」', 3.2); own.nm = 3.1; // 紧接着她那句字幕，中间不留空档，免得别的提示插进来闪一下
}
/* 第一次听懂自己的名字：一局只有这一回，不能被抢断。从她开口，到“……团子。她是在叫我？”念完，她不会自己停手，别的话也往后排。
   你自己往后退的话照样马上停，只是话等一等。own.nm：> 0 是还有几秒才说，-1 是正在说 */
const naming = () => own.nm > 0 || own.nm < 0 && (sayT > 0 || (own.nm = 0, false)), afterName = f => naming() ? later(200, () => afterName(f)) : f();
/* 你夜里偷走什么，第二天早上就演什么：捣乱好玩，是因为人会有反应，而且每样东西的反应不一样，才想再偷一样试试。
   - 发圈（bun）：把头发拢起来，一摸手腕是空的，最后拿铅笔盘上。这一整天都是这个发型；
   - 橡皮（rub）：正照着你画像，画错了没得擦，越描越胖；
   - 笔（lost）：只剩眉笔，画了张寻笔启事来问你。
   后两张纸以后就贴在笼子背后（见 room.js 的 stick）。每种只演一次；再偷同一种，演一次趴在地上找（seek），之后就只看你一眼。
   她不生气，也不搜窝：她看了你一眼，就是知道了。 */
const STAY = { bun: .45, rub: 1, lost: 1.2 }, LOST = k => k.startsWith('tie') ? 'bun' : k === 'eraser' ? 'rub' : 'lost', lkQ = new T.Quaternion(), lkE = new T.Euler();
/* 每天早上醒来，先看见她在干嘛。一天一小段，没有台词，也不解释；看不看都行，不影响玩。
   - 看养仓鼠的书，举起封面跟你对一对（第二天）。她也在学怎么养你：前一天刚从头顶上抓过你一次。
     这本书平时摊在床头，翻开的那页教的就是怎么伸手，便利贴一天比一天多（见 Room.tabs）。她的手为什么越来越轻，答案在这儿，不用台词说。
     放下之前，她再点点封底的画：雪地里的仓鼠，打了个叉。最后一晚要不要走，全靠这一眼：宠物仓鼠在外面过不了冬。
     仓鼠看不懂（以为是不许玩雪），看懂的是玩家，所以别让任何台词说破。这一幕谁都得看到：前一晚被抓、被别的事挤掉了，就排到下一个有空的早上（见 startDay）。
   - 坐在笼子旁边吃泡面，吃到一半发现你在看她（第三天）。
   - 趴在笼子边上睡着了（第五天；或者前一晚你跑出去被她找回来，第二天一定是这个：她守了一夜）。
   - 两手托着脸，就这么看着你（第六天）。之后轮着来。
   放在一天的开头，不用等她走过来，也不和喂食抢时间；换垫料、举坚果袋的日子本来就有戏，不排。 */
const LIFE = { 2: 'read', 3: 'noodle', 5: 'doze', 6: 'chin' }, span = (t, a, b, r = .5) => ez((t - a) / r) * (1 - ez((t - b) / r)), noProps = () => Object.values(Room.props).forEach(m => m.visible = false), magQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(dirV(-1, 0, 0), dirV(0, 0, -1), dirV(0, -1, 0))), lfQ = new T.Quaternion(), lfV = new T.Vector3();
function daily(dt) {
  if (document.body.classList.contains('shut')) own.t = Math.min(own.t, .05); if (inNest() && S.life !== 'pack' && S.life !== 'look' && !STAY[S.life] && own.t > 5.2 && (own.wt || 0) < 15) { own.t -= 2.6; own.wt = (own.wt || 0) + 2.6; } /* 你还在屋里，她就多坐一会儿，等你出来 */ if (STAY[S.life] && inNest() && own.t > STAY[S.life] && !own.f.go && (own.wt || 0) < 45) { own.t = STAY[S.life]; own.wt = (own.wt || 0) + dt; } else if (own.t > (STAY[S.life] || 0) + .1) own.f.go = 1; /* 这几段有头有尾，从半截看就不好笑了：停在开头那个动作上，等你出了屋再往下演 */ const t = own.t, k = S.life, x = cx + 4, me = [P.x, P.y, P.z], pr = Room.props, br = calm ? 0 : Math.sin(S.t * 1.7) * .012, bow = v => { const w = own.f.lk = lerp(own.f.lk || 0, v ? 1 : 0, Math.min(1, dt * 5)); return { p0: -.06 + .1 * w, p1: .24 * w }; }; let end = 13; person.visible = true; // bow：抬眼看你的时候弯得更低。脸一仰，额头就跑到笼框上面去了，隔着盖子的网看像秃了

  if (k === 'read') {
    end = 19; const up = span(t, 5, 15.8, .7), pt = span(t, 11, 14.9, .8), at2 = t > 5.4 && t < 10.6 && (t - 5.4) % 2.2 < 1.25 || t > 12; const bw = bow(at2); person.set(PO.cross({ x, z: cz + 84, ry: Math.PI, p0: bw.p0, p1: .8 - .06 * up + bw.p1 + br })); const y = lerp(18, 27, up) - .6 * pt, z = cz + lerp(55, 50, up) - 8.5 * pt, tl = lerp(.62, .12, up) - .06 * pt, px = x - 17 * up + 7 * pt; /* 指给你看的时候往前递一点：离玻璃近，也不会被她垂下来的头发挡住 */ // 坐得靠后、弯下来：脸要落在笼顶横梁下面，从笼子里才看得见
    const no = calm ? 0 : Math.sin((t - 13) * 6.2) * span(t, 13, 14.5, .3) * 13; /* 轻轻摇头：不可以哦 */ if (at2) person.look(me[0] + no, me[1], me[2]); else person.look(px + 7 * pt, y + 2, z); head.mood(t > 15.4 ? 'tender' : t > 11.2 ? 'worry' : t > 7.4 ? 'smirk' : t > 5.4 ? 'surprise' : 'calm');
    pr.mag.visible = true; Room.fold(lerp(.3, .1, up) - .06 * pt); pr.mag.position.set(px, y, z); pr.mag.quaternion.copy(magQ).premultiply(lfQ.setFromAxisAngle(lfV.set(1, 0, 0), tl)); // 封面朝着笼子：《仓鼠饲养入门》，上面画的就是一只仓鼠
    putHand(hand, px + 13.6, y - 4.5, z - 1.6 - tl * 3, dirV(-.85, .5, .1), dirV(0, tl * .5, 1), .5); putHand(hand2, px - 15.4, y - 8.6, z - 1.6 - tl * 3, dirV(.8, .6, .1), dirV(0, tl * .5, 1), .5); /* 捏着下角，别挡住封面上那张脸 */ person.reach(1, 1); if (at('pg', 2.6)) hear('he', .25, A.rustle, [x, y, z]);
    if (pt > 0) { const tp = Math.max(0, 1 - Math.abs(t - 12.3) / .16) + Math.max(0, 1 - Math.abs(t - 12.75) / .16), f = dirV(-.62, .52, .42), r = lfV.set(px + 11.6 - f.x * 9.4, y - 3.4 - f.y * 9.4, z - 1.2 - f.z * 9.4 - 2.4 * (1 - Math.min(1, tp)) * pt); r.lerp(hand.position, 1 - pt); r.z -= 3.2 * pt * (1 - pt); const q0 = hand.quaternion.clone(); putHand(hand, r.x, r.y, r.z, f, dirV(-.1, -.5, .85), null); hand.quaternion.slerpQuaternions(q0, hand.quaternion.clone(), pt); hand.curl(lerp(.5, .3, pt), 0, pt); } // 右手松开书角，食指点点封底那只雪地里的仓鼠
    if (at('sn1', 12.3) || at('sn2', 12.75)) hear('he', .35, A.click, [px + 8, y, z]); if (at('sn3', 12.9)) talk('hum', null); if (!inNest() && at('sn4', 14)) once('snow', '雪地里那只仓鼠，被打了个叉。……不许玩雪？', 5);
  } else if (k === 'noodle') {
    const see = span(t, 6.4, 9.6), q = t < 6.4 ? t % 2.6 / 2.6 : t < 9.6 ? .3 /* 接着刚才停住的那一口 */ : (.3 + (t - 9.6) / 2.6) % 1, e = span(q, .16, .62, .16) * (1 - see * .45), cy = 18, zz = cz + 56; const bw = bow(see > .4 || t > 12); person.set(PO.cross({ x, z: cz + 84, ry: Math.PI, p0: bw.p0, p1: .76 + .08 * e + bw.p1 * 1.7 + br })); if (see > .4 || t > 12) person.look(...me); else person.look(x - 3, cy + 5, zz); head.mood(t > 7.6 && t < 10 || t > 12 ? 'smirk' : see > .4 ? 'surprise' : 'sleepy');
    const m = lfV.set(0, -5.4, 9.5).applyQuaternion(head.quaternion).add(head.getWorldPosition(hv)), a = dirV(x - 4, cy + 5.5, zz).lerp(m, e), h = dirV(a.x + 9 + e * 2, a.y + 5.5 - e * 9, a.z - 7); // a：筷子尖，h：手
    pr.cup.visible = pr.stick.visible = true; pr.cup.position.set(x - 4, cy, zz + .5); pr.stick.position.copy(h); pr.stick.lookAt(a); putHand(hand2, x - 9.4, cy - .6, zz, dirV(.45, .1, -1), dirV(1, .1, .3), .62); putHand(hand, h.x + 1.9, h.y + 1.5, h.z - .9, dirV(-.8, -.45, -.1), dirV(-.35, -.55, .75), .74); /* 手背朝着笼子，筷子夹在手心那一侧，不能从手背上穿过去 */ person.reach(1, 1);
    if (Math.floor((t + 1.3) / 2.6) !== own.f.sl && see < .1 && t < 12.4) { own.f.sl = Math.floor((t + 1.3) / 2.6); if (t > 1) hear('he', .3, A.slurp, [x, cy + 20, cz + 48]); }
  } else if (k === 'pack') { // 见 evening
    /* 她的动作按真人做事的样子排，改时间的时候别破坏这几条：
       - 顺序是眼睛、头、身体、手：先看过去，上身转过去，手才到。头只转一部分（gz），剩下的是眼睛在看；
       - 一次只做一件事，做完停一下。手出去得快、落下得慢（mj），走弧线，不走直线；
       - 两只手不做一样的事：一只扶着，另一只在动；拿之前手指先张开，碰到了再合上；
       - 停着的时候也没有完全停：呼吸、重心一直有一点点。 */
    end = 26; const X = cx + 8, z = cz + 108, T3 = Room.trip, fd = pr.feed, mj = u => { u = Math.pow(clamp(u, 0, 1), .84); return u * u * u * (10 + u * (6 * u - 15)); }, go = (a, b) => mj((t - a) / (b - a)), bump = (a, b, c, d) => go(a, b) * (1 - go(c, d));
    const trk = (p0, ...l) => { const p = [...p0]; for (const [a, b, q, h = 0] of l) { const u = go(a, b); if (u > 0) { for (let j = 0; j < 3; j++) p[j] += (q[j] - p[j]) * u; p[1] += h * Math.sin(Math.PI * u); } } return p; }; // [几秒, 到几秒, 去哪, 弧线多高]；前后两段可以重叠，拐弯就是圆的
    const v0 = T3.tops[0].getWorldPosition(new T.Vector3()), A0 = [v0.x, v0.y + .3, v0.z], M0 = [X + 7, 18.5, z - 31], F0 = [X - 16, 4.5, z - 43] /* 粮袋放在那摞漫画上：高一点，从垫料后面才看得全 */, F1 = [X - 3, 16, z - 37], F2 = [X + 7, 15, z - 38], R0 = T3.ry - Math.PI;
    const a = trk(M0, [3.5, 5, [lerp(M0[0], A0[0], .7), 21, lerp(M0[2], A0[2], .5)]], [4.5, 5.7, A0]), ar = R0 * go(3.6, 5.4), f = trk(F0, [9.9, 11.4, F1, 2], [13.9, 14.7, [F1[0], F1[1] - 3, F1[2]]], [16.2, 17.4, F2, 1], [18.8, 20.6, F0, 5]);
    const w1 = calm ? 0 : bump(11.7, 11.9, 12.4, 12.7) + bump(13, 13.15, 13.4, 13.7), sk = w1 * Math.sin(t * 19), sk2 = w1 * Math.sin(t * 19 - .9);
    pr.sh1.visible = false; T3.put(1); pr.sh0.visible = t < 5.7; pr.sh0.position.set(...a); pr.sh0.rotation.set(0, ar, 0); if (t >= 5.7) T3.put(0); // 箱子里已经快满了，她只放最后一叠
    fd.visible = true; fd.position.set(f[0] + sk * .25, f[1] + sk * .8, f[2]); fd.rotation.set(sk2 * .04, Math.PI + .12 - .1 * bump(9.9, 11.4, 18.8, 20.6), sk2 * .05 + .05 * bump(10, 11.2, 19, 20.4));
    // 上身：转向箱子、转向粮袋、转回来看你。先转身，手后到
    const toC = bump(3.1, 4.9, 7.2, 8.9), toF = bump(8, 9.8, 10.2, 12), hes = bump(15.8, 17.2, 18.2, 19.6), bk = bump(18.3, 20.3, 21, 23.2), see = t > 14.1 && t < 15.5 || t > 21.6, bw = bow(see), id = calm ? 0 : 1;
    person.visible = true; person.set(PO.cross({ x: X, z, ry: Math.PI, p0: bw.p0 + .05 * toC + .16 * Math.max(toF, bk) /* 伸手之前先自己弯过去。等手够不着了再弯，会猛地往前一冲 */, p1: .36 + bw.p1 + br * 1.4 + .05 * toC + .2 * Math.max(toF, bk) + id * Math.sin(S.t * .61) * .012, tw: -.42 * toC + .34 * toF - .2 * hes + .34 * bk + id * Math.sin(S.t * .47) * .02, rl: id * Math.sin(S.t * .53 + 1) * .012 - .06 * bump(11.6, 12.1, 13.4, 14), gz: own.f.gz = lerp(own.f.gz ?? .6, see ? .95 : .6, Math.min(1, dt * 4)), dip: .82, hk: 26 }));
    const c0 = [T3.x - 3, 9, T3.z], tgt = t < 3 ? [a[0], a[1], a[2]] : t < 8.3 ? c0 : t < 9.9 ? [F0[0], 16, F0[2]] : t < 14.1 ? [f[0], f[1] + 11, f[2]] : t < 15.5 ? me : t < 17.7 ? c0 : t < 21.6 ? [f[0], f[1] + 12, f[2]] : me;
    person.look(...tgt); head.mood(t > 21.6 ? 'tender' : see ? 'surprise' : 'calm');
    // 手：每个姿势都写成 [相对东西的位置], 手指朝向, 手心朝向, 握多紧
    const mh = (a, b, k) => k <= 0 ? a : k >= 1 ? b : { p: a.p.map((v, j) => lerp(v, b.p[j], k)), f: a.f.map((v, j) => lerp(v, b.f[j], k)), n: a.n.map((v, j) => lerp(v, b.n[j], k)), c: lerp(a.c, b.c, k) }, put = (h, o) => putHand(h, ...o.p, dirV(...o.f), dirV(...o.n), o.c);
    const on = (o, r, x, y, zz) => [o[0] + x * Math.cos(r) + zz * Math.sin(r), o[1] + y, o[2] - x * Math.sin(r) + zz * Math.cos(r)], sr = calm ? 0 : Math.sin(clamp((t - .7) / 1.1, 0, 1) * Math.PI) + Math.sin(clamp((t - 1.9) / 1, 0, 1) * Math.PI) * .7;
    const R1 = { p: on(a, ar, 1.5 - 4.5 * Math.cos(clamp((t - .7) / 1.1, 0, 2) * Math.PI), 6.6 - sr * .5, 0), f: [-.55, -.12, -1], n: [0, -1, 0], c: .1 }, R2 = { p: on(a, ar, 7.4, 1.6, 1), f: [-.4, -.1, -1], n: [-1, .3, .1], c: .5 }, R3 = { p: on(A0, R0, 1, 7 - 1.6 * bump(6.4, 6.7, 6.8, 7.2), 1), f: [-.35, -.3, -1], n: [0, -1, .1], c: .12 }, R4 = gripAt(GRIP.bag[0], fd.position, fd.quaternion, 11 * (1 - bump(10.95, 11.6, 19, 19.6)));
    const L1 = { p: on(a, ar, -7.4, 1.8, 1.6), f: [.45, -.1, -1], n: [1, .2, .1], c: .45 }, off = go(20.4, 21.2), L2 = gripAt(GRIP.bag[1], fd.position, fd.quaternion, 13 * (1 - go(9.2, 9.9)) + 7 * Math.sin(off * Math.PI)), up3 = 5 * bump(21.1, 21.5, 22.2, 22.6) /* 从袋口上抬起来再收，不从袋角里抽走 */, L3 = { p: [f[0] - 1, f[1] + 23.8 + up3, f[2] + 2.5 + up3], f: [.2, -.12, -1], n: [0, -1, .1], c: .12 };
    const rA = mh(mh(R1, R2, go(2.7, 3.4)), R3, go(5.8, 6.4)), rw = t < 9.6 ? 1 - go(7.1, 8.4) : bump(10.4, 11.3, 19.2, 20) /* 袋子往左挪开以后，右手才松开收回腿上：腿上那个位置原来正好在袋子后面，早收会从袋子里穿过去 */, lw = t < 8.7 ? 1 - go(5.8, 7.1) : bump(8.5, 9.9, 21.1, 22.6);
    put(hand, t < 9.6 ? rA : R4); put(hand2, t < 8.7 ? L1 : mh(L2, L3, off)); hand.snug = hand2.snug = t < 9.6 ? 0 : .9; /* 松开袋子时先往上让开，再搭到袋口上，手指不从袋子里划过去 */ person.reach(rw, lw);
    if (at('q1', 1) && !S.seen.has('pack3')) { S.seen.add('pack3'); say(PACK[3][0], 4.6); } /* 不走 once：这一幕里 once 是关着的 */ for (const [n, s] of [['q2', .8], ['q3', 5.5], ['q3b', 6.7]]) if (at(n, s)) hear('he', .3, A.cloth, [T3.x, 8, T3.z]); if (at('q4', 9.8)) hear('he', .3, A.rustle, [X, 10, cz + 60]); for (const [n, s] of [['q5', 11.8], ['q6', 13.05]]) if (at(n, s)) hear('he', .5, A.rattle, [X, 20, cz + 60]);
    if (at('q7', 12.2)) say('我的粮袋。……快空了。', 4); if (at('q8', 20.4)) { hear('he', .3, A.rustle, [X - 16, 10, cz + 60]); say('……她没放进去。', 2.8); } if (at('q9', 21.9)) hear('he', .3, A.sigh, [X, 40, cz + 70]); if (at('q10', 23.4)) say(whoFeeds(), 5);
  } else if (k === 'bun') { // 发圈没了
    end = 17.6; const hd = head.getWorldPosition(hv), at3 = (x1, y1, z1) => lfV.set(x1, y1, z1).applyQuaternion(head.quaternion).add(hd).toArray(), see = t > 7 && t < 8.6 || t > 12.1, dip = span(t, 13.2, 15.2, .6), bw = bow(see), wr = span(t, 3, 5, .5), pat = span(t, 5.1, 7, .4), pen = span(t, 8.7, 10.9, .5), up1 = span(t, .5, 2.7, .6), up2 = span(t, 9.7, 12, .7), lf = span(t, .5, 12.1, .7);
    person.set(PO.cross({ x, z: cz + 84, ry: Math.PI, p0: bw.p0, p1: .5 + .12 * wr + .22 * pat + bw.p1 * 1.6 + br, ny: -.55 * dip, /* 转过头，把那一边亮给你看 */ tw: -.3 * pat, rl: .05 * pat }));
    const go = [x + 11, 24, cz + 58], fl = [x + 30 - 5 * Math.sin(t * 2.6), 4.6 + 2.4 * Math.abs(Math.sin(t * 5.2)), cz + 64 + 4 * Math.cos(t * 2.6)], bh = at3(...(t < 6 ? [-5.6, 4, -11.5] : [14.4, 7.6, 3.2])), bl = at3(12.6, -3.4, -6.4), mixp = (a, b, w) => a.map((v, i) => lerp(v, b[i], w)); // go：手举到胸前；fl：在旁边的地上摸；头发歪着拢到她左边：bl 左手一直攥着，bh 右手先去后面拢，后来拿着铅笔过来插。歪一点才看得见：正后方被头挡住，头顶又被笼子的横梁挡住
    const w2 = Math.max(up1, up2), r = mixp(mixp(go, fl, pat), bh, w2), n = calm ? 0 : Math.sin(t * 9) * w2 * .7;
    putHand(hand, r[0] + n, r[1], r[2], dirV(...mixp(mixp([-.75, .5, -.2], [.3, -.35, -1], pat), [-.8, .35, -.2], w2)), dirV(...mixp(mixp([-.1, .2, 1], [0, -1, 0], pat), [0, -.25, -1], w2)), lerp(lerp(.25, .1, pat), .62, Math.max(pen, w2))); { const q = head.quaternion, d3 = (...v) => dirV(...v).applyQuaternion(q).normalize(); putHand(hand2, bl[0], bl[1], bl[2], d3(-.35, .75, -.35), d3(-1, -.2, .1), .7); if (w2 > .5 && t > 6) hand.quaternion.slerp(hq(d3(-.3, -.5, -.75).clone(), d3(-.8, .5, -.1).clone()), ez((w2 - .5) * 2)); }
    person.reach(Math.max(up1, wr, pat, pen, up2) , lf); person.look(...see ? me : pat > .5 ? [fl[0] * 1.25 - x * .25, 13, fl[2] - 14] : wr > .3 || pen > .3 && t < 9.9 ? [r[0] - 2, r[1], r[2]] : [x, 12, cz + 30]); head.mood(t > 12.2 ? 'tender' : see ? 'smirk' : wr > .3 || pat > .3 ? 'surprise' : 'calm');
    own.f.bun = t < 9.6 ? .5 * ez((t - 1) / 1.6) : .5 + .5 * ez((t - 10.2) / 1);
    const pn = pr.nib; pn.visible = pen > .1 && t < 11.1; if (pn.visible) { const q = at3(8, -4, -7); pn.position.set(r[0] - 1.6, r[1] + 1.2, r[2] - 2.4); pn.lookAt(...mixp([r[0] - 9, r[1] + 11, r[2] - 6], q, w2)); }
    if (at('g1', .9) || at('g2', 1.8) || at('g3', 10.3)) hear('he', .2, A.cloth, [x, 44, cz + 60]); for (const [q, s] of [['p1', 5.5], ['p2', 6.1], ['p3', 6.7]]) if (at(q, s)) hear('he', .35, () => A.tap(.5), [x + 28, 2, cz + 64]);
    if (at('k1', 3.5)) say('她摸了摸手腕。……空的。', 3.2); if (at('k2', 7.4)) say('……别看我。', 2.4); if (at('k3', 11.7)) say('铅笔。……头发还能这么绑？', 4); if (at('k4', 12.6)) talk('hum', null);
  } else if (k === 'rub' || k === 'lost') { // 橡皮没了，或者笔没了：都画在同一张纸上，画完举给你看
    const rub = k === 'rub', T1 = S.t /* 等你出屋的时候，手上的动作不能停 */, F = rub ? [0, 3.7, 8.4, 11.4, 12.4, 16.8] : [5.2, 8.6, 8.6, 8.6, 9.6, 16.4]; /* 画、停、接着画、停、举起来、放下 */ end = F[5] + 1.4; const [d0, d1, d2, d3, sh, dn] = F, up = span(t, d3, dn, .9), show = ez((t - d3 - .15) / .8), dr = Math.max(span(t, d0, d1, .3), rub ? span(t, d2, d3, .3) : 0), wild = rub ? t > d2 : 1;
    const feel = rub ? span(t, 4.5, 7.4, .5) : span(t, .2, 3.3, .6), hold = rub ? 0 : span(t, 3.5, 5.4, .5), peep = rub && (t > 1.2 && t < 2.1 || t > 2.9 && t < 3.5), see = peep || rub && t > 7.5 && t < 8.6 || t > sh, bw = bow(see && up > .5);
    person.set(PO.cross({ x, z: cz + 84, ry: Math.PI, p0: bw.p0, p1: .74 - .06 * up + (rub ? .1 : -.06) * feel + bw.p1 + br, tw: (rub ? .22 : -.1) * feel }));
    const px = x + 1 * up, y = lerp(17, 29.4, up), z = cz + lerp(57, 45, up), pg = pr.sheet; Room.sheet(k); pg.visible = true; pg.position.set(px, y, z); lfQ.setFromAxisAngle(lfV.set(1, 0, 0), lerp(1.25, .1, show)); pg.quaternion.copy(magQ).premultiply(lfQ); if (show < 1) { const q0 = pg.quaternion.clone(), q1 = lkQ.setFromEuler(lkE.set(.22, 0, 0)); pg.quaternion.copy(q1).slerp(q0, show); } // 画的时候正面朝着她，举起来才翻给你看
    const flr = rub ? [x - 31 + 5 * Math.sin(T1 * 2.4), 4.6 + 2.4 * Math.abs(Math.sin(T1 * 5)), cz + 62 + 5 * Math.cos(T1 * 2.4)] : [x + 26 - 4 * Math.sin(T1 * 2.4), 4.6 + 2.4 * Math.abs(Math.sin(T1 * 5)), cz + 62 + 5 * Math.cos(T1 * 2.4)];
    const sp = wild ? 9 : 5.6, am = wild ? 1.7 : 1, tx = px + (Math.sin(T1 * sp) * 3.4 + Math.sin(T1 * sp * .37) * 3) * am * dr, tz = z + (Math.cos(T1 * sp * 1.13) * 2.2 + Math.sin(T1 * sp * .29) * 2) * am * dr, a = [tx, y + .9 + (1 - dr) * 5, tz], h = [a[0] + 4.6, a[1] + 5.4, a[2] + 2.6], mixp = (p, q, w) => p.map((v, i) => lerp(v, q[i], w));
    let R1 = h, Rf = [-.62, -.62, -.35], Rn = [-.55, -.5, .35], Rc = .72, L1 = [px - 14.2, y - .6, z - 1], Lf = [.8, .1, -.5], Ln = [.1, 1, .1], Lc = .45; const Us = [px + 14.6, y - 5, z - .6], Vs = [px - 14.8, y - 7.5, z - .6];
    if (rub) { L1 = mixp(L1, flr, feel); Lf = mixp(Lf, [-.3, -.35, -1], feel); Ln = mixp(Ln, [0, -1, 0], feel); Lc = lerp(Lc, .1, feel); } else { R1 = mixp(mixp(h, flr, feel), [x + 12, 27, cz + 58], hold); Rf = mixp(mixp(Rf, [.3, -.35, -1], feel), [-.7, .55, -.15], hold); Rn = mixp(mixp(Rn, [0, -1, 0], feel), [-.2, .1, 1], hold); Rc = lerp(Rc, .1, feel); }
    R1 = mixp(R1, Us, up); Rf = mixp(Rf, [-.85, .5, .1], up); Rn = mixp(Rn, [0, 0, 1], up); L1 = mixp(L1, Vs, up); Lf = mixp(Lf, [.8, .6, .1], up); Ln = mixp(Ln, [0, 0, 1], up);
    const pk = rub ? 0 : span(t, 10.9, 12.6, .5), tp = pk ? Math.max(0, 1 - Math.abs(t - 11.6) / .16) + Math.max(0, 1 - Math.abs(t - 12.05) / .16) : 0; if (pk) { R1 = mixp(R1, [px + 12.4, y - 5.6, z - 5.2 + 1.8 * tp], pk); Rf = mixp(Rf, [-.62, .52, .42], pk); Rn = mixp(Rn, [-.1, -.5, .85], pk); }
    putHand(hand, ...R1, dirV(...Rf), dirV(...Rn), null); hand.curl(lerp(Rc, .5, up) - .15 * pk, 0, pk); putHand(hand2, ...L1, dirV(...Lf), dirV(...Ln), lerp(Lc, .5, up)); person.reach(1, 1);
    const pn = rub ? pr.nib : pr.brow; pn.visible = up < .25 && (rub || t > 3.3); if (pn.visible) { if (hold > .01 && dr < .01) { pn.position.set(R1[0] - 2, R1[1] + 1.6, R1[2] - 1.6); pn.lookAt(R1[0] - 6, R1[1] + 14, R1[2] - 4); } else { pn.position.set(lerp(a[0], h[0], .72), lerp(a[1], h[1], .72), lerp(a[2], h[2], .72)); pn.lookAt(...a); } }
    person.look(...see ? me : feel > .4 ? [flr[0] * 1.25 - x * .25, rub ? 13 : 17, flr[2] - (rub ? 14 : 22)] /* 不看正下方：头埋太低，长发会横着飘起来 */ : hold > .3 ? [R1[0] - 4, R1[1] + 4, R1[2]] : [a[0], a[1], a[2]]); head.mood(rub ? t > sh ? 'smirk' : t > 3.8 && t < 7.4 ? 'surprise' : t > 7.4 && t < 8.6 ? 'worry' : 'calm' : t > 12.9 ? 'smirk' : t > sh ? 'worry' : feel > .3 ? 'surprise' : 'calm');
    const tk = Math.floor(T1 * (wild ? 3.2 : 2.2)); if (dr > .6 && tk !== own.f.tk) { own.f.tk = tk; hear('he', .12, () => A.scrib(wild), [px, y, z]); } const pt = Math.floor(T1 * 5 / Math.PI); if (feel > .6 && pt !== own.f.pt) { own.f.pt = pt; hear('he', .35, () => A.tap(.5), flr); } if (at('fl', d3 + .3)) hear('he', .3, A.rustle, [px, y, z]);
    if (rub) { if (at('k0', .8)) say('她在画什么？……老是抬头看我。', 2.4); if (at('k1', 3.9)) { head.say(.22); hear('he', .35, () => A.voice([[0, .108, 238, 238, 'a'], [.112, .2, 178, 178, 'ra']]), [x, 44, cz + 50]); } if (at('k2', 5.8)) say('画错了。……她在地上摸什么？', 3); if (at('k3', 9.6)) say('擦不掉，她干脆接着画。', 3); if (at('k4', sh + 1)) /* 这几句的间隔按日语留的：日语念得最慢 */ say('越描越胖。……这是我？', 4); }
    else { if (at('k1', 1.4)) say('她在地上摸来摸去。笔不见了。', 3); if (at('k2', 6)) say('……那支是画眉毛的。', 3); if (at('t1', 11.6) || at('t2', 12.05)) hear('he', .35, A.click, [px, y, z]); if (at('k3', sh + .5)) say('她画了一支笔，还有个问号。……来问我？', 3.4); if (at('k4', 15.8)) say('……没见过。', 3); }
  } else if (k === 'look') { // 见 farewell：蹲下来 → 看那堆粮，看了很久 → 看你 → 站起来
    end = 15.2; const px = cx + 6, up = PO.cross({ x: px, z: cz + 87, ry: Math.PI, p0: .14, p1: .8 }), st = PO.stand({ x: px, z: cz + 90, ry: Math.PI, p0: .1, p1: .3 }), dn = ez((t - .5) / 1.7) * (1 - ez((t - 13.3) / 1.6)), see = t > 9.6, w = own.f.lk = lerp(own.f.lk || 0, see ? 1 : 0, Math.min(1, dt * 4)), sg = span(t, 6.6, 8.6, .8); // sg：叹那口气，肩膀先提起来再落下去
    person.set(person.mix(st, { ...up, p0: up.p0 - .05 * sg + .05 * w, p1: .8 + .12 * w + br * 1.5, rl: .1 * span(t, 3.2, 8.8, .9) }, dn));
    if (see) person.look(...me); else if (t > 2) person.look(cx + 24 + (calm ? 0 : Math.sin(t * .9) * 4) /* 一样一样看过去 */, B + 3, cz - 10); else person.look(cx + 14, 14, cz + 20); head.mood(t < 3.4 ? 'calm' : t < 5 ? 'surprise' : 'tender');
    if (at('f1', .1) || at('f2', .6)) hear('he', .3, A.foot, [px, 4, cz + 100]); if (at('c0', 1.1)) hear('he', .3, A.cloth, [px, 14, cz + 90]); if (at('sg', 7)) hear('he', .35, A.sigh, [px, 40, cz + 70]); if (at('c1', 13.3)) hear('he', .3, A.cloth, [px, 14, cz + 90]);
    if (at('k1', 3)) say('她在看我的粮。', 3); if (at('k2', 7.6)) say('……看了好久。', 2.4); if (at('k3', 10.4)) say('……不给。', 2.6);
  } else if (k === 'seek') { // 东西不见了：趴在地上一路找过来，忽然停住，看向你
    const go = ez((t - .8) / 1.5) * .5 + ez((t - 3) / 1.4) * .5, on = ez((t - 5.4) / .5), px = lerp(cx - 26, cx + 14, go), tilt = span(t, 7.4, 10.4, .6); end = 11.6; person.set({ ...bowAt(px), p0: 1.06, p1: 1.42 - .06 * on + br, rl: .2 * tilt });
    if (t > 5.4) person.look(...me); else person.look(px + Math.sin(t * 2.1) * 26, 1, cz + 38); head.mood(t < 5.4 ? 'calm' : t < 7.2 ? 'surprise' : 'smirk');
    if (at('k1', 1) || at('k2', 3.2)) hear('he', .3, A.rustle, [px, 4, cz + 44]); if (at('k3', 5.9)) say('她看过来了。', 2.6); if (at('k4', 8.4)) say('……不是我。', 3);
  } else if (k === 'doze') {
    const w = ez((t - 10) / .9); end = 14; const px = own.px ??= clamp(P.x, cx - 20, cx + 20); person.set({ ...bowAt(px), p1: 1.44 - .1 * w + br * 2, rl: .5 * (1 - w) }); if (t > 10.3) person.look(...me); else person.look(px + 6, 2, cz + 30); head.mood(t < 10 ? 'shut' : t < 11.2 ? 'surprise' : 'tender');
    if (at('s1', 2.2) || at('s2', 6.6)) hear('he', .35, A.shallow, [px, 10, cz + 32]); // 醒过来第一件事是找你还在不在
  } else {
    const px = own.px ??= clamp(P.x, cx - 20, cx + 20), tilt = span(t, 4, 7.4, .8) - span(t, 8.4, 11, .8); person.set({ ...bowAt(px), p0: 1.06, p1: 1.36 + br, rl: .22 * tilt }); person.look(...me); head.mood(t % 5.2 > 5 ? 'shut' : 'tender');
    head.getWorldPosition(hv); [hand, hand2].forEach((h, i) => { const s = i ? -1 : 1; lfV.set(-s * 9.6, -8.4, 3.4).applyQuaternion(head.quaternion).add(hv); putHand(h, lfV.x, lfV.y, lfV.z, dirV(s * .12, 1, .1), dirV(-s * .75, .35, .5), .34); }); person.reach(ez(t / .4), ez(t / .4));
  }
  if (!inNest() && t > .6 && t < end - .2) k === 'look' ? t > 1.6 && lookUp(dt, cx + 6, cz + 80) : k === 'pack' ? lookUp(dt, cx + 17, cz + 84) /* 对着她和箱子的中间。跟着头转的话，她一弯腰镜头就甩 */ : lookUp(dt);
  if (red() && t > .5 && (own.rd = (own.rd || 0) + dt) > (k === 'doze' && t < 10 ? 2.4 : .7)) return caught('day'); // 她就坐在旁边。睡着的时候慢一点才发现
  if (k === 'pack' || k === 'look') { if (at('off', end)) { A.click(); World.setLamp(0); } if (t > end + 1.5) { S.life = null; return k === 'pack' ? bedtime() : dusk(); } return; } // 先看见她把灯关了，再闭眼
  if (t > end) { own.px = null; const q = k === 'read' ? pr.mag : k === 'noodle' ? pr.cup : k === 'rub' || k === 'lost' ? pr.sheet : null; pr.stick.visible = pr.nib.visible = pr.brow.visible = false; S.life = null; if (!S.visitedDay) S.visitAt = Math.max(S.visitAt, S.t + 5.6); leave(); own.bye.prop = q; }
}
/* 养宠物的人都会干的事：敲玻璃，然后举着手机一通连拍。
   - 只有头一回开了闪光灯。看见你被晃到，她自己也吓一跳，之后再也没开过：她也在学。整屏的白光只有这一下，连拍只出快门声，不闪屏。
   - 换个角度再拍一轮（手机横过来，人也歪过去），最后低头看照片，自己笑。
   - 躲在窝里她就没劲了：举起来等一下，没拍到，放下。照片会变成她手机的桌面（见 Room.shot），夜里手机一亮就看得见。 */
const SNAP = [0, .2, .4, .62, 1.5, 1.68, 1.86, 2.04, 2.3], phV = new T.Vector3(), phR = new T.Vector3();
function photo(dt, t) {
  const f = own.f, x = own.px ??= peekX(), kn = [1.3, 1.55, 1.8].reduce((s, q) => s + Math.max(0, 1 - Math.abs(t - q) / .1), 0), safe = inNest(), m = Room.props.cam, st = PO.stand({ x, z: cz + 106, ry: Math.PI });
  if (t > 1.9 && f.fl == null) f.fl = !safe && !S.seen.has('flash'); const t0 = 3.1 + (f.fl ? 1.8 : 0); if (t > 3 && f.no == null) f.no = safe; const dn = f.no ? 3.7 : t0 + 2.9, end = f.no ? 4.8 : dn + 2.3, up = ez((t - 2) / .55), low = ez((t - dn) / .6), sw = ez((t - t0 - .85) / .45), oops = f.fl && t > 3.4 && t < 4.7;
  person.visible = true; const b = bowAt(x); person.set({ ...person.mix(person.mix(st, { ...b, p0: 1.04, p1: 1.3 }, ez(t / .85)), st, f.no ? 0 : ez((t - end + .5) / .6)), rl: .05 - .2 * sw * (1 - low) });
  const h = head.getWorldPosition(phV); lfV.set(P.x - h.x, P.y - 1 - h.y, P.z - h.z).normalize(); const kick = SNAP.reduce((s, q) => s + Math.max(0, 1 - Math.abs(t - t0 - q) / .05), 0);
  m.visible = t > 1.95 && t < end - .14; const px = h.x + lfV.x * 12.5 + lerp(-1, 3.4, sw), py = lerp(h.y + lfV.y * 12.5 - 4.4, 7, 1 - up) + (oops ? -1.6 : 0) - 3.5 * low, pz = Math.max(cz + 32.5, h.z + lfV.z * 12.5); m.position.set(px, py, pz + 3 * low + kick * .16);
  m.lookAt(P.x, P.y, P.z); m.rotateX(1.1 * low); const mq = m.quaternion.clone(); /* 手跟着手机一起歪，不按世界的方向放 */ m.rotateZ(lerp(.06, 1.5, sw) + (oops ? .25 : 0)); { const away = ez((t - end + .55) / .3); if (away) pocket(m, away); } /* 收手时手机跟着左手走 */ Room.led(t > 3.28 && t < 3.42 && f.fl ? 1 : 0);
  const gl = gripAt(GRIP.tall.map((v, k) => lerp(v, GRIP.wide[k], sw)), m.position, mq), j = ez((t - 1.95) / .7), at3 = (x, y, z) => dirV(-x, y, -z).applyQuaternion(mq); putHand(hand2, ...gl.p, dirV(...gl.f), dirV(...gl.n), gl.c); hand2.snug = .9;
  { const c = lerp(1.05, .3, j), rq = hq(at3(-.4, .45, -.8), at3(-.1, -.85, -.5)).clone(), tp = at3(lerp(1.6, 3.4, sw) + low * Math.sin(t * 2.6) * 1.1 * (calm ? 0 : 1), lerp(-2.6, -.6, sw), 1.95 - kick * .6).add(m.position).sub(person.tip(c, tipV, j).applyQuaternion(rq)); /* 右手：敲完玻璃，从手机旁边绕到屏幕那面，食指悬着，按快门时点下去；看照片时左右划 */
    hand.position.set(lerp(x + 15, tp.x, j) + 9 * Math.sin(j * Math.PI) + 11 * ez((t - end + .95) / .4) /* 先从手机旁边让开再放下，不从屏幕里穿下去 */, lerp(25, tp.y, j), lerp(cz + 37 - kn * 2.6, tp.z, j)); hand.quaternion.copy(hq(dirV(-.12, .1, -1), dirV(-.2, -1, 0))).slerp(rq, j); hand.curl(c, j, j); } person.reach(ez((t - .75) / .4) * (1 - ez((t - end + .5) / .5)), ez((t - 1.9) / .3) * (1 - ez((t - end + .5) / .5)));
  if (low > .3 && !f.no) person.look(m.position.x, m.position.y - 2, m.position.z); else person.look(P.x, P.y + 2, P.z); head.mood(oops ? 'surprise' : low > .3 ? f.no ? 'calm' : 'tender' : 'smirk');
  if (at('n1', 1.3) || at('n2', 1.55) || at('n3', 1.8)) { hear('he', .7, A.knock, [x, 20, cz + 32]); if (!calm) P.shake = .12; if (!safe) S.stress = Math.min(1, S.stress + .08); }
  if (at('n4', 1.7)) say(safe ? '她在敲玻璃。躲着就好。' : '咚咚咚！又在敲玻璃。');
  if (f.fl && at('zap', 3.3)) { S.seen.add('flash'); A.flash(); S.stress = Math.min(1, S.stress + .18); if (!calm) $('flash').animate([{ opacity: 0 }, { opacity: .85 }, { opacity: 0 }], 700); say('闪光灯！'); }
  if (!f.no) SNAP.forEach((q, i) => { if (t < dn && at('c' + i, t0 + q) && !safe) { hear('he', .22, A.shutter, [px, py, pz]); S.stress = Math.min(1, S.stress + .004); f.shots = (f.shots || 0) + 1; if (Math.cos(angle(Math.atan2(P.x - h.x, P.z - h.z) - P.by)) < -.3) f.butt = (f.butt || 0) + 1; } });
  if (f.shots && at('say', t0 + 1.2)) once('snap', '咔嚓咔嚓咔嚓。……她要拍多少张？', 4.5); if (f.shots && at('look', dn + .5)) { S.seen.add('shot'); Room.shot(S.coat); if (f.butt > 5) once('butt', '她拍了好多张。全是我的屁股。', 4.5); }
  if (!safe && t > 1.3 && t < end - .3) lookUp(dt); // 听见敲玻璃就转过去看；自己走开、背过身也行，那她就只拍得到屁股
  if (t > end) { own.px = null; leave(); own.bye.prop = m; }
}
// 看完照片，左手把手机揣进裙子口袋：手机贴着手心顺着手指转正，手落到裙边时就收起来。一路拎着走的话，手和裙子之间塞不下一台手机，机身会插进裙子里
const PKQ = new T.Quaternion().setFromEuler(new T.Euler(-.14, 0, .16)).multiply(new T.Quaternion(1, 0, 0, 0)), pocket = (m, k) => { const J = person.J; m.position.lerp(lfV.set(.34, -8.74, 3.43).applyQuaternion(J.hq[1]).add(J.palm[1]), k); m.quaternion.slerp(lfQ.copy(J.hq[1]).multiply(PKQ), k); };
const carry = (m, dt, k) => { person.solve(dt); if (m === Room.props.mag) Room.fold(null, k); /* 合上再拿走 */ if (m === Room.props.cam) { m.visible = false; return; } const q = person.J.palm[0]; m.position.lerp(lfV.set(q.x, q.y - (m === Room.props.cup ? 1 : 8), q.z), k); m.quaternion.slerp(lfQ.setFromEuler(ce.set(0, person.now.ry, m === Room.props.mag ? Math.PI / 2 : 0)), k); };
// 做完事：先站起来，再走开
function leave() { own.bye = { p: person.now, t: 0, bag: own.st === 'show', r: own.st === 'life' ? [hand.w || 0, hand2.w || 0] : [0, 0] }; person.reach(...own.bye.r); setOwn('away'); }
function away(dt) {
  const c = coming(); if (c) { if (own.bye?.prop) noProps(); own.bye = null; const q = stride(c.k, DOOR_P, c.to), e = ez((c.k - .72) / .28); person.visible = true; person.set({ ...PO.stand({ x: q.x, z: q.z, ry: q.h + angle(Math.PI - q.h) * e }), walk: true }); person.reach(0, 0); person.look(cx, 24, cz); head.mood('calm'); if (c.bag) { hand.curl(1.05); person.solve(dt); bagUp(); return; } }
  else if (own.bye) { const b = own.bye; b.t += dt; const up = ez(b.t / 1.05), a = { x: b.p.x, z: Math.max(b.p.z, cz + 62) }, q = stride(glide((b.t - .85) / 3.4, .14), a, DOOR_P); person.visible = true; person.set({ ...person.mix(b.p, PO.stand({ x: q.x, z: q.z, ry: Math.PI + angle(q.h - Math.PI) * ez((b.t - .8) / .7) }), up), walk: b.t > 1 }); person.look(null); { const k = 1 - ez(b.t / .5); person.reach(b.r[0] * k, b.r[1] * k); } /* 手慢慢收回来，不是一下子垂下去 */ if (b.prop) { carry(b.prop, dt, ez(b.t / .5)); if (b.t > 3.3) noProps(); else return; } if (b.bag) { person.solve(dt); bagUp(); } if (b.t > 3.3) { own.bye = null; person.hide(); if (b.bag) Room.nuts.back(); } else if (b.bag) return; }
  else if (person.visible) person.hide();
  head.bun = S.bun === S.day ? 1 : 0; if (person.visible) person.solve(dt);
}
// 喂食：她只看碗空没空，不看是谁搬走的
const inBowl = () => seeds.filter(s => s.zone === 'cage' && !s.bury && Math.hypot(s.m.position.x - cx - 36, s.m.position.z - cz - 17) < 4.6);
function feed() {
  if (inBowl().length) return say(S.fed ? '碗里还有，她就没再加。' : '碗里还剩着饲料，她就没加新的。', 4.5); if (S.fed) return say('碗空了。可她今天不加了。', 4);
  ['pellet', 'seed', 'pellet', 'pellet'].forEach((k, i) => { const a = i * 1.6, e = k === 'seed' ? 1.3 : 2.5, h = 7.7 + i * 1.5, t = (Math.sqrt(16 + 180 * h) - 4) / 90; addFood(k, cx + 36 + Math.cos(a) * e - 11 * t, B + 1.3 + h, cz + 17 + Math.sin(a) * e - 7 * t, -4, 11, 7); }); // 瓜子落在中间，饲料散在边上
  S.fed++; once('seeds', '瓜子！塞进腮帮子带走。');
}
/* 光照到你没有。扫手电和起夜共用。
   趴平：软的地方不动，她当你是一团毛；硬地板上只骗得过光的边缘；一动就露馅 */
function glare(p, on, wide = 1) { // wide：灯头离地近了，光圈要按比例放大，照到的范围才和原来一样
  torch.intensity = on ? 3.4 : 0; beam.visible = on; const d = torch.position.distanceTo(p); { const c = torch.shadow.camera; c.near = Math.max(4, d - 45); c.updateProjectionMatrix(); torch.shadow.needsUpdate = on; } beam.position.copy(torch.position); beam.lookAt(p); torch.angle = .2 * wide; beam.scale.set(d * .2 * wide, d * .2 * wide, d);
  if (on && !(own.away && own.st === 'sweep') && S.zone === 'room' && Math.abs(p.y - P.f) < 26 && Math.hypot(p.x - P.x, p.z - P.z) < d * .19 * wide + 1.5) {
    if (!hidden() && S.cup) { if (spotted()) return true; own.fool = true; }
    else if (!hidden()) { own.lit = (own.lit || 0) + dtG; if (own.lit > (P.flat < .7 ? 0 : P.speed > 1.2 ? .12 : onSoft() || noted() ? 99 : .32)) { caught(own.st === 'pee' ? 'foot' : 'room'); return true; } own.fool = true; }
    else own.miss = S.den ? S.den.d.name : 'shade';
    if (at('phew', 0)) S.stress = Math.min(1, S.stress + (S.den ? .03 : .08));
  } else if (own.miss) { const k = own.miss; own.miss = null; if (on) { if (k === '拖鞋') found('slip'); once('miss' + (k === 'shade' ? k : ''), k === 'shade' ? '光被挡住了。躲在影子里，她就看不见。' : '光从外面扫过去了。她没发现。', 5); } } else if (own.fool) { own.fool = false; own.cupT = 0; if (S.cup) { if (S.cup.way > 12) found('cup'); once('cupF', '光走了。……我只是个杯子。', 4.5); return; } if (noted() && !onSoft() && P.flat >= .7) { found('memo'); once('memoF', '光停了一下，又走了。……我是一张便利贴。', 5); dropMemo(); return; } if (onSoft()) found('fuzz'); once('fool', onSoft() ? '光从背上扫过去了。她以为是团毛。' : '差一点。地板上太显眼了，得趴在软的上面。', 5); }
}
/* 起夜（第 2 晚，之后偶尔）：手机响、扫手电只有“快躲”一种节奏，三晚就背熟了。这里反过来，危险过去以后给一段奖励：
   她打着手电从床边走到门口，经过你身边，地板都在抖；躲过这几秒，她出去的十几秒里屋里没人听，跑、顶天窗、咬坚果袋都随便。
   冲水声停了就是倒计时。不多教规则，还是“光照不到就安全”。门真的会开，胆子大的可以跟着跑出去（隐藏结局）。 */
const PERCH = 2.6, CALL = { k: .68, t: 8.6 }; // 最后一晚她沿着同一条路走来：走到哪、整条路走几秒（比起夜慢，轻手轻脚的）
const TORCH0 = torch.position.toArray(), PEE = { cv: new T.CatmullRomCurve3([[50, -58], [38, -14], [27, 34], [52, 78], [100, 110], [122, 136], [122, 198]].map(([x, z]) => new T.Vector3(x, 0, z))), go: 7.4, out: 14, p: new T.Vector3() }, RISE = 2, OFF = -1.15; // RISE：从床上坐起来到站稳要几秒；OFF：坐在床沿时朝哪边
let doorV = 0, dtG = 0; const doorTick = dt => { const w = S.last || own.st === 'pee' && own.open ? 1 : 0; if (doorV !== w) { doorV = clamp(doorV + (w ? 1 : -1) * dt / .75, 0, 1); World.door(ez(doorV)); } };
/* 雷雨（第 3 晚，之后偶尔）：先亮一下，过一两秒才打雷。雷声滚过的三秒多，什么动静她都听不见；可雨天她睡得浅，别的时候更容易醒。
   所以这一晚的节奏是“闪电 → 准备 → 趁雷声跑”，和平时跟着呼吸走不一样。闪电是给看的提示，雷声是给听的，静音也能玩。 */
function weather(dt) {
  S.boom = Math.max(0, S.boom - dt); if (S.ev !== 'storm' || S.phase !== 'night') return; const q = S.sky; q.t -= dt;
  if (q.t <= 0) { q.t = rnd(17, 25); q.f = 0; q.at = rnd(1.1, 2); q.on = true; if (S.zone === 'room' || S.trips) once('bolt', '闪电。……雷马上就到。', 3); }
  if (!q.on) return; q.f += dt; const v = calm ? 0 : Math.exp(-q.f * 6) + (q.f > .42 ? .6 * Math.exp(-(q.f - .42) * 5) : 0); World.bolt(Math.min(1, v)); // 一次只亮两下，隔半秒，不会一直闪
  if (q.f > q.at) { q.on = false; World.bolt(0); S.boom = 3.6; S.boomN = 0; hear('win', 1, A.thunder); if (!calm) P.shake = Math.max(P.shake, .12); if (!inNest() && !S.den) S.stress = Math.min(1, S.stress + .03); if (sayT <= 0 || S.zone === 'room') once('boom', '轰隆隆——！打雷这几秒，什么声音她都听不见。', 4.5); }
}
/* 抚摸。以前是整只手罩下来点两下，像在拍东西。现在：
   - 只伸食指和中指，停在鼻子前面，等你自己凑上去。先动的永远是仓鼠：被摸是你要来的，不是她按下来的。
   - 从头顶顺着毛摸到屁股，一下一下，中间会停下来看看你。你往哪边蹭，她就摸哪边：侧着是脸颊，往前侧着是耳朵后面。
     往后退就停。不用另外的按键，也没有进度条。一动不动，她摸两三下就收手；一直蹭着，最多十几秒。
   - 舒服不舒服不写字，用身体说：第三人称看整只摊成一张饼；鼠眼里视线往下沉、眼皮半合、外面的声音变远、心跳慢下来。
   - 她也在学（kn，被摸过几天）：头一回从头顶直接抓下来，你会吓一缩，天敌都是从上面来的；她一愣，才知道要把手放低。
     越往后越低、越从旁边来。谁都没说话，但看得出两边都在变。 */
const fgP = new T.Vector3(), fgQ = new T.Quaternion(), fgE = new T.Euler(0, 0, 0, 'YXZ'), tipV = new T.Vector3();
const ready = () => own.f.ready || 4.3; // 手指停稳、可以蹭了
// 指尖要落在 o.p：由手指弯多少倒推手心该在哪
// 越靠近笼子前面、越靠旁边，手腕越往天窗中间倾：胳膊是从天窗下来的，直着伸会从窗框和网里穿过去
function fingers(o) { const u = clamp((o.p.z - cz + 2) / 14, 0, 1) * .85, w = clamp((25 - o.p.x + cx) / 10, -1, 1) * .45; fgQ.setFromEuler(fgE.set(o.rx - u, o.ry, .2 * o.two - w)); fgP.copy(o.p).sub(person.tip(o.c, tipV, o.one).applyQuaternion(fgQ)); }
const LOWH = 2.5; // 停在面前时指尖离地多高：正好是鼻子的高度
function offer(dt) {
  const f = own.f, t = own.t, o = f.of ||= { p: new T.Vector3(cx + 25, B + 14, cz + 7), aim: null, rx: .7, ry: .2, c: .3, two: 1, one: 0, k: 0, far: 0 }, kn = f.kn ??= clamp((S.petDays || 0) / 3, 0, 1);
  const here = S.zone === 'cage' && P.f < B + 6 && !inNest() && P.x - cx > 6 && P.x - cx < 45 && P.z - cz > -5 && P.z - cz < 25.5, fx = -Math.sin(F()), fz = -Math.cos(F());
  if (f.scare === undefined && t > 3.3) { f.scare = here && !S.petDays && !S.seen.has('scare') && t < 3.6 ? t : 0; if (f.scare) { S.seen.add('scare'); f.ready = t + 3.1; } }
  const e = f.scare ? t - f.scare : 9, slow = f.scare ? 2.1 : 0; o.k = ez((t - 3.3) / (f.scare ? .3 : .8));
  if (own.pat && !own.gave) return o; // 摸着的时候由 petting 管
  if (own.gave || own.leave) { o.p.y = lerp(o.p.y, P.f + 11, Math.min(1, dt * 2.5)); return o; } // 摸完抬起来一点，别压着
  if (e < 1.25) { // 头一回：张着手从头顶下来
    const d = ez(e / .42), u = ez((e - .5) / .5); o.two = 0; o.c = lerp(.12, .3, u); o.rx = .5; o.p.x = lerp(o.p.x, P.x + fx, Math.min(1, dt * 14)); o.p.z = lerp(o.p.z, P.z + fz, Math.min(1, dt * 14)); o.p.y = lerp(B + 15, P.f + 5.6, d) + u * 11;
    if (e > .3 && !f.cow) { f.cow = 1; S.stress = Math.min(1, S.stress + .1); if (!calm) P.shake = .14; A.squeak(.8, .4); f.wow = t + 1.9; say('从头顶下来的，都没好事。', 4); } P.cower = e < .3 ? 0 : 1; return o;
  }
  P.cower = f.cow ? 1 - ez((e - 1.8) / 1.1) : 0; o.two = Math.min(1, o.two + dt * 1.6);
  // 停在鼻子前面。你往前凑，它不退；你走开了，它才慢慢跟过来
  const d = Math.hypot(P.x - o.p.x, P.z - o.p.z); o.far = !o.aim || d > 13 || d < 3.6 ? o.far + dt : 0;
  if (!o.aim || o.far > .45) { const q = here ? [P.x + fx * 7.6, P.z + fz * 7.6] : [cx + 25, cz + 8], nx = clamp(q[0], cx + 15, cx + 36), nz = clamp(q[1], cz - 1, cz + 19); if (!o.aim) { o.aim = new T.Vector3(); const s = here ? 5 * kn : 0; o.p.x = nx + fx * s; o.p.z = nz + fz * s + 2 * kn; } /* 熟了以后先在旁边放低，再慢慢挪过来 */ o.aim.set(nx, 0, nz); o.far = 0; }
  const g = ground(o.p.x, o.p.z, P.f), y = (Math.abs(g - B) < 7 ? g : B) + LOWH + (calm ? 0 : Math.sin(t * 1.7) * .22), v = dt * (kn > .6 ? 9 : 13); const ax = o.aim.x - o.p.x, az = o.aim.z - o.p.z, l = Math.hypot(ax, az); if (l > .01 && o.p.y < y + 4) { const k = Math.min(1, v / l); o.p.x += ax * k; o.p.z += az * k; }
  o.p.y = lerp(o.p.y, y, Math.min(1, dt * lerp(2.6, 5, kn))); o.rx = lerp(o.rx, .62, Math.min(1, dt * 3)); o.ry = lerp(o.ry, .12, Math.min(1, dt * 3)); o.c = lerp(o.c, .3 + (calm ? 0 : Math.sin(t * 2.3) * .03), Math.min(1, dt * 4));
  if (kn >= .99 && at('low', 4.2) && here) once('low', '她把手放得很低，从旁边慢慢过来的。', 4.5);
  return o;
}
// 从头到尾摸过去要经过的点：[跟哪根骨头, x, y, z, 往外的方向]，都是建模坐标
const BACK = [['head', 0, 4, 2.8, 0, .85, .5], ['head', 0, 4.22, 1.75, 0, 1, .05], ['chest', 0, 4.2, .6, 0, 1, 0], ['spine', 0, 4.55, -.6, 0, 1, .05], ['hip', 0, 4.62, -1.6, 0, .98, -.15], ['hip', 0, 4.1, -2.8, 0, .75, -.65], ['hip', 0, 3.2, -3.45, 0, .4, -.92]];
const ptP = new T.Vector3(), ptN = new T.Vector3(), ptR = new T.Vector3(), ptM = new T.Vector3(), ptA = new T.Vector3(), ptB = new T.Vector3();
function spot(mode, s, k, t) {
  let a, b, f = 0; if (mode === 'back') { const q = clamp(k, 0, 1) * (BACK.length - 1), i = Math.min(BACK.length - 2, q | 0); a = BACK[i]; b = BACK[i + 1]; f = q - i; }
  else a = b = mode === 'ear' ? ['head', s * (1.35 + Math.sin(t * 24) * .13), 4 + Math.sin(t * 24) * .08, .5 + Math.cos(t * 24) * .26 + Math.sin(t * 1.6) * .2, s * .35, .9, -.25] : ['head', s * 2.75, 2.5 + Math.sin(t * 8.5) * .3, 1.55 + Math.cos(t * 8.5) * .55, s * .9, .4, .1];
  const put = (v, q, d) => Hamster.at(v, q[0], q[1] + q[4] * d, q[2] + q[5] * d, q[3] + q[6] * d); put(ptP, a, 0); put(ptN, a, 1); if (b !== a) { ptP.lerp(put(ptA, b, 0), f); ptN.lerp(put(ptB, b, 1), f); } ptN.sub(ptP).normalize();
  ptR.set(lerp(a[1], b[1], f), lerp(a[2], b[2], f), lerp(a[3], b[3], f)); ptM.set(lerp(a[4], b[4], f), lerp(a[5], b[5], f), lerp(a[6], b[6], f)).normalize();
}
/* 把嘴里的分给她。她摊开手心时，腮帮子里有放得住的，就能吐一样过去：过冬的粮，送出去就真的少一份。
   她先一愣，托到眼前看了好一会儿，攥着收走了，再空着手伸回来。一天一次，没有数字也没有奖励；
   要等晚上爬上床头柜，才会看见那些吃的一颗挨一颗摆成一排，她一颗都没吃（见 Room.gifts）。最后一晚也还在。 */
const KEEP = ['seed', 'almond', 'peanut', 'worm', 'pellet'], giftOf = () => KEEP.find(k => S.bag.includes(k)); // 只送放得住的。瓜子排最前面，那是最像样的礼物
function give() {
  const k = giftOf(); if (!k) return; S.bag.splice(S.bag.lastIndexOf(k), 1); drawSeeds(); S.gifts.push(k); S.giveDay = true; const m = Room.food(k, P.x, P.f + 3, P.z, false); S.gv = { t: 0, k, m, a: new T.Vector3(), q: m.quaternion.clone() }; Hamster.bump(1.6); own.let = false;
}
const gvR = new T.Quaternion().setFromEuler(new T.Euler(.25, 0, .5)), gvP = new T.Vector3(), gvT = new T.Vector3(.1, -2, .5), gvQ = new T.Quaternion(), GV = [[28, 66, 7], [20, 62, 50], [20, 27, 47]], sitLow = o => PO.kneel({ x: KP.x, z: cz + 96, ry: Math.PI, hy: 19.5, p0: .98, p1: 1.2, ...VRM.on && { m0: .95, m1: 1.42 }, ...o }); // sitLow：往后坐低，脸在玻璃外面，从笼子里抬头就看得见
function giving(dt, cu) { // 返回手指弯多少
  const g = S.gv, e = g.t += dt, k = ez((e - 1.4) / 1.5) * (1 - ez((e - 6.2) / 1.2)), fist = ez((e - 5.2) / .4) * (1 - ez((e - 6.5) / .5)); own.palm += dt; // 摊手的时间往后顺延
  if (e > 7.5) { World.scene.remove(g.m); S.gv = null; return cu; }
  person.set(person.mix(kneelIn(1), sitLow({ p1: 1.2 + .06 * ez((e - 3.2) / 1.2) }), VRM.on ? ez((e - 1.4) / 1.5) * (1 - ez((e - 6) / .9)) : k)); /* 收手时身子先直回去，手才够得着 */ person.look(e > 4.6 && e < 6.6 || k < .1 ? P.x : hand.position.x, e > 4.6 && e < 6.6 || k < .1 ? P.y : hand.position.y + 3, e > 4.6 && e < 6.6 || k < .1 ? P.z : hand.position.z);
  // 从活门上面绕出去，不穿玻璃；到了脸前，两根手指捏着它看
  const [a, b, c] = GV, u = 1 - k, w = [3 * u * u * k, 3 * u * k * k, k * k * k]; hand.position.multiplyScalar(u * u * u); [a, b, c].forEach((q, i) => { hand.position.x += (cx + q[0]) * w[i]; hand.position.y += q[1] * w[i]; hand.position.z += (cz + q[2]) * w[i]; });
  hand.quaternion.slerp(gvQ.copy(person.hq(dirV(-.35, .85, -.4), dirV(-.8, -.3, -.5))), ez(k * 1.3 - .3)); const cv = lerp(lerp(cu, .72, ez(k * 1.5)), 1.25, fist);
  if (e < .3) Hamster.mouth(g.a, .5, 0); else if (at('gvPop', 0)) { A.pop(); if (!once('give', '给你。……你也要过冬的。', 4.5)) say('又分了她一颗。', 3.5); }
  gvP.set(0, -2, 1.75 + Room.rest(g.k)).lerp(person.tip(cv, tipV).add(gvT), ez(k * 1.6 - .1)).applyQuaternion(hand.quaternion).add(hand.position); gvP.x -= .1 * k; gvP.y += .9 * k; gvP.z -= 1.2 * k; /* 往你这边让一点，不然被手指挡住 */ const f = ez((e - .3) / .4); g.m.position.copy(g.a).lerp(gvP, f); g.m.position.y += Math.sin(f * Math.PI) * 2.2; g.m.visible = e > .08 && e < 5.5; if (k > .01) g.m.quaternion.copy(g.q).slerp(gvR, k);
  if (e > 1.2 && e < 5.9) lookUp(dt, cx + 15, cz + 46); return cv;
}
/* 她脸上有戏的时候，仓鼠抬头看她。
   她跪在笼子上方，平时的镜头里只看得到手；表情做得再细，看不见就等于没有。
   只在玩家没在转镜头、也没在走的时候才抬头：一动就还给玩家，不抢。 */
function lookUp(dt, x, z) { if (performance.now() - (own.look || 0) < 900 || Math.hypot(...steer()) > .2) return; if (x == null) { const p = head.getWorldPosition(gzP); x = p.x; z = p.z; } P.gz = .3; if (P.gl) P.go = null; P.gl = false; P.gf = Math.atan2(P.x - x, P.z - z); P.by += angle(P.gf - P.by) * Math.min(1, dt * 4); } // x、z：她等下会在哪边。她正探身在你头顶上时，头在哪边是乱跳的，不能跟着头转
function petting(dt) {
  const o = own.f.of, tp = third(), q = own.f.pet ||= { t: 0, mode: 'back', d: angle(P.by - P.yaw) >= 0 ? 1 : -1, s: 1, k: 0, ret: 1, n: 0, w: 0, hop: 1, idle: 0, off: 0, hold: 0, rest: 0, E: 0, purr: 0, beat: .5, lag: new T.Vector3(), lagW: 0, end: false }; if (q.end) return; q.t += dt; o.k = 1;
  let [f, r] = steer(); const m = Math.hypot(f, r); q.idle = m > .3 ? 0 : q.idle + dt; q.off = f < -.5 && Math.abs(r) < .5 ? q.off + dt : 0;
  if (m > .3 && f > -.5 && q.t > .9) { const side = Math.abs(r) > .38, md = !side ? 'back' : f > .3 ? 'ear' : 'cheek', d = side ? -Math.sign(r) : q.d; q.hold = md !== q.mode || d !== q.d ? q.hold + dt : 0; if (q.hold > .1) { q.mode = md; q.d = d; q.k = q.hold = q.rest = 0; q.ret = 1; q.hop = 1; if (md !== 'back' && !naming()) once('nuz', '蹭哪边，她就摸哪边。', 4); } }
  q.s = tp ? -q.d : q.d; // d：按的是哪边（1 左）。s：碰到的是自己哪边的脸（1 左）。第三人称里它转过来脸朝镜头，画面左边就是它的右脸
  // 一下一下：摸到尾巴尖，抬起来绕回头顶；摸两三下停一停，看看你
  let on = 0; q.hop = Math.max(0, q.hop - dt / .4); if (q.rest > 0) q.rest -= dt; else if (q.mode === 'back') { if (q.ret > 0) { q.ret -= dt / .5; if (q.ret <= 0) { q.ret = 0; q.k = 0; A.pet(1); } } else { q.k += dt / (q.n ? 1 : 1.25); on = q.k > .05 && q.k < .93 ? 1 : 0; if (q.k >= 1) { q.n++; q.ret = 1; q.rest = q.n % 3 === 2 ? .45 : 0; } } } else { q.k += dt; on = q.hop > 0 ? 0 : q.k % 1.5 < 1.2 ? 1 : 0; if (on && !q.was) A.pet(q.mode === 'ear' ? .7 : 1); } q.was = on;
  const kk = q.mode !== 'back' ? 0 : q.ret > 0 ? ez(q.ret) : q.k - Math.sin(q.k * TAU) * .07; spot(q.mode, q.s, kk, q.t); if (!tp) { const [a, b, h] = q.mode === 'back' ? [8.5 - 30 * kk, 0, 5.4 + 3.5 * kk] : q.mode === 'ear' ? [4.2, q.s * 3.6, 6] : [5, q.s * 4.8, 3.2], c = -Math.sin(P.yaw), e = -Math.cos(P.yaw), z = q.mode === 'back' ? clamp(1.5 - kk * 5, 0, 1) : 1; ptP.y += 2.4; ptP.lerp(ptA.set(P.x + c * a + e * b, P.f + h + Math.sin(q.t * (q.mode === 'ear' ? 24 : 8.5)) * (q.mode === 'back' ? 0 : .25), P.z + e * a - c * b), z); } /* 鼠眼：真摸在头顶上反而看不见。让手指先从眼前过来，再从头顶上方过去；蹭脸颊时停在画面边上 */ q.w = lerp(q.w, on, Math.min(1, dt * (on ? 13 : 9))); q.E = clamp(q.E + dt * (on ? .27 : -.05), 0, 1);
  const up = (1 - q.w) * .5 + Math.sin(Math.min(1, q.ret) * Math.PI) * 2.3 * (q.mode === 'back') + Math.sin(q.hop * Math.PI) * 1.6 + (q.rest > 0 ? 1.2 : 0); ptP.addScaledVector(ptN, 1.3 - .3 * q.w + up); o.p.lerp(ptP, Math.min(1, dt * (q.t < .4 ? 9 : 20)));
  const e = Math.min(1, dt * 7), wig = q.w * Math.sin(q.t * (q.mode === 'ear' ? 24 : 8.5)); o.two = Math.min(1, o.two + dt * 3); o.one = lerp(o.one, q.mode === 'back' ? 0 : 1, e); /* 脸颊、耳后只用一根手指，两根会把脸全挡住 */ o.rx = lerp(o.rx, q.mode === 'back' ? .5 - .15 * kk : q.mode === 'ear' ? .5 : .3, e); /* 手指往下垂着，手掌在上面：放平了整只手会把它盖住，什么也看不见 */ o.ry = lerp(o.ry, .4 * Math.sin(2 * P.by), e); o.c = lerp(o.c, q.mode === 'back' ? .3 + .1 * kk : q.mode === 'ear' ? .55 : .42, e) + wig * (q.mode === 'ear' ? .05 : .012);
  // 毛：手指底下压倒，过去以后慢半拍弹起来
  const U = Hamster.U; U.uPt.value.set(ptR.x, ptR.y, ptR.z, q.w); U.uPn.value.copy(ptM); if (q.w > .3) { q.lag.lerp(ptR, q.lagW < .05 ? 1 : Math.min(1, dt * 5)); q.lagW = Math.min(1, q.lagW + dt * 5); } else q.lagW = Math.max(0, q.lagW - dt * 2.6); U.uPl.value.set(q.lag.x, q.lag.y, q.lag.z, q.lagW);
  if (tp) P.by += angle(P.yaw + q.d * (q.mode === 'back' ? 2.05 : 2.6) - P.by) * Math.min(1, dt * 4.5); else P.by = P.yaw; // 第三人称：把脸和被摸的那一侧转给镜头，不然只看得见屁股，舒不舒服都看不出来
  if ((q.purr -= dt) < 0) { q.purr = lerp(2.2, .85, q.E); A.inner(A.purr); } if (q.E > .25 && (q.beat -= dt) < 0) { q.beat = lerp(.3, .78, q.E); A.inner(() => A.heart(.3)); } // 心跳从一串突突突，慢成一下一下
  if (q.off > .25 || !naming() && (q.t > 14 || q.t > 4.4 && q.idle > 2.2 && (q.mode !== 'back' || q.ret > 0))) { q.end = true; q.lagW = 0; }
}
// 摸的时候往手上凑：转头、歪头、抬头、蹬腿（见 hamster.js 的 nz）
const nz = { y: 0, r: 0, p: 0, kick: 0 };
function nuzzle(dt) {
  const q = own.st === 'visit' && own.pat && !own.gave && own.f.pet && !own.f.pet.end ? own.f.pet : null, e = Math.min(1, dt * 6), g = q ? Math.min(1, q.t * 1.5) : 0, md = q?.mode, s = q?.s || 0;
  nz.y = lerp(nz.y, md === 'cheek' ? s * .38 * g : md === 'ear' ? s * -.12 * g : 0, e); nz.r = lerp(nz.r, md === 'ear' ? s * .4 * g : md === 'cheek' ? s * -.2 * g : 0, e); nz.p = lerp(nz.p, md === 'back' ? q.ret > 0 || q.k < .25 ? .2 : -.04 : 0, e); nz.kick = lerp(nz.kick, md === 'ear' && q.w > .5 && q.E > .35 ? s : 0, e);
  P.pet = lerp(P.pet || 0, q ? q.E : 0, Math.min(1, dt * (q ? 5 : 1.5))); if (P.pet < .004) P.pet = 0; P.bump = lerp(P.bump, q ? -(P.pet * 1.15 + q.w * .3) : 0, Math.min(1, dt * (q ? 7 : 2.5)));
  if (!q) { const U = Hamster.U; if (U.uPt.value.w) U.uPt.value.w = U.uPt.value.w < .02 ? 0 : lerp(U.uPt.value.w, 0, Math.min(1, dt * 9)); if (U.uPl.value.w) U.uPl.value.w = Math.max(0, U.uPl.value.w - dt * 2.6); if (own.st !== 'visit') P.cower = 0; }
  const d = Math.round(P.pet * 8) / 8; if (d !== P.dull) { P.dull = d; A.dull(d); } const z = !!q && q.E > .22 && !third(); if (z !== P.doze) { P.doze = z; document.body.classList.toggle('doze', z); }
}
function owner(dt) {
  own.t += dt; dtG = dt; if (own.nm > 0 && (own.nm -= dt) <= 0) { say('……团子。她是在叫我？', 5); own.nm = -1; } doorTick(dt); const t = own.t; World.flash.visible = own.st === 'sweep' || own.st === 'pee' && own.t > .9; person.reach(0, 0);
  if (own.st === 'visit') { // 白天喂食：手从活门伸进来，等你蹭
    person.visible = true; person.set(kneelIn(t / 1.2)); person.look(P.x, P.y, P.z); const petted = own.pat && !own.gave, o = offer(dt);
    lid.rotation.z = LID * Math.min(ez((t - .75) / .55), 1 - ez((t - (own.leave || 1e9) - .7) / .5));
    const ov = ez((t - .55) / .75), dn = ez((t - 1.35) / 1.05); hand.position.set(cx + 26, lerp(60, 31, dn), lerp(OUTZ, cz + 7, ez((t - 1) / .55))); hand.rotation.set(lerp(1.15, .25, dn), lerp(.7, .5, dn), 0); let cu = lerp(.85, .35, ez((t - 2.58) / .3)), two = 0, one = 0; // 先抬过笼顶，再从活门往下，把饲料撒进碗里
    if (petted) petting(dt); head.mood(own.f.wow > t || S.gv && S.gv.t > .6 && S.gv.t < 2.9 ? 'surprise' : petted ? own.f.pet.E > .75 ? 'tender' : 'smirk' : own.palm ? 'tender' : 'calm');
    if (o.k > 0) { fingers(o); hand.position.lerp(fgP, o.k); hand.quaternion.slerp(fgQ, o.k); cu = lerp(cu, o.c, o.k); two = o.two * o.k; one = o.one * o.k; }
    if (own.palm) { // 手心朝上，指尖伸向你。手腕永远在远离你的一侧，也不会穿过木屋
      if (own.pry == null) { const dx = P.x - cx - 25, dz = P.z - cz - 8; own.pry = Math.atan2(dz > Math.abs(dx) ? Math.sign(dx || -1) : dx, Math.min(0, dz)); }
      const k = ez((t - own.palm) / .7); hand.position.lerp(fgP.set(cx + 25 - Math.sin(own.pry) * 5, B + 7.8, cz + 7 - Math.cos(own.pry) * 5), k); hand.quaternion.slerp(fgQ.setFromEuler(fgE.set(-.78, own.pry, 0)), k); /* 指尖往下斜着搭在木屑上，手腕抬高：手掌放平的话，她得整个人趴到网上才够得着 */ cu = lerp(cu, .3, k); two *= 1 - k; one *= 1 - k;
    }
    if (own.palm && third() && (S.gv ? S.gv.t < 1.2 || S.gv.t > 5.9 /* 手一往回放就先转过去等着，不然手会从镜头上扫过 */ : t < own.palm + 1.6 && Math.hypot(...steer()) < .2)) { const a = Math.atan2(P.x - cx - 25 + Math.sin(own.pry) * 5, P.z - cz - 8 + Math.cos(own.pry) * 5); P.by += angle(a - P.by) * Math.min(1, dt * 5); if (performance.now() - (own.look || 0) > 900) { P.gz = .1; P.gl = true; P.gf = a; } } /* 镜头也跟着转向手心：竖屏很窄，不转就看不见她摊开的手 */ // 刚才脸朝着镜头，手心摊开了就转过去看着它
    if (S.gv) cu = giving(dt, cu);
    if (own.leave) { hand.position.y = lerp(hand.position.y, 60, ez((t - own.leave) / .5)); hand.position.z = lerp(hand.position.z, OUTZ, ez((t - own.leave - .35) / .45)); }
    const lv = own.leave ? ez((t - own.leave - .7) / .6) : 0, gb = S.gv ? ez((S.gv.t - 1.1) / .5) * (1 - ez((S.gv.t - 6.4) / .7)) : 0, b0 = ez((t - .7) / .8) * (1 - lv), bk = b0 * (1 - gb), lap = S.gv ? ez((S.gv.t - 2.2) / .7) * (1 - ez((S.gv.t - 5.7) / .6)) : 0; brace(KP.x, bk); /* 坐低看你给的东西时，左手收回腿上：等人退开了再放下，不然会从玻璃里穿过去 */
    hand.curl(cu, two, one); person.reach(own.f.w0 = ov * (1 - lv), own.f.w1 = Math.min(1, b0 * 3) * (1 - lap));
    if (at('see', .7)) { S.stress = Math.min(1, S.stress + .08); once('hand', '那只大手又来了。'); } if (at('tense', ready() + .1) && S.stress > .65) say('太紧张了，这样会咬到她。先去跑两圈，或者打个滚。', 5);
    if (at('drop', 2.75)) feed();
    if (own.pat && !own.gave && third() && performance.now() - (own.look || 0) > 900) { P.gz = .1; P.gl = true; P.gf = own.gf; } // 被摸时镜头要退远，可她就趴在笼子前面，退出去会撞上她扶着笼边的手。留在笼里，退不开就从旁边绕（见 orbit）
    if (own.pat && !own.gave && own.f.pet.end) { own.gave = true; const again = S.patDay; S.patDay = true; if (!again) { S.petDays++; addSeed(cx + 25, B + 4, cz + 10, 0); S.trust = Math.min(5, S.trust + 1); } /* 一天只涨一次，叫她来多少趟都一样 */ S.stress = Math.max(0, S.stress - .2); if (canWalk()) own.palm = t + 1.7; /* 留够“还挺舒服的”念完的时间（日语 2.2 秒） */ if (S.guard) { S.guard = false; Room.guard.visible = false; afterName(() => say('她把天窗上那本书拿走了。', 4.5)); } else { const l = S.pats === 1 ? '……还挺舒服的。' : again ? '又让她摸了一次。' : '今天也勉强让她摸了。'; afterName(() => say(l)); } }
    if (own.palm && naming()) own.palm = Math.max(own.palm, t + 1.7); /* 摊手心也等名字念完，前后两句才不会挤在一起 */ if (own.palm && at('palm', own.palm + .9)) say('她把手心摊开了。要带我出去？', 5);
    if (!own.leave && !naming() && !(own.pat && !own.gave) && (own.palm ? t > own.palm + 14 : own.gave || t > ready() + 20)) own.leave = t + .5;
    if (own.leave && t > own.leave + 1.3) { lid.rotation.z = 0; A.snap(); leave(); own.pat = own.gave = own.leave = own.palm = 0; own.pry = null; if (S.day === 1) { S.nestHint = 12; setTimeout(() => S.phase === 'day' && S.mode === 'play' && say('天窗……她每次都不扣。', 5), 900); } }
    if (!S.spoke && !own.leave && (own.f.pet && own.f.pet.t > 1.4 || t > ready() + 6)) chat();
  } else if (own.st === 'life') daily(dt);
  else if (own.st === 'swap') { // 换垫料：木屋被整个端起来，窝一下子露在外面。只抬到笼顶下面，剩下的留给黑屏
    person.visible = true; person.set(kneelIn(t / 1.2)); person.look(cx + 26, 30, cz - 6); head.mood('calm'); lid.rotation.z = LID * ez((t - .75) / .55);
    const ov = ez((t - .55) / .75), dn = ez((t - 1.35) / 1.1), lf = ez((t - 2.9) / 1.9) * 9.4 + (t > 2.9 && !calm ? Math.sin(t * 13) * .12 * ez((t - 2.9) / .4) : 0);
    hand.position.set(cx + 26, lerp(62, 39.4, dn) + lf, lerp(OUTZ, cz - 1.5, ez((t - .95) / .6))); hand.rotation.set(lerp(1.15, -.12, dn), 0, 0); hand.curl(lerp(.15, .62, ez((t - 2.3) / .5))); brace(KP.x, ez((t - .7) / .8)); person.reach(ov, ez((t - .7) / .8));
    World.raise(lf); P.lift = S.zone === 'cage' && P.f > ROOF - 1 ? lf : 0; if (t > 2.6 && !third() && inNest()) P.pitch = lerp(P.pitch, .5, Math.min(1, dt * 1.8));
    if (at('bagN', .2)) A.rustle(); if (at('bagN2', .8)) A.rustle(); if (at('gripN', 2.5)) { A.bonk(); if (!calm) P.shake = .12; } if (at('liftN', 3)) { A.creak(true); S.stress = Math.min(1, S.stress + .1); say(P.lift || P.f > ROOF - 1 ? '等等，我还在上面——' : inNest() ? '屋顶……飞走了。' : '她把我的房子端走了。', 3); }
    if (at('goneN', 4.9)) { const bad = S.stash.filter(k => ROT.includes(k)), rest = S.stash.length - bad.length; blink('换垫料日', [bad.length ? tr('窝里的{0}放不住，被扔掉了。', names(bad)) : '', tr(rest ? bad.length ? '别的她一颗没动。' : '窝里的干粮她一颗没动。' : '旧木屑整箱倒掉，铺上了新的。')].filter(Boolean).join('\n'), () => { person.hide(); lid.rotation.z = 0; A.snap(); freshBed(); }, 4200); }
  } else if (own.st === 'peer') { // 天亮了，桶口探进来一张脸：跪在桶边，一只手扶着桶沿
    const q = Room.pail, k = ez((t - .7) / 1.1), nod = calm ? 0 : Math.sin(t * 2.2) * .02; person.visible = true; person.set(PO.kneel({ x: q.x, z: q.z + lerp(66, 54, k), ry: Math.PI, hy: lerp(24, 29, k), p0: .72 * k, p1: .06 + .92 * k + nod })); person.look(P.x, P.y, P.z); head.mood('smirk');
    P.speed = 0; P.h = lerp(P.h, EYE, Math.min(1, dt * 6)); P.y = P.f + P.h; if (!third() && t < 1.2) P.pitch = lerp(P.pitch, 1.1, Math.min(1, dt * 3)); if (at('p1', 1.9)) say('……她在笑。', 2.6);
    const d = ez((t - 3.1) / .8), u = Math.max(0, t - 4.1), ov = ez((t - 2.7) / .6); putHand(hand2, q.x - 11.5, 25, q.z + 5, dirV(.62, -.3, -.7), dirV(.3, -1, .1), .5); person.reach(ov, ez((t - .8) / .9)); hand.rotation.set(0, Math.PI, 0); hand.position.set(P.x + 1, P.y + lerp(38, 13, d) + u * u * 26, P.z + 4.5); hand.curl(clamp((t - 3.7) * 3, 0, .8)); P.lift = u * u * 26; if (at('p2', 3)) A.whoosh();
    if (at('p3', 4.85)) fished();
  } else if (own.st === 'peek') { photo(dt, t);
  } else if (own.st === 'nosy') { // 白天听见动静，或者路过：凑过来看一眼。和夜里检查是同一个动作，只是不摸黑
    const x = own.px = own.px ?? peekX(), st = PO.stand({ x, z: cz + 106, ry: Math.PI }); own.f.from ??= person.visible && person.now ? person.now : st;
    person.visible = true; person.set(person.mix(person.mix(own.f.from, bowAt(x), ez(t / .8)), st, ez((t - 3.1) / .7))); person.look(P.x, P.y + 2, P.z); head.mood(t < 2 ? 'surprise' : own.f.odd ??= odd() ? 'smirk' : 'relief');
    if (t > .45 && t < 3 && (S.zone === 'room' || red())) return caught('day');
    if (odd() && at('back', 2.2) && putBack()) return;
    if (at('ok', 2.5)) say(inNest() ? '呼……装睡成功。' : '我什么也没干。', 3);
    if (t > 3.7) { own.px = null; if (!S.visitedDay) S.visitAt = Math.max(S.visitAt, S.t + 5); leave(); }
  } else if (own.st === 'show') { // 咬破坚果袋的第二天：不骂，也不掉好感。举着破袋子看看你，夹上，拿走
    const d = ez(clamp((t - .7) / .8, 0, 1)) * ez(clamp((5.6 - t) / .7, 0, 1)); person.visible = true; person.set(person.mix(PO.stand({ x: cx + 12, z: cz + 72, ry: Math.PI }), PO.kneel({ x: cx + 12, z: cz + 72, ry: Math.PI, hy: 22, p0: .12, p1: .22 }), ez(t / 1.15))); person.look(P.x, P.y, P.z); head.mood(t > 2.4 ? 'smirk' : 'calm');
    putHand(hand, cx + 31, 45 + (calm ? 0 : Math.sin(t * 2.2) * .4), cz + 47, dirV(-.15, -.45, -1), dirV(-.25, -1, .3), 1.05); person.reach(d);
    if (at('b1', 1.1) || at('b2', 1.7)) hear('he', .5, A.rustle, [cx + 12, 22, cz + 34]); if (at('b3', 1.9)) say('她举着咬破的坚果袋，又看看我。', 4.5); if (at('b4', 3.4)) hear('he', .4, A.click, [cx + 12, 22, cz + 34]);
    person.solve(dt); bagUp(); if (t > 5.7) leave(); return;
  } else if (own.st === 'sniff') { // 出门前先吸一口：从活门里捧出来，捧到脸前（见 huff）
    const o = own.on, s = ez(t / 1.9), rest = own.f.rest ||= new T.Vector3(cx + 14, third() ? 63 : 60, cz + (third() ? 14 : 4)), up = lid.rotation.z = LID; person.visible = true; const w = huff(t - 1.8, o.ph0, o.first); person.set({ ...person.mix(o.pose, PO.kneel({ ...KP, p0: .1 + .06 * w, p1: .14 + .24 * w }), ez(t / 1.2)), pole: t > .9 ? HUG : undefined, ...hfS });
    const c = [cx + 25, 66, cz + 5], q = (a, b, d) => lerp(lerp(a, b, s), lerp(b, d, s), s); P.x = lerp(q(o.x, c[0], rest.x), hfP.x, w); P.z = lerp(q(o.z, c[2], rest.z), hfP.z, w); P.f = lerp(q(o.f, c[1], rest.y), hfP.y, w); P.vy = P.speed = P.bump = 0; P.h = lerp(P.h, EYE, dt * 4); P.y = P.f + P.h; S.stress = Math.max(0, S.stress - dt * .02);
    hand.curl(.12); hand2.curl(.12); cup(P.x, P.f - 2.5, P.z, 0, lerp(.6, 5.4, ez((t - .8) / 1))); /* 左手还没到，先用右手心托着 */ { const u = ez(t / 1), k = hand.quaternion.clone(), r = hand.position.clone(); hand.quaternion.copy(o.hq).slerp(k, u); hand.position.copy(o.hp).lerp(r, u); } from2(o, ez((t - .7) / 1)); person.reach(1, 1);
    if (t > 1.8 + own.f.hf.T) { S.hugs++; S.hugDay = S.day; own.on = { x: P.x, z: P.z, f: P.f, hp: hand.position.clone(), hq: hand.quaternion.clone(), pose: person.now, t0: .5 }; const k = own.look; setOwn('ride'); own.t = .5; own.look = k; }
  } else if (own.st === 'ride') {
    const o = own.on, t0 = o.t0 || 0 /* 吸完一口再出发的，已经在笼子外面了，从半路接上 */, k = rideAt(t), tl = t - SIT, B = tourAt(t, own.f.looks ||= LOOKS()), p = { x: B.hx, y: B.hy, z: B.hz }, h = ez((t - .45) / 1.4), end = ez((tl - 14) / 3), u = ez((t - t0) / (t0 ? 2 : 1)); P.x = lerp(o.x, p.x, u); P.z = lerp(o.z, p.z, u); P.f = lerp(o.f, p.y, u); P.vy = 0; P.speed = 0; P.h = lerp(P.h, EYE, dt * 4); P.y = P.f + P.h + (calm ? 0 : Math.sin(t * 4.2) * .35); P.bump = 0; S.stress = Math.max(0, S.stress - dt * .01);
    lid.rotation.z = LID * (1 - ez((t - 2.4) / 1)); person.visible = true;
    // 她面朝要带你去看的东西，把你捧在胸前；快落地时转回来，坐下
    const lk = own.f.looks.filter(q => q[0] <= k).pop(), bw = calm ? 0 : Math.sin(t * 4.2) * .35; own.ph = B.ry - Math.PI;
    const st = PO.stand({ x: B.x, z: B.z, ry: B.ry }); person.set({ ...person.mix(person.mix(o.pose, st, h), PO.cross(Room.LAP), end), ...VRM.on && end > 0 && person.mix(person.mix(st, PO.kneel({ ...Room.LAP, hy: 20 }), ez((tl - 14) / 1.9)), PO.cross(Room.LAP), ez((tl - 15.7) / 1.3)) /* 先跪下来，再把小腿往两边分开坐下去：裙子一直盖在腿上面 */, walk: t > 2 && t < 17 }); hand.curl(.2); hand2.curl(.2);
    if (t0) cup(P.x, P.f - 1.9 + bw, P.z, own.ph); else cup(p.x, p.y - 1.9 + bw, p.z, own.ph); if (!t0) { const q = hand.quaternion.clone(), r = hand.position.clone(); hand.quaternion.copy(o.hq).slerp(q, h); hand.position.copy(o.hp).lerp(r, u); from2(o, ez((t - .7) / 1.1)); } person.reach(1, 1); // 左手等右手出了活门再托上来
    person.look(P.x, P.y, P.z); head.mood(tl > 13.5 ? 'tender' : 'calm'); if (at('sit', 16.4 + SIT)) Room.sitter(true);
    const g = lk; P.by += angle(Math.atan2(P.x - g[1], P.z - g[3]) - P.by) * Math.min(1, dt * 1.3); // 身体总是朝着她带你去看的东西；镜头想转就转，转过来能看见她的脸
    // 镜头全程归这段戏管，鼠标动了也不抢（见 look）：停下来讲的时候画面是定住的
    const c = own.shot = shotAt(t), e = Math.min(1, dt * 2.6), tall = innerHeight > innerWidth;
    if (third()) { // 讲东西时从她肩膀边上越过你看过去；不讲的时候在侧前方，看得见你和她的脸
      P.yaw += angle((c ? Math.atan2(P.x - c[1], P.z - c[3]) + (tall ? .1 : .42) : (t < 3 ? 0 : own.ph) + 2.45 /* 她站起来转身的时候镜头不跟着转，不然天旋地转 */) - P.yaw) * e; P.pitch = lerp(P.pitch, c ? (tall ? -.1 : .12) : .34, e);
    } else { const [, gx, gy, gz] = c || g, dx = gx - P.x, dz = gz - P.z; P.yaw += angle(Math.atan2(-dx, -dz) - P.yaw) * e; P.pitch = lerp(P.pitch, clamp(Math.atan2(gy - P.y, Math.hypot(dx, dz)) + (c ? .2 : .38), -.9, .6), e); } // 比目标略抬高一点：正中间那对小指挤在画面底下不好看，让它们出画面
    if (t > 1.2 && (sayT <= 0 || t > 3.6) && at('r1', 1.2)) say('起飞了——'); /* 等“她在闻我？”念完，别打断它；最晚 3.6 秒，后面还要讲东西 */ if (at('r2', SAY[0])) { say(tour()[0], 3.6); if (S.day === 4) S.seen.add('pack4'); } if (at('r3', SAY[1])) { say(tour()[1], 3.6); if (luggage()) S.seen.add('pack' + S.day); }
    if (tl > 17.2) { S.zone = 'room'; Track.begin(Math.hypot(P.x + 60, P.z + 117, 42)); P.f = 1; lastX = P.x; lastZ = P.z; drawSeeds(); setOwn('sit'); }
  } else if (own.st === 'sit') { // 她盘腿坐着看你。随便逛，只能带一样回去；爬到她腿上会更亲
    const k = ez(t / 1.4); person.visible = true; const bk = onBack(); own.f.bk = bk ? (own.f.bk || 0) + dt : 0; /* 你在她背后或者身上高处时，她朝前坐着，一动不动：她一转头，你就没地方抓了 */ person.set(PO.cross({ ...Room.LAP, p1: bk ? .1 : .1 + .16 * clamp(1.3 - Math.hypot(P.x - Room.LAP.x, P.z - Room.LAP.z) / 60, 0, 1) })); if (bk) person.look(Room.LAP.x, 48, Room.LAP.z - 90); else person.look(P.x, P.y, P.z); if (own.f.bk > .9) Room.climbUp(); if (P.f > 70 && !P.vy && at('crown', 0)) { A.purr(); say('她的头顶！……这里最高。她一动也不敢动。', 4.5); } head.mood(S.walk.bad ? 'smirk' : S.walk.lap ? 'tender' : S.walk.t < 12 ? 'sleepy' : 'calm'); if (t < 1.5) { cup(-8, 3.1, -20, 0, lerp(4.8, 9, k)); person.reach(1 - k, 1 - k); } else person.reach(0, 0); // 把你放下，手收回腿上
    if ((own.f.fit = (own.f.fit ?? 0) - dt) <= 0) { own.f.fit = t < 2.5 ? .3 : 1; Room.settle(); } // 她会往前探身看你，裙子和手跟着动，脚下的地形也跟着重量
    S.walk.t -= dt; if (at('s1', .8)) say('她让我自己走走。看好路，晚上再来。', 5); if (t > 6.5 && sayT <= 0 && at('s3', 6.5) && tour()[2]) say(tour()[2], 5); if (S.walk.t < 12 && sayT <= 0 && at('s2', 0)) say('她打了个哈欠。快该回去了。');
    if (!S.walk.lap && P.f > 4.5 && Math.hypot(P.x + 8, P.z - 26) < 36) { S.walk.lap = true; S.trust = Math.min(5, S.trust + 1); S.stress = Math.max(0, S.stress - .25); A.purr(); own.gaze = t; found('lap'); say('腿上很暖和。她一动也不敢动。', 4.5); }
    if (own.gaze && t < own.gaze + 2.4 && performance.now() - own.look > 500) { const e = Math.min(1, dt * 2.2); P.yaw += angle(Math.atan2(P.x + 8, P.z - 26) - P.yaw) * e; P.pitch = lerp(P.pitch, .85, e); } // 爬上腿的那一刻，抬头看她一眼
    if (S.walk.t <= 0 || own.back) { own.back = false; leaveDen(true); S.daze = null; setOwn('fetch'); }
  } else if (own.st === 'fetch') {
    // 她挪到你跟前，两只手从两边兜过来。她总在靠房间中间的那一侧
    // 你正趴在她身上：她坐着不动，两只手直接把你捧起来。以前她会站起来绕到跟前，你就悬在半空
    if (!own.f.to && person.visible && person.now && P.f > 4 && Math.hypot(P.x - Room.LAP.x, P.z - Room.LAP.z) < 34) { own.f.to = own.f.from = { ...person.now }; own.f.d = own.f.w = 0; own.f.T = 1; }
    if (!own.f.to) { const d = Math.hypot(P.x, P.z), q = own.f.to = pickUp(P.x, P.z, P.f, d < 12 ? 0 : Math.atan2(-P.x, -P.z)); own.f.from = person.visible && person.now ? person.now : { ...q, x: q.x - Math.sin(q.ry) * 40, z: q.z - Math.cos(q.ry) * 40 }; own.f.d = Math.hypot(q.x - own.f.from.x, q.z - own.f.from.z); own.f.w = own.f.d > 45 ? clamp(own.f.d / 95, .7, 1.7) : 0; own.f.T = own.f.w ? own.f.w + 2.05 : 1; }
    const { from, to, w: wt, T } = own.f, g = ez((t - T + .25) / .6), w = ez((t - T + .5) / .55), ph = to.ry - Math.PI, s = Math.sin(ph), c = Math.cos(ph); person.visible = true; Room.sitter(false); let m = person.mix(from, to, ez(t / T));
    if (wt) { // 远：先从坐着变成跪着，再站起来（一共 1 秒），走过去，再跪下（1 秒）。转身只在迈步的时候转
      const a = t - 1, k = clamp((ez(a / (wt + .1)) + a / (wt + .1)) / 2, 0, 1), hd = Math.atan2(to.x - from.x, to.z - from.z), ty = (p, q, e) => p + angle(q - p) * ez(e), at3 = { x: lerp(from.x, to.x, k), z: lerp(from.z, to.z, k), ry: ty(ty(from.ry, hd, (a + .15) / .9), to.ry, (a - wt + .55) / .8) }, st = PO.stand(at3);
      const f0 = { ...from, ...at3 }, kn = PO.kneel({ ...at3, hy: 20 }), up = from.cross > .5 ? t < .32 ? person.mix(f0, kn, ez(t / .32)) : person.mix(kn, st, ez((t - .32) / .78)) : person.mix(f0, st, ez(t / 1.05)); m = { ...person.mix(up, { ...to, ...at3 }, ez((t - T + 1) / 1)), walk: a > .05 && a < wt + .02 }; }
    person.set(m); if (!wt && P.f > 45) person.look(Room.LAP.x, 60, Room.LAP.z - 90); /* 在她头顶、肩上：她一仰头，你就悬在半空了 */ else person.look(P.x, P.y, P.z); hand.curl(.28); hand2.curl(.28); // 远的话站起来走过去，近的话跪着挪
    cup(P.x + s * lerp(9, 0, g), P.f + lerp(9, 1.6, g), P.z + c * lerp(9, 0, g), ph, lerp(12, 5.4, g)); person.reach(w, w); if (!third()) P.yaw += angle(Math.atan2(-s, -c) - P.yaw) * Math.min(1, dt * 5); P.pitch = lerp(P.pitch, third() ? .25 : .5, dt * 4);
    if (at('end', own.f.T + .5)) { const w = S.walk, i = w.more ? S.bag.lastIndexOf(w.more) : -1; if (i >= 0) { S.bag.splice(i, 1); drawSeeds(); } blink(w.bad ? '散步提前结束了' : '散步回来了', w.bad ? [i >= 0 && tr('多拿的{0}，她收走了。', tr(w.more === 'tissue' ? '纸巾' : FOOD[w.more].n)), tr('她一直看着呢。')].filter(Boolean).join('\n') : S.walk.got && S.cheeks ? tr('主人没发现你嘴里鼓着{0}。', names(S.bag)) : '路都记住了。', () => { reset(); S.walk = null; setOwn('away'); S.nestHint = 10; setTimeout(() => S.mode === 'play' && S.phase === 'day' && S.cheeks && say('回家了。把吃的吐进窝里。', 4.5), 1900); }, 3000); }
  } else if (own.st === 'warn') {
    sleeper.rotation.z = Math.sin(t * 7) * .12;
    if (S.zone === 'cage' && t > .9 && !own.pee) { const q = stride(glide((t - .9) / 1.7), { x: 50, z: -58 }, { x: peekX(), z: cz + 106 }); sleeper.visible = false; person.visible = true; person.set({ ...PO.stand({ x: q.x, z: q.z, ry: q.h + angle(Math.PI - q.h) * ez((t - 2.1) / .5) }), walk: true }); person.look(cx, 24, cz); } // 摸黑走过来。听见动静才来的，走得急，不用困倦的走法
    if (t > (S.zone === 'cage' ? 2.6 : 3.3) && !S.squeeze) { own.lit = own.cupT = 0; own.eyed = own.fool = false; own.miss = null; own.px = peekX(); if (S.cup) once('cupL', '光来了就别动。……杯子不会走路。', 4.5); torch.position.set(...TORCH0); own.stp = 0; own.open = false; setOwn(own.pee ? 'pee' : S.zone === 'cage' ? 'look' : 'sweep'); own.path = sweeps[level()]; hear('him', .5, A.click); sleeper.visible = false; }
  } else if (own.st === 'look') { // 凑到笼子前检查：只有站在高处或正拖着家具才算露馅，在笼里闲逛是正常仓鼠
    const x = own.px = own.px ?? peekX(); World.setLamp(Math.min(1, t * 6) * (t > 4.3 ? 1 - ez((t - 4.3) / .4) : 1)); person.visible = true; person.set(person.mix(PO.stand({ x, z: cz + 106, ry: Math.PI }), bowAt(x), ez(t / 1.1) * (1 - ez((t - 3.65) / 1.1)))); person.look(P.x, P.y + 2, P.z); head.mood(t < 3 ? 'sleepy' : 'relief');
    if (t > .9 && t < 3.9 && (high() || S.squeeze || S.drag)) return caught('cage');
    if (at('ok', 3.4) && S.gap + S.bite > 0 && !S.gift) { S.gap = S.bite = 0; own.f.ok2 = true; A.snap(); say('她把天窗按了回去。没扣。'); } else if (at('ok2', 3.41)) say(inNest() ? '呼……装睡成功。' : S.wheel ? '没事，我只是在跑轮。' : '她信了。');
    if (t > 4.8) { own.px = null; person.hide(); sleeper.visible = true; World.setLamp(0); S.wake = inNest() || S.wheel ? 0 : 35; setOwn('sleep'); }
  } else if (own.st === 'sweep') { // 坐起来用手电扫地板，路线固定，可以背、可以绕
    /* 东西掉在哪、小车撞在哪，光也会去照（decoy），和叫一声走的是同一套 */ const k = clamp((t - .7) / 7.4, 0, 1), up = ez(t / .65) * (1 - ez((t - 8.4) / .5)); const p = own.path.getPoint(k), lu = S.lure; own.away = false; if (lu && t > .7) { lu.t += dt; const w = span(lu.t, 1.1, 3.7, .8); /* 先愣一下再照过来：得给它留出跑开的时间，不然叫一声等于自投罗网 */ if (w > 0) { own.away = lu.thing && w < .9 && lu.t < 2.5; /* 光正甩向响的地方，她的眼睛也跟着去了：半路扫到你不算。不然小车明明把她引开了，光却从你身上过去，反倒害了你。甩回来的时候照样算 */ p.lerp(lu.p, w); if (!calm) { p.x += Math.sin(t * 5.3) * 4 * w; p.z += Math.cos(t * 4.1) * 4 * w; } } if (lu.t < 3.7) own.t -= dt; if (lu.t > .35 && !lu.said) { lu.said = true; hear('him', .4, () => A.voice(HMM)); } if (w > .9 && !lu.cup && Math.hypot(P.x - lu.p.x, P.z - lu.p.z) > 30) { if (lu.thing) { found('decoy'); once('decoy', '光去照那边了。……我在这儿呢。', 4.5); } else { found('lure'); once('lure', '光去照刚才那儿了。……我早就不在了。', 4.5); } } if (lu.t > 4.5) S.lure = null; } torch.target.position.copy(p); // 从躺着撑起来，靠着床头；身子跟着光转
    person.visible = true; person.set(PO.bed({ x: 122, z: lerp(-84, -124, up), ry: clamp(Math.atan2(p.x - 122, p.z + 124), -.95, .95) * .75 * up, hy: lerp(57.3, 58, up), p0: lerp(-1.35, -.1, up), p1: lerp(-1.5, .06, up) })); head.mood('sleepy'); World.aim(p); person.reach(ez((t - .25) / .4) * (1 - ez((t - 8.35) / .3)));
    person.look(p.x, p.y, p.z); const on = t > .6 && t < 8.3; if (at('c1', .6) || at('c2', 8.3)) hear('him', .6, A.click); if (S.named && at('nm', 1.7)) { talk('name', S.seen.has('seek') ? '' : '「……团子？」', 2.6); S.seen.add('seek'); } /* 听懂了名字以后才知道：她不是在抓贼，是在找你 */ if (glare(p, on)) return;
    if (t > 8.9) { person.hide(); sleeper.visible = true; S.wake = 25; setOwn('sleep'); S.buzz = rnd(50, 75); say('……又睡着了。'); }
  } else if (own.st === 'pee') { // 起夜：起床 → 打着手电走到门口 → 出去一会儿 → 回来躺下
    const a = t - RISE, b = a - PEE.go - PEE.out, back = b > 0, k = clamp(back ? 1 - b / PEE.go : a / PEE.go, 0, 1), q = PEE.cv.getPointAt(k), d = PEE.cv.getTangentAt(k), h = Math.atan2(d.x, d.z) + (back ? Math.PI : 0), gone = own.out = a > PEE.go && !back, down = clamp((b - PEE.go) / RISE, 0, 1);
    own.open = a > PEE.go * .66 && a < PEE.go + .5 || b > -.6 && b < PEE.go * .3; if (at('d1', RISE + PEE.go * .66) || at('d2', RISE - .6 + PEE.go + PEE.out)) hear('door', .6, A.hinge); if (at('d3', RISE + .6 + PEE.go) || at('d4', RISE + .1 + PEE.go * 1.3 + PEE.out)) hear('door', .7, A.latch); if (at('fl', RISE + PEE.go + PEE.out * .62)) hear('door', .5, A.flush);
    if (at('gone', RISE + .7 + PEE.go)) say('她出去了。……现在怎么吵都行！', 4); if (at('come', RISE - 1.4 + PEE.go + PEE.out)) say('冲水声停了。她要回来了！', 3.5);
    if (gone) { if (person.visible) person.hide(); glare(q, false); }
    else {
      const bed = PO.bed({ x: 122, z: -124, ry: -.6, hy: 58, p0: -.1, p1: .06 }), st = PO.stand({ x: q.x, z: q.z, ry: back ? h + angle(OFF - h) * ez((b - PEE.go + 1.5) / 1.5) : OFF + angle(h - OFF) * ez(a / .9) }), up = clamp(t / RISE, 0, 1) * (1 - down); person.visible = true; person.set({ ...person.outBed(bed, st, up), walk: a > 0 && k > 0 && !down, gait: 'drowsy', pole: up > .75 ? CARRY : undefined }); head.mood('sleepy');
      // 手电照着自己脚前面一小块，走路时左右晃。只有这一块会照到你：和扫手电是同一条规则，不另设“她看见你了”
      const hd = st.ry, w = hd + (calm ? 0 : Math.sin(t * 2.1) * .3), sn = Math.sin(w), cs = Math.cos(w), hx = Math.sin(hd), hz = Math.cos(hd); /* 跟着身子转，不是跟着走的方向：到床边转身坐下时，手才不会拧到背后去 */ torch.position.set(q.x + hx * 18 - hz * 18, 68, q.z + hz * 18 + hx * 18); /* 胳膊松松垂在身边、手肘弯一点，手电斜着照脚前面。端在胸前往正下方照，像举着话筒；再贴近身体，光会被自己的腿挡住 */ const p = PEE.p.set(q.x + sn * 45, 0, q.z + cs * 45); /* 照得近：再远一点，拐弯处光就甩到路外面，会出现“人从你身上走过去、却没照到你” */ if (p.z > 146) p.z = 146;
      torch.target.position.copy(p); World.aim(p, hx + hz * 1.2, hz - hx * 1.2, .5, 1.4); person.reach(ez((t - RISE + .5) / .6) * (1 - ez(down * 3))); person.look(q.x + hx * 95, 0, q.z + hz * 95);
      if (trod() && a > 0 && !down) { const l = Math.hypot(q.x - P.x, q.z - P.z); hear('he', clamp(1.15 - l / 260, .35, 1), A.foot, [q.x, 4, q.z]); if (!calm && P.f < 20) P.shake = Math.max(P.shake, .16 * clamp(1 - l / 110, 0, 1)); } // 走近了，地板都在抖
      const on = a > .1 && !down; if (at('on', RISE + .1)) hear('him', .4, A.click); if (glare(p, on, 87 / torch.position.distanceTo(p))) return; if (at('off', RISE + PEE.go * 2 + PEE.out)) hear('him', .5, A.click);
    }
    if (down >= 1) { torch.position.set(...TORCH0); person.hide(); sleeper.visible = true; S.wake = 20; setOwn('sleep'); S.buzz = rnd(60, 85); say('……又睡着了。'); }
  } else if (own.st === 'call') { // 最后一晚：你走到门口，她醒了，走过来，跪下，把手摊在地上。见 lastNight
    const f = own.f; person.visible = true; head.mood(t < 2 ? 'surprise' : 'tender'); if (t > .8 && S.zone === 'room' && !S.den && !S.climb && !S.hang && !S.fin && !(key.KeyE || key.act) && (f.stop == null || t < f.stop + 8)) { const q = f.p1 || PEE.cv.getPointAt(f.k || 0); lookUp(dt, q.x, q.z); } // 停下来就转过去看她：她走过来、跪下，都得看得见，不能只看见两只手伸进画面。一走动就还给你
    if (f.stop == null) {
      f.k = f.k || 0; const p = PEE.cv.getPointAt(f.k), d = PEE.cv.getTangentAt(f.k), up = t / RISE, l = Math.hypot(p.x - P.x, p.z - P.z); person.set({ ...person.outBed(PO.bed({ x: 122, z: -124, ry: -.6, hy: 58, p0: -.1, p1: .06 }), PO.stand({ x: p.x, z: p.z, ry: OFF + angle(Math.atan2(d.x, d.z) - OFF) * ez((t - RISE) / .9) }), up), walk: t > RISE, gait: 'tiptoe' }); person.look(P.x, P.y, P.z);
      if (t > RISE) { f.k = Math.min(CALL.k, f.k + dt / CALL.t); if (trod()) { hear('he', clamp(1 - l / 260, .3, .85), A.foot, [p.x, 4, p.z]); if (!calm) P.shake = Math.max(P.shake, .1 * clamp(1 - l / 110, 0, 1)); } }
      if (f.k >= CALL.k || l < (f.k > .5 ? 74 : 66) || S.fin?.k === 'door' && f.k > .5 /* 你已经踩在门槛上了：她绕过床就停下跪好，不追 */) { /* 尽量走到门口的光里再跪下，在床边那双手看不清 */ const ry = Math.atan2(P.x - p.x, P.z - p.z), D = VRM.on ? clamp(l - 24, 38, 47) : clamp(l - 24, 27, 40); /* 手落在你前面一步的地方。以前正好落在你身上，像是凭空冒出来的 */ f.stop = t; f.p0 = PO.stand({ x: p.x, z: p.z, ry: person.now.ry }); /* 不用 person.now：那里面已经带着迈到一半的腿，再叠一次脚会跳一下 */ f.p1 = PO.kneel({ x: p.x, z: p.z, ry, hy: 21, p0: .35, p1: .55 }); f.ph = ry - Math.PI; f.x = p.x + Math.sin(ry) * D; f.z = Math.min(143, p.z + Math.cos(ry) * D); }
    } else {
      const k = t - f.stop, w = ez((k - .9) / 1); person.set(person.mix(f.p0, f.p1, ez(k / 1.5))); person.look(P.x, P.y, P.z); cup(f.x, lerp(17, 3.1, ez((k - 1.1) / .9)), f.z, f.ph, lerp(11, 5.4, w)); hand.curl(.24); hand2.curl(.24); person.reach(w, w); own.soft = k > 1.5;
      if (S.fin); else if (vo() <= 0 && at('c1', f.stop + 2.1)) say('她没有抓我。只是把手摊在地上。', 6); if (vo() <= 0 /* 等它把“走吗？”想完 */ && at('cn', f.stop + 7.6)) { S.named = true; talk('name', '「……团子。」', 4.5); } if (!S.fin && vo() <= 0 && at('c2', f.stop + 13)) say('外面好大。……她的手也好大。', 6);
      const l = Math.hypot(P.x - f.x, P.z - f.z); if (k > 2.1) { if (l > 12 || P.speed < 1) f.let = true; if (f.let && l < 10 && /* 走到指尖就开始往上爬；再近，手指会从身子里穿出来 */ P.f < 6 && P.speed > 1 && S.zone === 'room' && !S.den && !P.air && !S.fin) { own.on = { x: P.x, z: P.z, f: P.f, hx: f.x, hz: f.z, ph: f.ph, pose: person.now, call: f, ct: t }; own.look = 0; S.climb = S.hang = S.ahead = null; setOwn('home'); A.purr(); return; } } // 手刚放下时你要是正好在那儿，得先停一下再走上去才算
    }
  } else if (own.st === 'home') { // 爬上去了：捧起来，看见她的脸
    /* 踩上来不等于决定了。手先不动（PERCH 秒），她也不敢动；这时候往哪儿走一步就跳下去，手还摊着，可以再想想。
       待住了，她才捧起来。以前一碰到指尖就直接进结局，很多人只是想凑近闻一下。 */
    const o = own.on, f = own.f, t0 = own.t, t = Math.max(0, t0 - PERCH), sm = Math.hypot(...steer()); if (sm < .2) f.free = 1; f.go = f.free && sm > .5 && t0 < PERCH && t0 > .5 ? (f.go || 0) + dt : 0;
    if (f.go > .16 && f.off == null) { f.off = 0; const a = Math.atan2(o.x - o.hx, o.z - o.hz); f.ox = o.hx + Math.sin(a) * 15; f.oz = o.hz + Math.cos(a) * 15; f.fx = P.x; f.fz = P.z; f.ff = P.f; A.cloth(); say('……再想想。', 2.6); }
    if (f.off != null) { const v = f.off = Math.min(1, f.off + dt / .38); P.x = lerp(f.fx, f.ox, v); P.z = lerp(f.fz, f.oz, v); P.f = lerp(f.ff, 0, v) + Math.sin(v * Math.PI) * 2.6; P.y = P.f + P.h; P.by += angle(Math.atan2(f.fx - f.ox, f.fz - f.oz) + Math.PI - P.by) * Math.min(1, dt * 12); person.set(o.pose); person.look(P.x, P.y, P.z); cup(o.hx, 3.1, o.hz, o.ph, 5.4); hand.curl(.24); hand2.curl(.24); person.reach(1, 1); if (v >= 1) { setOwn('call'); own.f = o.call; own.t = o.ct; own.f.let = false; lastX = P.x; lastZ = P.z; P.f = 0; } return person.solve(dt); }
    const u = ez(t0 / .6), tr2 = calm ? 0 : Math.sin(t0 * 31) * .05 * clamp(1 - t / .8, 0, 1) * ez(t0 / .8), h = ez((t - .9) / 2.4), w = t > 3.6 ? huff(t - 3.9, o.ph, !S.hugs, .35) : 0, s = Math.sin(o.ph), c = Math.cos(o.ph), x = o.hx + s * 9 * h, z = o.hz + c * 9 * h, y = 3.1 + tr2 + 33 * h + (calm ? 0 : Math.sin(t * 2.6) * .2 * h); P.speed = 0; P.vy = 0; P.x = lerp(lerp(o.x, x, u), hfP.x, w); P.z = lerp(lerp(o.z, z, u), hfP.z, w); P.f = lerp(lerp(o.f, y + 1.9, ez(t0 / .32)) + Math.sin(Math.PI * clamp(t0 / .5, 0, 1)) * .9, hfP.y, w); P.h = lerp(P.h, EYE, Math.min(1, dt * 5)); P.y = P.f + P.h; S.stress = Math.max(0, S.stress - dt * .2);
    person.visible = true; person.set({ ...person.mix(o.pose, { ...o.pose, hy: 30, p0: .12, p1: .3 + .16 * w }, h), pole: t > 3.6 ? HUG : undefined, ...t > 3.6 && hfS }); if (t <= 3.6) { const far = 1.4 - .4 * h; person.look(lerp(o.pose.x, P.x, far), P.y + 9 * (1 - h), lerp(o.pose.z, P.z, far)); /* 手还在地上时，看你前面一点：头埋太低，长发会横着飘起来 */ head.mood(t0 < 1.3 ? 'surprise' : 'tender'); } if (t > 3.6) cup(P.x, P.f - lerp(1.9, 2.5, w), P.z, o.ph, lerp(4.8, 5.4, w)); else cup(x, y, z, o.ph); hand.curl(lerp(.24, .12, w)); hand2.curl(lerp(.24, .12, w)); person.reach(1, 1);
    const e = Math.min(1, dt * 1.8); if (t <= 3.6) P.by += angle(o.ph + Math.PI - P.by) * e; if (t0 < PERCH) lookUp(dt, o.pose.x, o.pose.z); else if (t <= 3.6 && performance.now() - (own.look || 0) > 900) { P.yaw += angle((third() ? o.ph + 2.45 : o.ph + Math.PI) - P.yaw) * e; const hp = head.getWorldPosition(hv); P.pitch = lerp(P.pitch, third() ? .3 : clamp(Math.atan2(hp.y - P.y, Math.hypot(hp.x - P.x, hp.z - P.z)) - .06, .3, 1.15), e); } // 转过来，抬头看她：第一人称要抬到看得见脸，不然整段只看得到睡衣
    if (at('h0', .7)) say('她的手在抖。', 2.6); if (at('h1', PERCH + 1.3)) say('还是这么暖。', 4); if (at('h3', PERCH + 5.6)) say(S.hugs ? '她又把脸埋进来了。' : '她把脸埋进来，吸了好大一口气。', 4); if (at('h2', PERCH + 4.9 + (own.f.hf?.T ?? 9))) nod(() => full('palm')); // 出门前的那一口，在这儿变成了跟她走的理由
  } else if (own.st === 'shell') { // 扭蛋壳：啪地扣下来，晃一下、两下、三下，咔哒。晃的时候狂按能撞开
    /* 以前被照到就直接被捧起来，没有还手的余地，也没有悬念。现在这几秒是整个游戏里最紧张、也最好笑的：
       - 每晚第一次容易撞开，之后一次比一次难（CAP_N），所以还是要躲，不能指望它。按住不放也慢慢算数，手不方便的人不会没得玩。
       - 撞开了她会愣住几秒（hunt），来得及跑；没撞开就接上原来那段“捧起来、松一口气”。 */
    const f = own.f; if (!f.to) { f.to = pickUp(P.x, P.z, P.f, F() + Math.PI); const g = f.to; f.from = person.visible && person.now && Math.hypot(person.now.x - g.x, person.now.z - g.z) < 90 ? person.now : PO.stand({ x: g.x - Math.sin(g.ry) * 40, z: g.z - Math.cos(g.ry) * 40, ry: g.ry, p0: .3, p1: .5 }); f.n = S.capN = (S.capN || 0) + 1; f.p = 0; P.hit = 0; f.by = P.by; }
    const g = f.to, ph = g.ry, k = ez(t / .2), SL = .46, down = clamp((t - .16) / (SL - .16), 0, 1) ** 2, back = ez((t - SL - .15) / .6), W = [1.15, 2.5, 3.85], END = 5.3; person.visible = true; P.speed = 0; P.vy = 0; torch.intensity = (f.tq || 0) * (1 - k); World.setLamp(Math.max(World.env.lamp, k));
    P.gz = .3; P.gl = false; P.gf = ph; P.lift = lerp(P.lift, .9 * down, Math.min(1, dt * 14)); P.by += angle(ph + Math.PI - P.by) * Math.min(1, dt * 9); // 转过来对着镜头：脸贴在壳上才好笑
    const lean = ez((t - SL - .3) / .9) * (f.done ? 1 - ez((t - f.done) / .5) : 1); person.set(person.mix(f.from, { ...g, p0: g.p0 + .34 * lean, p1: g.p1 + .4 * lean }, ez(t / .85))); /* 趴低了凑过来看：脸和壳子要在同一个画面里 */ person.look(P.x, P.f + 5, P.z); head.mood(t < SL ? 'surprise' : f.done ? 'relief' : 'worry');
    Shell.set(P.x, P.f, P.z, ph, down); hand.rotation.set(0, ph, 0); hand.position.set(P.x - Math.sin(ph) * 3, P.f + 15.5 + (1 - down) * 34 + back * 12, P.z - Math.cos(ph) * 3); hand.curl(.25); person.reach(ez(t / .3) * (1 - back));
    if (at('w', .05)) A.whoosh(); if (at('slam', SL)) { A.clank(); A.snap(); if (!calm) P.shake = .5; Hamster.bump(6); say(f.n > 1 ? '又来——！' : '啪。……什么？！', 1.1); }
    W.forEach((q, i) => { if (at('r' + i, q)) { f.i = i; Shell.kick((i % 2 ? -1 : 1) * 5.4); A.knock(); Hamster.bump(3); say(['一下。', '两下。', '三下……'][i], 1.1); } });
    if (t > SL + .2 && !f.done) { const n = P.hit; P.hit = 0; f.p += (n + (key.KeyE || key.act || key.Space || key.stand ? dt * 1.5 : 0)) / CAP_N[Math.min(CAP_N.length, f.n) - 1]; if (n) { Shell.kick((f.s = -(f.s || 1)) * 3.4); A.bonk(); Hamster.bump(4); if (!calm) P.shake = Math.max(P.shake, .12); }
      if (f.p >= 1) { Shell.pop(ph); A.pop(); A.whoosh(); found('pop'); S.stress = Math.min(1, S.stress); P.lift = 0; P.yaw = P.by = ph + Math.PI; P.gz = 0; P.gk = 0; P.warp = true; P.shake = calm ? 0 : .4; P.vy = 30; P.air = true; P.top = P.f0 = P.f; const p = person.now; setOwn('hunt'); own.f.g = g; own.f.p0 = p; say(f.n > 1 ? '又出来了！快躲！' : '啵——！快跑！躲起来！', 2.6); return person.solve(dt); }
      if (t > END) { f.done = t; A.click(); A.ring(.6); say('咔哒。', 1.4); } }
    if (f.done && t > f.done + 1.15) { const p = person.now; Shell.hide(); P.lift = 0; if (S.seen.has('relief')) { person.solve(dt); return taken(); } const kd = own.kind; setOwn('grab'); own.kind = kd; own.f.to = g; own.f.from = p; own.f.tq = 0; } // 第一次才演完整的那口气，之后直接收场
  } else if (own.st === 'awake') { restless(dt);
  } else if (own.st === 'hunt') { // 壳子弹开了：她愣一下，再低头找。这时候没躲好，会再扣一次
    const f = own.f, g = f.g, Q = 3.1, D = 4.3; person.visible = true; torch.intensity = 0; beam.visible = false;
    if (t < D) { const s = ez(t / .3) * (1 - ez((t - Q + .5) / .5)), l = ez((t - Q) / .3); person.set({ ...g, p0: g.p0 - .5 * s, p1: g.p1 - .35 * s }); head.mood(t < Q ? 'surprise' : 'worry'); const a = g.ry + Math.sin((t - Q) * 4.4) * .9 * l; person.look(lerp(P.x, g.x + Math.sin(a) * 60, l), lerp(30, 4, l), lerp(P.z, g.z + Math.cos(a) * 60, l)); if (at('q', Q)) say('她在找了……', 1.4); }
    else if (!f.ok) { if (S.zone === 'room' && !hidden() && !blob() && !S.squeeze) return caught('room'); f.ok = true; f.T = clamp(Math.hypot(g.x - 50, g.z + 58) / 62, .9, 3.2); say(S.zone === 'cage' ? '她没想到，我已经回家了。' : '……没找到。她回去睡了。', 4); }
    else { const u = (t - D - .85) / f.T, q = stride(glide(u, .15), g, { x: 50, z: -58 }), up = ez((t - D) / 1.05); person.set({ ...person.mix(g, PO.stand({ x: q.x, z: q.z, ry: g.ry + angle(q.h - g.ry) * ez((t - D - .8) / .7) }), up), walk: t - D > 1 && u < 1, gait: 'drowsy' }); /* 先站起来，再转身走 */ person.look(q.x + Math.sin(q.h) * 60, 34, q.z + Math.cos(q.h) * 60); head.mood('sleepy'); World.setLamp(1 - ez((u - .75) / .3)); if (trod() && u > 0 && u < 1) { hear('he', .6, A.foot, [q.x, 4, q.z]); }
      if (u > 1.1) { World.setLamp(0); person.hide(); sleeper.visible = true; S.wake = 28; S.buzz = rnd(55, 80); torch.position.set(...TORCH0); setOwn('sleep'); return; } }
  } else if (own.st === 'grab') { // 灯亮了，她整个人就在你面前，手从上面伸下来
    if (!own.f.to) { const cage = own.kind === 'cage' || S.zone === 'cage'; own.f.to = cage ? PO.kneel({ ...KP, x: clamp(P.x - 11, cx + 8, cx + 16) }) : pickUp(P.x, P.z, P.f, F() + Math.PI); const g = own.f.to; own.f.from = person.visible && person.now && Math.hypot(person.now.x - g.x, person.now.z - g.z) < 90 && ['cage', 'day', 'foot'].includes(own.kind) ? person.now : cage ? { ...g, x: g.x - Math.sin(g.ry) * 34, z: g.z - Math.cos(g.ry) * 34 } : PO.stand({ x: g.x - Math.sin(g.ry) * 40, z: g.z - Math.cos(g.ry) * 40, ry: g.ry, p0: .3, p1: .5 }); } // 在外面：从站着扑过来跪下
    const g = own.f.to; person.visible = true; { const k = ez(t / .2); torch.intensity = (own.f.tq || 0) * (1 - k); if (own.kind !== 'day' && t < .5) World.setLamp(Math.max(World.env.lamp, k)); } // 开灯、灭手电都用五分之一秒，不然整个画面一帧里换一种颜色
    if (own.f.in ??= own.kind === 'cage' || S.zone === 'cage') { // 在笼子里动手脚：拎起来放回窝，她只觉得好笑
      /* 胳膊只能从天窗进来：先在笼子外面抬高，从笼边上面绕过去，再往下伸到你身边；拎起来也先挪回天窗底下再往上提，不从网里硬穿。
         笼子另一头从天窗够不着，就不伸手，只看着你，画面早一点切走。 */
      const f = own.f, far = f.far ??= P.x < cx + 12, o = f.o ??= { x: P.x, z: P.z, w: f.hw || 0, p: hand.position.clone(), q: hand.quaternion.clone(), b: f.hb || 0 }, d = ez((t - .5) / .6), u = Math.max(0, t - 1.4), m = ez((t - 1.25) / .4), end = far ? 1.4 : 2.05; person.set(person.mix(own.f.from, g, ez(t / .6))); person.look(P.x, P.y, P.z); head.mood(t < .9 ? 'surprise' : 'smirk');
      if (!far) { P.x = lerp(o.x, clamp(o.x, cx + 20, cx + 30), m); P.z = lerp(o.z, clamp(o.z, cz - 6, cz + 6), m); }
      const zf = clamp((P.z - cz) / 12, 0, 1), xf = clamp((cx + 25 - P.x) / 12, -1, 1); hand.rotation.set(-.55 * zf, g.ry, .4 * xf); hand.position.set(lerp(cx + 25, P.x + 2.5 * xf, d), lerp(60, P.y + 13, d) + u * u * 26, lerp(lerp(OUTZ, cz + 5, ez((t - .2) / .4)), P.z + lerp(5, -3, zf), d)); /* 手腕总是往天窗中间斜 */ if (o.w > .5) { const k = ez((t - .1) / .9); hand.position.lerp(o.p, 1 - k); hand.quaternion.slerp(o.q, 1 - k); } /* 喂食时手本来就在笼子里，直接过来 */ const bk = Math.max(o.b, ez((t - .2) / .5)); brace(g.x, bk); person.reach(far ? 0 : Math.max(o.w, ez(t / .4)), bk);
      hand.curl(clamp((t - 1) * 3, 0, .8)); P.pitch = lerp(P.pitch, third() ? .12 : .75, Math.min(1, dt * 5)); P.lift = far ? 0 : u * u * 26; if (at('w', .05)) A.whoosh(); if (at('end', end)) taken(); return person.solve(dt);
    }
    /* 在外面被找到：她是慌的，不是凶的。冲过来 → 两只手兜起来捧到脸前 → 看清楚是你，没事 → 长长地呼一口气。
       嘴里的照样没收、天窗照样压书；可是玩家看见那口气，就知道她怕的是什么。第一次停久一点，之后短一些，不耽误人。 */
    const f = own.f, o = f.o ??= { x: P.x, z: P.z, first: !S.seen.has('relief') }, d = ez((t - .3) / .6), w = ez((t - .95) / 1.05), ph = g.ry + Math.PI, over = (k, y) => Room.top(g.x + Math.sin(g.ry) * k, g.z + Math.cos(g.ry) * k, 300, 0) > y, bk = o.bk ??= P.f < 18 ? [0, 8, 16, 24, 32, 40, 50, 60, 70].map(D => [D, [14, 20, 26, 34, 42, 50, 58, 66].reduce((n, k) => n + over(k - D, 16) * 2, 0) + [-12, 0, 8].reduce((n, k) => n + over(k - D, 16) * 3, 0) + D * .012]).sort((a, b) => a[1] - b[1])[0][0] : 0 /* 你在床底下：她捧着你往后退几步，退到床外再举起来。原地举，你和镜头会一起穿进床里 */, low = o.low ??= P.f < 18 && [0, 10, 25, 40, 55].some(k => over(k - bk, g.hy + 34)), up = bk ? ez((t - 1.85) / .95) : w, t2 = t - (bk ? .8 : 0), s = Math.sin(ph), c = Math.cos(ph), sg = ez((t2 - 2.5) / 1.1) - .5 * ez((t2 - 3.7) / .8), T1 = o.first ? 5.2 : 3.9;
    if (low) Object.assign(g, { hy: 20, p0: .98, p1: 1.22 }); // 你在桌子底下：她也得趴低钻进来看你，直着身子头会穿过桌面
    { const g2 = low ? { ...g, x: g.x + s * bk, z: g.z + c * bk, p1: 1.22 + .08 * sg } : { ...g, x: g.x + s * bk, z: g.z + c * bk }; person.set(person.mix(person.mix(person.mix(f.from, g, ez(t / .95)), g2, w), low ? g2 : { ...g2, p0: g.p0 * .25, p1: .1 + .1 * sg }, up)); } // 先连人带手退出来，再直起身
    { const k = ez((t - .7) / .6) * (low ? .7 : 1); person.look(P.x - s * 13 * k, P.y + P.lift + 7 * k, P.z - c * 13 * k); } /* 视线落在你和镜头中间：只盯着手心，整张脸是朝下的，看不见表情 */ head.mood(t2 < 2.35 ? 'worry' : t2 < 3.3 ? 'shut' : 'relief');
    if (w > 0) { const h = head.getWorldPosition(gzP), e = Math.min(1, dt * 7); f.w = w; f.y = lerp(f.y ?? P.f, lerp(P.f, h.y - 16.5 - 1.5 * sg, up), e); P.lift = Math.max(0, f.y - P.f); P.x = lerp(o.x, h.x - s * 21, w); P.z = lerp(o.z, h.z - c * 21, w); P.by += angle(ph + Math.PI - P.by) * Math.min(1, dt * 4); }
    P.gz = .3; P.gl = false; P.gf = ph + Math.PI; // 灯一亮镜头就先转到你背后去看她，手后到：等手来了再转，镜头会从她袖子里穿过去
    cup(P.x, P.f + Math.max(1.2, P.lift - 1.9, lerp(20.4, 1.2, d)), P.z, ph, lerp(15, 5.4, d)); hand.curl(.24); hand2.curl(.24); person.reach(ez((t - .1) / .8), ez((t - .1) / .8)); P.speed = 0;
    if (at('w', .05)) A.whoosh(); if (S.named && at('nm', 1.5)) talk('name', '「团子……！」', 1.6); if (at('sg', 2.35 + t - t2)) hear('he', .3, A.sigh, [g.x, 50, g.z]); if (at('rl', 3 + t - t2) && !once('relief', '她松了一口气。……她以为我丢了。', 4.5)) { /* 只说一次，之后看脸就够了 */ }
    if (at('end', T1 + t - t2)) taken();
  } else { sleeper.rotation.z = 0; if (own.st === 'away') { away(dt); return; } if (person.visible) person.hide(); }
  answer(dt); head.bun = own.st === 'life' && S.life === 'bun' ? own.f.bun || 0 : S.bun === S.day && S.phase === 'day' ? 1 : 0; if (person.visible) person.solve(dt);
}
const CAP_N = [9, 16, 23, 30]; // 这一晚第几次被扣：要撞几下
function caught(kind) { if (own.st === 'grab' || own.st === 'shell') return; S.go = null; const hw0 = own.st === 'visit' ? own.f.w0 || 0 : 0, hb0 = own.st === 'visit' ? own.f.w1 || 0 : 0; /* 她的两只手这时已经伸到哪了 */ own.hatch = S.zone === 'room' || !!S.squeeze || atLid(); if (own.st === 'visit') lidA = lid.rotation.z / .17; /* 喂食时活门本来就开着，别啪地合上 */ own.pat = own.gave = own.leave = own.palm = 0; own.px = own.pry = null; own.rd = 0; S.life = null; noProps(); S.den = S.sip = S.daze = S.fling = S.wind = S.fly = null; if (S.ride) offCar(); dropMemo(true); knockCup(); P.wa = 0; S.wheel = false; S.roll = 0; S.jam = S.squeeze = S.drag = S.climb = S.hang = S.ahead = null; $('squeeze').style.opacity = 0; setOwn(S.phase === 'night' && S.zone === 'room' && kind !== 'dawn' && kind !== 'cage' ? 'shell' : 'grab'); own.kind = kind; own.f.hw = hw0; own.f.hb = hb0; S.stress = Math.max(S.stress, .85); own.f.tq = torch.intensity; beam.visible = false; say(kind === 'dawn' ? '天亮了——' : '啊。', 1.6); }
function taken() { // 放回最高的一件家具；在外面被抓，还会没收嘴里的粮、在天窗上压一本书。窝里的粮不动
  if (S.phase === 'day') return takenDay();
  let back = ITEMS.filter(t => Math.hypot(t.x - t.x0, t.z - t.z0) > 3).sort((a, b) => b.h - a.h).slice(0, 1); const out = own.kind !== 'cage', lost = out ? seize(S.day + 1) : '';
  for (let i = 0; i < 3; i++) for (const t of ITEMS) if (!back.includes(t) && back.some(o => Math.abs(o.x0 - t.x) < o.hx + t.hx && Math.abs(o.z0 - t.z) < o.hz + t.hz)) back.push(t); // 原位被别的家具占着，就一起归位
  if (out) { S.trust = Math.max(0, S.trust - 1); S.guard = true; S.outN++; S.worry = true; } S.caughtN++;
  const txt = [lost, back.length ? tr(out ? '她把{0}摆回了原位，又在天窗上压了一本书。' : '她把{0}摆回了原位。', Lang.list(back.map(t => tr(t.name)))) : tr(out ? '她在天窗上压了一本书。' : '她打着哈欠，把你放回窝里。')].filter(Boolean).join('\n') + hook();
  replay(() => blink('被拎回来了', txt, () => { World.resetItems(back); startDay(S.day + 1, true); }, 3800));
}

// ---------- 水桶 ----------
/* 掉进去这一晚就没了，但它不是惩罚，是一个玩笑：
   不掉好感（她是在桶边笑，不是在生气），不怎么紧张，桶底那颗花生归你。所以每晚都可以去跳，只是比老老实实找粮亏得多。 */
const inPail = () => S.zone === 'room' && Room.pail.on && P.f < 8 && Math.hypot(P.x - Room.pail.x, P.z - Room.pail.z) < 9.4;
function pailed() {
  blink('天亮了', '', () => { const q = Room.pail; S.sip = S.daze = S.climb = S.hang = S.ahead = S.cloth = null; S.lay = false; P.x = lastX = q.x; P.z = lastZ = q.z - 4; P.f = 1.9; P.vy = 0; P.air = false; P.yaw = P.by = Math.PI; P.pitch = 1.12; P.pk = P.pe = 1; P.warp = true; /* 退到一边、脸朝着她那边，抬头正好是一张正着的脸 */ for (const s of [...seeds]) if (s.bait) { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); } World.setNight(false); World.setLamp(0); World.setClock('07:20'); $('top').hidden = true; setOwn('peer'); }, 2300);
}
function fished() { // 捞出来
  const keep = S.baited && S.bag.includes('peanut'); if (keep) { S.bag.splice(S.bag.indexOf('peanut'), 1); S.stash.push('peanut'); } const lost = seize(S.day + 1); S.guard = true; S.caughtN++;
  blink('被捞出来了', [keep && tr('桶里那颗花生，她让你留着。'), lost, tr('天窗上压了一本书。')].filter(Boolean).join('\n') + hook(), () => { startDay(S.day + 1, 'pail'); }, 4000);
}

// ---------- 换垫料 ----------
/* 每四天一次，前一晚预告。这是笼子里的“大扫除”，管三件事：
   - 自己刨的坡、种的苗、走出来的味道全清零。安稳太久了，家也会变回陌生的地方。
   - 会坏的粮（奶酪、草莓干）扔掉，干的留下。所以奶酪虽然最值钱，但只适合最后冲刺，不适合早早囤着。
   - 换完撒一把新瓜子，又有东西可刨；没有自己的味道会紧张，刨一刨、把旧纸巾留着，就慢慢变回自己的窝。
   只在白天、只在她动手的那几秒定住你。扔了什么写在卡片上，不让玩家自己去数。 */
function freshBed() {
  S.stash = S.stash.filter(k => !ROT.includes(k)); for (const s of [...seeds]) if (s.zone === 'cage') { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); }
  World.raise(0); World.flatten(); World.resetItems(); S.morn = null; S.nosyAt = 0; Track.clear(); reset(); setOwn('away'); S.visited = true; S.fed = 1;
  sow(); [[8, 18], [-4, 1], [-46, -11], [21, 21], [-12, -21], [44, -8], [-15, 21], [4, -10]].sort(() => Math.random() - .5).slice(0, 4).forEach(([x, z]) => bury(x + rnd(-1.5, 1.5), z + rnd(-1.5, 1.5), rnd(1.8, 2.8)));
  ['pellet', 'seed', 'pellet', 'pellet'].forEach((k, i) => addFood(k, cx + 36 + Math.cos(i * 1.6) * (k === 'seed' ? 1.3 : 2.5), B + 1.8, cz + 17 + Math.sin(i * 1.6) * (k === 'seed' ? 1.3 : 2.5)).quiet = true);
  const own1 = S.stash.includes('tissue'); S.stress = clamp(S.stress + (own1 ? .12 : .28), 0, 1); pile(); drawSeeds();
  later(1900, () => say(own1 ? '全是新木屑味。只有旧纸巾，还是自己的味道。' : '全是新木屑味。这是……谁家？', 5));
  if (S.hoard.length) { S.missing = []; const l = names(S.hoard); later(6900, () => S.phase === 'day' && say(tr('她的{0}还在窝里。……她看见了，没拿走。', l), 5)); }
  later(12400, () => S.phase === 'day' && once('fresh', '新木屑里埋着瓜子。刨一刨，心也定下来了。', 5));
}

// ---------- 昼夜流程 ----------
const onBack = () => P.f > 22 || P.z > Room.LAP.z + 4 && Math.hypot(P.x - Room.LAP.x, P.z - Room.LAP.z) < 75;
const DOOR_C = World.doorLight.color.clone();
function reset() { S.fin = null; own.nm = own.cupT = 0; own.eyed = false; P.brink = null; Group.shut(); S.snap = null; S.plug = false; Room.phoneDown(S.seen.has('told')); World.doorLight.color.copy(DOOR_C); S.go = S.jam = S.wind = S.fly = S.ride = S.memo = S.cup = S.ferry = null; Loose.back(Room.noodle.q); Room.noodle.show(S.phase === 'night' && S.day > 1 && !S.last); S.bn = 0; Room.memo.visible = false; Loose.back(Loose.toy('plane')); Room.planeOn(true); letGo(); A.rain(0); P.gz = P.gk = 0; if (S.stuff?.nut) popped(true); if (S.stuff) { World.scene.remove(S.stuff.m); S.stuff = null; } if (S.gv) { World.scene.remove(S.gv.m); S.gv = null; } Room.gifts(S.gifts); Room.tabs(clamp(S.day - 1, 0, 7)); Room.shot(S.seen.has('shot') ? S.coat : null); noProps(); own.rd = own.wt = 0; Room.nuts.back(); S.den = S.sip = S.daze = S.fling = null; S.rev = S.hot = S.hotN = P.wa = 0; Sense.clear(); own.pat = own.gave = own.leave = 0; S.zone = 'cage'; S.wheel = false; S.jam = S.squeeze = S.drag = S.climb = S.hang = S.ahead = null; S.roll = 0; P.air = false; P.vy = P.buf = 0; S.landed = false; S.cover = S.wake = S.gap = S.bite = S.boom = 0; S.gift = false; own.open = own.pee = false; doorV = 0; World.door(0); torch.position.set(...TORCH0); S.buzz = 99; own.palm = own.gaze = 0; Shell.hide(); S.capN = S.flung = S.dead = 0; own.pry = null; own.back = false; Room.sitter(false); own.bye = own.px = null; person.hide(); Room.screen(false); $('squeeze').style.opacity = 0; P.lift = P.bump = P.vy = P.cg = P.scr = P.cp = P.cr = 0; hold = 0; P.x = cx + 26; P.z = cz - 11; P.f = B; P.y = B + EYE; P.yaw = P.by = Math.PI / 2; P.pitch = 0; P.warp = true; P.py = P.f; S.lay = false; P.flat = 0; beam.visible = false; torch.intensity = 0; lid.rotation.z = 0; World.setLamp(0); World.doorLight.position.set(122, 7, 150); cam.fov = FOV(); cam.updateProjectionMatrix(); body.g.visible = true; }
/* 第 1 天木桩和拱门已经挨在一起，只差把花盆拖进拱门和木屋中间：先让人看见房间，尝到甜头，再考搭台阶。
   第 4 天换垫料，全部打散（回到 world.js 里的位置），这时才要自己从头搭一遍。前三天被抓，花盆放回的也是这里的位置。 */
const START = [[-7.5, -1.3], [-7.5, -11.5], [6.6, 11] /* 正对着那个空位：直着推就到，从旁边绕会被木屋卡住 */], LOOSE = ITEMS.map(t => [t.x0, t.z0]);
const homes = n => ITEMS.forEach((t, i) => [t.x0, t.z0] = (n < 4 ? START : LOOSE)[i]);
const built = () => ITEMS.some(t => Math.hypot(t.x - t.x0, t.z - t.z0) > 3);
function startDay(n, caught) {
  Cast.reset(); kept = false; S.last = false; homes(n);
  Reel.trim(n); S.day = n; S.phase = 'day'; S.t = 0; liftAt = -9; S.morn = null; /* 第一帧再记：读档时家具是随后才摆上的 */ S.nosyAt = S.fuss = 0; S.visitAt = n === 1 ? 7 : bedDay(n) ? 6 : 20; S.peekAt = n > 1 && n % 2 === 0 && !bedDay(n) ? 6 : 0; Room.pail.show(false); S.pailT = 0; S.nestHint = 0; S.pk = false; S.visitedDay = S.walkedDay = S.patDay = S.giveDay = S.spoke = false; S.calls = S.fed = S.sqN = S.sqA = S.sqT = 0; S.walk = null; S.haul = []; reset(); World.setNight(false); World.cal(n); setOwn('away'); $('top').hidden = true; World.setClock('16:20'); World.setAlarm(true); Room.dish.visible = false;
  if (n === 1) { Track.clear(); World.flatten(); World.resetItems(); seeds.forEach(s => World.scene.remove(s.m)); seeds = []; Object.assign(S, { hugs: 0, hugDay: 0, bag: [], cargo: [], stash: [], trust: 0, stress: .3, guard: false, trips: 0, caughtN: 0, outN: 0, pats: 0, petDays: 0, gifts: [], loot: [], lootDay: 0, hoard: [], missing: [], art: [], bun: 0, named: false }); seedIn(2, 3); seedIn(-14, -18); bury(-13, 15, 2.4); sow(); bury(20, 20, 3); }
  else { growing(); S.stress = clamp((['pail', 'bag', 'case'].includes(caught) ? .5 : caught ? .82 : S.stress * .5 + .14) - Math.min(4, S.stash.filter(k => k === 'tissue').length) * .04, 0, 1); if (seeds.filter(s => s.bury || s.grow).length < 4) { bury(rnd(-14, 10), rnd(12, 22), rnd(2.2, 3.2)); if (!seeds.some(s => s.zone === 'cage' && (s.bury || s.grow) && wet(s.m.position.x - cx, s.m.position.z - cz))) sow(); else bury(rnd(-14, 10), rnd(-6, 2), rnd(2, 3)); } } // 纸巾铺窝，睡得更安稳
  if (n === 1) { S.nut = { p: 0, open: false, clip: false }; scent.far = 90; } S.showAt = 0; if (S.nut.open && !S.nut.clip) { S.nut.clip = true; if (caught !== 'bag') { S.showAt = 4.5; S.peekAt = 0; S.visitAt = Math.max(S.visitAt, 14); } /* 早上刚从袋子里把你倒出来，不用再举着袋子问一遍 */ } Room.nuts.set(S.nut.p, S.nut.open, S.nut.clip); if (n < 2) Room.nuts.away(); Room.trip.set(n < 2 ? 0 : n < 4 ? n - 1 : 3); // 她发现了：举着袋子来看看你，然后夹上
  S.life = n === 1 || S.showAt || bedDay(n) || caught === 'pail' ? null : S.worry && (n < 5 || S.seen.has('snow')) ? 'doze' : !S.seen.has('snow') ? 'read' : LIFE[n] || ['chin', 'read', 'noodle', 'doze'][n % 4]; S.worry = false; const gone = S.life && S.missing.length ? names(S.missing) : ''; if (gone) { const q = S.missing.map(LOST).find(k => !S.seen.has('lost_' + k)); S.missing = []; if (q) { S.seen.add('lost_' + q); S.life = q; } else if (!S.seen.has('seekD')) { S.seen.add('seekD'); S.life = 'seek'; } else later(7000, () => S.day === n && S.phase === 'day' && say(tr('她的{0}不见了。……她没找，直接看了我一眼。', gone), 5)); } if (S.life) { if (S.peekAt) S.peekAt = 44; /* 先让她安安静静待一会儿，敲玻璃挪到喂食以后 */ setOwn('life'); if (third()) P.yaw = 2.5; }
  restock(); layLoot(); Room.stick(S.art || []); if (S.life === 'bun') S.bun = n; if (['rub', 'lost'].includes(S.life)) (S.art ||= []).push(S.life); /* 今天先看她画，明天才贴在那儿。现在就记下，存档才不会丢 */ Room.guard.visible = S.guard; pile(); drawSeeds();
  later(1900, () => S.day === n && S.phase === 'day' && !STAY[S.life] && say(n === 1 ? '醒了。木屑味，很安全。' : ready4(n) ? '粮够了。……今晚就走。' : bedDay(n) ? '塑料袋哗啦哗啦的……她拎着什么过来了。' : caught === 'pail' ? '明知道是圈套。可是真的很香。' : caught === 'bag' ? '脸还麻着。……早知道，就吐一颗了。' : S.cargo.length && !S.seen.has('cargoM') ? (S.seen.add('cargoM'), '她往小车里看了一眼，笑了。……没拿走。') : S.late ? '闹钟没响，她睡过头了。……不是我。' : caught ? S.stress > .65 ? '心还在跳。先去跑两圈，或者打个滚。' : '她没全收走。' : S.life === 'seek' ? '她趴在地上。……在找什么？' : S.life ? '她在那儿。……今天起得真早。' : '新的一天。继续装乖。', 4.5));
  if (ready4(n)) { S.nestHint = 5; S.peekAt = S.showAt = 0; if (S.visitAt > 12) S.visitAt = 12; } // 粮够了。不替他睡：最后一晚从自己躺下开始（见 farewell）
  if (n > 1) keepSave();
}
/* 第 3 天傍晚：她把箱子拖到笼子前面，当着你的面收拾。整个故事的误会，就是在这里种下的。
   - 为什么要演：以前“她要走了”只能靠猜。箱子在床边，笼子里看不见；没去散步、夜里也没路过的人，会一直不知道自己为什么要囤粮。
   - 演什么：把最后两叠衣服放进箱子 → 拿起你的粮袋晃一晃，快空了 → 看看你 → 手往箱子那边挪了一下，停住 → 放到一边。
     人和仓鼠在同一刻误会：她要走，而且没带我的粮。其实她是要去买袋新的，最后一晚就放在小提笼旁边（见 room.js 的 pouch）。她为什么没放，这里一个字都不解释。
   - 挂在“睡到天黑”后面：每个人都要睡这一觉，漏不掉，也不和早上、喂食、散步抢时间。看的时候可以随便走动；看过的人回窝里再睡一次就跳过。 */
const bedtime = () => blink('夜深了', bedDay(S.day + 1) ? '主人把一大袋新垫料放在笼子边，才去睡的。' : '主人睡着了。', startNight, 3000);
function evening() {
  S.pk = true; S.nosyAt = S.peekAt = S.showAt = 0; S.visitedDay = true; reset(); World.dusk(); World.setLamp(.75); World.setClock('18:20'); hear('he', 0, A.trolley, [cx + 40, 6, cz + 70]); Room.trip.near(cx + 41, cz + 76, Math.PI + .3); S.life = 'pack'; setOwn('life');
  frontRow([[41, 76], [8, 100], [-8, 65]], 17, 84); // 箱子、她、粮袋，三样都要看得见
}
/* 站哪儿看：家具可能被搬到任何地方，花盆往中间一放就把箱子挡住了。所以挑一个看得见 see 里每一样的位置，脸朝着 (gx, gz) */
function frontRow(see, gx, gz) {
  const spot = (x, z) => { let v = Math.abs(x - 3) * .08 + (z < 15 ? .5 : 0); for (const t of ITEMS) { if (Math.abs(t.x - x) < t.hx + 5 && Math.abs(t.z - z) < t.hz + 5) return 99; if (t.h < 8) continue; for (const [a, b] of see) { const x0 = x - (gx - x) * .32, z0 = z - 24, dx = a - x0, dz = b - z0, k = clamp(((t.x - x0) * dx + (t.z - z0) * dz) / (dx * dx + dz * dz), 0, 1); v += Math.max(0, t.hx + 4 - Math.hypot(x0 + dx * k - t.x, z0 + dz * k - t.z)); } } return v; };
  let best = 1e9, x = 3, z = 9; for (let i = -20; i <= 11; i += 2) for (const q of [17, 9]) { const v = spot(i, q); if (v < best) { best = v; x = i; z = q; } } P.x = lastX = cx + x; P.z = lastZ = cz + z; P.yaw = P.by = Math.PI + Math.atan2(gx - x, gz - z); P.warp = true; // 从窝里走到玻璃跟前：在窝里往外看，只看得见一条门缝
}
/* 粮攒够那天的傍晚：她蹲到笼子前面，看着那堆粮，看了很久。
   - 以前这件事只写在黑屏的卡片上，而且一吐完最后一颗，不到两秒就黑屏跳到最后一晚：整局最大的转折，发生的时候人还没反应过来。
   - 现在和第 3 天傍晚一样，挂在“睡到天黑”后面：什么时候进最后一晚，由玩家自己躺下来决定。白天剩下的时间照常过。
   - 她为什么看这么久，这里不解释。到了最后一晚，看见门口的小提笼才明白。一直躲着她的人（trust 0）没有这一段。 */
function farewell() { S.pk = true; S.nosyAt = S.peekAt = S.showAt = 0; S.visitedDay = true; reset(); World.dusk(); World.setLamp(.75); World.setClock('18:20'); S.life = 'look'; setOwn('life'); frontRow([[6, 97]], 6, 97); }
/* 入夜冒一个坏主意。坏事清单以前要做到了、或者点开才看得见，很多人一次都碰不上；这里一晚漏一句，像它自己突然想到的。
   不是任务：不记、不催，做没做都不再提；只挑今晚真做得到、又从没干过的。第一晚要学搭台阶，最后一晚要做选择，都不说。
   打雷那晚不用说：第一道闪电时它自己就会想到。起夜那晚错过就没了，先说；其余的里“偷东西”排最前，因为第二天早上马上有戏看（见 LOST）。 */
const IDEAS = [['toilet', () => S.ev === 'pee' && S.day > 3, '她睡前喝了好大一杯水。……夜里会起来吧？'], ['steal', () => !S.hoard.length, '她的发圈掉在地上，毛茸茸的。……好想要。'], ['cup', () => true, '她吃完的泡面杯，倒扣在地上。……我钻得进去。'], ['haul', () => true, '那辆小车后面有个斗。……能装不少吃的吧？'], ['fly', () => true, '她折了只纸飞机，摆在桌角。……正对着我家。'], ['lure', () => true, '我叫一声，她的手电会照过来吧。……那我要是已经跑了呢？'], ['slip', () => true, '她的拖鞋跟我长得一模一样。……躲进去，她分得出来吗？'], ['decoy', () => true, '哪儿响，她就往哪儿照。……那我可以挑地方。'], ['group', () => !S.seen.has('told'), '她的手机就放在床头。……踩两脚会怎样？'], ['face', () => true, '腮帮子到底能塞多少？……还没试过。'], ['fuzz', () => true, '趴着不动，我就是一团毛。……她会信吗？']];
function startNight() {
  Cast.reset(); Track.fade(.62); const kept = S.phase === 'day' && moved().length > 0; S.nosyAt = 0;
  S.phase = 'night'; S.night = 0; Room.stick(S.art || []); S.lure = null; S.sqN = S.late = 0; World.setAlarm(true); reset(); Reel.clear(); World.setNight(true); setOwn('sleep'); $('top').hidden = false;
  if (S.day === 3) { S.life = null; Room.trip.set(2); World.setLamp(0); person.hide(); } S.ev = S.day < 5 ? ['phone', 'pee', 'storm', 'pee'][S.day - 1] : (l => l[Math.random() * l.length | 0])(['phone', 'pee', 'storm'].filter(k => k !== S.evL)); if (S.force) S.ev = S.force; S.evL = S.ev; S.idea = S.day > 1 ? IDEAS.find(([k, ok]) => !done.has(k) && !S.seen.has('idea_' + k) && ok()) : null; S.ideaT = 4.6; S.deep = false; const awake = S.day === 4 && !S.force; S.peed = false; S.boom = S.stuck = 0; S.sky = { t: 17, f: 0, on: false }; if (S.ev === 'pee') S.buzz = 55; const rainy = S.ev === 'storm'; World.storm(rainy); A.rain(rainy ? 1 : 0); // 每晚换一种麻烦：前三晚固定；第 4 晚她先睡不着（见 restless），睡着以后再起一次夜；之后随机，不和昨晚一样
  /* 信任满了，天窗整晚开着。前面每一晚她都是“每次不扣”，到这里才让人明白：她一直都知道，是故意的。
     压着书就不算，说明刚被抓过。检查时她也不会按回去 */
  S.gift = S.trust >= 5 && !S.guard; if (S.gift) { S.gap = awake ? 0 : 3; found('gift'); } S.snack = S.trust >= 3; if (S.snack) S.snackN ||= S.day; Room.dish.visible = S.snack; if (S.snack) addFood('cookie', -34, 4, -72).quiet = true;
  const trap = S.outN >= 2; S.baited = false; Room.pail.show(trap); if (trap) Object.assign(addFood('peanut', Room.pail.x, 4, Room.pail.z), { quiet: true, bait: true, far: 190 }); // 在外面被抓两次，她就开始想办法了
  const opener = () => vo() > 0 ? later(300, opener) : S.mode === 'play' && say(S.gift && once('gift', '天窗……她今晚没关。是给我留的？', 6) ? '天窗……她今晚没关。是给我留的？' : bedDay(S.day + 1) ? S.stash.some(k => ROT.includes(k)) ? '明天换垫料。窝里的奶酪、草莓干，她都会扔掉。' : '明天换垫料。地里的东西，今晚都收回来。' : trap && !S.seen.has('trap') && S.seen.add('trap') ? '笼子前面多了一段台阶。有花生味，好浓。' : S.snack && once('snack', '她睡前在笼子外面放了块饼干。给我的？', 5.5) ? '她睡前在笼子外面放了块饼干。给我的？' : S.loot.length ? '昨晚被收走的，还在她床头。……去拿回来。' : kept ? '白天搬的，她没发现。今晚省事了。' : built() ? '她睡了。今晚去哪儿找吃的？' : '她睡了。出去找吃的，天亮前回窝。得先垫高，够到天窗。', 6); if (awake) { S.opener = opener; setOwn('awake'); } else setTimeout(opener, 2300);
  if (rainy) setTimeout(() => S.mode === 'play' && S.phase === 'night' && once('storm', '下雨了。雨天她睡得浅，一点动静就会醒。', 5.5), 9000); // 不抢开场那句：换垫料的预告只有当晚说才有用
}
// 纸巾不堆在粮里，撕成条铺进窝
const pile = () => { Room.pile(S.stash.filter(k => k !== 'tissue')); World.nest(S.stash.filter(k => k === 'tissue').length); Room.hoard(S.hoard, k => { const [x, y, z, a] = HOLE[k]; return [cx + x, B + .3 + y, cz + z, a]; }); };
/* 吐进窝里才算数。一样一样从腮帮子里推出来，看得见脸一点点瘪下去、粮堆一点点高起来；吐到一半走开也行，剩下的还含着。
   one：只吐一样（走着玩的时候）。不传就一口气全放下（睡觉、天亮时，反正画面要黑了） */
function store(one) {
  const l = one ? [S.bag.pop()] : S.bag.splice(0), seen = S.unl = (S.unl || []).concat(l); const eat = l.filter(k => !mine(k)), got = l.filter(mine); S.haul.push(...eat); S.stash.push(...eat); S.hoard.push(...got); S.missing.push(...got); if (got.length) found('steal'); drawSeeds(); pile(); l.forEach((_, i) => setTimeout(A.pop, i * 110)); if (one) { P.stuff = .3; Hamster.bump(1.3); }
  const v = worth(S.stash), go = v >= GOAL && S.day >= OPEN; if (S.bag.length && !go) return; S.unl = null; if (v >= GOAL) found('full');
  say(go ? '满了。够吃一个冬天。……可以走了。' : v >= GOAL && !S.seen.has('fullW') && S.seen.add('fullW') ? '够吃一个冬天了。……得等门打开。' : (seen.some(mine) ? tr('她的{0}，藏好了。', names(seen.filter(mine))) + Lang.gap : '') + (seen.includes('tissue') ? tr('纸巾撕成条，铺上了。') + Lang.gap : '') + tr('窝里的粮：{0} / {1}', v, GOAL), 4.5); if (go) { if (S.phase === 'day') S.nestHint = 9; }
  else if (seen.some(k => ROT.includes(k)) && !S.seen.has('rot')) setTimeout(() => S.mode === 'play' && once('rot', '奶酪和草莓干放不住。她换垫料的时候会扔掉。', 5), 4700); // 先说清楚，扔的时候才不冤
}
/* 睡前的悬念：每天结束的卡片，最后一句留一个还没解开的问题。这是人决定要不要关掉的时候。平安回家和被抓都有 */
const hook = () => { const l = { 1: '她在日历上画了个圈。那天是什么日子？', 2: '床边多了个大箱子。闻起来像很远的地方。', 3: S.stash.some(k => ROT.includes(k)) ? '明天换垫料。奶酪和草莓干，她都会扔掉。' : '箱子里全是她的衣服。……以后谁来喂我？', 4: worth(S.stash) < GOAL ? '箱子合上了。……还来得及吗？' : '' }[S.day]; return l ? '\n\n' + tr(l) : ''; };
Reel.use({ S, P, cam, ren, person, body, beam, face, tr, $, A });
// 纸箱上那台宠物监控：看得见你就跟着转，转的时候有很轻的马达声
let camT = 0, camSee = false, camQ = 0;
function watched(dt) {
  const c = Room.petcam, on = S.phase === 'night' && !S.last; if ((camT -= dt) < 0) { camT = .2; camSee = on && !S.den && Reel.sees([P.x, P.f, P.z], true) > 0; } if (c.tick(camSee ? P : null, on, dt)) hear('cam', 0, A.servo, [c.x, c.y, c.z]);
  camQ = sayT > 0 ? 0 : camQ + dt; if (camSee && camQ > 1.2 /* 等别的话都说完 */ && S.night > 5 && own.st === 'sleep' && !S.seen.has('cam')) { hv.set(c.x, c.y, c.z); const d = hv.distanceTo(cam.position); hv.project(cam); if (d < 130 && hv.z < 1 && Math.abs(hv.x) < .8 && Math.abs(hv.y) < .95 /* 真的在画面里才说 */) once('cam', '箱子上有只黑眼睛。……它跟着我转。', 5); }
}
// 夜里结束、出字之前，先放她手机里那段监控（见 petcam.js）。没拍到什么就直接出字
function replay(then) {
  S.mode = 'reel'; $('cardH').textContent = $('cardP').textContent = ''; document.body.classList.add('shut'); unsay(true); setTimeout(() => { if (S.mode !== 'reel') return; if (Reel.play(then)) S.seen.add('reel'); else then(); }, 700);
}
function endNight() { // 平安过完一天。不出笼也算
  if (S.stuff) gulp(true); if (S.bag.length) store();
  replay(() => tally(tr('第 {0} 天过完了', S.day)));
}
function tally(h, p) { // 这一天的小结，然后进第二天
  const v = worth(S.stash); blink(h, (p ? tr(p) + '\n' : '') + (S.haul.length ? tr('今天攒下{0}。', names(S.haul)) : tr('今天什么也没攒下。')) + (S.missing.length ? '\n' + tr('还藏了她的{0}。', names(S.missing)) : '') + '\n' + tr('窝里的粮：{0} / {1}', v, GOAL) + hook(), () => { unGag(); startDay(S.day + 1); }, 4200);
}
// text 是函数：结局停在屏幕上时换语言，要能当场重写
function ending() { const [h, l] = S.ending(); $('endH').textContent = h; $('back').textContent = tr(S.last ? '回到那天晚上' : '回到今天早上'); $('endP').textContent = l.filter(Boolean).map(t => tr(t)).join('\n'); }
/* 跟她一起走：先放她手机里的收藏，再出字。最后一段是第 1 晚的，那时候你还没学会顶天窗。
   她把天窗轻轻按下去，怕吵醒你（笼子在地上，她是跪着的）。你动了一下，她立刻不敢动，和你平时躲她一模一样。
   然后手停在扣子上，想了想，没有扣。玩家每天都看见“她没扣”，到这里才知道不是忘了。不配任何说明。
   看见过饼干的人，前面多一段她把饼干放到笼子边上。没出过笼子、没有截图的人，只放最后这一段。 */
const EYE2 = () => [Room.cagecam.x, Room.cagecam.y, Room.cagecam.z];
function album() {
  const L = Reel.clips.map((c, i) => ({ ...c, len: i ? 1.15 : 1.7 })), set = on => { World.resetItems(); World.flatten(); Room.guard.visible = Room.petcam.g.visible = false; Room.cagecam.g.visible = !on; Room.dish.visible = false; person.visible = on; if (!on) { person.hide(); lid.rotation.z = 0; hand2.curl(.2); } };
  if (S.seen.has('snack')) { let m; const X = { x: -30, z: -20 }; L.push({ no: S.snackN || 3, clock: '23:52', len: 5.4, on() { set(true); Room.dish.visible = true; m = Room.food('cookie', X.x, 9, X.z - 30, false); Hamster.mode('none'); }, off() { World.scene.remove(m); set(false); Hamster.mode('full'); }, live(t, dt) {
    const go = ez(t / 1.3), up = ez((t - 2.3) / .9), k = PO.kneel({ ...X, ry: Math.PI, hy: 22, p0: .98, p1: 1.22 }); person.set(person.mix(k, { ...k, p0: .92, p1: 1.02, ry: Math.PI + .3 }, up)); head.mood('tender'); if (t < 2.4) person.look(-34, 1, -72); else person.look(cx + 24, 20, cz + 6);
    const y = lerp(15, 4.6, go), z = lerp(-60, -69, go); putHand(hand, lerp(-32, -26, up), y + 7 * up, z + 16 * up, dirV(-.12, -.62, -.78), dirV(0, -.8, .6), .5); person.reach(1 - ez((t - 2.7) / .8), 0); person.solve(dt); m.position.set(-34, Math.max(Room.rest('cookie') + .9, y - 2.6), Math.max(-72, z - 3)); if (t > 1.3) m.position.set(-34, Room.rest('cookie') + .9, -72);
    return { aim: [-36, 21, -50], fov: 60, tall: 1.4, lum: .8, lab: '检测到移动', box: t < 3 ? [-34, 5, -70, 6] : null };
  } }); }
  const H = { x: cx + 10, z: cz + 16 }; let a0 = 0;
  L.push({ no: 1, seg: 0, clock: '23:41', len: 11.4, fav: 3, pos: EYE2(), on() { set(true); Hamster.mode('full'); a0 = 0; }, off() { set(false); }, live(t, dt, at) {
    const low = PO.kneel({ ...KP, hy: 40, p0: .62, p1: .8 }) /* 跪直了从上面弯过去：坐低的话膝盖会伸进玻璃里 */, kn = low, dn = ez((t - 1.9) / 1.7), jolt = t > 3.9 && t < 6.4, stir = ez((t - 3.6) / .35) * (1 - ez((t - 5.3) / .8)), an = .46 * (1 - dn), hx = cx + 13 + 23.5 * Math.cos(an), hy = 41.4 + 23.5 * Math.sin(an), on = ez((t - 6.9) / .7) * (1 - ez((t - 9.1) / .8)), bye = ez((t - 9.2) / .9);
    lid.rotation.z = an; person.set(person.mix(person.mix(PO.stand({ ...KP, z: cz + 64, p0: .25, p1: .4 }), kn, ez(t / 1.6)), { ...kn, p0: .5, p1: .72, rl: .1 }, bye)); if (t < 3.7 || t > 6.9 && t < 8.3) person.look(hx - 6, hy + 14, cz - 38); else if (t < 6.2) person.look(cx + 22, 66, -152); /* 僵住了，眼睛直直地瞪着前面 */ else person.look(H.x - 4, 50, cz - 38); /* 低头太深就只剩头发：眼睛往下看就够了 */ head.mood(jolt ? 'surprise' : t < 7 && t > 6.4 ? 'relief' : t > 8.2 ? 'tender' : 'calm');
    putHand(hand, lerp(hx - 1.2, cx + 30, bye), hy + 2.3 - .9 * on + 18 * Math.sin(Math.min(1, bye * 1.3) * Math.PI * .6), lerp(cz + 1.5 - 1.2 * on, cz + 48, bye), dirV(-.15, -.35 - .25 * on, -1), dirV(0, -1, .25), lerp(.35, .75, on)); brace(cx + 13, ez((t - .8) / .9)); person.reach(ez((t - .8) / .9), ez((t - .7) / .4)); person.solve(dt);
    if (at('l1', 2)) A.creak(true); if (at('l2', 3.45)) A.click(); if (at('st', 3.7)) A.rustle(); if (at('sg', 6.2)) A.sigh();
    Hamster.tick(dt, { x: H.x, y: ground(H.x, H.z, B + 3), z: H.z, yaw: Math.PI - .7 + .9 * stir, speed: 0, step: 0, busy: 1, cheeks: .1, sleepy: 1 - stir, rear: .28 * stir, warp: !a0 }); a0 = 1; const hd = head.getWorldPosition(gzP);
    const zm = ez((t - 3.65) / .25) * (1 - ez((t - 4.75) / .3)); /* 有东西动了，镜头自己凑过去看一眼 */ return { aim: [lerp(cx + 16, H.x, zm), lerp(54, B + 3, zm), lerp(cz + 24, H.z, zm)], fov: lerp(60, 12, zm), tall: 1.2, lum: lerp(.5, .2, zm), lab: jolt && t > 4.9 ? '没有检测到移动' : '检测到移动', box: t > 3.9 && t < 4.75 ? [H.x, B + 3.4, H.z, 5.5] : t > 3.6 && t < 5 ? null : [hd.x, hd.y - 6, hd.z, 12] };
  } }); return L;
}
// 真的走了：最后停在摄像头的画面上。纸箱上那台照旧转过去找你，地板上没有；切到笼子那台，天窗开着，里面没有。后面什么也不说
const nobody = () => { const c = { no: S.day, clock: S.last ? '05:12' : '04:26', on() { Hamster.mode('none'); lid.rotation.z = lidAng(Math.max(2, S.gap)); Room.cagecam.g.visible = false; }, off() { Hamster.mode('full'); Room.cagecam.g.visible = true; } };
  return [{ ...c, len: 3.4, live(t, dt, at) { const u = calm ? 1 : ez((t - .9) / 1.6); if (!calm && at('m', .9)) A.servo(); return { aim: [lerp(-52, -64, u), lerp(2, 6, u), lerp(40, -52, u)], fov: 46, tall: 1.4 }; } }, { ...c, hold: true, pos: EYE2(), live: () => ({ aim: [cx + 17, 24, cz + 9], fov: 45, tall: 1.35, lum: .55, none: 1.7 }) }];
};
/* pre：出字之前先放的片子。after：字看完以后停在哪（有它，按钮就等到最后才出来，不然人会在字这里就走掉） */
/* 回不了头的事，都走同一个过程：按住（或者走上去）→ 身体真的去做 → 停一拍，说一句，这时候动一下就反悔 → 慢慢合眼 → 才进结局。
   以前按满一秒多就立刻黑屏，不小心按到也没有机会退，一整局攒下来的东西说没就没。
   - 不加“确定吗？”那种框：停的这一拍就是在问。按着键走进来的不算反悔，得先松手再动（free）；站在门槛上，只有往屋里走才算。
   - 门：走到门槛，回头看一眼屋里。她要是醒着，就停在原地，不追过来。
   - gap 是平时的夜里从门缝走（提前结束整局的那个），停得最久。
   - light、dawn 是天自己亮了，不是谁选的，所以不能反悔，只是不再突然黑掉。 */
const PART = { door: { hold: 5.4, end: 1 }, gap: { hold: 4.6, end: 1 }, crate: { hold: 4.4 }, nest: { hold: 3.8 }, case: { hold: 2.6 }, dawn: { hold: 3.2, auto: 1 }, light: { hold: 1.5, auto: 1 } };
const still4 = () => !(S.fin || S.squeeze || S.fling || S.daze || S.climb || S.stuff || P.air);
function part(k, fn) { S.go = S.drag = null; S.lay = false; S.fin = { k, fn, t: 0, x: P.x, z: P.z, yaw: P.yaw, off: 0, did: {} }; }
function parting(dt) {
  const q = S.fin, { k } = q, met = k === 'door' && own.st === 'call', c = PART[k], hold = c.hold + (met && !own.f.cn || q.name ? 1.8 : 0), t = q.t += met && !q.go && (q.t > 5 && !own.f.cn && vo() > 0 /* 它这句还没想完：等一下，她那声“团子”不能盖住它，也不能漏掉 */ || q.t > 2.2 && !(own.f.stop != null && own.t > own.f.stop + 1.8)) ? 0 : dt /* 她正走过来：等她跪下、伸出手，再往下走。这一幕不能因为走得快就看不到 */, e = v => Math.min(1, dt * v), at1 = (n, s) => t >= s && !q.did[n] && (q.did[n] = true), [f, r] = steer(), m = Math.hypot(f, r), tp = third();
  let to = null, face = null, look = null, flat = 0, v = 0; if (met && !q.met && !q.go) { q.met = 1; q.out = false; q.did.a = false; q.t = Math.min(q.t, 2.3); } // 站在门槛上时她才醒：回到“回头看”那一拍
  if (!c.auto && !q.go) { if (m < .2) q.free = 1; const vz = -Math.cos(P.yaw) * f - Math.sin(P.yaw) * r; q.off = q.free && m > .5 && (!c.end || vz < -.3) ? q.off + dt : 0; if (q.off > .18) { S.fin = null; if (c.end) { P.z = Math.min(P.z, 154.5); lastX = P.x; lastZ = P.z; } return say('……再想想。', 2.4); } }
  if (k === 'door') {
    const x = clamp(q.x, DOOR.x0 + 14, DOOR.x1 - 14), out = q.out ||= t > hold - .5; to = out ? [x, 190] : [x, 156]; v = out ? 9 : 15; if (t > 1.1 && !out) face = 0; if (t > 1) look = met ? clamp(Math.atan2(P.x - person.now.x, P.z - person.now.z), -.8, .8) : 0;
    if (vo() <= 0 && at1('a', 2.5)) say(met ? '她没有追过来。……手还伸着。' : '……她还在睡。', 3.2); if (met && !own.f.cn && t > 5 && vo() <= 0) { own.f.cn = own.f.c1 = true; S.named = true; q.name = true; talk('name', '「……团子。」', 3); } // 还没来得及叫过名字的，这时候叫一声
  } else if (k === 'gap') { const out = t > c.hold; flat = 1; to = [clamp(q.x, DOOR.x0 + 8, DOOR.x1 - 8), out ? 174 : 160.5]; v = t < .5 ? 0 : 6; if (at1('a', 1.4)) say('屁股还在屋里。……现在回头，还来得及。', 3.4); }
  else if (k === 'crate') { const g = Room.trip.crate; to = [g.x + 1, g.z]; v = 9; if (Math.hypot(P.x - to[0], P.z - to[1]) < 1.2) { face = Math.PI / 2; look = -Math.PI / 2; flat = t > 1.6 ? .5 : 0; } if (at1('a', 1.5)) say('是家里的味道。……就在这儿等她。', 3.4); }
  else if (k === 'nest') { flat = .5; face = q.yaw + Math.PI - .5; if (at1('a', .5)) say('外面有风。……还是这儿暖和。', 3.2); }
  else if (k === 'case') { flat = .8; face = q.yaw + Math.PI - .5; /* 脸朝着镜头蜷下来，看得见它困了 */ if (at1('a', .4)) { A.cloth(); say('就睡一小会儿……', 2.4); } }
  else if (k === 'dawn') { if (at1('a', .1)) say('天亮了。……我还在这儿。', 3.4); }
  else if (at1('a', .1)) say('天亮了。', 2);
  let sp = 0; if (to && v) { const dx = to[0] - P.x, dz = to[1] - P.z, d = Math.hypot(dx, dz); if (d > .4) { sp = Math.min(v, d * 5); P.x += dx / d * sp * dt; P.z += dz / d * sp * dt; if (sp > 2) face = Math.atan2(-dx, -dz); const w = Math.floor(P.step / Math.PI); P.step += sp * dt * .62; if (Math.floor(P.step / Math.PI) !== w && sp > 3) A.step('wood'); } }
  P.speed = lerp(P.speed, sp, e(10)); P.vy = 0; if (S.zone === 'room') P.f = lerp(P.f, k === 'crate' ? ground(P.x, P.z, P.f + 1) : c.end ? 0 : P.f, e(8)); P.flat = lerp(P.flat, flat, e(4)); P.h = lerp(P.h, EYE - 1.8 * flat, e(5)); P.y = P.f + P.h;
  if (tp) { if (face != null) P.by += angle(face - P.by) * e(6); if (look != null) P.yaw += angle(look - P.yaw) * e(calm ? 30 : 2.6); if (look != null) P.pitch = lerp(P.pitch, .12, e(2)); }
  else { const g = look ?? face; if (g != null) P.yaw += angle(g - P.yaw) * e(calm ? 30 : 3); P.by = P.yaw; }
  if (t > hold && !q.go) { q.go = 1; nod(() => { S.fin = null; q.fn(); }, () => S.fin === q); }
}
function finale(text, scene, pre, after) {
  const dark = document.body.classList.contains('shut'); /* 已经慢慢合上眼了（nod），就不再多黑一秒 */ S.fin = null; S.mode = 'end'; S.ending = text; A.rain(0); A.win(); document.body.classList.add('shut'); $('cardH').textContent = $('cardP').textContent = '';
  const E = $('end'), show = () => { E.classList.remove('bare', 'late'); scene(World.ham); ending(); $('back').hidden = S.endK !== 'door' && !S.last || !get(SAVE)?.day; E.classList.toggle('hold', !!after); E.hidden = false; document.body.classList.remove('shut'); if (after) { let n = 0; const s = S.ending; S.turn = () => { if (n++ || S.ending !== s || E.hidden) return; S.turn = null; document.body.classList.add('shut'); setTimeout(() => { if (S.ending !== s || E.hidden) return; E.classList.remove('hold'); E.classList.add('bare'); Reel.tape(after()); setTimeout(() => { if (!E.classList.contains('bare')) return; E.classList.add('late'); $('again').focus(); }, 8000); }, 900); }; const T = S.turn, p = $('endP').textContent; S.turn = null; setTimeout(() => S.ending === s && !n && (S.turn = T), 1500); /* 手还按着键的时候别翻过去 */ setTimeout(T, 3500 + 1000 * (Lang.read(p) || p.length * .14)); } else $('again').focus(); };
  setTimeout(() => { document.exitPointerLock?.(); $('hud').hidden = true; body.g.visible = false; person.hide(); torch.intensity = 0; beam.visible = false; World.setLamp(0); $('fear').style.opacity = 0; const l = pre?.(); if (!l?.length || !Reel.tape(l, () => { document.body.classList.add('shut'); setTimeout(show, 900); })) show(); }, dark ? 300 : 1300);
}
/* 最后一晚。粮攒够以后不直接出结局，先让人自己选。
   - 没有难度：她不会被吵醒，屋里没有吃的，也没有手机、起夜、水桶。考验前面都考过了，这一晚只剩“想不想”。
   - 天窗和门开着，配乐换回白天那首摇篮曲：不用写字，也听得出今晚不一样。门外的风画成一缕浅蓝的味道，带你走到门口。
   - 还剩一点好感（trust ≥ 1），走近门口她就会醒（先是床响一下，再过几秒才醒，见 nearDoor）。门槛故意放低：夜里被抓会扣好感，要是定高了，很多人会错过整个游戏最要紧的一幕。脚步声还是那个怕了好几晚的脚步声，这次她跪下，只把手摊在地上，不催、不拦、不追。
     一直躲着她、咬她的人，她不会醒。没有人留你，所以走也走得轻。
   - 不弹菜单，也不标哪个是“好结局”。磨蹭到天亮就算跟她走：没下决心离开的人，她早上会一起带上。
   - 从这一晚开始存档；两个结局都能“回到那天晚上”，想看另一边不用重攒几天。
   原型捷径：她走来的路线是固定的；只要手摊开了就一直等到天亮；爬上手心以后有 PERCH 秒可以反悔。 */
const WIND = { kind: 'wind', m: { position: new T.Vector3(122, 5, 154) }, zone: 'room', far: 420 };
function dusk() {
  if (S.last || S.mode !== 'play') return; found('full'); const n = S.day; if (S.phase === 'night') S.day++; S.last = true; S.bag = []; S.cargo = []; keepSave();
  blink(tr('第 {0} 天\n过冬的粮攒够了', n), tr('大箱子搬到门口去了。\n今晚不走，就来不及了。'), lastNight, 4400);
}
function lastNight() {
  Cast.reset(); Track.fade(.62); S.last = true; S.phase = 'night'; S.night = 0; S.nosyAt = 0; S.walk = null; S.ev = 'last'; S.deep = false; S.haul = []; S.guard = S.snack = S.baited = S.peed = S.sawDoor = false; S.stress = .1; S.pailT = S.stuck = S.stir = 0; S.sky = { t: 1e9, f: 0, on: false };
  reset(); World.setNight(true); setOwn('sleep'); own.soft = false; World.storm(false); $('top').hidden = true; Room.dish.visible = Room.guard.visible = false; Room.pail.show(false); Room.trip.set(4);
  for (const s of seeds) if (s.zone === 'room') World.scene.remove(s.m); seeds = seeds.filter(s => s.zone !== 'room');
  S.gap = 3; S.buzz = 1e9; doorV = 1; World.door(1); World.doorLight.intensity *= .55; /* 起夜时只亮几秒，亮一点有冲击；这里要待很久，太橙会把手和毛都染掉 */ pile(); drawSeeds(); later(2300, () => say('天窗开着。……门也开着。', 6));
}
const inCrate = () => { const c = Room.trip.crate; return S.last && P.f < 6 && Math.abs(P.x - c.x) < 12 && Math.abs(P.z - c.z) < 8.5; };
/* 箱子的事，仓鼠自己一句一句猜。散步时经过箱子就说；没散步的人，夜里看见箱子再说。第 3 天那句是整个故事的动机，所以傍晚还有一场戏兜底（见 evening），谁都不会漏 */
const PACK = { 2: ['笼子外面多了个大箱子。空的。', ''], 3: ['箱子里全是她的衣服。……她要走了？', '那以后，谁来喂我？……得快点攒。'], 4: ['大箱子合上了。……没几天了。', ''] };
const whoFeeds = () => worth(S.stash) < GOAL ? PACK[3][1] : '那以后，谁来喂我？'; // 手快的人这时已经攒满了，不用再催
const seesTrip = () => { const t = Room.trip, dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz), y = S.day === 4 ? 40 : 18; if (d > 130 || (-Math.sin(F()) * dx - Math.cos(F()) * dz) / d < .7) return false; for (let i = 1; i < 12; i++) { const k = i / 12; if (d * (1 - k) > 24 && Room.peak(P.x + dx * k, P.z + dz * k, 999) > lerp(P.f + 4, y, k)) return false; } return true; }; // 真的看得见才说
function packing() {
  if (sayT > 0 || S.last || S.squeeze || S.climb || S.hang || S.seen.has('pack' + S.day)) return; if (S.phase === 'day' ? own.st !== 'away' || !S.visitedDay || S.zone !== 'cage' || S.day < 6 : S.zone !== 'room' || own.st !== 'sleep' || S.night < 8 || !(S.day > 5 || seesTrip())) return;
  const l = PACK[S.day] || S.day > 5 && ['她把红圈往后挪了一天。……还来得及。', '']; if (!l || !once('pack' + S.day, l[0], 4.6)) return; if (l[1]) later(5000, function w() { if (vo() > 0) return later(300, w); say(whoFeeds(), 5); });
}
/* 走近门口：记下来过；处得好，她就醒了。分两步，不能一进范围她就下床：
   先是床响了一下，什么也没发生；还在附近待着、或者真的走进门口那片光里，她才醒。中间这几秒够人停下来，也够人退回去。 */
function nearDoor(dt) {
  if (P.z < 60 || Math.hypot(P.x - 122, P.z - 150) > 118) return; if (P.z > 112) S.sawDoor = true; { const c = Room.trip.crate, d = Math.hypot(P.x - c.x, P.z - c.z); if (own.st !== 'home' && sayT <= 0 && d < 34 && !once('crate', '小笼子。……里面铺的是我的木屑。', 4.6) && !once('newfeed', '旁边是我的粮袋。……新的，满满一袋。', 5) && d < 22) once('crate2', '……她是要带我一起走？', 5.5); }
  if (own.st !== 'sleep' || !S.trust || S.squeeze || S.fin && S.fin.k !== 'door') return;
  if (!S.stir) hear('him', .7, A.turn), say('床响了一下。', 3); S.stir += dt; if (S.stir > (P.z > 112 ? 2.2 : 4.5)) { setOwn('call'); own.stp = 0; sleeper.visible = false; hear('him', .8, A.rustle); say('……她醒了。', 3.4); }
}
function full(how = 'nest') { // 没走。她第二天出发，把你一起带上：误会在这里说破。去哪也只在这里说：回老家过冬。你一直想从家里逃出去，最后是被带回家。前面几天和“真的走了”都不提，仓鼠并不知道
  found('full'); const n = S.day + 1, saw = S.sawDoor;
  finale(() => [tr('第 {0} 天\n跟她一起走', n), [S.trips ? tr('出门 {0} 趟，被抓 {1} 次。', S.trips, S.caughtN) : '一次也没出过笼子。日子也能这么过。', how === 'palm' ? '那晚门开着。\n你爬回了她的手心。' : how === 'crate' ? '那晚门开着。\n你自己钻进了那只小笼子。' : saw ? '那晚门开着。\n你闻了闻外面的风，没有走。' : '那晚门开着。\n你没去看。', S.gifts.length ? '床头柜上那排吃的，\n她也一颗一颗包好带上了。' : '', S.hoard.length ? tr('你偷的{0}，她也放进来了。', names(S.hoard)) : '', '她要回老家过冬。\n小笼子里，木屑早就铺好了。\n她一直都打算带你一起回家。']], h => {
    World.setNight(false); World.flatten(); World.resetItems(); sleeper.visible = false; lid.rotation.z = 0; S.endK = 'full'; Room.dish.visible = false; const wide = innerWidth > innerHeight, c = Room.trip.crate; Room.trip.set(4); World.door(1); /* 第二天早上，在门口的小提笼里，马上出发。走廊那盏灯这时当晨光用，颜色在 reset 里还回去 */ World.doorLight.color.set(0xffe2b8); World.doorLight.position.set(104, 34, 140); World.doorLight.intensity = 3.6; World.setLamp(0); S.stage = { x: c.x - 3, y: 1.9, z: c.z + (wide ? .5 : 0), yaw: Math.PI / 2 + .12, cheeks: .35 }; Room.heap(S.stash.slice(0, 5), c.x + 4, 1.9, c.z - 3); Room.hoard(S.hoard, [[c.x - 6.5, 2.2, c.z + 5.6], [c.x + 5.5, 2.4, c.z + 5], [c.x - 8, 2.2, c.z - 4.5]]); cam.fov = wide ? 34 : 46; cam.updateProjectionMatrix(); }, album);
}
/* 出糗：糊在玻璃上、卡在坚果袋里、在她箱子里睡着。演一小段，然后接着往下过。游戏里没有会倒退的坏结局。
   本来都要“回到今天早上”，可是倒回去等于这一天白玩，比笑话本身重得多。现在只丢掉这一段剩下的时间：
   - 白天糊住 → 直接天黑（她今天就没来喂、没来摸）；夜里糊住 → 直接天亮，粮照样算。
   - 卡在袋子里、被寄去机场 → 直接第二天，嘴里的照被抓的规矩没收。窝里的不动，没收的摆在她床头，下一晚还能去拿，所以第二天有事可做。不扣好感：她在笑。
   S.gag 每帧管镜头、仓鼠、她和道具，见 view 里 S.gag 那几行。run(t)：摆位置；after(t)：仓鼠的姿势算完以后再压扁、吹圆；cam：镜头；off：收摊；end：几秒演完。then 里要有 blink：黑屏以后才能 unGag */
function skit(k, set, then) {
  if (S.mode !== 'play') return; if (S.stuff) gulp(true); later(0, () => found(k)); S.mode = 'gag'; A.rain(0); $('cardH').textContent = $('cardP').textContent = ''; document.body.classList.add('shut'); unsay(true);
  setTimeout(() => {
    $('hud').hidden = true; document.body.classList.add('gag'); S.wheel = S.plug = false; body.g.visible = false; person.hide(); torch.intensity = 0; beam.visible = false; World.setLamp(0); $('fear').style.opacity = 0; sleeper.visible = false; Room.nuts.back(); Room.sitter(false); S.stage = { x: 0, y: 1, z: 0, yaw: Math.PI, cheeks: .1, busy: 1 };
    const q = S.gag = { t: 0, then, ...set(innerWidth > innerHeight) }; q.did = {}; q.at = (n, t) => q.t >= t && !q.did[n] && (q.did[n] = true); document.body.classList.remove('shut');
  }, 1000);
}
/* 安检：第 3 晚箱子里铺满了衣服，钻进去就睡着了；早上她合上箱子，先寄去了机场（见 Room.trip.set、xray.js）。
   - 不提前暗示，坏事清单里也只写「???」。自己撞上才好笑。先看图，黑屏以后才出字：标题一出来就等于把笑话说破了。
   - 只有第 3 晚能碰上：第 2 晚箱子是空的，她一眼就看见你；第 4 天起合上了。所以退回来那天一定是第 4 天。
   - 代价和卡在坚果袋里一样。卡片上不放“明天会怎样”那句，前因后果已经够长了。 */
const inCase = () => Room.trip.on === 2 && S.phase === 'night' && P.f > 5 && P.f < 9 && Math.abs(P.x - Room.trip.x) < 21 && Math.abs(P.z - Room.trip.z) < 9.5;
function customs() {
  A.cloth(); skit('xray', () => { Xray.show(S.bag, k => A[k]()); return { end: Xray.end(S.bag.length), run() { }, cam() { }, off() { Xray.hide(); } }; }, () => {
    const lost = S.bag.length ? seize(S.day + 1) : tr('腮帮子里什么也没查出来。\n白跑一趟。'); S.guard = true; S.caughtN++;
    blink('安检没过，退回原笼', [tr('你在她的毛衣上睡着了。\n她合上箱子，先寄去了机场。'), lost, tr('天窗上压了一本书。')].join('\n'), () => { unGag(); startDay(S.day + 1, 'case'); }, 4600);
  });
}
// 机位压到地毯上往上拍：仓鼠在前面，她整个人（要看得见脸）在后面
const lowCam = (w, X, hz) => { cam.fov = w ? 50 : 58; cam.updateProjectionMatrix(); const x = X + (w ? -17 : 0); cam.position.set(x, 9, w ? hz + 60 : Math.min(hz + 84, 88)); /* 再往后就退进那摞书里了 */ cam.lookAt(x, w ? 35 : 20, hz - 40); };
const unGag = () => { const q = S.gag; if (!q) return; S.gag = null; q.off?.(); Hamster.g.scale.setScalar(1); $('hud').hidden = false; document.body.classList.remove('gag'); };
/* 跑轮：同一天甩飞过两次，第三次就抓得住了，可以跑得比以前都快；还不松手，才飞出来糊在笼子前面那块玻璃上。笼子有盖，飞不出去，所以是贴在里侧。
   不能和前两次一样，加速一下就没了：那样只像出了意外。所以中间多一段 S.hot（走着 6.5 秒，跑着 5 秒），一直看得见要出事：
   第二次甩飞说“下次抓紧点” → “抓住了！” → 整架轮子晃、吱嘎响、木屑往外飞、脚一下一下打滑 → “再不停，要飞出去了” → 飞。松手随时能停。
   要一眼看出它贴在玻璃上，而不是陷进垫料里：
   - 镜头贴着玻璃从外面拍，它占大半个画面；轮子还在后面转。
   - 四只毛茸茸的脚掌按在玻璃上（毛足鼠脚底全是短白毛，没有光着的粉色肉垫），嘴边一团哈气一收一放；往下滑的时候，每个脚趾拖出一道印子。
   - 滑到后脚碰着垫料就停，垫料的边露在它下面。 */
const PADS = [0, 1].map(f => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), e = (x, y, a, b, r = 0) => { for (const [k, l] of [[1.14, '#a58f8155'], [1, '#eadacb'], [.5, '#e9c6b8']]) { q.fillStyle = l; q.beginPath(); q.ellipse(x, y, a * k, b * k, r, 0, TAU); q.fill(); } q.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const t = i * 2.4, k = .2 + .75 * (i * .618 % 1), d = .22 + .14 * Math.sin(i * 7.1), at = m => [x + Math.cos(t + r) * a * m, y + Math.sin(t + r) * b * m]; q.strokeStyle = ['#fffaf2', '#f3e6d8', '#d8c4b4'][i % 3]; q.beginPath(); q.moveTo(...at(k)); q.lineTo(...at(k + d)); q.stroke(); } /* 压扁的短毛，从中间往外散 */ }; e(64, 82, 27, f ? 20 : 27); (f ? [[26, 44, -.5], [50, 26, -.15], [78, 26, .15], [102, 44, .5]] : [[18, 48, -.6], [40, 26, -.25], [64, 19, 0], [88, 26, .25], [110, 48, .6]]).forEach(([x, y, r]) => e(x, y, 9.5, 14, r)); return new T.CanvasTexture(c); });
const tight = () => S.flung > 1 && (own.st === 'away' || own.st === 'sleep') && !S.last && (S.phase === 'night' || S.visitedDay || S.day > 1 && !bedDay(S.day)); // 她正在跟前就照旧甩飞。第一天和换垫料那天，要等她来过才算
function rock() { // 整架轮子以底座为支点晃
  const w = World.spinG.parent, k = calm ? 0 : S.hot ** 1.5, a = k * .075 * Math.sin(S.t * 14), b = k * .055 * Math.sin(S.t * 10.3 + 1); w.rotation.set(b, 0, a); w.position.set(-30 - Math.sin(a) * 12.6, B + 12.6 * Math.cos(a), -13 + Math.sin(b) * 12.6);
}
function splat() {
  const night = S.phase === 'night'; skit('splat', wide => {
    const D = wide ? 20 : 23, zc = cz + CAGE.hd - 2.6, x0 = cx - 17.5, bed = soil.height(x0 - cx, CAGE.hd - 4), end = bed + 5.7, top = end + 5.4, C = [x0 - (wide ? 5 : 0), bed + (wide ? 6.2 : 2), zc + D], HIT = 1.5, G = [], sheet = (map, w, h, o = 1, n = 5) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, opacity: o, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = n; m.visible = false; World.scene.add(m); G.push(m); return m; }, paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };
    const pads = Hamster.feet.map(f => sheet(PADS[f.userData.f ? 1 : 0], f.userData.f ? 1.9 : 2.3, f.userData.f ? 1.9 : 2.3, .92, 8)), fog = sheet(paint(128, 128, q => { const g = q.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.55, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }), 1, 1, .6, 7);
    const streak = paint(64, 256, q => { const g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.15)'); g.addColorStop(.2, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = g; for (const x of [9, 23, 38, 52]) q.fillRect(x, (x * 7) % 23, 5, 256); }), trails = pads.map(() => sheet(streak, 1, 1, .36, 4)), smear = sheet(paint(128, 256, q => { for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(255,255,255,${.03 + Math.random() * .12})`; q.fillRect(8 + Math.random() * 108, Math.random() * 90, 1 + Math.random() * 6, 256); } q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0000'); g.addColorStop(.35, '#000'); g.addColorStop(.7, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(0, 0, 128, 256); }), 1, 1, .6, 3), shine = sheet(paint(256, 256, q => { q.rotate(.5); q.fillStyle = 'rgba(255,255,255,.055)'; q.fillRect(150, -160, 44, 520); q.fillRect(208, -160, 12, 520); }), 34, 20, 1, 9);
    if (night) G.forEach(m => pads.includes(m) ? m.material.color.setRGB(.42, .4, .52) : m.material.color.setScalar(.7)); // 这些贴片不吃光，夜里得自己压暗
    let sq = 0, sv = 0, y = top; const from = pads.map(() => null), v = new T.Vector3();
    return { end: 6.4,
      run(t, dt) {
        const s = S.stage, k = clamp((t - .75) / (HIT - .75), 0, 1), hit = t > HIT; World.spinG.rotation.z -= dt * 9 * Math.exp(-t * .35); if (this.at('go', .7)) { A.whoosh(); A.squeak(1, 1.3); } if (this.at('hit', HIT)) { A.soft(); A.knock(); A.squeeze(); sq = .6; sv = 9; }
        const u = Math.max(0, (t - HIT - 1) / .75), n = Math.floor(u), lim = top - end, drop = Math.min(lim, 1.25 * (n + ez((u - n) * 2.4))); y = top - (hit ? drop : 0); if (hit && drop < lim - .3 && u > 0 && this.at('s' + n, 0)) A.squeak(.5, .25 + (n % 3) * .2); this.drop = hit ? drop : 0;
        Object.assign(s, { x: lerp(cx - 30, x0, k), y: lerp(B + 6, y - 5.4, k) + Math.sin(k * Math.PI) * 9, z: lerp(cz - 13, zc, k ** 1.5), yaw: Math.PI, rear: 1, reach: 0, cheeks: hit ? 1.3 : .3, strain: hit && t < HIT + 1.3 ? 1 : 0, dizzy: hit && t > HIT + 1.3 && t < HIT + 4 ? .6 : 0, warp: !hit && k < .02, shut: 0, busy: 1, pin: hit ? (d, f) => ({ x: d * (f ? 4.5 : 3.5), y: f ? 6.5 : 1.5, z: 5.2, a: Math.PI / 2, w: 1, ry: 0 }) : undefined });
        sv += ((hit ? 1 : 0) - sq) * 260 * dt - sv * 13 * dt; sq += sv * dt;
      },
      after(t) {
        const g = Hamster.g, k = clamp((t - .75) / (HIT - .75), 0, 1), hit = t > HIT; G.forEach(m => m.visible = hit); if (!hit) { g.visible = k > 0; g.rotation.z = (1 - k) * 12; return; }
        g.scale.set(1 + .22 * sq, 1 + .06 * sq, Math.max(.2, 1 - .68 * sq)); g.position.z = zc + 2 - 5.1 * g.scale.z; g.rotation.z = -.13 + Math.sin(y * 1.7) * .05; g.updateMatrixWorld(true); const zg = zc + 2.4, d = this.drop, br = calm ? .5 : .5 + .5 * Math.sin(t * 2.6);
        Hamster.feet.forEach((f, i) => { f.getWorldPosition(v); const p = pads[i], fr = f.userData.f; p.position.set(v.x, v.y + (fr ? -.1 : .1), zg); p.rotation.z = g.rotation.z - f.userData.s * (fr ? .3 : .5) * -1; const set = clamp((t - HIT - .16) / .12, 0, 1); p.visible = set > 0; p.scale.setScalar(1.25 - .25 * set); /* 爪子要先按到玻璃上 */ if (t > HIT + .5) from[i] ||= p.position.y; const h = Math.max(.01, (from[i] || p.position.y) - p.position.y), q = trails[i]; q.visible = h > .3; q.scale.set(1.5, h, 1); q.position.set(v.x, p.position.y + .75 + h / 2, zg); });
        Hamster.mouth(v, .4, -.4); fog.position.set(v.x, v.y - .5, zg); fog.scale.setScalar(2.2 + 1.5 * br); fog.material.opacity = .2 + .4 * br; smear.visible = d > .4; smear.scale.set(9.5, d + 2.5, 1); smear.position.set(x0, y + 2.6 + d / 2, zg); shine.position.set(C[0], C[1], zg);
      },
      cam(w, t) { const s = t > HIT && !calm ? Math.exp(-(t - HIT) * 9) * .5 : 0; cam.fov = w ? 44 : 62; cam.updateProjectionMatrix(); cam.position.set(C[0] + rnd(-s, s), C[1] + rnd(-s, s), C[2]); cam.lookAt(cam.position.x, cam.position.y, C[2] - 40); Post.mix.uniforms.rng.value.set(26, 95); },
      off() { G.forEach(m => { World.scene.remove(m); if (!PADS.includes(m.material.map)) m.material.map.dispose(); m.material.dispose(); }); } };
  }, () => {
    if (night) { if (S.bag.length) store(); return tally('糊到了天亮', '她起床以后，拿湿巾擦了很久。'); }
    const l = moved(); blink('糊了一下午', [tr('她回来以后，拿湿巾擦了很久。'), l.length && tr('她把{0}摆回了原位。', thing(l))].filter(Boolean).join('\n'), () => { unGag(); restore(l); S.day === 3 && !S.pk ? evening() : startNight(); }, 3200); // 白天搬过东西的话，她人都站到笼子前了，不会看不见
  });
}
/* 坚果袋：和别处一样往腮帮子里塞，不是当场吃（仓鼠不会站在粮堆里吃，会先全塞进嘴里带走）。
   外面三颗正好一嘴，里面还有两颗，本来该跑两趟（见 chewable 上面那段）。一口气全塞进嘴，脸就比自己咬的洞还宽，出不去。
   出事得是自己贪，所以一路都有话：满了 → 脸快和洞口一样宽了 → 按钮上写着会出不去 → 真卡住了，还能吐一样再走。
   卡住以后按住“死也不吐”，就在里面待到早上。反过来也一样：脸太大，从外面也钻不进来。 */
const PLUG = 10, inBag = () => S.zone === 'room' && S.nut.open && !S.nut.clip && P.f < 5 && P.x > 11 && P.x < 36 && Math.abs(P.z - Room.nuts.z) < 10;
function plugged(ox) { // 洞口：身子能过，塞满的脸过不去
  if (S.cheeks < PLUG || !S.nut.open || S.nut.clip || P.f > 5 || P.x > 36 || Math.abs(P.z - Room.nuts.z) > 10) { S.plug = false; return; }
  if (ox >= 12.4) { if (P.x < 12.4) { P.x = 12.4; if (!S.plug) { S.plug = true; Hamster.bump(4); A.rustle(); if (!calm) P.shake = Math.max(P.shake, .15); say('脸卡在洞口了。……吐一颗就能走。', 5); } } }
  else if (P.x > 5) { P.x = Math.min(P.x, Math.max(5, ox)); once('bagBig', '脸比洞口还宽，钻不进去。', 4); }
}
function feast() {
  A.rustle(); skit('ball', wide => {
    const X = -8, Z = -30, hx = X + (wide ? 12 : 9), bx = hx + 1, HIT = 2.05, g = Room.nuts.g, m4 = new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)); Room.nuts.set(1, true, false); let sq = 0, sv = 0; S.nut.open = true;
    /* 先从袋子外面看它一眼：脸正好堵住整个洞。玩的时候镜头在背后，看不见这张脸。T0 秒以后切到早上 */
    const T0 = 2.7; Room.nuts.back(); World.setNight(true); person.visible = false;
    return { end: T0 + 4.9,
      run(t, dt) {
        if (t < T0) { Room.nuts.cut(false); Room.nuts.tick(dt); const w = calm ? 0 : Math.sin(t * 15) * Math.max(0, Math.sin(t * 3.4)); if (this.at('p1', .35) || this.at('p2', 1.9)) { A.squeeze(); Hamster.bump(4); } if (this.at('p3', 1.2)) A.squeak(.6, .5); Object.assign(S.stage, { x: 13.4 - .5 * Math.max(0, Math.sin(t * 3.4)), y: .7, z: 129 + w * .22, yaw: Math.PI / 2, cheeks: 2.3, rear: 0, strain: 1, dizzy: 0, warp: t < .1 }); return; }
        if (this.at('cut', T0)) { World.setNight(false); S.stage.strain = 0; g.visible = true; S.stage.warp = true; } t -= T0;
        const shk = calm ? 0 : Math.sin(t * 24) * (t > .7 && t < 1.7 ? 1 : 0), p = PO.kneel({ x: X - 7, z: Z, ry: .22, hy: 21, p0: .1, p1: .16 }); person.visible = true; person.set(p); head.mood(t < HIT ? 'worry' : t < HIT + 1.7 ? 'surprise' : 'smirk'); person.look(hx, t < HIT ? 30 : 5, Z + 40);
        const by = 36 + shk * 1.1 + ez(t / .6) * 3; g.visible = true; g.quaternion.setFromRotationMatrix(m4); g.rotateY(shk * .03); g.position.set(bx, by, Z + 29); putHand(hand2, bx - 1, by + 17, Z + 28, dirV(.3, .1, 1), dirV(.2, -1, 0), 1.1); person.reach(0, 1); person.solve(dt); Room.nuts.tick(dt);
        if (this.at('r1', T0 + .75) || this.at('r2', T0 + 1.25)) A.rustle(); if (this.at('hit', T0 + HIT)) { A.thud(1); A.soft(); sv = 9; Hamster.bump(6); }
        const f = clamp((t - HIT + .3) / .3, 0, 1), b = t > HIT ? Math.abs(Math.sin((t - HIT) * 7.5)) * 3.2 * Math.exp(-(t - HIT) * 3.4) : 0; Object.assign(S.stage, { x: hx, y: lerp(by - 13, 1.2, f * f) + b, z: Z + 30 + 11 * ez((t - HIT + .3) / .9), yaw: Math.PI - .12, cheeks: 2.5, dizzy: 0, rear: 0, warp: t < .1 }); sv += -sq * 190 * dt - sv * 7 * dt; sq += sv * dt;
      },
      after(t) { const m = Hamster.g; if (t < T0) { m.visible = true; return; } t -= T0; m.scale.set(1.25 + sq * .22, 1.25 - sq * .3, 1.25 + sq * .2); m.visible = t > HIT - .32; m.rotation.z = t > HIT ? Math.sin((t - HIT) * 5) * .3 * Math.exp(-(t - HIT) * 1.3) : .5; },
      cam(w, t) { if (t < T0) { cam.fov = w ? 34 : 52; cam.updateProjectionMatrix(); cam.position.set(-16, 6, 129 + (w ? 6 : 0)); cam.lookAt(12, 4.4, 129); return; } lowCam(w, X, Z + 41); },
      off() { Hamster.g.visible = true; Room.nuts.back(); } };
  }, () => { const lost = seize(S.day + 1); S.guard = true; S.caughtN++; blink('从袋子里倒出来了', [lost, tr('她夹好了袋子，又在天窗上压了一本书。')].filter(Boolean).join('\n') + hook(), () => { unGag(); startDay(S.day + 1, 'bag'); }, 4200); });
}
/* 手机：在她手机上踩来踩去，照片和一串「啊」发进了班级群。照片是真的拍的：用你现在这身毛、这张脸，从后面、开着闪光灯。
   倒霉的是她，不是仓鼠，所以游戏照常往下走：
   - 夜里那半：右上角滑出她的手机，同学一条一条回。每条都让手机震一下，她就离醒更近一点。想看完热闹，得担着被抓的险。
   - 第二天那半：她解释、没人信、被老师叫走。这是她的坏结局。以后手机都扣着放，不能再来一次。 */
const onPhone = () => S.zone === 'room' && P.f > 46 && P.f < 50 && Math.abs(P.x - 41) < 5 && Math.abs(P.z + 147) < 8.5;
const CHAT = [['me', '啊啊啊啊啊啊啊啊啊啊啊', .7], ['pic', '', 1.1], ['', '？？？', 1.5], ['', '屁股', 1.1], ['', '谁的屁股？', 1], ['', '保存了', 1.3], ['', '设成头像了', 1.2]], CHAT2 = [['small', '早上 7:20', 1], ['me', '不是我！！是仓鼠！！', .9], ['', '哦', 1.5], ['t', '老师：下课来一趟办公室。', 1.6]];
const Group = {
  q: null, pic: null,
  open(l, each, end) { const L = $('chatL'); L.innerHTML = ''; if (l !== CHAT) { if (this.pic) L.append(this.pic); CHAT.slice(2).forEach(m => this.add(m)); } /* 第二天接着昨晚的往下看。中途刷新过页面，照片就没了 */ $('chatT').textContent = tr('三班（41）'); this.q = { l, i: 0, t: 0, each, end }; $('chat').hidden = false; $('chat').classList.remove('off'); },
  add([c, s]) { let e; if (c === 'pic') e = this.pic; else { e = document.createElement(c === 'small' ? 'small' : 'p'); if (c && c !== 'small') e.className = c; e.textContent = tr(s); } $('chatL').append(e); return e; },
  tick(dt) { const q = this.q; if (!q) return; if (S.mode !== 'play') { if (S.mode !== 'pause') this.shut(); return; } q.t += dt; const m = q.l[q.i]; if (m) { if (q.t < m[2]) return; q.t = 0; q.i++; const e = this.add(m); if (!calm) e.animate([{ transform: 'translateY(14px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' }); q.each(m, q.i); } else if (q.t > 3) { this.q = null; $('chat').classList.add('off'); setTimeout(() => { if (!this.q) $('chat').hidden = true; }, 420); q.end?.(); } },
  shut() { if (this.q && this.q.l !== CHAT && this.q.i < CHAT2.length) S.seen.delete('told'); /* 没看到最后就被打断（她过来换垫料了），等会儿再放一遍 */ this.q = null; $('chat').hidden = true; }
};
function stomp() {
  S.seen.add('sent'); Group.pic = document.createElement('canvas'); Group.pic.width = 480; Group.pic.height = 360; Room.phone(true); Hamster.bump(3);
  Group.open(CHAT, ([c]) => {
    if (c === 'pic') { S.snap = Group.pic; A.shutter(); if (!calm) $('flash').animate([{ opacity: 0 }, { opacity: .5 }, { opacity: 0 }], 260); found('group'); return; } A.pop(); if (c === 'me') return say('踩到什么了？……字自己跑出去了。', 4);
    hear('phone', .5, A.buzz, [41, 48, -147]); if (own.st === 'sleep' && S.phase === 'night') { S.wake = Math.min(100, S.wake + 15); if (S.wake >= 100) rouse(); }
  }, () => Room.phone(false));
}
// 拍那一张：同一帧里先从后面画一遍，抄下来，再照常画给玩家看。拍糊、拍歪、曝光过头：是不小心按到的
function snapshot() {
  const to = S.snap, lamp = World.env.lamp, vis = Hamster.g.visible; S.snap = null; Hamster.mode('full'); Hamster.tick(.001, { x: 41, y: 48.1, z: -147, yaw: .25, cheeks: Math.max(.3, face(S.cheeks)), speed: 0, step: 0, busy: 1, warp: true }); World.setLamp(.9); World.seeThru.uHC.value.w = 0;
  cam.fov = 2 * Math.atan(.565 / Math.min(1.33, cam.aspect)) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.position.set(44.4, 51.4, -135.5); cam.lookAt(41, 50.6, -147); cam.updateMatrixWorld(); light(); draw();
  const s = Math.max(480 / cv.width, 360 / cv.height), w = 480 / s, h = 360 / s, q = to.getContext('2d'); q.save(); q.translate(240, 180); q.rotate(-.12); q.scale(1.16, 1.16); q.drawImage(cv, (cv.width - w) / 2, (cv.height - h) / 2, w, h, -240, -180, 480, 360); q.restore(); q.globalCompositeOperation = 'screen'; const f = q.createRadialGradient(240, 190, 20, 240, 190, 300); f.addColorStop(0, 'rgba(255,250,235,.42)'); f.addColorStop(1, 'rgba(255,250,235,0)'); q.fillStyle = f; q.fillRect(0, 0, 480, 360);
  World.setLamp(lamp); P.warp = true; Hamster.g.visible = vis;
}
function groupNews() { // 第二天下午她回来：群里后来怎么样了
  if (!S.seen.has('sent') || S.seen.has('told') || S.t < 6 || sayT > 0 || S.phase !== 'day' || own.st !== 'away' && own.st !== 'life') return; S.seen.add('told'); Room.phoneDown(true);
  Group.open(CHAT2, ([c]) => { A.pop(); if (c === 't') { A.ring(.5); pinUp(tr('达成坏结局（她的）')); } }, () => S.phase === 'day' && say('她从办公室回来了。……盯着我看。', 5));
}
function win() { // 真的走了。不清存档：平时几分钟就能碰上，碰一次就把攒了几天的粮全抹掉，太亏
  found('door'); const last = S.last, met = last && own.st === 'call';
  finale(() => [tr('第 {0} 夜\n真的走了', S.day), last ? [met ? '她没有追出来。\n两只手还摊在地上，等着。' : '她翻了个身，没有醒。', '腮帮子塞得满满的，够吃一个冬天。', S.gifts.length || S.trust >= 3 ? '窝里留了一颗，是给她的。' : '窝里一颗也没剩。', S.hoard.length ? tr('她的{0}，还藏在窝里。', names(S.hoard)) : '', '门口的小笼子铺好了木屑，空着。'] : [S.bag.length ? tr('腮帮子里带着{0}。', names(S.bag)) : '什么也没带。', S.stash.length ? '窝里那堆粮，就留给她了。' : '', S.trust >= 2 ? '早上她会先看见空笼子，再看见地上的木屑。' : '', '冬天还很长。']], h => {
    const wide = innerWidth > innerHeight; S.endK = 'door'; sleeper.visible = !met;
    if (last) { // 从走廊往回看：你站在门槛上回头，她跪在屋里
      S.stage = { x: wide ? 124 : 118, y: 0, z: 172, yaw: wide ? .1 : 0, cheeks: 1 }; World.doorLight.position.set(108, 52, 168); cam.fov = wide ? 36 : 54; cam.updateProjectionMatrix();
      if (met) { const q = { x: wide ? 114 : 120, z: VRM.on ? 80 : 88, ry: .06, d: VRM.on ? 46 : 38 }; person.visible = true; person.set(PO.kneel({ ...q, hy: 22, p0: .3, p1: .4 })); head.mood('tender', true); cup(q.x + Math.sin(q.ry) * q.d, 3.1, q.z + Math.cos(q.ry) * q.d, q.ry - Math.PI, 5.4); hand.curl(.24); hand2.curl(.24); person.reach(1, 1); person.look(S.stage.x, 5, S.stage.z); for (let i = 0; i < 40; i++) person.solve(1 / 30); }
      return;
    }
    S.stage = { x: wide ? 109 : 122, y: 0, z: 138, yaw: wide ? .35 : 0, cheeks: face(S.cheeks), rear: 1, busy: 1 }; World.doorLight.position.set(S.stage.x + 6, 13, 119); cam.fov = wide ? 42 : 62; cam.updateProjectionMatrix(); }, null, Reel.clips.length || S.seen.has('reel') ? nobody : null); // 没看过那些录像的人，不知道是谁在看，就停在原来那一幕
}

// ---------- 可互动的东西：同一时刻只提示一个 ----------
const near = (x, z, r) => { const dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz); return d < r && (d < 3 || (-Math.sin(F()) * -dx - Math.cos(F()) * -dz) / d > .1); };
const sips = () => S.zone === 'cage' && (near(cx - 43, cz + 1, 11) || Math.hypot(P.x - cx + 43, P.z - cz - 1) < 7.5) ? Math.hypot(P.x - cx + 41, P.z - cz - 1) : 99; // 离水嘴多近。贴到跟前就不挑朝向
const onSoil = () => S.zone === 'cage' && P.f - soil.height(P.x - cx, P.z - cz) < 1.2 && !inBox(L(...FIX.bath), P.x, P.z);
function nearItem() { let b = null, bd = 4.2 /* 走得快了，按 E 的同时往后退，一帧就退出去将近一厘米，得留出来 */; if (onSoil() && !inNest()) for (const t of ITEMS) { const dx = clamp(P.x - cx, t.x - t.hx, t.x + t.hx) - (P.x - cx), dz = clamp(P.z - cz, t.z - t.hz, t.z + t.hz) - (P.z - cz), d = Math.hypot(dx, dz); if (d < bd && (-Math.sin(F()) * dx - Math.cos(F()) * dz) > d * .35) { bd = d; b = t; } } return b; }
/* 什么时候要按键：走过去只会发生一件事的（钻、爬、上下跑轮、喝水、蹭手、回窝吐粮），走过去就行，也可以按 E；
   要取舍的（吃的占腮帮子）、会出声的（顶天窗、拖家具）、回不了头的（睡觉、出门缝），只能按 E。
   为什么走过去还不够：第三人称的方向是相对镜头的，要让身子正好对着水嘴、手心走上去很难。按 E 就自己转身走过去（go），不用对准。
   往上爬、往外钻用空格，和跳是一个意思。walkTo 的 fn 就是按了 E 做什么；E 已经有别的用处时，它退成旁边一行走过去的提示 */
const walkTo = (id, label, fn, k = 'W') => ({ id, key: k, label: document.body.classList.contains('touch') ? tr('往前走，{0}', tr(label)) : label, off: true, fn, name: label });
const spaceKey = () => tr('空格'), goTo = (x, z, r, fn) => { S.go = { x, z, r, fn, t: 0 }; };
const find = () => { let a = find1(); const t = a?.extra ? null : ferryTip(); /* 站在小车边上，不管手头有没有别的事，都提一句 Q */ if (t) a = a ? { ...a, extra: t } : t; return a && a.off && a.fn ? { id: a.id, label: a.name, fn: a.fn, extra: a.extra } : a; };
function find1() { // 面前有爬得上去的东西，就在原有提示旁边加一条
  if (own.st === 'shell') return own.t > .66 && !own.f.done ? { id: 'shell', label: '狂按！撞开它！', off: true, key: 'E', shell: true } : null;
  if (S.climb || S.daze || S.fling || S.fly) return null; if (S.ride) return S.ride.st === 'go' ? { id: 'leap', key: spaceKey(), label: '跳下车', off: true } : null; if (S.cup) return S.cup.st === 'on' ? { id: 'uncup', label: '钻出来', fn: cupOut } : null; if (S.wind) return { id: 'wind', label: '松手就冲', drag: true, extra: { id: 'board', key: spaceKey(), label: '跳上车', off: true } }; if (S.den) return BUSY.includes(own.st) || S.seen.has('denOut') ? null : { id: 'out', label: '往外走就出来', off: true }; // 自己出来过一次，就不再提示
  const den = S.zone === 'room' && !S.hang && !S.squeeze && !BUSY.includes(own.st) && denAt(), up = ['warn', 'sweep', 'pee', 'hunt'].includes(own.st) && !own.out, cp = up && cupAt(); if (cp) return cp; if (den && up) return den; // 她醒了的时候，能躲的地方排在吃的前面
  if (up && S.zone === 'room' && !hidden() && (onSoft() || noted()) && P.flat < .5 && !S.hang) return { id: 'lay', key: 'C', label: onSoft() ? '趴平，装成一团毛' : '趴平，装成便利贴', off: true };
  const a = find0(); if (den && (den.l < 8 || !(S.ahead || S.cloth))) return a && !a.extra ? { ...a, extra: den } : a || den; if (!(S.ahead || S.cloth) && !a) return cliff(); if (!(S.ahead || S.cloth) || S.drag || S.wheel || S.squeeze || S.hang || S.sip || S.roll > 0 || BUSY.includes(own.st) || a?.extra) return a;
  const c = walkTo('climb', S.ahead ? '爬上去' : '抓着往上爬', null, spaceKey()); return a ? { ...a, extra: c } : c;
}
const denAt = () => { let best = null, bd = 16; for (const d of Room.dens) d.ends.forEach((n, i) => { const p = d.cv.getPointAt(i), t = d.cv.getTangentAt(i).multiplyScalar(i ? -1 : 1), dx = p.x + t.x * 2 - P.x, dz = p.z + t.z * 2 - P.z, l = Math.hypot(dx, dz); if (l < bd && Math.abs(P.f - d.y) < 4.5 && (l < 2.5 || (-Math.sin(F()) * dx - Math.cos(F()) * dz) / l > .5)) { bd = l; best = { ...walkTo('den' + n + i, tr('钻进{0}', tr(n)), () => goTo(p.x + t.x * 3, p.z + t.z * 3, 1.6, () => enterDen(d, i))), l }; bd = l; } }); return best; };
// 正对着口子往里走，就钻进去了；斜着路过、贴着边走不算
const denIn = (nx, nz) => { for (const d of Room.dens) for (let i = 0; i < d.ends.length; i++) { const p = d.cv.getPointAt(i), t = d.cv.getTangentAt(i).multiplyScalar(i ? -1 : 1), dx = p.x + t.x * 2 - P.x, dz = p.z + t.z * 2 - P.z, a = dx * t.x + dz * t.z; if (a > -3 && a < 6.5 && Math.abs(dx * t.z - dz * t.x) < 4.5 && Math.abs(P.f - d.y) < 4.5 && nx * t.x + nz * t.z > .72) return { d, i }; } return null; };
/* 躲进去：身子转过来，脸朝口子外面，像躲在箱子里往外看。
   往外走就出来。裤子是通的，往里走能从另一头钻出去。 */
function enterDen(d, i) { const L = d.L; S.den = { d, s: i ? L - d.inn : d.inn, i, t: 0, push: 0, x: P.x, z: P.z, f: P.f }; P.air = false; P.vy = P.buf = 0; S.ahead = S.cloth = null; A.cloth(); if (!calm) P.shake = .06;
  once('den' + d.name, d.name === '拖鞋' ? '躲在仓鼠拖鞋里。她分不清哪只是真的。' : d.name === '袜子' ? '刚好装得下一个我。' : '又黑又暖。光照不进来，还能往里走。', 5); }
function leaveDen(now) { const q = S.den; if (!q) return; const { d } = q, i = d.ends.length > 1 && q.s > d.L / 2 ? 1 : 0, p = d.cv.getPointAt(i), t = d.cv.getTangentAt(i).multiplyScalar(i ? 1 : -1); S.den = null; q.o = null; if (now) q.t = 1; else S.seen.add('denOut');
  P.x = p.x + t.x * 5; P.z = p.z + t.z * 5; P.f = Math.max(onRug() ? 1 : 0, Room.top(P.x, P.z, d.y + 1, 2)); P.vy = 0; lastX = P.x; lastZ = P.z; P.warp = false; A.cloth(); }
/* 喝水：凑到水嘴前，前爪捧住，一下一下地舔。朝着水嘴走或者按 E 就喝，一直按着就一直喝；松手喝完这两口，抹把脸；往别处走就停。
   水嘴高度是固定的，垫料可能被玩家刨低或堆高，所以身子抬多高要看脚下 */
function sipping(dt, m, vx) {
  const q = S.sip, k = Math.min(1, dt * 7), tp = third(); q.t += dt; P.speed = 0; P.x = lerp(P.x, cx - 38.05, k); P.z = lerp(P.z, cz + 1, k); P.f = lerp(P.f, ground(P.x, P.z, P.f + 2), k); P.h = lerp(P.h, EYE, k); P.y = P.f + P.h + (calm || q.t < .45 ? 0 : Math.sin(q.t * 40) * .035);
  if (tp) P.by += angle(Math.PI / 2 - P.by) * k; else { P.by = Math.PI / 2; if (q.t < .6) { P.yaw += angle(Math.PI / 2 - P.yaw) * k; P.pitch = lerp(P.pitch, .06, k); } }
  S.stress = Math.max(0, S.stress - dt * .035); if (q.t > .45 && (q.l -= dt) < 0) { q.l = .157; A.lick(); } if (q.t > .9 && (q.g -= dt) < 0) { q.g = 1.05; A.gulp(); World.glug(); once('drink', '咕噜。铁味的水。'); }
  const on = m > .3 && vx < -.3 || key.KeyE || key.act; if (m > .3 && !on && q.t > .4 || q.t > 1.9 && !on || own.st === 'visit' && own.palm) { S.sip = null; if (m < .3) Hamster.force('wash'); }
}
function denning(dt, vx, vz) {
  const q = S.den, d = q.d, k = ez(q.t / .5), two = d.ends.length > 1; q.t += dt; P.flat = lerp(P.flat, 0, Math.min(1, dt * 9)); S.lay = false; P.vy = 0;
  let t = d.cv.getTangentAt(q.s / d.L); const go = vx * t.x + vz * t.z, v = q.t > .5 && Math.abs(go) > .25 ? 18 * Math.sign(go) * (1 - load() * .045) : 0, lo = d.inn, hi = two ? d.L - d.inn : d.inn, s0 = q.s;
  q.s = clamp(q.s + v * dt, lo, hi); const out = v < 0 && q.s <= lo || v > 0 && two && q.s >= hi; q.push = out ? q.push + dt : 0; if (q.push > .12) return leaveDen();
  const real = Math.abs(q.s - s0) / dt, p = d.cv.getPointAt(q.s / d.L); t = d.cv.getTangentAt(q.s / d.L); const was = Math.floor(P.step / Math.PI); P.speed = lerp(P.speed, real, Math.min(1, dt * 12)); P.step += real * dt * .62; if (Math.floor(P.step / Math.PI) !== was && real > 3) A.step('cloth');
  P.x = lerp(q.x, p.x, k); P.z = lerp(q.z, p.z, k); P.f = lerp(q.f, d.y, k); P.h = lerp(P.h, 2.9, Math.min(1, dt * 7)); P.y = P.f + P.h;
  const s = q.i ? 1 : -1, face = Math.atan2(-t.x * s, -t.z * s); if (q.t < .75) { const e = Math.min(1, dt * 9); if (!third()) { P.yaw += angle(face - P.yaw) * e; P.pitch = lerp(P.pitch, 0, e); } }
  const by = real > 3 ? Math.atan2(-t.x * Math.sign(v), -t.z * Math.sign(v)) : face; if (real > 3) q.i = v > 0 ? 1 : 0; P.by += angle((third() ? by : P.yaw) - P.by) * Math.min(1, dt * 8);
}
// 布上的包跟着身体走；手电照上来的时候，布会透光
let lumpK = 0, glowK = 0, lumpD = null; const lv = new T.Vector3();
function lump(dt) {
  const q = S.den; if (q && q.d !== lumpD) { lumpD?.lumps.forEach(u => u.uLp.value.z = 0); lumpD = q.d; lumpK = 0; } if (!lumpD) return;
  lumpK = lerp(lumpK, q ? 1 : 0, Math.min(1, dt * (q ? 9 : 7))); let g = 0; if (q && torch.intensity > 0) { const p = torch.target.position, d = torch.position.distanceTo(p); g = clamp(1.5 - Math.hypot(p.x - P.x, p.z - P.z) / (d * .19 * torch.angle / .2 + 4), 0, 1); } glowK = lerp(glowK, g, Math.min(1, dt * 12));
  const t = lumpD.cv.getTangentAt(clamp((q ? q.s : lumpD.s || 0) / lumpD.L, 0, 1)); if (q) lumpD.s = q.s; else if (lumpK < .01) lumpK = 0;
  if (q) { lv.set(P.x, 0, P.z); lumpD.o.worldToLocal(lv); lumpD.lx = lv.x; lumpD.lz = lv.z; } lv.copy(t).transformDirection(lumpD.o.matrixWorld.clone().invert());
  for (const u of lumpD.lumps) { u.uLp.value.set(lumpD.lx, lumpD.lz, lumpK, (lumpD.fat || 6.5) + (calm ? 0 : Math.sin(performance.now() / 260) * .08)); u.uLd.value.set(lv.x, lv.z).normalize(); u.uLg.value = glowK; u.uLs.value = lumpD.side || 3.7; }
}
function find0() {
  if (S.fin || S.squeeze || S.hang || S.sip || S.stuff || S.roll > 0 || own.st === 'visit' && own.pat && !own.gave || BUSY.includes(own.st)) return null;
  if (S.drag) return { id: 'drag', label: tr('拖着{0}', tr(S.drag.name)), drag: S.drag };
  if (S.tow) return { id: 'tow', label: tr('拖着{0}', tr(S.tow.q.name)), drag: true };
  if (S.wheel) return null;
  if (own.st === 'visit' && !own.pat && !own.leave && own.t > ready() && own.f.of && near(own.f.of.p.x, own.f.of.p.z, 12)) return S.stress > .65 ? { id: 'pat', label: '蹭蹭手指', hold: .5, fn: pat } : walkTo('pat', '蹭蹭手指', () => { const h = own.f.of.p; goTo(h.x, h.z, 7, () => own.st === 'visit' && !own.pat && !own.leave && pat()); }); // 太紧张会咬人，还会掉好感：不能因为走路蹭到就算，得自己按
  if (own.st === 'visit' && S.gv) return null;
  if (own.st === 'visit' && own.palm && !own.leave && own.t > own.palm + .7 && Math.hypot(P.x - cx - 25, P.z - cz - 8) < 13) { const w = walkTo('palm', '爬上手心', () => { own.let = true; goTo(cx + 25, cz + 8, 5.5, () => own.st === 'visit' && own.palm && !S.gv && board()); }), k = !S.giveDay && giftOf(); return k ? { id: 'give', label: tr('分给她：{0}', tr(FOOD[k].n)), fn: give, extra: w } : w; }
  if (own.st === 'call' && own.soft && P.f < 6 && near(own.f.x, own.f.z, P.z > 147 ? 15 : 26) /* 站在门边时 E 留给“走出去” */) return walkTo('palm', '爬上手心', () => { own.f.let = true; goTo(own.f.x, own.f.z, 1.5); });
  if (holdId === 'dig' && hold > 0) return { id: 'dig', label: '刨垫料', dig: true }; // 刨到一半不被别的提示打断
  if (S.plug && inBag() && S.phase === 'night') { const q = { id: 'spit', key: 'Q', label: '吐一样', off: true }; return own.st === 'sleep' ? { id: 'plug', label: '死也不吐', hold: 1.6, fn: feast, extra: q } : q; } // 她醒着就没空赌气了
  if (inBag() && S.cheeks > 3 && S.cheeks < PLUG - 2) once('gutIn', '里面还有！……脸再挤挤，塞得下。', 4);
  let best = null, bd = 99; /* 碗里混着放：先挑瓜子，饲料排在后面 */ for (const s of seeds) { const p = s.m.position; if (s.zone !== S.zone || s.wait > 0 || s.bury || Math.abs(p.y - P.f) > 6) continue; const d = Math.hypot(p.x - P.x, p.z - P.z); const e = d + (s.kind === 'pellet' ? 4 : 0); if (e < bd && near(p.x, p.z, 9.5)) { bd = e; best = s; } }
  if (best && bd < sips() + 1 && !(sips() < 99 && S.cheeks + FOOD[best.kind].s > MAXC) /* 水壶边有吃的可嘴里满了：E 留给喝水 */ ) { const f = FOOD[best.kind]; const more = S.walk?.got; if (more) return { id: 'more' + seeds.indexOf(best), label: tr('偷偷再塞：{0}', tr(f.n)), fn: () => { S.walk.more = best.kind; take(best); tut('more'); } }; return { id: 'seed' + seeds.indexOf(best), label: inBag() && S.cheeks + f.s >= PLUG ? '还塞？脸会出不去的' : S.cheeks + f.s > MAXC ? tr('硬塞：{0}', tr(f.n)) : best.kind === 'seed' ? '塞进腮帮子' : tr('塞进腮帮子：{0}', tr(f.n)), v: f.v, s: f.s, fn: () => take(best) }; }
  const out = mouth(); if ((atLid() || out) && (S.phase === 'night' || own.st !== 'visit' && own.st !== 'sit')) { // 她的手正从天窗伸进来，或者正看着你散步，就别顶了
    if (S.phase === 'day') once('loose', '一顶就动。……可她还醒着。');
    const b = S.gap < 3 && { id: 'lid', label: S.gap ? '再顶开一点' : '顶开天窗', lift: true };
    const fit = S.gap > 0 && (S.cheeks <= cap() ? { id: 'go', key: spaceKey(), label: out ? '钻回笼子' : '钻出去', off: true } : { id: 'jam', key: spaceKey(), label: S.jam ? '再挤！' : '脸太大了，硬挤', off: true, jam: true, extra: { id: 'spit', key: 'Q', label: '吐一样', off: true } });
    return !b ? fit : S.jam ? fit : { ...b, extra: fit };
  }
  if (inPail()) return S.pailT > 2.6 && own.st === 'sleep' ? { id: 'pail', label: '等天亮', hold: 1.2, fn: pailed } : null; // 先让它自己试着爬两下
  if (S.zone === 'room') {
    if (inCase()) { if (own.st !== 'sleep') return null; once('case', '软的。全是她的味道。……好困。', 4.5); return { id: 'case', label: '钻进毛衣里，睡一会儿', hold: 1.4, fn: () => part('case', customs) }; }
    if (S.phase === 'night' && own.st === 'sleep' && !S.last && onPhone()) { if (S.seen.has('told')) { once('phDown', '扣着放了。……她学乖了。', 4); return null; } if (!S.phOn) { S.phOn = true; Room.phone(true); setTimeout(() => { Room.phone(false); S.phOn = false; }, 6000); once('ph', '亮了！……好多字在跳。', 4); } return S.seen.has('sent') ? null : { id: 'ph', label: '在手机上踩几脚', hold: 1, fn: stomp }; }
    if (S.last && inCrate()) return own.st === 'home' ? null : { id: 'crate', label: '就待在这儿，跟她走', hold: 1.4, fn: () => part('crate', () => full('crate')) };
    if (S.last) return P.z > 148 && P.x > DOOR.x0 && P.x < DOOR.x1 ? (once('gapL', '门开着。粮也够了。……走吗？', 5), { id: 'door', label: '走出去，不回来了', hold: 1.8, fn: () => part('door', win) }) : null;
    if (chewable()) { if (own.st === 'sit') once('nutD', '坚果！……可她看着呢。'); return own.st === 'sleep' || own.st === 'sit' || own.out ? { id: 'nut', label: S.nut.p ? '接着咬' : '咬破袋子', nut: true } : null; } // 夜里她醒着就先躲，别咬
    if (S.tissue && P.f < 3 && near(Room.TB.x, Room.TB.z + 8, 7)) return { id: 'tis', label: S.walk?.got ? tr('偷偷再塞：{0}', tr('纸巾')) : '抽一张纸巾', hold: .9, fn: () => { Room.tissue(--S.tissue); if (S.walk?.got) { S.walk.more = 'tissue'; tut('more'); } A.cloth(); noise(8, 1); take(addFood('tissue', P.x - Math.sin(F()) * 4, P.f + 1.5, P.z - Math.cos(F()) * 4)); } };
    { const q = Loose.toy('car'), [, d, dx, dz] = Loose.nearest(q, P.x, P.z); if (!P.vy && !q.air && speeding(q) < 12 && Math.abs(q.y - P.f) < 1.6 && d < 5.6 && (d < 2.6 || (dx * -Math.sin(F()) - dz * Math.cos(F())) / Math.hypot(dx, dz) > .25)) return { id: 'car', label: '按住，拧紧发条小车', wind: q }; }
    { const a = planeAt() || alarmAt() || cupAt(); if (a) return a; }
    { const q = P.z < 148 && !P.vy && Loose.find(P, -Math.sin(F()), -Math.cos(F())); if (q && q.q.kind && S.phase === 'night') return { id: 'own' + q.q.kind, label: tr(PENS.includes(q.q.kind) ? '横着塞进嘴里：{0}' : S.cheeks + 2 > MAXC ? '硬塞：{0}' : '塞进腮帮子：{0}', tr(q.q.name)), s: FOOD[q.q.kind].s, fn: () => { const { kind, x, y, z } = q.q; take(addFood(kind, x, y + 1, z)); once('own', '有她的味道。……带回去。', 4); } }; if (q && q.q.balk < BALK.length) return { id: 'balk' + q.q.balk, label: tr('塞进腮帮子：{0}', tr(q.q.name)), fn: () => cram(q.q) }; if (q) return { id: 'tow' + Loose.list.indexOf(q.q), label: tr('抓住{0}，走着拖', tr(q.q.name)), tow: q }; }
    if (own.st === 'sit' && own.t > 3 && Math.hypot(P.x + 8, P.z - 26) < 38) return { id: 'home', label: '让她抱回去', hold: .7, fn: () => own.back = true };
    if (P.z > 148 && P.x > DOOR.x0 && P.x < DOOR.x1) return S.phase === 'day' ? own.st === 'sit' ? (once('gapD', '门缝！……可她看着呢。'), { id: 'doorD', label: '钻出门缝', hold: 1.2, fn: () => tut('door') }) : null : (worth(S.stash) < GOAL ? once('gap', '门缝。外面好冷。……粮还没攒够。', 5) : once('gapF', '门缝。……太窄了，这么多粮带不出去。', 5), { id: 'door', label: '钻出门缝，不回来了', hold: 1.8, fn: () => part('gap', win) });
    return null;
  }
  if (inBox(L(-42, -22, 9, 21), P.x, P.z)) return { id: 'bath', label: '打个滚', fn: () => { S.roll = Hamster.BATH; S.stress = Math.max(0, S.stress - .22); A.rustle(); once('bath', '沙子从毛里漏下去。舒服多了。'); } };
  const t = nearItem(); if (t && S.phase === 'day') once('item', tr('{0}，推得动。……可她还醒着。', tr(t.name)), 4.5); if (t) return { id: 'grab' + t.name, label: tr('抓住{0}，走着拖', tr(t.name)), grab: t };
  if (sips() < 99) return walkTo('drink', '喝水', () => goTo(cx - 38.05, cz + 1, 1.3, () => { S.sip = { t: 0, l: 0, g: 0 }; }));
  if (P.f < B + 5 && P.z - cz > -8 && near(cx - 30, cz - 8, 8) && !wheelHold) return walkTo('wheel', '上跑轮', () => goTo(cx - 30, cz - 5, 1.6, onWheel));
  if (inNest() && S.phase === 'day' && (own.st === 'away' && S.visited && !near2() || own.st === 'life' && ['pack', 'look'].includes(S.life) && own.t > 1)) return { id: 'sleep', label: '睡到天黑', hold: .8, fn: () => S.day === 3 && !S.pk ? blink('傍晚', '咕噜咕噜。\n有什么东西，停在了笼子前面。', evening, 3400) : !ready4(S.day) ? bedtime() : S.trust && !S.pk ? blink('傍晚', '', farewell, 2600) : dusk() };
  if (S.last && inNest()) return S.night > 8 ? { id: 'sleepN', label: '哪儿也不去，睡到天亮', hold: 1, fn: () => part('nest', () => full('nest')) } : null; // 先让人听完“门也开着”，别一上来就睡过去
  if (inNest() && S.phase === 'night' && own.st === 'sleep') return { id: 'sleepN', label: S.trips || S.day > 1 || S.haul.length ? '睡到天亮' : '哪儿也不去，睡到天亮', hold: 1, fn: endNight };
  if (corner() && !(!third() && P.pitch < -.45)) return { id: 'scr', label: S.phase === 'day' ? '挠玻璃，叫她过来' : '挠玻璃', hold: 1.7, scr: true, fn: callHim }; // 低头看着垫料时还是刨
  if (onSoil() && !inNest()) return { id: 'dig', label: '刨垫料', dig: true, quiet: S.life === 'look' && own.st === 'life' /* 她正看着那堆粮，别让一条按键提示挡在中间 */ || !smell() && (third() || P.pitch > -.3) }; // 踩着垫料就一直能刨，但提示不能一直挂着：只在低头看垫料，或者闻到底下有瓜子时才出来。第三人称的镜头本来就朝下，只认气味
  return null;
}
// 笼子四个角，脸冲着玻璃。真仓鼠也专挑角落挠
const corner = () => { const x = P.x - cx, z = P.z - cz, a = Math.sign(x), b = Math.sign(z); return S.zone === 'cage' && own.st === (S.phase === 'day' ? 'away' : 'sleep') && Math.abs(x) > 43 && Math.abs(z) > 19 && onSoil() && !inNest() && (-Math.sin(F()) * a - Math.cos(F()) * b) > .75 && !(S.phase === 'day' && (near2() || !S.visitedDay && S.visitAt - S.t < 2.6)); };
function callHim() {
  if (S.phase !== 'day' || own.st !== 'away') return; if (S.calls >= 2) return say('她头也没抬。今天叫太多次了。', 4.5);
  S.calls++; S.visitedDay = false; S.visitAt = S.t + 2.5; if (!once('call', '有脚步声。她听见了。', 4)) say('她又过来了。', 3); // 往前调一下“她几点来”，脚步声、伸手都走原来那一套
}
/* 第 4 晚：她睡不着。前三晚你怕她醒，这一晚反过来，得哄她睡着才出得去。
   她明天就要合上箱子，一个人躺着翻来翻去。每晚听惯的跑轮声没响，她更睡不着。跑轮在前三晚是用来骗她的（盖住动静），到这里才让人想到：她其实一直在听。
   怎么知道要去跑，先只靠她的动作，分三步：
   1. 不对劲：没有呼吸声，手机亮着。这时去碰天窗，她马上看过来。
   2. 她先开口：走过来拨一下跑轮，转两圈停了，然后趴下来看着你。一直不跑，隔十来秒她再点点玻璃，不配字。
   3. 一跑就有回应：两秒就打哈欠，越跑眼皮越沉，呼吸声回来；一停，她又睁眼。
   跑太快会被甩出去，把她吓醒，所以要稳稳地跑。走路的力气怎么跑都不会失控，只有加速跑才会。
   真没看懂才给字，而且分两次：趴下快一分钟，说她在看跑轮；再过半分钟，才说破“她想听我跑？”。自己想到的那一下最好玩，别太早抢走。
   不会卡住：说破以后再等将近一分钟，还是不跑，她自己回去睡。等的时间变长了，所以只有头一分钟算进夜里。哄睡着的那次她睡得沉，同样的动静只算六成。
   她趴在跟前时搬东西、顶天窗都不算被抓，只是她看着，下不了手。 */
const LULL = 14, FLICK = [cx - 30, 38.9, cz - 8.8]; // 稳稳跑几秒；她的指尖落在轮子哪儿：前面那圈轮沿的最高处（轮心高 26.6，外缘半径 12.2，指尖陷一点进毛边）
const deepen = () => S.deep ? .6 : 1;
function restless(dt) {
  const f = own.f, x = cx - 25, W0 = { x: 50, z: -58 }, W1 = { x, z: cz + 106 }, st = PO.stand({ x, z: cz + 106, ry: Math.PI }), low = bowAt(x), ph = f.ph ??= 0, u = f.t = (f.t || 0) + dt, go = n => { f.ph = n; f.t = 0; own.stp = 0; }, on = S.wheel && P.speed > 1, br = calm ? 0 : Math.sin(S.t * 1.45) * .012;
  const did = (k, q) => u >= q && !f['_' + k] && (f['_' + k] = true), walk = (q, h) => { if (trod()) { hear('he', .45, A.foot, [q.x, 4, q.z]); } person.set({ ...PO.stand({ x: q.x, z: q.z, ry: h }), walk: true, gait: 'drowsy' }); };
  if (S.drag || lifting()) { S.drag = null; S.bite = 0; liftAt = -9; eLock = true; A.creak(true); if (ph) { f.eye = S.t + 1.6; say('她看着呢。', 2.6); } else { say('她看过来了。', 2.6); f.t = Math.max(u, 8.4); } }
  if (f.sv > .02) { World.spinG.rotation.z -= f.sv * dt; f.sa = (f.sa || 0) + f.sv * dt; if (f.sa > .6) { f.sa = 0; const v = Math.min(1, f.sv / 6); hear('wheel', v > .4 ? .4 : 0, () => { A.rung(.35 + .5 * v); if (Math.random() < .5) A.squeak(.6, 0); }); } f.sv *= Math.exp(-dt / 1.5); }
  if (ph === 0) { // 在床上翻来翻去
    if (did('a', .7) || did('c', 5.4)) { hear('him', .7, A.rustle); turnTo = -turnTo; turnA = 0; } if (did('b', 2.3)) say('她还醒着。……今晚好安静。', 5); if (did('d', 3.4)) Room.phone(true); if (did('e', 7)) hear('him', .5, A.sigh);
    if (u > 9) { Room.phone(false); hear('him', .7, A.rustle); go(1); }
  } else if (ph === 1) { // 摸黑走过来
    if (u < .6) return; sleeper.visible = false; person.visible = true; const k = clamp((u - .6) / 2.5, 0, 1), q = stride(glide(k), W0, W1); walk(q, q.h + angle(Math.PI - q.h) * ez((k - .8) / .2)); person.look(cx - 10, 24, cz); head.mood('sleepy'); World.setLamp(.55 * ez((k - .5) / .5)); if (k > .55) lookUp(dt); if (u > 3.3) go(2);
  } else if (ph === 2) {
    const c = f.c = (f.c || 0) + dt, kn = PO.kneel({ ...KP, x: cx - 25, z: KP.z, p0: .5, p1: .62 }), dn = ez((c - 3.7) / 1.3), l = f.l ||= 0, fast = S.wheel && S.rev > .3, shy = S.t < (f.eye || 0); World.setLamp(.55 - .2 * ez((l - .5) * 2));
    if (S.fling && !f.fl) { f.fl = true; f.l = Math.max(0, l - .5); f.jolt = S.t + 5.6; later(4300, () => own.st === 'awake' && say('把她吓醒了。……慢点跑。', 4)); } if (!S.fling && f.fl) { f.fl = false; f.cut = S.t + 1.7; } const jolt = S.t < (f.jolt || 0);
    if (!jolt) f.l = clamp(l + (on && !fast ? dt / LULL : S.cover > 0 ? 0 : -dt / 20), 0, 1); f.off = on ? 0 : (f.off || 0) + dt; if (on) f.idle = 0; else f.idle = (f.idle || 0) + dt;
    // 先跪着，手从上面的网眼伸下去拨一下轮子；再退回去趴下来，下巴枕着手背
    const nod = calm ? 0 : ez((l - .5) * 3) * (.05 + .04 * Math.sin(S.t * .9)); person.visible = true; person.set({ ...person.mix(person.mix(st, kn, ez(c / 1)), low, dn), ...dn >= 1 && { p0: low.p0 - .02, p1: low.p1 + br + nod, rl: .16 * ez(l * 1.6) } });
    if (dn < 1) { const r = ez((c - .8) / .75) * (1 - ez((c - 2.5) / .8)), v = ez((r - .5) / .5), on2 = ez((c - .25) / .45) * (1 - ez((c - 3.9) / .6));
      /* 只伸一根食指，从网眼里点到轮沿上，往右一拨，轮子就跟着往那边转（方向要一致，时间也要对上 f.sv，不然像隔空推）。两只手都从笼子外面抬过笼边，不从玻璃里穿 */
      const dip = ez((c - 1.5) / .25) * (1 - ez((c - 1.98) / .22)), p = ez((c - 1.76) / .26), q = hq(dirV(.1 + .3 * p, -.93, -.35), dirV(.25, -.3, .9)), tp = person.tip(.2, tipV, 1).applyQuaternion(q);
      hand.quaternion.copy(q); hand.position.set(lerp(cx - 14, FLICK[0] - 2 + 5 * p - tp.x, r), lerp(40, FLICK[1] + 3.2 * (1 - dip) - tp.y, r) + 16 * Math.sin(r * Math.PI), lerp(cz + 46, FLICK[2] - tp.z, v)); hand.curl(.2, 1, 1); brace(cx - 28, ez((c - .5) / .7) * (1 - ez((c - 3.2) / .7))); person.reach(on2, on2); person.look(...(c < 2.9 ? [cx - 30, 26, cz - 8] : [P.x, P.y + 2, P.z])); lookUp(dt, cx - 30, cz - 6); }
    else { head.getWorldPosition(hv); [hand, hand2].forEach((h, i) => { const s = i ? -1 : 1; lfV.set(-s * 9.6, -8.4, 3.4).applyQuaternion(head.quaternion).add(hv); putHand(h, lfV.x, lfV.y, lfV.z, dirV(s * .12, 1, .1), dirV(-s * .75, .35, .5), .34); }); const k = ez((c - 5) / .5); person.reach(k, k); person.look(P.x, P.y + 1, P.z); }
    if (c >= 1.82 && !f.sp) { f.sp = 1; f.sv = 8.6; hear('wheel', .7, () => { A.rung(1); A.squeak(.8, .1); }); } if (c >= 4.4 && !f.s1) { f.s1 = 1; if (l < .05) say('她拨了一下跑轮。……又看看我。', 4.6); }
    if (dn >= 1 && !on && l < .1 && f.idle > 11 && S.cover <= 0) { f.idle = 0; f.tap = S.t; f.taps = (f.taps || 0) + 1; f.tn = 0; } // 还没懂：指尖点点玻璃，轮子跟着晃一晃
    if (f.tap && S.t - f.tap < 2.2) { const q = S.t - f.tap, r = ez(q / .45) * (1 - ez((q - 1.6) / .5)), n = [.6, .85, 1.1].reduce((s, a) => s + Math.max(0, 1 - Math.abs(q - a) / .09), 0); putHand(hand, lerp(hand.position.x, cx - 31, r), lerp(hand.position.y, 24, r), lerp(hand.position.z, cz + 34.5 - n * 1.6, r), dirV(-.1, .25, -1), dirV(-.2, -1, 0), .9); if (q > .6 + f.tn * .25 && f.tn < 3) { f.tn++; f.sv = 1.6; hear('he', .4, A.click, [cx - 31, 22, cz + 27]); } if (q > 1.7 && f.tn === 3) { f.tn = 4; const h = f.yw ? 0 : u > 80 ? 2 : u > 50 ? 1 : 0; if (h > (f.h || 0)) { f.h = h; say(h > 1 ? '……她想听我跑？' : '她又点了点玻璃。……看着跑轮。', 4.6); } } if (!on) lookUp(dt); }
    // 她的脸：一跑就困，一停又睁眼
    const yw = f.yw && S.t - f.yw < 2.3; if (!f.yw && l > .13 || l > .42 && !f.yw2 && (f.yw2 = 1)) { f.yw = S.t; f.cut = S.t + 2.5; hear('he', .5, A.yawn, [x, 20, cz + 38]); } if (f.yw && S.t - f.yw > 1.6 && !f.s2) { f.s2 = 1; say('我一跑，她就困了。', 4); }
    if (l > .72 && !f.dz) { f.dz = 1; f.cut = S.t + 2.4; } if (l > .92) f.cut = S.t + 2.2; if (l < .3) f.dz = 0;
    head.mood(jolt ? 'surprise' : fast ? 'worry' : shy ? 'smirk' : yw ? 'yawn' : l > .74 ? 'shut' : l > .22 ? 'sleepy' : on ? 'tender' : f.off > 6 ? 'sleepy' : 'calm');
    if (l > .5 && !jolt && (f.br = (f.br || 0) - dt) < 0) { f.br = 4.3; hear('he', .7, A.breathe, [x, 18, cz + 38]); } if (f.off > .5 && S.cover <= 0 && l > .25 && l < .95 && !f.s3 && sayT <= 0) { f.s3 = 1; say('一停，她又睁眼了。', 3.6); }
    if (f.l >= 1) { f.deep = true; go(3); } else if (u > 135 && l < .3 && f.off > 8) go(3);
  } else { // 回床上去。睡着以后，今晚原来那句开场白才说
    const k = clamp((u - 2.6) / 2.7, 0, 1), q = stride(glide(k, .15), W1, W0), up = ez((u - 1) / 1.4); World.setLamp(.35 * (1 - ez((u - 2.4) / 1.4))); if (u < 2.6) { person.set({ ...person.mix(low, st, up), rl: .16 * (1 - up) }); person.look(P.x, P.y + 2, P.z); } else { walk(q, Math.PI + angle(q.h - Math.PI) * ez(k / .16)); person.look(q.x + Math.sin(q.h) * 60, 34, q.z + Math.cos(q.h) * 60); }
    head.mood(u < 1 && f.deep ? 'shut' : 'sleepy'); if (did('n', .4) && f.deep && S.named) talk('name', '「……团子。」', 2.2); if (!f.g && S.gift && u > 1.6) { f.g = 1; S.gap = 3; A.snap(); }
    if (u > 5.5) { World.setLamp(0); person.hide(); sleeper.visible = true; hear('him', .6, A.rustle); const d = f.deep; if (S.gift) S.gap = 3; S.deep = !!d; S.wake = 0; S.buzz = 55; setOwn('sleep'); say(d ? '她睡着了。……今晚睡得好沉。' : '她自己回去睡了。', 4); later(4600, () => S.phase === 'night' && S.opener?.()); }
  }
}
/* 给她跑的时候，镜头对着轮子（轮子只有朝玻璃这一面是开的），正好背对着她，看不出“一跑她就困”。
   所以像电影那样切过去：她打哈欠、眼皮合上的那几秒，直接切到她脸上，再切回来。不做摇镜头：要转一百多度，还会从她头发里穿过去。按键方向不受影响：P.yaw 没动 */
const duA = new T.Vector3();
function closeUp() {
  const on = P.cu2 = own.st === 'awake' && own.f.cut > S.t && third() && (S.wheel && S.wheelT > .5 || own.f.ph === 3 || own.f.jolt > S.t); if (!on) return; const wide = innerWidth > innerHeight; head.localToWorld(duA.copy(NOSE));
  cam.position.set(duA.x + (wide ? 11 : 7), duA.y - 7.5, Math.min(cz + 24, duA.z - 27)); cam.fov = wide ? 38 : 54; cam.updateProjectionMatrix(); cam.lookAt(duA.x + (wide ? 3 : 0), duA.y + 1.5, duA.z);
}
/* 吸仓鼠：养仓鼠的人都会干的事，把脸埋进毛里深深吸一口。
   - 只在你自己爬上她手心以后才有，不然就成了被按着闻。第一次出门必有，之后隔一天一次，天天来就烦了。
   - 鼻尖是真的埋进背上的毛里（位置从她脸上的网格量出来，见 vrm.js 的 head.nose）。容易吓人，所以：是她低头凑过来，不是把你举到她嘴边；闭着眼；你侧着身。
   - 三段：贴上去蹭着吸（吸气时肩膀抬起来）→ 抬起脸长长呼一口，脸红、眯眼笑、头歪着 → 睁眼看你。满足的是第二段，不能急着收。
   - 第一次你会缩一下，之后就眯着眼随她。不加好感，也没有别的好处。
   e：从低头开始算第几秒；返回贴得多近（0–1）。hfP：这时你该待的位置；hfS：她这时的胸口和头（吸气、歪头），调用的地方放进姿势里。最后一晚捧起来以后也用它。 */
const CARRY = [Object.assign(dirV(-.1, -.5, -1), { w: 1.5 })]; // 走路拿手电：右手肘收在身后，不往外架。w：多用力收（平常 .55）
const HUG = [dirV(-.3, -1, .3), dirV(.3, -1, .3)]; // 捧到脸前时手肘往下垂，不然两条胳膊横着像在做操
const hfP = new T.Vector3(), hfQ = new T.Vector3(), hfS = { br: 0, hr: 0 }, NOSE = head.nose || new T.Vector3(0, -4.4, 12), HF = { d: head.nose ? 1.6 : 2.6, y: head.nose ? 1.9 : 4.3 }; // 你在她鼻尖前面 d、下面 y：背正好碰到鼻尖
function huff(e, ph, first, off = .8) { // off：吸完拿开多少
  const f = own.f, h = f.hf ||= { T: first ? 7.6 : 6, joy: 0, fe: 0, sh: 0, sq: 0 }, end = h.T - 3.1, back = h.T - .9 /* 睁眼 */, up = ez((e - end) / .8) * (1 - ez((e - back) / .8)), w = ez(e / 1.1) * (1 - off * (.12 * ez((e - end - .1) / 1) + .88 * ez((e - back) / .9))), on = e > .95 && e < end, puffs = first ? [[1.1, 1.5], [2.9, 1.5]] : [[1.1, 1.7]], brt = on ? puffs.reduce((a, [t, d]) => a + Math.sin(clamp((e - t) / d, 0, 1) * Math.PI), 0) : 0, rub = h.rub = lerp(h.rub || 0, on ? 1 : 0, Math.min(1, dtG * 5)); h.near = e > .3 && e < back ? 1 : 0; h.eyes = e > .75 && e < end + .45; /* 鼠眼：贴得太近只剩一片脸，所以这时是你舒服得闭上眼，只留一条缝；她抬起脸你再睁开 */
  hfQ.copy(NOSE).applyQuaternion(head.quaternion).add(head.getWorldPosition(hv)); if (!h.n) h.n = hfQ.clone(); else if (e < end) h.n.lerp(hfQ, 1 - Math.exp(-dtG * (e < 1.2 ? 30 : 2.2))); // 贴上以后手跟得慢，她的鼻子才是在你背上蹭，而不是你跟着她的脸走
  { const d = HF.d + 2.2 * (1 - (P.tk || 0)); if (e < end) hfP.set(h.n.x - Math.sin(ph) * d, h.n.y - HF.y, h.n.z - Math.cos(ph) * d); } // 鼠眼视角离远一点，不然满屏都是鼻子
  { const q = head.getWorldPosition(hv), a = ph + .1 * w + rub * .05 * Math.sin(e * 5.2) - .1 * up; person.look(q.x - Math.sin(a) * 22, q.y - lerp(lerp(13, 23 - 3 * brt, ez(e / 1.1)), e < back ? lerp(10, 1, P.tk || 0) /* 鼠眼在她下巴底下，仰起来就只看见下巴了 */ : 13, up), q.z - Math.cos(a) * 22); } /* 看着身前一个固定的方向，不直接看你：你就贴在鼻子底下，差一点点头就会乱转 */
  hfS.br = lerp(hfS.br, on ? brt : e > end && e < end + 1.6 ? -1 : 0, Math.min(1, dtG * (on ? 6 : 2.6))); hfS.hr = lerp(hfS.hr, rub * .035 * Math.sin(e * 5.2 + 1) + .13 * up, Math.min(1, dtG * 7)); head.blush?.(clamp((e - 1.2) / 2, 0, 1) * (1 - ez((e - back - .3) / .9)));
  head.mood(!head.nose ? e > .55 && e < end + .1 ? 'shut' : 'tender' : e < .55 ? 'tender' : e < end + .35 ? 'sniff' : e < back ? 'bliss' : 'tender');
  const m = Math.min(1, dtG * 9), flinch = first && e > .9 && e < 2.5; h.fe = lerp(h.fe, flinch ? 1 : 0, m); h.sh = lerp(h.sh, flinch ? 1 : 0, m); h.joy = lerp(h.joy, e > (first ? 3 : 1) ? first && e < end ? .5 : 1 : .3, m); h.sq = lerp(h.sq, on ? .1 + .16 * brt + (flinch ? .16 : 0) : 0, m); P.lift = 0;
  { const g = Math.min(1, dtG * 2.2); P.by += angle(ph - 1.15 - P.by) * g; if (!own.look && e > -1.2) { P.yaw += angle(ph + (third() ? 2.15 : Math.PI) - P.yaw) * g; P.pitch = lerp(P.pitch, third() ? .3 : .75, g); } } // 侧过身去；镜头绕到斜前方，两张脸都看得见。鼠标一动就归玩家
  const at3 = [P.x, P.y, P.z]; if (at('hf1', 1e-9 + own.t - e + 1.1)) hear('he', .3, () => A.huff(0), at3); if (first && at('hf2', own.t - e + 2.9)) hear('he', .25, () => A.huff(1), at3); if (at('hf3', own.t - e + end + .3)) hear('he', .3, A.whew, at3);
  if (own.st === 'sniff' && at('hf5', own.t - e + (first ? 1.5 : 1.7))) { if (first) say('她把脸埋进来了……！', 2.4); else if (!once('huff2', '又来了。……我也闻闻她。嗯，泡面味。', 4.5)) { /* 之后不说话 */ } } if (first && own.st === 'sniff' && at('hf6', own.t - e + end + .6)) say('她在闻我？……我有那么好闻吗。', 4);
  if (at('hf4', own.t - e + 1)) { if (first) A.squeak(1, .3); else A.inner(A.purr); }
  return w;
}
function board() { own.on = { x: P.x, z: P.z, f: P.f, hp: hand.position.clone(), hq: hand.quaternion.clone(), hp2: hand2.position.clone(), hq2: hand2.quaternion.clone(), pose: person.now }; own.ph = 0; S.walk = { t: 80, got: 0 }; S.walkedDay = true; own.look = 0; own.on.ph0 = 0; own.on.first = !S.hugs; setOwn(!S.hugs || S.day - S.hugDay > 1 ? 'sniff' : 'ride'); A.purr(); }
// 笼子里走过去就会发生的事
function walkInto(dt, nx, nz, m) {
  nestT = inNest() && S.bag.length && own.st !== 'look' ? nestT + dt : 0; if (nestT > .45) { nestT = .13; store(true); } // 回窝就吐：没有不想吐的时候
  const to = (x, z, r, k) => { const dx = cx + x - P.x, dz = cz + z - P.z, d = Math.hypot(dx, dz); return m > .3 && d < r && (d < 2 || (dx * nx + dz * nz) / d > k); };
  sipT = nx < -.5 && Math.abs(P.z - cz - 1) < 5 && to(-43, 1, 8, .45) ? sipT + dt : 0; if (sipT > .12) { sipT = 0; S.sip = { t: 0, l: 0, g: 0 }; return true; }
  if (own.st !== 'visit' || own.leave) { handT = 0; return false; }
  if (own.palm && (m < .1 || own.t > own.palm + 1.6)) own.let = true; // 手心摊开之后，得松一下再往前走才算：蹭手指时一直按着前进，不该被直接抱走
  const h = own.f.of?.p, a = !own.pat && own.t > ready() && S.stress <= .65 && h && to(h.x - cx, h.z - cz, 9, .3), b = own.palm && !S.gv && own.let && own.t > own.palm + .7 && (to(25, 8, 12, .3) || to(25, 8, 6, -1)); handT = a || b ? handT + dt : 0;
  if (handT > .15) { handT = 0; if (a) { own.let = false; pat(); } else board(); return true; } return false;
}
function pat() {
  if (S.stress > .65) { own.leave = own.t; S.trust = Math.max(0, S.trust - 1); A.crunch(); A.whoosh(); P.shake = .3; return say('没忍住，咬了她一口。她把手缩回去了。', 5); }
  own.pat = own.t; S.pats++; own.gf = P.yaw; P.go = null;
}
/* 塞进腮帮子：捧起来，一下一下往里推。东西越大推得越久，这段时间走不了、也做不了别的，所以越值钱的越要先挑时机。
   - 大的（花生以上）还会窸窸窣窣响，跟着呼吸塞就盖得住。瓜子、虫干不出声，也只要一眨眼，不打断节奏。
   - 不能中途反悔：能随时松口就没有风险了。但最长的 2.8 秒比她醒来到打手电的 3.3 秒短，塞到一半她醒了，也还来得及躲。
   - 被抓、被抱走时，手里这样算已经在嘴里（见 setOwn），照样会被收走。
   第三人称时身子转成侧面，不然镜头在背后，什么也看不见。 */
const STUFF = [0, .85, 1.75, 2.8], PUSH = [0, 2, 4, 6], CRAM = .32; // 按占几格腮帮子算：一共几秒、推几下；CRAM：捧起来要多久
function aside() { if (!third()) return P.by; const a = angle(P.by - P.yaw), free = w => freeAhead(-Math.sin(P.yaw + w), -Math.cos(P.yaw + w)); let side = (a < 0 ? -1 : 1) * 1.95; if (free(side) < 3 && free(-side) > free(side)) side = -side; return P.yaw + side; }
function take(q) {
  if (q.loot) { S.loot.splice(S.loot.indexOf(q.kind), 1); once('loot' + S.day, '拿回来了。本来就是我的。', 4); } if (q.bait) S.baited = true; const n = FOOD[q.kind].s, m = q.m;
  seeds.splice(seeds.indexOf(q), 1); if (m.glow) m.glow.visible = false; m.traverse(o => { if (o.isMesh) o.castShadow = false; }); // 捧在脸前，影子会把脸盖黑
  S.stuff = { kind: q.kind, m, n, t: 0, d: STUFF[n], k: 0, p: 0, from: m.position.clone(), q0: m.quaternion.clone(), s0: m.scale.x, by: aside() }; markSeeds(); A.rustle();
  if (n > 2 && !q.loot) once('big', '好大一块……得慢慢塞，跑不了。', 3.5);
}
/* 核桃：看着塞得进去，其实永远塞不进去。每次都多进去一点，再弹出来滚走，得追过去才能再试。
   - 四次各不一样，而且一次比一次近：要是每次都一样，第二次就会以为是坏了，不会再试。
   - 第四次连牙都没过，它自己认输，从此 E 变成“抓住，走着拖”。一定要有个头：不能让人一直以为是自己没按对。
   - 前三次弹出来会响，夜里她听得见：所以“再试一次”也是个小赌。
   - 原型：试了几次只在这一局里记着，刷新页面又能从头来。
   d：几秒，n：推几下，p：最多进去多少（1 是全进去），v：弹出去多快，up：弹多高，hold：最后含住不动的那一会儿 */
const BALK = [{ d: 1.35, n: 3, p: .5, v: 30, up: 45, say: '滑了一下。……再来。' }, { d: 1.9, n: 4, p: .72, v: 36, up: 58, say: '刚才那下不算。' }, { d: 3.1, n: 6, p: .95, v: 44, up: 80, hold: .7, say: '就差一点！' }, { d: 1.7, n: 3, p: .1, v: 12, up: 0, say: '……是它太大，不是我嘴小。算了，拖着走。' }];
function cram(q) {
  const m = q.g; q.off = true; q.live = false; q.dot.visible = false; m.traverse(o => { if (o.isMesh) o.castShadow = false; });
  S.stuff = { nut: q, kind: '', m, n: 6 /* 脸撑得比什么都鼓 */, half: q.h, t: 0, d: BALK[q.balk].d, k: 0, p: 0, from: m.position.clone(), q0: m.quaternion.clone(), s0: 1, by: aside() }; A.rustle();
}
function cramming(dt) {
  const q = S.stuff, b = BALK[q.nut.balk], hold = b.hold || 0, u = clamp((q.t - CRAM) / (b.d - CRAM - hold), 0, 1) * b.n, i = Math.min(b.n - 1, Math.floor(u)), e = u - i, still = q.t > b.d - hold;
  q.p = b.p * clamp((i + ez(e / .45) - .22 * Math.sin(clamp((e - .45) / .55, 0, 1) * Math.PI)) / b.n, 0, 1); q.jam = i > 0 && e > .3 || still; // 每推一下都往外滑回来一点
  if (q.t > CRAM && i + 1 > q.k) { q.k = i + 1; A.nib(under()); Hamster.bump(.9 + i * .35); if (!calm) P.shake = Math.max(P.shake, .03 + i * .01); }
  noise(under() ? 2 : 10, dt); if (q.t >= b.d) popped();
}
function popped(quiet) { // 弹出来。quiet：被她抱起来时，只是掉在脚边
  const { nut: q, m, by } = S.stuff, b = BALK[q.balk], a = P.yaw + angle(by - P.yaw) * .13 + rnd(-.2, .2) /* 往镜头前面弹，不顺着脸的方向：塞的时候身子是侧着的，顺着弹会直接飞出画面，不知道该去哪追 */, sx = -Math.sin(a), sz = -Math.cos(a), v = quiet ? 0 : b.v; S.stuff = null; m.scale.setScalar(1); m.quaternion.identity(); m.visible = true; m.traverse(o => { if (o.isMesh && o !== q.dot) o.castShadow = true; });
  Object.assign(q, { off: false, live: true, air: true, x: P.x - Math.sin(by) * 5, z: P.z - Math.cos(by) * 5, y: P.f + (b.up && !quiet ? 1 : 0), vx: sx * v, vz: sz * v, vy: quiet ? 0 : b.up, w: 0, snd: .3 }); q.top = q.y; Loose.put(q, [q.x, q.y, q.z, q.a, 0]); if (quiet) return;
  q.balk++; P.stuff = .12; if (b.up) { A.pop(); Hamster.bump(2.4); if (!calm) P.shake = Math.max(P.shake, .1); if (S.phase === 'night' && own.st === 'sleep' && !(S.boom > 0)) { S.wake = Math.min(100, S.wake + (3 + q.balk) * nearK()); if (S.wake >= 100) rouse(); } } say(b.say, q.balk < BALK.length ? 3 : 5);
}
function stuffing(dt) {
  const q = S.stuff; q.t += dt; P.tap = false; P.sp = true; P.speed = 0; P.vy = 0; P.air = false; S.lay = false; P.flat = lerp(P.flat, 0, Math.min(1, dt * 12)); P.h = lerp(P.h, EYE, Math.min(1, dt * 8)); P.f = lerp(P.f, ground(P.x, P.z, P.f), Math.min(1, dt * 14)); P.y = P.f + P.h; if (third()) P.by += angle(q.by - P.by) * Math.min(1, dt * 11);
  P.stuff = .22; if (q.nut) return cramming(dt); const N = PUSH[q.n], u = clamp((q.t - CRAM) / (q.d - CRAM), 0, 1) * N, i = Math.min(N - 1, Math.floor(u)), e = u - i, jam = q.n > 2 && i === 3; // 大块推到第四下会卡住，往外滑回来一点
  q.p = (i + (jam ? Math.sin(Math.min(1, e / .5) * Math.PI) * .7 - .35 * ez((e - .5) / .3) + .35 * ez((e - .85) / .15) : ez(e / .45))) / (N - (N > 5 ? 1 : 0)); q.p = clamp(q.p - (N > 5 && i > 3 ? 1 / (N - 1) : 0), 0, 1); q.jam = jam && e > .4;
  if (q.t > CRAM && i + 1 > q.k) { q.k = i + 1; A.nib(q.n < 2 || under()); Hamster.bump(jam ? 2.4 : .9); if (q.n > 1 && !calm) P.shake = Math.max(P.shake, jam ? .08 : .03); }
  if (q.n > 1) noise(under() ? 2 : q.n * 4, dt); if (q.t >= q.d) gulp();
}
function gulp(quiet) { // 咽进腮帮子。quiet：被抱走时来不及说话
  if (S.stuff.nut) return popped(true);
  const { kind, m } = S.stuff; S.stuff = null; World.scene.remove(m); S.bag.push(kind); drawSeeds(); Hamster.bump(1.4); P.stuff = .12; if (S.walk) S.walk.got = 1; if (quiet) return; A.crunch();
  if (!S.seen.has('view')) { S.seen.add('view'); S.viewT = 8; }
  const left = kind === 'seed' && S.phase === 'day' ? inBowl() : [];
  if (inBag() && S.cheeks >= PLUG - 2) { A.rustle(); return say(S.cheeks >= PLUG ? '洞口……怎么变小了？' : '脸快和洞口一样宽了。再塞，怕是出不去。', 5); }
  if (kind === 'tissue' && once('tissue', '软的。铺在窝里，睡得更踏实。')); else if (kind === 'pellet' && once('pellet', '饲料粮。不好吃，也算不上过冬的粮。', 4.5)); else if (left.length && left.every(s => s.kind === 'pellet') && once('bowl', '好吃的就这一颗。想要更多，得出去找。', 5.5)); else if (S.cheeks > 13) { found('face'); if (!once('face', '我的脸，比我还宽了。', 5)) say('还能塞。……大概。'); } else if (PENS.includes(kind) && once('pen', '横着。……进门怎么办？', 4.5)); else if (S.cheeks > MAXC) { if (!once('over', '还塞得下！……走路有点晃。', 4.5)) say('脸要裂了。……再来一样？'); } else if (S.cheeks === MAXC) say(S.zone === 'room' ? '满了。该回家了。' : '满了。再塞脸要裂了。'); else if (S.zone === 'room' && !S.walk && once('back', '含在嘴里不算。天亮前带回窝，才是我的。', 5)); else if (S.cheeks >= 4) once('fat', '越塞越沉了，走路也响。');
}
// 捧在嘴边的那样东西画在哪。要等身子的姿势算完，所以在 view 里调
const grip = new T.Vector3(), eyeAt = new T.Vector3(), stE = new T.Euler(), stQ = new T.Quaternion();
function morsel(k) {
  const q = S.stuff, hm = World.seeThru.uHM.value; if (!q) { if (own.st === 'visit' && person.visible) { hv.copy(hand.position).applyMatrix4(cam.matrixWorldInverse); hm.set(hv.x, hv.y, hv.z, 11); } else if (S.fly || S.ride || S.cup || S.memo) { hv.set(P.x, P.f + (S.cup ? 5 : 3), P.z).applyMatrix4(cam.matrixWorldInverse); hm.set(hv.x, hv.y, hv.z, S.fly || S.ride ? 13 : S.cup ? 12 : 5); /* 身下的飞机、扣着的杯子、背上的便利贴也不算挡视线 */ } else hm.w = 0; return; } /* 摸你的那只手也不能打成网点 */ const lift = ez(q.t / CRAM), p = q.p, big = q.n > 2 ? 1 : q.n > 1 ? .55 : 0, k1 = q.nut ? lerp(1, .6, p) : lerp(.92, .3, p ** 1.5), half = (q.half || [0, .8, 1.35, 2][q.n]) * k1; // 越推越小：装作有一截已经进了嘴。贴着嘴唇，不能插进脸里。核桃到最后也有半个露在外面
  Hamster.mouth(grip, half * lerp(1.25, .35, p * p) + .1 - .4 * p * p, .05 - .3 * half); eyeAt.set(0, lerp(-1.75 - big * .5, -2.7, p), lerp(-4.4 - big * 1.2, -3.1, p)).applyMatrix4(cam.matrixWorld); grip.lerp(eyeAt, 1 - k);
  q.m.position.copy(q.from).lerp(grip, lift); q.m.position.y += Math.sin(lift * Math.PI) * .8; if (q.nut) q.m.position.y = Math.max(q.m.position.y, P.f + q.half * lerp(1, k1, lift)); /* 比嘴还高的东西，别陷进地板 */ q.m.scale.setScalar(q.s0 * lerp(1, k1, lift)); q.m.quaternion.copy(q.q0); if (PENS.includes(q.kind)) { q.m.scale.setScalar(q.s0); q.m.position.x += Math.cos(P.by) * (1 - p) * 5 * lift; q.m.position.z -= Math.sin(P.by) * (1 - p) * 5 * lift; q.m.quaternion.slerp(stQ.setFromEuler(stE.set(0, P.by, (calm ? 0 : Math.sin(q.t * 23) * .05), 'YXZ')), lift); q.m.visible = true; hm.w = 0; return; } /* 从一边往里推，推到两头一样长 */ q.m.rotateY(q.t * .5 + (calm ? 0 : Math.sin(q.t * 23) * .05 * lift)); q.m.rotateX(.35 * lift); q.m.visible = p < .985; hv.copy(q.m.position).applyMatrix4(cam.matrixWorldInverse); hm.set(hv.x, hv.y, hv.z, 1.6 + q.n * .8);
}
/* 横着塞的笔：不会进腮帮子里不见，两头一直戳在脸外面。走路跟着头晃；鼠眼里横在画面底下。 */
const bite = {};
function gnawed(k) {
  let n = 0; for (const p of PENS) {
    const on = S.bag.includes(p); if (!on) { if (bite[p]) { World.scene.remove(bite[p]); delete bite[p]; } continue; }
    const m = bite[p] ||= Room.food(p, 0, 0, 0, false), i = n++; Hamster.mouth(grip, -.3 + i * .4, -.42 + i * .3); eyeAt.set(0, -2.5 + i * .3, -5).applyMatrix4(cam.matrixWorld); grip.lerp(eyeAt, 1 - k); m.position.copy(grip); m.rotation.set(0, P.by + (i % 2 ? .1 : -.06), (calm ? 0 : Math.sin(P.step) * .07 * (P.speed > 2 ? 1 : 0)) + (i % 2 ? .05 : -.04), 'YXZ'); m.visible = S.mode !== 'title';
  }
}
// 壳里的仓鼠跟着壳一起晃：绕着球心转同一个角度
const rkA = new T.Vector3(), rkC = new T.Vector3(), rkQ = new T.Quaternion();
function rocked() {
  const a = Shell.roll, ry = own.f.to?.ry; if (ry == null || !a) return; const m = Hamster.g; rkC.set(P.x, P.f + Shell.R, P.z); rkQ.setFromAxisAngle(rkA.set(Math.sin(ry), 0, Math.cos(ry)), a);
  m.position.sub(rkC).applyQuaternion(rkQ).add(rkC); m.position.x -= Math.cos(ry) * a * Shell.R; m.position.z += Math.sin(ry) * a * Shell.R; m.quaternion.premultiply(rkQ); m.updateMatrixWorld(true);
}
function banked() { // 飞机转弯时，仓鼠跟着翅膀一起歪
  const { q, yaw } = S.fly, a = (q.bank || 0) * ez(S.fly.t / .3), m = Hamster.g; rkC.set(q.x, q.y, q.z); rkQ.setFromAxisAngle(rkA.set(-Math.sin(yaw), 0, -Math.cos(yaw)), a); m.position.sub(rkC).applyQuaternion(rkQ).add(rkC); m.quaternion.premultiply(rkQ); m.updateMatrixWorld(true);
}
const smell = () => seeds.some(s => s.bury && Math.hypot(s.m.position.x - P.x, s.m.position.z - P.z) < 7);
// 跑轮不用按键：朝着它走进去就开跑；松手就被轮子带着荡一下，然后自己下来（见 sway）；往别处走，马上下来。
// 人在轮子里，脚就得跟着轮子跑（tread），不看有没有按键：以前一松手腿就停，轮子还在全速转，它像个摆设一样站在里面。下来以后轮子自己接着转，那是留给拖家具的掩护。
// 要正对着往里走一小会儿才算，斜着路过不会被吸上去；下来以后得先松开方向键，才会再上去
const WHEEL_R = 11.1; // 轮子里踩着的那一圈，离轴心多远
const WHEEL_OUT = .4; // 从轮子里走出来用几秒
// 惯性够轮子转多快：1 是平常全速，只剩 2.5 秒时慢慢停下来。spinTo 换成每秒转多少弧度；spinW 是轮子这一刻真正的转速，人踩上去会把它拖慢
const spinK = () => clamp(S.cover / 2.5, 0, 1), spinTo = () => spinK() * 4.2 * (1 + S.rev * 1.2 + S.hot * .8);
let spinW = 0;
// 脚下的地面往后退多快。平时就是走路的速度；刚蹬起来那一下轮子还没转，脚先动
const tread = () => !S.wheel ? P.speed : S.wheelOut ? 2 * (-4.5 - S.wheelZ) / WHEEL_OUT * Math.max(0, 1 - S.wheelOut / WHEEL_OUT) : S.sway ? WHEEL_R * Math.abs(spinW - S.sway.v) : Math.max(spinK(), P.speed > 1 ? .35 : 0) * (44 + 18 * S.rev + 16 * S.hot);
let wheelIn = 0, wheelHold = false, wheelIdle = 0, wheelAway = 0, wheelLock = null;
const onWheel = () => { S.wheel = true; S.wheelT = S.wheelOut = 0; wheelIn = wheelIdle = wheelAway = 0; wheelLock = { x: 0, y: 0 }; P.air = false; P.vy = P.buf = 0; climbT = 0; if (S.phase === 'day') once('wheelD', '吱嘎吱嘎。跑起来，心就不慌了。', 4.5); };
const offWheel = turn => { if (!S.wheelOut) { S.wheelOut = .001; S.wheelZ = P.z - cz; S.wheelTurn = turn; wheelHold = true; } };
/* 松手以后，轮子和仓鼠互相较劲：脚一停就等于抓住了轮子，被它往后带上去三十来度；身子的重量又把轮子拖慢，于是荡回来，像跷跷板。
   轮子转满了：荡回来时它迈开腿往下跑，把轮子又蹬了起来，顺势跑出去，轮子接着空转（拖家具的掩护还在）。
   轮子还没转满：劲不够，人和轮子一起来回晃一下就停住。掩护也跟着没了，本来也只剩一两秒。
   P.wa 是人偏离最低点多少，v 是它变得多快。脚底下的速度就是轮子和人的转速差（见 tread），所以被带上去时脚是踩住的，往下跑时腿才动。
   写在每帧都走的地方，不写在 move 里：主人一伸手 move 就停了，人不能定在半空。开了“减少动态”就不荡，小跑几步直接下来 */
function sway(dt) {
  const q = S.sway ??= { v: 0, t: 0, light: S.cover < 2.5, run: false, back: false, done: false }, g = 32 * Math.sin(P.wa); q.t += dt;
  if (q.done) { q.v = 0; P.wa = lerp(P.wa, 0, Math.min(1, dt * 9)); spinW = lerp(spinW, spinTo(), Math.min(1, dt * 8)); return; }
  if (q.run) { q.v -= g * .62 * dt; spinW = lerp(spinW, spinTo(), Math.min(1, dt * 6)); }
  else { if (spinW > 3.3) spinW = lerp(spinW, 3.3, Math.min(1, dt * 18)); /* 转得再快也只带到这么高，不然就翻过去了 */ spinW -= (g + (q.light ? 1.8 * spinW : 0)) * dt; q.v = spinW * ez(q.t / .12); q.run = !q.light && spinW < .7; q.back ||= spinW < -.1; }
  P.wa += q.v * dt; if (q.light) S.cover *= Math.exp(-dt * 2.5);
  if (q.run ? P.wa < .12 : q.light && q.t > .2 && (q.back && spinW > 0 && P.wa > -.1 /* 一来一回，晃完了 */ || spinW * spinW / 2 + 32 * (1 - Math.cos(P.wa)) < .2)) { q.done = true; if (q.light) S.cover = 0; }
}
/* 甩飞：先粘在轮子上转一整圈（P.wa 从 0 到 2π，镜头和身子都跟着翻），再从敞开的那面飞出来，落在垫料上晕一会儿。
   这一圈里 P.x / P.z / P.f 不动，只有画面在转：第三人称的镜头就能停在原处看完，碰撞也不用管。
   开了“减少动态”就不转圈，直接飞出来 */
function fling() {
  let to = [-30, -4.5]; for (const [x, z] of [[-28, 1], [-32, 0], [-24, -1], [-36, -1], [-30, -2.5]]) if (ITEMS.every(t => [1, .5].every(k => { const u = lerp(-30, x, k), w = lerp(-7, z, k); return Math.abs(u - t.x) > t.hx + R || Math.abs(w - t.z) > t.hz + R; }))) { to = [x, z]; break; } // 别落到家具里
  S.wheel = false; S.wheelOut = 0; wheelHold = true; S.fling = { t: 0, spin: calm ? 1 : 0, x: cx + to[0], z: cz + to[1] }; P.speed = 0; P.h = EYE; A.whoosh(); for (let i = 0; i < 3; i++) setTimeout(() => A.squeak(1, 1.2), i * 140);
}
function flinging(dt) {
  const q = S.fling; P.tap = false; P.sp = true; P.speed = 0; P.vy = 0; P.pitch = lerp(P.pitch, 0, Math.min(1, dt * 12)); S.lay = false;
  if (!q.spin) { P.wa += 9.2 * dt; P.f = B; P.y = B + 1.6 + P.h; if (P.wa < TAU) return; P.wa = 0; q.spin = 1; A.hop(); puff(cx - 30, B + 4, cz - 7, 4, World.M.curl, 9); }
  const g = ground(q.x, q.z, B + 3), u = q.t = Math.min(1, q.t + dt / .5), k = Math.min(1, dt * 9); P.x = lerp(cx - 30, q.x, u); P.z = lerp(cz - 13, q.z, u); P.f = lerp(B + 1.5, g, u) + Math.sin(u * Math.PI) * 6.5; P.y = P.f + P.h;
  P.by += angle(Math.PI - P.by) * k; if (!third()) P.yaw += angle(Math.PI - P.yaw) * k;
  if (u < 1) return; S.fling = null; P.f = g; A.soft(); A.ring(.6); Hamster.bump(8); puff(P.x, P.f + .6, P.z, 9, World.M.curl, 13); if (!calm) P.shake = .22;
  found('fling'); S.daze = { t: 0, d: 1.3, soft: true }; if (!once('fling', '……谁把地转起来了。', 4)) say(S.flung === 2 ? '又被甩出来了。……下次抓紧点。' : '又被甩出来了。', 3); // soft：晕，但不疼——没有红屏，不掉吃的，也不加压力
}
let hotT = 0;
function hotter(dt, run) { // 第三次：抓住了，接着加速
  S.hot = Math.min(1, S.hot + dt / (run ? 5 : 6.5)); if (!S.hotN) { S.hotN = 1; say('抓住了！……这次没掉下来。', 2.4); } else if (S.hotN < 2 && S.hot > .45) { S.hotN = 2; say('轮子在晃。……再不停，要飞出去了。', 4); }
  if ((hotT -= dt) > 0) return; hotT = .3 - .14 * S.hot; hear('wheel', 0, () => A.creak(S.hot < .5)); if (S.hot > .2) puff(cx - 30 + rnd(-7, 7), B + 2, cz - 7, 1 + S.hot * 2 | 0, World.M.curl, 6 + 7 * S.hot);
}
let shown = '';
function drawAct(a) {
  // 换视角在游戏里也提一句：等玩家自己塞进第一颗吃的（走和 E 都会了，手上正好空下来）再说，不和开场挤在一起。
  // 默认在身后看着自己；鼠眼是另一种玩法，只提这一次，不催。触屏上「视角」按钮一直在，不用教
  const v = S.viewT > 0 && !document.body.classList.contains('touch') ? { id: 'view', key: 'V', label: S.tp ? '换成鼠眼看' : '换视角，看着自己' } : !S.seen.has('sq') && (S.phase === 'night' ? (S.sqHint = Math.max(0, (S.sqHint || 0) - dtG)) > 0 : own.st === 'life' && ['read', 'noodle', 'chin'].includes(S.life) && own.t > 3 && !inNest()) && !document.body.classList.contains('touch') ? { id: 'sq', key: 'F', label: '叫一声' } : null; // 她坐在跟前、你又没事做的时候提一次，按过就不再出现
  const can = a && (!a.off || a.shell); if (a?.dig && (a.quiet || holdId === 'dig' && hold > 0)) a = a.extra || null; // 正在刨的时候也不用再提示一遍。「动手」照样亮着，说明按了有用
  const k = (a ? a.id + a.label + (a.extra ? a.extra.id : '') + S.cheeks : '') + (v ? 'V' : ''); if (k !== shown) { shown = k; const one = q => `<div class="act${q.off && !q.key ? ' off' : ''}">${q.off && !q.key ? '' : `<kbd>${q.key || 'E'}</kbd>`}<span>${tr(q.label)}</span>${q.v == null ? '' : `<em>${tr('{0} 粮', q.v)}</em>`}<i></i></div>`; $('acts').innerHTML = (a ? one(a) + (a.extra ? one(a.extra) : '') : '') + (v ? one(v) : ''); want = a?.s || 0; markSeeds(); }
  const i = a && $('acts').querySelector('i'); if (i) i.style.width = (a.shell ? Math.min(1, own.f.p || 0) : a.id === 'wind' ? S.wind?.k || 0 : a.jam ? S.jam?.p || 0 : a.lift ? S.bite : a.nut ? S.nut.p : a.hold ? hold / a.hold : 0) * 100 + '%';
  { const b = $('bSpit'), t = !S.cheeks && ferryTip() ? '拿' : '吐'; b.hidden = !(S.cheeks && (S.zone === 'room' || atLid()) || t === '拿'); if (b.dataset.t !== t) { b.dataset.t = t; b.textContent = tr(t); } } $('bAct').style.opacity = can ? 1 : .4;
}
/* 小东西（loose.js）：走过去一碰就滚，按住 E 叼着拖。松手、爬高、钻洞、被抱走都会掉 */
const letGo = () => { if (!S.tow) return; S.tow.q.live = true; S.tow = null; }; let lsX = 0, lsZ = 0, towT = 0;
function dropped(q, h) { // 从高处掉下来，硬的会响。夜里她听得见，和自己摔下来一个道理
  const at = [q.x, q.y, q.z], w = Room.surface(q.x, q.z, q.y), soft = q.cloth || q.still || w === 'cloth' || Math.hypot(q.x + 8, q.z + 14) < 58 && q.y < 2; hear('loose', 0, () => soft ? A.step('cloth') : A.tap(Math.min(1, .35 + h / 70)), at); if (soft || h < 12) return;
  if (S.phase === 'night' && own.st === 'sleep' && !(S.boom > 0)) { S.wake = Math.min(100, S.wake + Math.min(13, h * .17) * nearK() * deepen()); once('dropN', '啪嗒。……好响。她没醒吧？', 4.5); if (S.wake >= 100) rouse(); } else once('dropD', '推下去了。……再推一个。', 4); decoy(q.x, q.y, q.z); /* 放在最后：把她吵醒的那一声，也是她醒来先去照的地方 */
}
function loose(dt) {
  const on = S.zone === 'room' && !BUSY.includes(own.st), vx = (P.x - lsX) / dt, vz = (P.z - lsZ) / dt, mv = Math.hypot(vx, vz) < 90; lsX = P.x; lsZ = P.z; if (S.tow && (!on || S.climb || S.hang || S.den || P.f - S.tow.q.y > 6)) { letGo(); eLock = true; }
  if (S.tow) { const r = Loose.tow(S.tow.q, S.tow.s, P, -Math.sin(F()), -Math.cos(F()), dt); if (r.moved > .02 && !S.tow.q.cloth && (towT -= dt) < 0) { towT = .2; A.drag(true); } if (r.off > 6) { letGo(); eLock = true; } } // 卡在东西后面了：松口
  toys(dt); Loose.tick(dt, on && !S.den && !S.climb && !S.hang && !S.fly && !S.cup && !S.ride ? P : null, mv ? vx : 0, mv ? vz : 0, S.tow?.q || S.wind?.q, { crash: crashed, bump: (q, k) => { q.cloth ? A.step('cloth') : A.tap(k * .35); if (q.roll) once('roll', '会滚。……再碰一下。', 3.5); }, knock: (p, q, k) => p.cloth || q.cloth ? A.step('cloth') : A.tap(k * .4), land: dropped }); if (S.ride) aboard(dt); /* 小车先走完这一帧，人再跟上，不然会落后一截 */
}
// ---------- 玩具 ----------
/* 屋里能玩的小东西。只留对“溜出去、躲开她、带东西回家”有点用的，光好看的不加；都不写教程，一次说一句就够。
   共用的一条规矩（decoy）：她醒着的时候，哪儿响，手电就去照哪儿。核桃、笔、玻璃珠、小车，凡是能弄出声的都算，所以推东西不再只有坏处。
   - 发条小车：按住 E 拧紧，越久冲得越远，松手就跑。撞到硬的咣一声，光就过去了；她睡着的时候，这一声也会吵醒她。撞在布上没声音。
     后面有斗：嘴里的倒进去（Q），上了发条就往笼子那边跑。嘴里的被抓会没收，车斗里的不会，过一夜也还在，所以是“先把粮送走”。
     装得越满跑得越近；撞上硬的撒一地、还响，撞上布（笼子脚下那袋垫料就是）一颗不掉：瞄得准不准才是玩法。最后一段得自己搬上去，不然笼子就白爬了。
     也能坐上去一起冲（见 riding）。
   - 纸飞机：从桌角飞回笼顶，几秒就到家，不用再从原路爬下去。嘴里塞得越满沉得越快，太贪就够不到笼顶，撞在玻璃上滑下来：不罚人，只是得自己爬毛巾。
   - 便利贴：踩上去就粘在背上，趴平了在硬地板上也骗得过光，只管一次。硬地板本来是最没地方躲的。
   - 闹钟：就在她脸旁边，按掉会“嘀”一声。换来的是她睡过头，这一夜长出一分钟。
   - 抱枕：落上去时按着空格，一下比一下弹得高。没什么用，就是好玩；但她就躺在旁边，弹多了会醒。
   - 泡面杯：唯一能带着走的藏身处。别的地方只能躲着等她睡，顶着杯子可以在她醒着的时候一点点挪回家。
     只有一条规矩：光照着的时候别动。第一次动了，她只是起疑，光停在杯子上盯三秒；盯着的时候再动，或者之后又动一次，才算被抓。
     代价是慢、只走得了平地、捡不了东西。走着的时候杯沿抬起来、露出小脚，一停就落地：动没动，自己和她都一眼看得出来。
   原型：小车停在哪只记到刷新页面为止；纸飞机、闹钟每天早上她会放回去、重新定好。 */
const DOZE_ON = 60, dawn = () => NIGHT + (S.late || 0); // 按掉闹钟，天晚亮一分钟（大约一个多小时）
const noted = () => !!S.memo && S.zone === 'room';
function decoy(x, y, z) { // 和“吱”共用 S.lure，一次醒来最多骗三回；光已经在路上了就不再改主意
  if (S.phase !== 'night' || !['warn', 'sweep'].includes(own.st) || own.pee || S.lure || (S.lureN || 0) >= 3 || own.st === 'sweep' && own.t > 7.6) return;
  S.lureN = (S.lureN || 0) + 1; S.lure = { p: new T.Vector3(x, Math.max(0, y), z), t: 0, thing: true };
}
const stir = n => { if (S.phase !== 'night' || own.st !== 'sleep' || S.last || S.boom > 0) return; S.wake = Math.min(100, S.wake + n * nearK() * deepen()); if (S.wake >= 100) rouse(); }; // 惊动她一下

function winding(dt) { // 拧发条：小车转到鼻子前面，身子站定，方向键只用来瞄准
  const w = S.wind, q = w.q, s = -Math.sin(F()), c = -Math.cos(F()), k0 = w.k; w.k = Math.min(1, w.k + dt / 1.3); P.speed = 0; P.f = lerp(P.f, ground(P.x, P.z, P.f), Math.min(1, dt * 12)); P.y = P.f + P.h;
  const d = 12.6 - 1.2 * ez(w.k), off = Loose.aim(q, P.x + s * d, P.z + c * d, Math.atan2(-c, s), Math.min(1, dt * 11)); w.off = off > 5 ? (w.off || 0) + dt : 0; if (w.off > .5) return void (S.wind = null, eLock = true, A.bonk()); // 前面顶着东西，转不过去：松口
  if (k0 < 1) q.key.rotation.x -= dt * 8; if (Math.floor(w.k * 10) !== Math.floor(k0 * 10)) { A.ratchet(w.k); Hamster.bump(1 + w.k); } if (w.k >= 1 && !calm) { q.x += rnd(-.05, .05); P.shake = Math.max(P.shake, .02); } noise(5, dt);
}
function launch({ q, k } = S.wind, rider = 0) {
  S.wind = null; q.w = 0; q.live = true; if (k < .1) return; const v = (42 + 180 * k) / (1 + .035 * (cargoN() + rider)) /* 装得越满跑得越近 */; q.vx = Math.cos(q.a) * v; q.vz = -Math.sin(q.a) * v; q.snd = .1; hear('loose', 0, () => A.zip(k), [q.x, q.y, q.z]); Hamster.bump(3 + 3 * k); if (!rider) once('car', '跑得比我还快。', 3);
}
let whirT = 0; const speeding = q => q.car && q.live ? Math.hypot(q.vx, q.vz) : 0;
function crashed(q, v) { // 小车撞上了
  const f = Math.cos(q.a) * q.vx - Math.sin(q.a) * q.vz > 0 ? -1 : 1, x = q.x + Math.cos(q.a) * f * (q.hl + 1.5), z = q.z - Math.sin(q.a) * f * (q.hl + 1.5), soft = Room.wall(x, z, q.y - 1.3)?.soft, k = Math.min(1, v / 170); q.w += rnd(-1, 1) * v * .05; hear('loose', soft || k < .3 ? 0 : .5, () => { if (soft) return A.soft(); A.knock(); A.tap(.4 + k * .6); }, [q.x, q.y, q.z]);
  if (soft) { if (S.ride) Hamster.bump(8); if (S.cargo.length && v > 40) once('dock', '撞在软的上面。……一颗没掉。', 4); return; } if (k < .3) return; if (S.ride?.st === 'go') toss(v); tipOut(q, v); stir(4 + 12 * k); decoy(q.x, q.y, q.z);
}
// ---- 运粮：Q 是“嘴和车斗之间倒”，嘴里有就全倒进去，嘴里空着就往外拿，拿到正好装满为止（硬塞还是得自己一颗颗来）----
const HAUL = 12, FOOT = [-48, -84], cargoN = () => S.cargo.reduce((a, k) => a + FOOD[k].s, 0);
const truckAt = () => { const q = Loose.toy('car'); return S.phase === 'night' && !S.last && S.zone === 'room' && !S.wind && !S.cup && !S.tow && !S.climb && !S.hang && !S.den && !S.stuff && !S.daze && !S.fling && !S.fly && !S.ride && !P.vy && !BUSY.includes(own.st) && !q.air && speeding(q) < 4 && Math.abs(q.y - P.f) < 1.6 && Loose.nearest(q, P.x, P.z)[1] < 6.4 ? q : null; };
const canTake = () => { for (let i = S.cargo.length - 1; i >= 0; i--) if (FOOD[S.cargo[i]].s <= MAXC - S.cheeks) return i; return -1; };
const ferryTip = () => !truckAt() ? undefined : S.bag.length && !(S.ferry?.dir < 0) ? { id: 'load', key: 'Q', label: '都倒进车斗', off: true } : canTake() >= 0 ? { id: 'unload', key: 'Q', label: '从车斗里拿', off: true } : undefined;
function ferry() { // 按了 Q。返回 true：小车接手了，不往地上吐
  const q = S.mode === 'play' && truckAt(); if (!q || !S.bag.length && canTake() < 0) return false; if (S.ferry) return true;
  if (S.bag.length && cargoN() + FOOD[S.bag.at(-1)].s > HAUL) { say('装不下了。……再放要掉出来。', 3.5); A.bonk(); return true; } S.ferry = { dir: S.bag.length ? 1 : -1, t: 0 }; return true;
}
function hauling(dt) {
  const q = Loose.toy('car'), f = S.ferry, sync = () => { if (Room.truck.key !== S.cargo.join()) Room.truck.show(S.cargo); };
  if (f && !truckAt()) S.ferry = null; else if (f && (f.t -= dt) <= 0) { f.t = .17; const up = f.dir > 0, i = up ? S.bag.length - 1 : canTake();
    if (i < 0 || up && cargoN() + FOOD[S.bag[i]].s > HAUL) { S.ferry = null; if (up) { if (i >= 0) say('装不下了。……再放要掉出来。', 3.5); else once('load', '放这儿。……脸轻多了。', 3.5); } }
    else { if (up) { if (!S.cargo.length || !S.from) S.from = [q.x, q.z]; S.cargo.push(S.bag.pop()); A.pop(); } else { S.bag.push(S.cargo.splice(i, 1)[0]); A.nib(1); P.stuff = .2; } drawSeeds(); sync(); if (up) Room.truck.drop(); Hamster.bump(1.4); } }
  sync(); Room.truck.tick(dt, speeding(q));
  if (S.cargo.length && S.from && !q.live && !S.wind && Math.hypot(q.x - FOOT[0], q.z - FOOT[1]) < 26 && Math.hypot(q.x - S.from[0], q.z - S.from[1]) > 50) { S.from = null; found('haul'); once('haul', '到家门口了。……剩下的，自己搬上去。', 4.5); }
}
const openTo = (q, a, d) => [.4, .7, 1, 1.15].every(e => { const u = q.x + Math.cos(a) * d * e, w = q.z + Math.sin(a) * d * e; return Math.abs(u) < 178 && Math.abs(w) < 148 && !Room.wall(u, w, q.y) && Math.abs(Room.top(u, w, q.y, 2) - q.y) < 2; }); // 从小车往 a 方向飞 d 远，路上没东西挡、落下来也站得住
function tipOut(q, v) { // 撞翻了：撞得越狠掉得越多，落在周围走得到的地方，一颗都不会真丢
  const n = Math.ceil(S.cargo.length * clamp((v - 30) / 90, .34, 1)); if (!S.cargo.length) return;
  for (let i = 0; i < n; i++) { const k = S.cargo.pop(), vy = rnd(30, 48), T = (vy + Math.sqrt(vy * vy + 180 * 3)) / 90; let x = P.x, z = P.z; for (let j = 0; j < 14; j++) { const a = rnd(0, TAU), d = rnd(8, 23); if (openTo(q, a, d)) { x = q.x + Math.cos(a) * d; z = q.z + Math.sin(a) * d; break; } }
    addFood(k, q.x, q.y + 3.5, q.z, vy, (x - q.x) / T, (z - q.z) / T).wait = .5; }
  if (!once('tip', '撒了一地。……她没听见吧？', 4)) say('撒了一地。……她没听见吧？', 2.5);
}
/* 坐车：拧着发条的时候按空格蹿进车斗，车就带着人冲。
   - 自己放车是“瞄准了就撒手”，坐上去是“路上还能救”：歪身子能拐弯，眼看要撞就再按一次空格跳下来。代价是人有分量，跑得近一点；撞上了自己也飞出去，晕一会儿；光照到车上没法装成一团毛。
   - 车停了自己下来，不多教一个“下车”。
   S.ride.st：hop 蹿上去 → go 跟着跑 → off 自己下来 / toss 撞飞 */
const RIDER = 6, piled = () => Math.min(1, Room.truck.top / 3), seatF = q => q.y + 1.7 + Math.min(4.5, Room.truck.top * .8) + .9 * (1 - piled()); // 空车时往前趴，前半身搭在车顶上，不然屁股会戳穿后面的钥匙；有货就坐在货上
function offCar() { const q = S.ride.q; S.ride = null; q.bank = 0; P.f = ground(P.x, P.z, q.y + 1); P.vy = 0; P.back = 0; lastX = P.x; lastZ = P.z; }
function hopOn() { const { q, k } = S.wind; S.wind = null; eLock = true; S.ahead = S.cloth = null; P.vy = P.buf = 0; P.air = false; S.lay = false; S.ride = { q, k, st: 'hop', t: 0, x: P.x, z: P.z, f: P.f, lean: 0, rest: 0 }; A.hop(); }
function riding(dt) {
  const w = S.ride, q = w.q, r = steer()[1], e = Math.min(1, dt * 8), sp = !!(key.Space || key.stand) || P.tap, hop = sp && !P.sp, v = speeding(q); P.sp = sp; P.tap = false; P.buf = P.vy = P.speed = 0; P.air = false; w.t += dt; P.h = lerp(P.h, EYE, e); P.flat = lerp(P.flat, w.st === 'go' ? .3 : 0, e);
  if (w.st === 'hop' && w.t >= .34) { w.st = 'go'; w.t = 0; w.from = [q.x, q.z]; A.tap(.35); Hamster.bump(6); launch({ q, k: w.k }, RIDER); once('drive', '抓紧——！', 2); }
  else if (w.st === 'go') {
    const u = r * Math.min(1, v / 60); q.w = -u * 1.25; w.lean = lerp(w.lean, u, e); q.bank = w.lean * .13; P.yaw += angle(q.a - Math.PI / 2 - P.yaw) * Math.min(1, dt * 4);
    if (hop && w.t > .15) { offCar(); P.f = seatF(q); P.vy = 26; P.air = P.hopped = true; P.f0 = P.top = P.f; A.hop(); return; } // 半路跳车，车自己接着跑
    w.rest = v < 5 ? w.rest + dt : 0; if (w.rest > .3) { const h = q.a - Math.PI / 2, s = r > 0 ? -1 : 1, a = [s * 1.57, -s * 1.57, s * 2.4, -s * 2.4, Math.PI, 0].map(d => h + d).find(a => openTo(q, Math.atan2(-Math.cos(a), -Math.sin(a)), 9)) ?? h + Math.PI; launchOff('off', a, 9, 4, .32); }
  } else if (w.st !== 'hop' && w.t >= w.d) {
    const hit = w.st === 'toss', { from, spilled } = w; offCar(); if (hit) { A.soft(); A.ring(.6); Hamster.bump(9); if (!calm) P.shake = .22; S.daze = { t: 0, d: 1.2, soft: true }; if (!spilled) once('driveHit', '……它没有刹车。', 4); }
    else { A.step('wood'); if (Math.hypot(q.x - FOOT[0], q.z - FOOT[1]) < 26 && Math.hypot(q.x - from[0], q.z - from[1]) > 50) { found('drive'); if (!S.cargo.length) once('driveHome', '坐车回家。……脚都没沾地。', 4.5); } }
  }
}
function launchOff(st, a, d, up, T) { const w = S.ride, q = w.q; Object.assign(w, { st, t: 0, d: T, up, x: P.x, z: P.z, f: P.f, yaw: P.by, x1: q.x - Math.sin(a) * d, z1: q.z - Math.cos(a) * d, a }); w.f1 = Room.top(w.x1, w.z1, q.y + 1, 2) || (onRug(w.x1, w.z1) ? 1 : 0); q.bank = 0; }
function toss(v) { // 撞上了：人接着往前飞。正前方挡着就从旁边擦过去，再不行才弹回来
  const w = S.ride, q = w.q, h = q.a - Math.PI / 2, d = 11 + Math.min(9, v / 18), a = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI].map(k => h + k).find(a => openTo(q, Math.atan2(-Math.cos(a), -Math.sin(a)), d)); w.spilled = S.cargo.length > 0; launchOff('toss', a ?? h + Math.PI, a == null ? 9 : d, 9, .6); A.squeak(1, 1.2);
}
function aboard(dt) { // 每帧等小车走完，再把人摆上去
  const w = S.ride, q = w.q, c = Math.cos(q.a), s = -Math.sin(q.a), v = speeding(q), sx = lerp(1.1, 2.6, piled()), x = q.x - c * sx, z = q.z - s * sx, f = seatF(q); let u = 1;
  if (w.st === 'hop') { u = Math.min(1, w.t / .34); P.x = lerp(w.x, x, u); P.z = lerp(w.z, z, u); P.f = lerp(w.f, f, u) + Math.sin(u * Math.PI) * 5; P.by += angle(q.a - Math.PI / 2 - P.by) * Math.min(1, dt * 12); }
  else if (w.st === 'go') { P.x = x; P.z = z; P.f = f + (calm ? 0 : Math.abs(Math.sin(w.t * 27)) * Math.min(.3, v / 500)); P.by = q.a - Math.PI / 2; }
  else { u = Math.min(1, w.t / w.d); P.x = lerp(w.x, w.x1, u); P.z = lerp(w.z, w.z1, u); P.f = lerp(w.f, w.f1, u) + Math.sin(u * Math.PI) * w.up; P.by = w.yaw + angle(w.a - w.yaw) * ez(u); }
  P.y = P.f + P.h; lastX = P.x; lastZ = P.z; lsX = P.x; lsZ = P.z;
}

/* 纸飞机。run：坐稳了往前溜，到边上就离地；air：滑翔；slide：撞上了，贴着往下滑；skid：落在什么上面，滑一小段停住。
   飞的时候左右键和鼠标都管转弯，机头慢半拍跟上来；没有上下键：能飞多远只看嘴里塞了多少，起飞前就决定了 */
function runway(q, a) { // 往这个方向溜出去，前面有没有一个够深的边，边外面又有没有地方飞
  const s = -Math.sin(a), c = -Math.cos(a); for (let d = 2, e = 0; d < 80; d += 2) { const x = q.x + s * d, z = q.z + c * d; if (Math.abs(x) > 180 || Math.abs(z) > 150 || Room.wall(x, z, q.y + .5)) return false; if (e) { if (d - e > 45) return true; } else if (q.y - Room.top(x, z, q.y, 1) > 14) e = d; else if (d > 32) return false; } return false;
}
function planeAt() {
  const q = Loose.toy('plane'); if (S.phase !== 'night' || S.last || q.air || P.vy || S.tow || Math.abs(P.f - q.y) > 4 || Loose.nearest(q, P.x, P.z)[1] > 4.5) return null;
  const a = [q.a - Math.PI / 2, F()].find(a => runway(q, a)); return a == null ? null : { id: 'plane', label: '坐上纸飞机', fn: () => { S.fly = { q, st: 'run', t: 0, v: 0, sink: 0, yaw: a, a0: q.a, x: P.x, z: P.z, f: P.f, y0: q.y }; S.lay = false; P.air = false; P.buf = 0; Room.planeOn(false); A.paper(); } };
}
function flying(dt) {
  const w = S.fly, q = w.q, r = steer()[1], e = Math.min(1, dt * 6), sp = !!(key.Space || key.stand) || P.tap, hop = sp && !P.sp; P.sp = sp; P.tap = false; w.t += dt; P.speed = P.vy = 0; P.air = false; P.flat = lerp(P.flat, .5, e); P.h = lerp(P.h, EYE, e);
  const sit = ez(w.t / .3), air = w.st === 'air', s = () => -Math.sin(w.yaw), c = () => -Math.cos(w.yaw);
  if (w.st === 'run' || air) {
    if (air) { P.yaw -= r * 1.9 * dt; const d = angle(P.yaw - w.yaw), u = clamp(d * 2.4, -1.35, 1.35); w.yaw += u * dt; q.bank = lerp(q.bank || 0, -u * .42, e); w.sink = lerp(w.sink, 22 + .9 * load() + 4 * Math.max(0, load() - MAXC) /* 从桌角出发：空着嘴到正好装满都落得到笼顶；硬塞超过六格的，差一点，撞玻璃 */, Math.min(1, dt * 2.2)); q.up = lerp(q.up, -.05 - w.sink * .006 + (calm ? 0 : Math.sin(w.t * 3.1) * .03), e); w.v = lerp(w.v, 74, dt * 2); if ((w.wind = (w.wind || 0) - dt) < 0) { w.wind = .32; A.glide(); } }
    else { P.yaw += angle(w.yaw - P.yaw) * e; if (w.t > .4) w.v = Math.min(66, w.v + 130 * dt); }
    q.a = air ? w.yaw + Math.PI / 2 : w.a0 + angle(w.yaw + Math.PI / 2 - w.a0) * sit; q.x += s() * w.v * dt; q.z += c() * w.v * dt; q.y -= w.sink * dt; const nx = q.x + s() * 8.5, nz = q.z + c() * 8.5, g = Room.top(q.x, q.z, q.y + .5, 1.5) || (onRug(q.x, q.z) ? 1 : 0);
    if (air && (Math.abs(nx) > 185 || Math.abs(nz) > 155 || Room.wall(nx, nz, q.y + .4))) { w.st = 'slide'; w.v = 0; hear('loose', .4, () => { A.paper(); A.tap(.5); }, [nx, q.y, nz]); stir(6); if (!calm) P.shake = Math.max(P.shake, .12); Hamster.bump(6); once('flyHit', load() > MAXC ? '撞上了。……塞太多，飞不高。' : '撞上了。……该拐弯的。', 4.5); }
    else if (air && g < q.y - 3 && !w.off) w.off = true; // 机身过了桌边才算真的飞起来
    else if (air && w.off && q.y <= g + .05) { q.y = g; w.st = 'skid'; A.paper(); }
    else if (!air && q.y - Room.top(q.x + s() * 3, q.z + c() * 3, q.y, 1) > 4) { w.st = 'air'; A.whoosh(); once('fly', '飞——！', 2); }
    if (air && hop) { S.fly = null; q.air = q.live = true; q.top = q.y; q.vx = s() * 30; q.vz = c() * 30; q.vy = q.r = 0; P.vy = 26; P.air = P.hopped = true; P.f0 = P.top = P.f; lastX = P.x; lastZ = P.z; return; } // 半路跳下来：摔不摔得着自己负责
  } else if (w.st === 'slide') { const g = Room.top(q.x, q.z, q.y + .5, 1.5) || (onRug(q.x, q.z) ? 1 : 0); q.up = lerp(q.up, .95, Math.min(1, dt * 9)); q.bank = lerp(q.bank, 0, e); q.x -= s() * dt * 7 * (1 - q.up); q.z -= c() * dt * 7 * (1 - q.up); q.y = Math.max(g, q.y - 34 * dt); if (q.y <= g) return alight(); }
  else { const g = Room.top(q.x, q.z, q.y + .5, 2) || (onRug(q.x, q.z) ? 1 : 0); q.up = lerp(q.up, 0, e * 2); q.bank = lerp(q.bank, 0, e * 2); w.v -= 190 * dt; if (w.v < 6 || Room.wall(q.x + s() * (8.5 + 1), q.z + c() * (8.5 + 1), q.y + .4)) return alight(); if (q.y - g > 4) { w.st = 'air'; w.sink = 4; w.off = false; } else q.y = lerp(q.y, g, e * 2); q.x += s() * w.v * dt; q.z += c() * w.v * dt; }
  q.top = q.y; Loose.put(q, [q.x, q.y, q.z, q.a, q.up, q.bank || 0]); const up = Math.sin(q.up); P.x = lerp(w.x, q.x + s() * up * -1.5, sit); P.z = lerp(w.z, q.z + c() * up * -1.5, sit); P.f = lerp(w.f, q.y + 1.9 + Math.max(0, up) * 1.4, sit); P.y = P.f + P.h; P.by = w.yaw; lastX = P.x; lastZ = P.z;
}
function alight() { // 下来。飞机留在落下的地方，找得到高处还能再飞；早上她会放回桌上
  const { q, yaw, y0 } = S.fly, home = P.f > TOPY - 1 && Math.abs(P.x - cx) < 52 && Math.abs(P.z - cz) < 28; S.fly = null; q.up = q.bank = 0; q.vx = q.vz = 0; Loose.put(q, [q.x, q.y, q.z, q.a, 0]); P.by = yaw; P.vy = 0; P.f = Math.max(P.f - 1.5, ground(P.x, P.z, P.f)); lastX = P.x; lastZ = P.z;
  if (home && y0 > 60) { found('fly'); once('flyHome', '直接到家。……以后都这么走。', 4.5); } else if (!S.seen.has('flyHit') || S.seen.has('flyHome')) once('flyOff', '……再来一次。', 3.5);
}

/* 便利贴：粘在背上。位置每帧贴着毛走，所以要在仓鼠动完以后再摆（见 view） */
const mA = new T.Vector3(), mB = new T.Vector3(), mC = new T.Vector3(), mN = new T.Vector3(), mM = new T.Matrix4(); let padT = 0; const MEMO = [4.25, -2.2, .1]; // 贴在背上哪儿：多高、多靠后、离毛多远
function sticky(dt) {
  if (S.memo || S.phase !== 'night' || S.zone !== 'room' || S.last || P.vy || BUSY.includes(own.st) || Math.hypot(P.x + 131, P.z - 61) > 3.6 || Math.abs(P.f - 76.8) > 1.5) return void (padT = 0);
  if ((padT += dt) < .12) return; S.memo = true; A.paper(); Hamster.doShake(); once('memo', '……粘住了。甩不掉。', 4);
}
function wearMemo(on = S.memo) {
  const m = Room.memo; if (Reel.on) m.visible = !!on; if (!on) return; if (!Reel.on) m.visible = S.zone === 'room' && !S.den && (third() || P.tk > 0) && Hamster.g.visible; Hamster.at(mA, 'spine', 0, MEMO[0], MEMO[1]); Hamster.at(mB, 'spine', 0, MEMO[0], MEMO[1] + 1.2); Hamster.at(mC, 'spine', 1, MEMO[0], MEMO[1]);
  mB.sub(mA).normalize(); mC.sub(mA); mN.crossVectors(mB, mC).normalize(); if (mN.y < 0) mN.negate(); mB.negate(); /* 没有胶的那头朝着尾巴 */ mC.crossVectors(mN, mB); m.position.copy(mA).addScaledVector(mN, MEMO[2]); m.quaternion.setFromRotationMatrix(mM.makeBasis(mC, mN, mB));
}
function dropMemo(quiet) { if (!S.memo) return; S.memo = null; const m = Room.memo; m.visible = !quiet; if (quiet) return; m.position.set(P.x + Math.sin(F()) * 4, ground(P.x, P.z, P.f) + .2, P.z + Math.cos(F()) * 4); m.rotation.set(0, F() + rnd(-.6, .6), 0); A.paper(); } // 用过就掉，留在地上

// 泡面杯。in：拱起杯沿钻进去，杯子落下来扣住；on：顶着走；out：从前面拱开走出去，杯子留在原地
const byCup = () => { const q = Room.noodle.q; return !!S.cup || !q.off && S.zone === 'room' && P.f < 3 && Math.hypot(P.x - q.x, P.z - q.z) < 20; }; // 在杯子里、杯子旁边，镜头都退远：杯子比仓鼠大一圈，不退就挡住半个屏幕，看不见光从哪边来
const CUP_V = 16, cupPut = (w, th, k) => { // 绕着一边的杯沿翻起来。k：1 翻起后面那边，-1 翻起前面那边
  const r = Room.noodle.R, d = r * (1 - Math.cos(th)) * k, s = -Math.sin(w.yaw), c = -Math.cos(w.yaw); Loose.put(w.q, [w.x + s * d, w.f + r * Math.sin(th), w.z + c * d, w.yaw + Math.PI / 2, -th * k]); };
const cupFits = (x, z, r = 5.9) => { if (Math.abs(x) > 176 || Math.abs(z) > 146) return false; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; if (Room.peak(x + Math.cos(a) * r, z + Math.sin(a) * r, P.f) > P.f + 2.6) return false; } return Room.peak(x, z, P.f) <= P.f + 2.2; }; // 两厘米多的小东西，杯沿一抬就过去了
function cupAt() {
  const q = Room.noodle.q; if (S.phase !== 'night' || S.last || S.cup || q.off || S.zone !== 'room' || P.vy || P.f > 2 || S.tow || S.drag || S.hang || BUSY.includes(own.st) || !near(q.x, q.z, 15)) return null;
  return { id: 'cup', label: '钻进泡面杯', fn: () => { S.cup = { q, st: 'in', t: 0, x: q.x, z: q.z, f: ground(q.x, q.z, 1.5), a0: q.a, x0: P.x, z0: P.z, yaw: Math.atan2(P.x - q.x, P.z - q.z), up: 0, way: 0 }; S.lay = false; P.air = false; P.buf = 0; Room.noodle.solid(false); A.paper(); once('cupIn', '……一股泡面味。能顶着走。', 3.5); } };
}
function cupOut() { // 往前走出去；前面顶着东西就换个方向
  const w = S.cup, a = [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, Math.PI].map(d => P.by + d).find(a => !Room.wall(P.x - Math.sin(a) * 9.5, P.z - Math.cos(a) * 9.5, P.f)); if (a == null) return A.bonk(); w.st = 'out'; w.t = 0; w.x = P.x; w.z = P.z; w.yaw = a; A.paper();
}
function cupping(dt) {
  const w = S.cup, q = w.q, sp = !!(key.Space || key.stand); P.sp = sp; P.tap = false; P.buf = 0; P.vy = 0; P.air = false; S.lay = false; w.t += dt; P.flat = lerp(P.flat, .25, Math.min(1, dt * 9)); P.h = lerp(P.h, third() ? 3 : .85 /* 眼睛贴着地，正好对着那条缝 */, Math.min(1, dt * 7));
  if (w.st !== 'on') { const T = .74, t = w.t, i = w.st === 'in', k = ez((t - .06) / .5), s = -Math.sin(w.yaw), c = -Math.cos(w.yaw); P.speed = k > 0 && k < 1 ? 20 : 0; P.step += P.speed * dt * .62; P.by += angle(w.yaw - P.by) * Math.min(1, dt * 14); if (!third()) P.yaw = P.by;
    if (i) { P.x = lerp(w.x0, w.x, k); P.z = lerp(w.z0, w.z, k); } else { P.x = w.x + s * 9.5 * k; P.z = w.z + c * 9.5 * k; } const th = .52 * ez((t - .13) / .2) * (1 - ez((t - .54) / .2) ** 2); /* 只拱起刚好够身子过去的那么高，鼻子到了才抬：抬早了、抬高了，就像杯子自己掀起来的 */ if (i && t < .28) { const y = w.yaw; w.yaw = w.a0 - Math.PI / 2 + angle(y - w.a0 + Math.PI / 2) * ez(t / .28); cupPut(w, th, 1); w.yaw = y; } else cupPut(w, th, i ? 1 : -1);
    if (t >= T) { cupPut(w, 0, 1); hear('loose', 0, () => A.cup(1), [w.x, w.f, w.z]); if (i) { w.st = 'on'; Hamster.bump(3); } else { S.cup = null; Room.noodle.solid(true); } } }
  else { let [f, r] = steer(); const m = Math.min(1, Math.hypot(f, r)), l = Math.hypot(f, r) || 1; f /= l; r /= l; const vx = -Math.sin(P.yaw) * f + Math.cos(P.yaw) * r, vz = -Math.cos(P.yaw) * f - Math.sin(P.yaw) * r, v = m > .1 ? CUP_V * m * (1 - load() * .045) : 0, ox = P.x, oz = P.z;
    if (!third()) P.by = P.yaw; else if (v) P.by += angle(Math.atan2(-vx, -vz) - P.by) * Math.min(1, dt * 8);
    if (v) for (const a of [0, .5, -.5, 1, -1, 1.4, -1.4]) { const c = Math.cos(a), s = Math.sin(a), e = v * dt * c, nx = P.x + (vx * c - vz * s) * e, nz = P.z + (vz * c + vx * s) * e; if (cupFits(nx, nz)) { P.x = nx; P.z = nz; break; } } /* 杯子是圆的：蹭到东西就贴着滑过去，不会卡死 */ const real = Math.hypot(P.x - ox, P.z - oz) / dt; w.way += real * dt; P.speed = v ? lerp(P.speed, real, Math.min(1, dt * 18)) : 0; // 一松手就停住，不滑行：说停就停是这个玩法的根本
    const was = Math.floor(P.step / Math.PI), u0 = w.up; P.step += real * dt * .75; if (Math.floor(P.step / Math.PI) !== was && real > 3) { A.step(onRug() ? 'rug' : 'wood'); } w.up += ((v ? 1 : 0) - w.up) * Math.min(1, dt * (v ? 14 : 22)); if (!v && u0 > .25 && w.up <= .25) A.cup(.45);
    const b = calm ? 0 : w.up * Math.min(1, real / 8), th = w.slit = lerp(w.slit || 0, third() ? -.1 * w.up : .15, Math.min(1, dt * 12)); /* 杯子没有洞：鼠眼里拿鼻子把前沿顶开一条缝，从缝里往外看。身后视角走起来抬的是后沿：镜头在后面，这样才看得见小脚在倒腾；一停就整个贴地 */ w.x = P.x; w.z = P.z; w.yaw = P.by; P.f = lerp(P.f, ground(P.x, P.z, P.f), Math.min(1, dt * 12)); w.f = P.f; const ah = third() ? 2.8 * w.up : 0; /* 走起来杯子往前错一点，屁股和后脚露在外面 */ Loose.put(q, [P.x - Math.sin(P.by) * ah, P.f + Room.noodle.R * Math.abs(Math.sin(th)) + w.up * .7 + Math.abs(Math.sin(P.step)) * .35 * b, P.z - Math.cos(P.by) * ah, P.by + Math.PI / 2, th, Math.sin(P.step) * .06 * b]); }
  P.y = P.f + P.h; lastX = P.x; lastZ = P.z;
}
/* 光正照着杯子。返回 true：被抓了。第一次只是起疑，所以很灵（不然走着穿过光的边缘都没事，停不停就没意义了）；真要抓的那次留大半秒给人松手 */
function spotted() {
  own.cupT = P.speed > 1.5 || S.cup.st !== 'on' ? (own.cupT || 0) + dtG : Math.max(0, (own.cupT || 0) - dtG * .6); if (own.cupT < (own.eyed ? .75 : .2)) return false;
  if (own.eyed || own.st !== 'sweep') { caught(own.st === 'pee' ? 'foot' : 'room'); return true; }
  own.eyed = true; own.cupT = 0; S.lure = { p: new T.Vector3(P.x, P.f, P.z), t: 1.3, cup: true }; if (!once('cupE', '……她在盯着看。别动。', 3.5)) say('……她在盯着看。别动。', 2.5); return false; // 借“光去照响的地方”那一套，把光留在杯子上
}
function knockCup() { // 被抓了：杯子碰到一边去
  if (!S.cup) return; const q = S.cup.q; S.cup = null; for (let i = 0; i < 12; i++) { const a = F() + 1.6 + i * TAU / 12, x = P.x + Math.sin(a) * 19, z = P.z + Math.cos(a) * 19; if (i === 11 || cupFits(x, z)) { Loose.put(q, [x, ground(x, z, 1.5), z, a, 0]); break; } } Room.noodle.solid(true); hear('loose', 0, () => A.cup(1), [q.x, q.y, q.z]);
}

// 抱枕：落上去的那一刻按着空格，就再弹一次。弹多高记在 S.bn 里，一松手就从头来
const onCush = () => S.zone === 'room' && P.f > 53 && Math.hypot(P.x - Room.cush.position.x, P.z - Room.cush.position.z) < 14;
function boing(h) { // 返回 true：弹起来了，这次不算落地
  if (!onCush() || h < .8) return false; /* 第一下常常是小跳着蹭上抱枕，落差只有一厘米多，也要弹得起来 */ squash.v += Math.min(9, 2 + h * .35); if (!(key.Space || key.stand || P.buf > 0 /* 踩着点一下一下按也行 */)) { S.bn = 0; return false; } P.buf = 0; S.bn = Math.min(4, (S.bn || 0) + 1); const k = S.bn / 4; P.vy = lerp(56, 98, k) * (1 - load(9) * .03); P.f0 = P.f; P.top = P.f; P.air = P.hopped = true; A.boing(k); Hamster.bump(-6 - 4 * k); once('boing', '……弹起来了。再高点！', 3); stir(2.5 + 2 * k); return true;
}
const squash = { k: 0, v: 0 };

function toys(dt) {
  sticky(dt); if (S.memo && S.squeeze) dropMemo(true);
  if (squash.k || squash.v) { squash.v += (-260 * squash.k - 11 * squash.v) * dt; squash.k += squash.v * dt; if (Math.abs(squash.k) < .002 && Math.abs(squash.v) < .02) squash.k = squash.v = 0; Room.cush.scale.y = 1 - clamp(squash.k, -.25, .5); }
  hauling(dt); const q = Loose.toy('car'), v = speeding(q); P.watch = v > 14 ? 1.3 : Math.max(0, (P.watch || 0) - dt); if (v > 14 && (whirT -= dt) < 0) { whirT = .085; hear('loose', 0, () => A.whirr(Math.min(1, v / 200)), [q.x, q.y, q.z]); } if (v > 40) noise(v * .06, dt);
}
function alarmAt() { // 闹钟
  return S.phase === 'night' && own.st === 'sleep' && !S.last && !S.late && P.f > 46 && P.f < 58 && near(43, -134, 12) ? (once('alarmN', '每天早上叫醒她的，就是这个小盒子。……按掉会怎样？', 5), { id: 'alarm', label: '按掉闹钟', hold: .7, fn: () => { S.late = DOZE_ON; World.setAlarm(false); hear('loose', .5, A.beep, [43, 54, -134]); found('late'); say('嘀。……明天她起不来了。', 4); stir(20); } }) : null;
}
function interact(dt) {
  const e = key.KeyE || key.act; if (!e) { eLock = false; hold = 0; if (S.drag) { S.drag = null; A.bonk(); } if (S.tow) letGo(); if (S.wind) launch(); } cur = find();
  P.grip = lerp(P.grip, (cur?.lift || S.drag) && e ? 1 : 0, Math.min(1, dt * 12)); let dig = 0;
  if (cur && !cur.off && e && !eLock) {
    if (cur.lift) liftLid(dt);
    else if (cur.nut) chew(dt);
    else if (cur.dig) { holdId = 'dig'; hold += dt; dig = 1; digging(dt); }
    else if (cur.wind) { S.wind = { q: cur.wind, k: 0 }; A.nib(1); cur = find(); }
    else if (cur.tow) { S.tow = cur.tow; A.nib(1); }
    else if (cur.grab) { S.drag = cur.grab; A.bonk(); once('grab', '抓牢了。走到哪，拖到哪。'); }
    else if (!cur.drag) { if (holdId !== cur.id) { hold = 0; holdId = cur.id; } hold += dt; if (cur.scr) clawing(dt); if (hold >= (cur.hold || 0)) { eLock = true; hold = 0; cur.fn(); cur = find(); } }
  }
  P.dig = lerp(P.dig, dig, Math.min(1, dt * 10)); if (S.viewT > 0) S.viewT -= dt; drawAct(cur);
}
let gt = 0, clawT = 0;
/* 坚果袋：整间屋只有这一袋咬得开。收获最大（五颗，将近半个冬天的粮），所以风险也要一路往上走，不能是按住等进度条：
   1. 塑料袋响得要命。只有她呼吸声响着的那两秒多盖得住，所以是跟着呼吸一口一口咬，被子也跟着一起一伏。一直按着不放，咬不完她就醒了。
      （顶天窗是靠跑轮盖声音，那是准备好了再动手；这里靠听，是当场的节奏。）
   2. 破开那一下哗啦一声，醒意猛涨一截：最大的风险就在得手的时候。
   3. 三颗滚出来，正好装满一嘴；还有两颗在袋子里，得再跑一趟，踩着袋子进去拿。
   洞会留到第二晚，咬不完不白咬。破开以后第二天她就夹上了，不能当粮仓。
   不想跑两趟，一口气全塞进嘴，会卡在自己咬的洞口，见 plugged。不做当场吃（没有饥饿，吃了没用），也不做咬塑料会生病（只会让人不敢试）。 */
const chewable = () => S.day > 1 && !S.nut.open && !S.nut.clip && P.f < 3 && P.x > -5 && P.x < 9 && Math.abs(P.z - Room.nuts.z) < 11 && -Math.sin(F()) > .3 /* 顶着整条封边都能咬，不用对准正中 */, scent = { kind: 'almond', m: { position: new T.Vector3(15, 1.5, 129) }, zone: 'room', far: 90 };
function chew(dt) {
  if (own.st === 'sit' && (S.walk.nib = (S.walk.nib || 0) + dt) > 1) return tut('nut'); // 就在她眼皮底下，咬不了几口
  const q = S.nut, hush = under(), k = Math.min(1, dt * 6), z = clamp(P.z, Room.nuts.z - 2.5, Room.nuts.z + 2.5), a = Math.atan2(-(Room.nuts.x + 7 - P.x), -(Room.nuts.z - P.z)); q.p = Math.min(1, q.p + dt / CHEW); Room.nuts.bite(q.p); scent.far = 90 + q.p * 70; noise(hush ? 4 : 46, dt);
  P.x = lerp(P.x, 1.6 + q.p * 1.6, k); P.z = lerp(P.z, z, k); P.by += angle(a - P.by) * k; if (!third()) { P.yaw += angle(a - P.yaw) * k; P.pitch = lerp(P.pitch, -.12, k); } P.stuff = .22;
  if ((gt -= dt) <= 0) { gt = .14; A.nib(hush); if (!calm) P.shake = Math.max(P.shake, hush ? .02 : .09); }
  if (!hush && S.wake > 24) once('nutLoud', '太响了！跟着她的呼吸声，一口一口咬。', 5);
  if (q.p >= 1) spill();
}
function spill() {
  S.nut.open = true; found('nut'); Room.nuts.set(1, true, false); eLock = true; A.tear(); Hamster.bump(6); if (!calm) P.shake = .3;
  [['almond', 6, 1, -13, -5], ['almond', 7, -2, -9, 6], ['peanut', 7, 3, -16, 2]].forEach(([k, x, z, vx, vz]) => addFood(k, x, 3, 129 + z, 16, vx, vz)); [['almond', 24, 126], ['peanut', 27, 132]].forEach(([k, x, z]) => addFood(k, x, 1.6, z).quiet = true);
  S.wake = Math.min(100, S.wake + 36); if (S.wake >= 100) rouse(); else say('哗啦——！……好多。', 4.5);
}
function clawing(dt) { clawT = .12; noise(S.cover > 0 ? 8 : 68, dt); if (S.phase === 'night' && S.wake > 24) once('clawN', '夜里挠，会把她挠醒的。', 4); if ((gt -= dt) <= 0) { gt = .13; A.claw(); if (!calm) P.shake = Math.max(P.shake, .05); } }
function digging(dt) {
  const s = Math.sin(F()), c = Math.cos(F()), got = soil.dig(P.x - cx, P.z - cz, -s, -c, dt, ITEMS); S.dug += dt; noise(6, dt); if (!third()) P.pitch = lerp(P.pitch, -.55, Math.min(1, dt * 2.5));
  if ((gt -= dt) <= 0) { gt = .1; if (got > .2) { A.dig(); puff(P.x - s * 4, P.f + 1, P.z - c * 4, 2, World.M.curl, 8); } }
  if (S.dug > 1.6) once('mound', '刨出来的垫料堆在身后，踩上去能高一点。', 5);
  for (const q of seeds) if (q.bury) { const p = q.m.position; if (soil.height(p.x - cx, p.z - cz) < p.y + .5) { q.bury = false; q.air = true; A.pop(); say('埋着的瓜子！'); } }
}
// 天窗门的角度。最后一档只顶得动这么多，“全开了”那一下是甩上去的
const lidAng = a => a > 3 ? a * .17 : a > 2 ? .31 + .09 * (a - 2) + .11 * ez((a - 2.92) / .08) : a > 1 ? .17 + .14 * (a - 1) : a * .17;
const lidY = u => CAGE.top + 1 + Math.max(0, u - HATCH.x0) * Math.tan(lid.rotation.z); // 门的底面，离合页越远抬得越高
function liftLid(dt) {
  liftAt = S.t; const m = S.cover > 0, out = mouth(); S.bite += dt / (S.guard ? 5.6 : 3.2); noise(m ? 3 : S.guard ? 34 : 30, dt); gt -= dt; if (S.guard) once('guard' + S.day, '她在天窗上压了本书。沉多了。', 4.5);
  P.by += angle((out ? 1 : -1) * Math.PI / 2 - P.by) * Math.min(1, dt * 5); if (!third()) { P.yaw = P.by; P.pitch = lerp(P.pitch, out ? -.1 : .5, Math.min(1, dt * 5)); } P.x = lerp(P.x, cx + (out ? 40 : 31.5), dt * 5); P.z = lerp(P.z, cz - 9.5, dt * 5); /* 站到屋脊上，才够得着 */ P.h = lerp(P.h, out ? 2.6 : Math.min(6.4, lidY(33) - P.f - 1.5), Math.min(1, dt * 12)); P.pushing = true;
  if (gt <= 0) { gt = .24; A.creak(m); if (!calm) P.shake = .12; }
  if (!m && S.wake > 24) once('loud', '太响了，她睡得不安稳了！跑轮转着的时候，她就听不见。', 5);
  if (S.bite >= 1) { S.bite = 0; S.gap++; A.snap(); eLock = true; say(S.cheeks > cap() ? '开了条缝，可腮帮子太鼓。再顶开点，或者硬挤。' : S.gap === 3 ? '全开了。' : '脑袋能过，身子就能过。', 4.5); }
}
const angle = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

// ---------- 爬 ----------
// 沿着 (dx, dz) 往前探：第一处"比脚高、又够得着"的家具顶面
function climbable(dx, dz, far) {
  if (S.zone === 'room') { for (let d = .6; d <= far; d += .3) { const x = P.x + dx * d, z = P.z + dz * d, t = Room.peak(x, z, P.f); if (t > P.f + CL) return null; if (t > P.f + 2.4 && !Room.soft(x, z, P.f, 2.4)) return { d, top: t, dx, dz }; } return null; }
  for (let d = .4; d <= far; d += .2) { const x = P.x + dx * d, z = P.z + dz * d; if (Math.abs(x - cx) > 47.6 || Math.abs(z - cz) > 23.6) return null; const top = ground(x, z, P.f); if (top > P.f + 2.4 && top > soilAt(x - cx, z - cz) + 1.5) return { d, top, dx, dz }; }
  return null;
}
function startClimb(h) {
  let e = h.d; while (e < h.d + 2.6 && Math.abs(ground(P.x + h.dx * (e + .2), P.z + h.dz * (e + .2), P.f) - h.top) < .1) e += .2;
  S.climb = { ...h, x0: P.x, z0: P.z, f0: P.f, e, u: 0, dur: .75 + (h.top - P.f) * .15, k: 0, tag: h.tag || 0, ti0: h.tag ? 1.4 : 0, rd: h.d + (S.zone === 'cage' && h.top < ROOF - .5 ? .9 : .1) /* 看得见的那条边：笼子里的家具，判定比模型大一圈 */, yaw: Math.atan2(-h.dx, -h.dz) }; P.vy = 0; P.air = false; P.speed = 0; S.ahead = null; climbT = 0; A.dig();
}
/* 跳：差一点没够到，就用前爪扒住边、后腿蹬几下翻上去，不用按键。跳得准的还是直接落上去，不会多出这一段。
   只看三件事：是跳起来的（自己走下去的不算）、已经往下掉了、身子还朝着它使劲。掉过了头，速度太快就抓不住。
   高度从起跳的地方算，只比平时能爬的多 GRACE。台阶一级差 4 厘米，所以还是一级都跳不过去，搭台阶、找布才有意义。
   往后拉就松手；塞得越满，蹬得越久。 */
const GRACE = 1.4, HANG = 4.5; // HANG：吊着的时候，脚离边有多远
function catchable(dx, dz) { const h = climbable(dx, dz, 4.6); return h && h.top - P.f0 <= P.cl + GRACE ? h : null; }
function startGrab(h) {
  startClimb(h); const c = S.climb, lo = Math.min(P.f, Math.max(c.top - HANG, ground(P.x, P.z, P.f) + .2)); Object.assign(c, { grab: true, lo, near: Math.max(0, h.d - 2.2), st: 0, dur: .8 + (c.top - lo) * .15 + load() * .05, ti0: 1.2 }); A.step('wood'); Hamster.bump(4); if (!calm) P.shake = .09;
}
const KICK = [0, .1, .32, .8], TOPK = [.3, .56, .8]; // 蹬一下上去一截，又滑回来一点，第三下才翻得过去：滑回来那一下才读得出“在使劲”
function grabbing(dt, back) {
  const c = S.climb; c.u += dt / c.dur; const u = Math.min(1, c.u), n = clamp((u - .14) / .5, 0, 1) * 3, k = Math.min(2, Math.floor(n)), q = n - k, push = u > .14 && q < .45 || u > .64;
  if (back && u < .64) { S.climb = null; P.vy = -.01; P.top = P.f; return; }
  if (u > .14 && k + 1 > c.k) { c.k = k + 1; A.dig(); A.bonk(); Hamster.bump(-3); if (S.zone === 'cage') puff(P.x, P.f + .4, P.z, 2, World.M.curl, 5); if (!calm) P.shake = .07; } c.st += dt * (push ? 20 : 6);
  const h = u > .64 ? lerp(KICK[3], 1, ez((u - .64) / .28)) : q < .45 ? lerp(KICK[k], TOPK[k], ez(q / .45)) : lerp(TOPK[k], KICK[k + 1], ez((q - .45) / .55)), go = c.go = lerp(c.near * ez((u - .02) / .14), c.e, ez((u - .62) / .38));
  P.x = c.x0 + c.dx * go; P.z = c.z0 + c.dz * go; P.f = u < .14 ? lerp(c.f0, c.lo, ez(u / .14)) : lerp(c.lo, c.top, h); P.h = lerp(P.h, EYE, Math.min(1, dt * 9)); P.y = P.f + P.h; P.speed = 0;
  if (c.u >= 1) { P.f = c.top; S.climb = null; A.step('wood'); Hamster.bump(3); if (S.zone === 'cage' && c.top > ROOF - .5) once('roof', '到屋顶了。往上顶。'); }
}
function climbing(dt, on, rest) { // rest：从布上翻顶时松了手，就扒在那儿等，不往回滑
  const c = S.climb; c.u += on ? dt / c.dur : rest ? 0 : -dt * 1.6 / c.dur; const u = clamp(c.u, 0, 1), q = clamp((u - .26) / .5, 0, 1) * 3, k = Math.floor(q); // 先伸手够到边，再蹬三下，最后翻上去
  if (on && k > c.k && k < 3) { A.dig(); A.bonk(); puff(P.x, P.f + .4, P.z, 2, World.M.curl, 5); if (!calm) P.shake = .06; } c.k = k;
  const rise = .84 * (Math.min(k, 2) + ez(q - Math.min(k, 2))) / 3 + .16 * ez((u - .76) / .2), go = c.e * ez((u - .56) / .42);
  P.x = c.x0 + c.dx * go; P.z = c.z0 + c.dz * go; P.f = lerp(c.f0, c.top, rise); P.h = lerp(P.h, EYE, Math.min(1, dt * 9)); P.y = P.f + P.h; P.speed = 0;
  if (c.u >= 1) { P.f = c.top; S.climb = null; if (c.tag) P.brink = { f: c.top, x: P.x, z: P.z, dx: c.dx, dz: c.dz }; A.step('wood'); if (S.zone === 'cage' && c.top > ROOF - .5) once('roof', '到屋顶了。往上顶。'); } else if (c.u <= 0 && c.tag) { P.f = c.f0; S.climb = null; S.hang = { dx: c.dx, dz: c.dz, t: 1.1, s: 0 }; } /* 退回布上，不是掉下去 */ else if (c.u <= 0) { S.climb = null; if (!on) once('slip', '一松手就滑下来了。一直往前使劲。'); }
}

// 抓着布或绳子往上爬：多高都行，松手会慢慢滑下来。塞得越满越慢
function hanging(dt, on, back) {
  const h = S.hang, beat = calm ? 1 : 1 + .62 * Math.cos(2 * P.hp - .9), /* 一把一把地上：手刚抓牢时拽得最快，伸手去够时几乎不动 */ v = on ? 18 * beat * (1 - load(10) * .06) : back ? -20 : h.t < 1.1 ? 0 : -6 /* 爪子勾得住：松一下手、换个方向，不会立刻往下掉 */; h.t = on ? 0 : h.t + dt; P.f += v * dt; P.hp += v * dt / STRIDE * TAU; h.v = v; h.cl = Math.min(1, (h.cl || 0) + dt * 5); P.speed = 0; P.vy = 0; P.h = lerp(P.h, EYE, Math.min(1, dt * 9)); h.cp = (on ? .62 : back ? -.4 : .25) * hg0(); // 往上爬就抬头看顶，往下滑就低头看地：不然满眼都是布，读不出高度
  const g = ground(P.x, P.z, P.f); if ((h.s -= Math.abs(v) * dt) < 0) { h.s = 3.4; A.cloth(); if (!calm) P.shake = .04; }
  if (P.f <= g) { P.f = g; if (!on) S.hang = null; }
  const her = own.st === 'sit' && onBack(); if (on && her && P.f > 26) { const a0 = Math.atan2(-h.dx, -h.dz), da = angle(Math.atan2(P.x - Room.LAP.x, P.z - Room.LAP.z + 5) - a0) * Math.min(1, dt * 1.6), a = a0 + da; h.dx = -Math.sin(a); h.dz = -Math.cos(a); if (third()) P.by += da; else P.yaw += da; } /* 斜着爬上来的，越往上越转向她头顶正中，不然会从头侧面翻过去掉下来 */ if (on && her) for (let i = 0; i < 6 && !Room.soft(P.x + h.dx * (R + .5), P.z + h.dz * (R + .5), P.f, .2) && Room.soft(P.x + h.dx * (R + 7), P.z + h.dz * (R + 7), P.f, .2); i++) { P.x += h.dx * 3 * dt; P.z += h.dz * 3 * dt; } // 她的头发越往上越往里收：贴着往上爬，不是直着升到半空
  if (on) for (let d = R; d <= R + 3.4; d += .4) { const x = P.x + h.dx * d, z = P.z + h.dz * d, t = Room.peak(x, z, P.f), n = Room.peak(x + h.dx * 2, z + h.dz * 2, P.f); if (t > P.f - .5 && t <= P.f + CL && n <= t + 3.8 && !(her && Room.peak(x + h.dx * 5, z + h.dz * 5, P.f) > t + 7) /* 发梢上的小台阶站不住，接着爬 */) { S.hang = null; startClimb({ d, top: t, dx: h.dx, dz: h.dz, tag: h.nar || 1.75 }); break; } } // 快到顶了：翻上去
  if (S.hang && on) for (let i = 0; i < 8 && !Room.soft(P.x + h.dx * 3.2, P.z + h.dz * 3.2, P.f, .2) && Room.soft(P.x + h.dx * 8, P.z + h.dz * 8, P.f, .2); i++) { P.x += h.dx * 6 * dt; P.z += h.dz * 6 * dt; } // 背包、衣服堆越往上越往里收：身子跟着贴过去，不然爬到一半就抓空了
  if (S.hang && !Room.soft(P.x + h.dx * 3.2, P.z + h.dz * 3.2, P.f, -3)) { // 斜着爬会爬出布边：先看看旁边还有没有布，有就转过去接着抓，真没有了才掉
    const a0 = Math.atan2(-h.dx, -h.dz); S.hang = null; for (const k of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.7, -1.7]) for (const d of [3.2, 5, 6.6]) { const dx = -Math.sin(a0 + k), dz = -Math.cos(a0 + k); if (!S.hang && Room.soft(P.x + dx * d, P.z + dz * d, P.f, -3)) { P.x += dx * (d - 3.2); P.z += dz * (d - 3.2); h.dx = dx; h.dz = dz; S.hang = h; } }
  }
  if (!S.hang && !S.climb && P.f > 5 && P.f - ground(P.x, P.z, P.f) < 2.5) P.brink = { f: P.f, x: P.x, z: P.z, dx: h.dx, dz: h.dz }; // 半路踩到一小块能站的地方，也和到顶一样替它看着边 P.y = P.f + P.h;
}
// 前面有没有布。不用正对着：偏二十几度也算；已经顶住走不动了，偏五十度也算
const clothAt = (a, stuck) => { for (const k of stuck ? [0, .45, -.45, .9, -.9] : [0, .45, -.45]) { const dx = -Math.sin(a + k), dz = -Math.cos(a + k); if (Room.soft(P.x + dx * 3.4, P.z + dz * 3.4, P.f) || Room.soft(P.x + dx * 2.6, P.z + dz * 2.6, P.f)) return { dx, dz }; } return null; };
const clothNear = () => { for (let i = 0; i < 8; i++) { const x = P.x + Math.cos(i * .785) * 3.3, z = P.z + Math.sin(i * .785) * 3.3; if (Room.soft(x, z, P.f, 1)) return true; } return false; };

// ---------- 移动 ----------
let denT = 0, sipT = 0, handT = 0, nestT = 0, sandT = 0, push = 0, pushIn = 0, shortT = 0, scrT = 0, climbT = 0, hangT = 0;
const steer = () => [(key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - stick.y, (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + stick.x];
function move(dt) {
  let [f, r] = steer();
  if (S.go) { // 按了 E：自己转身走过去。手一碰方向键就还给玩家；被东西挡住了，差得不多也算到了
    const q = S.go, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz) || .01; q.t += dt; if (Math.hypot(f, r) > .2 || S.sip || S.wheel || S.den || S.hang || S.climb || S.squeeze || S.drag || BUSY.includes(own.st)) S.go = null;
    else if (d < q.r || q.t > 1.6) { S.go = null; if (d < q.r + 4) q.fn?.(); if (S.sip || S.wheel || S.den || own.st === 'sniff' || own.st === 'ride') return; }
    else { const y = P.yaw, wx = dx / d, wz = dz / d; f = -Math.sin(y) * wx - Math.cos(y) * wz; r = Math.cos(y) * wx - Math.sin(y) * wz; if (!third()) P.yaw += angle(Math.atan2(-wx, -wz) - y) * Math.min(1, dt * 9); }
  }
  P.yaw += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * 2.4 * dt;
  const m = Math.hypot(f, r); if (m > 1) { f /= m; r /= m; }
  // 空格一键两用：走着按，立刻跳；站着按，松得快是原地蹦一下，按住是站起来张望。
  // 这样跳不用等松手才起跳，也不用多记一个键
  const sp = !!(key.Space || key.stand) || P.tap, press = sp && !P.sp, free = !sp && P.sp; P.tap = false; P.sp = sp; if (press) { P.spT = 0; P.hopped = false; } P.spT += dt; P.buf -= dt; const up = sp && !P.hopped, rear = up && P.spT > .15;
  const run = key.ShiftLeft || key.ShiftRight || (stick.on && m > .93), tp = third();
  // 第三人称：按键相对镜头，身体自己转过去；“往前顶”就是往任何方向推
  const vx = -Math.sin(P.yaw) * f + Math.cos(P.yaw) * r, vz = -Math.cos(P.yaw) * f - Math.sin(P.yaw) * r, into = q => tp ? vx * q.dx + vz * q.dz : f;
  if (S.den) return denning(dt, vx, vz);
  if (!tp) P.by = P.yaw; else if (m > .05 && !S.drag && !S.wheel && !S.climb && !S.hang) P.by += angle(Math.atan2(-vx, -vz) - P.by) * Math.min(1, dt * (S.wind ? 5 : 13));
  if (S.wind) return sp && S.wind.k > .3 ? hopOn() : winding(dt);
  S.lay = !!(key.KeyC || key.flat) && !S.wheel && !S.drag && !S.climb && !S.hang && !S.roll && !P.vy; P.flat = lerp(P.flat, S.lay ? 1 : 0, Math.min(1, dt * 9)); if (S.lay && m < .05 && own.st === 'away') { S.stress = Math.max(0, S.stress - dt * .012); once('lay', '摊成一片。软乎乎的。'); }
  const bx = cx + 36 - P.x, bz = cz + 17 - P.z, bd = Math.hypot(bx, bz), sill = !tp && S.zone === 'cage' && !S.lay && bd < 8.4 && P.f < B + 5 && (-Math.sin(F()) * bx - Math.cos(F()) * bz) / bd > .6; P.sill = lerp(P.sill || 0, sill ? 1 : 0, Math.min(1, dt * 7)); // 凑到饭碗边就扒着碗沿往里看：碗空没空，是要看得见的
  P.h = lerp(P.h, S.lay ? 1.8 : rear && !inNest() ? atLid() ? clamp(lidY(P.x - cx) - P.f - 2.3, EYE, EYE_UP) /* 头顶就是天窗，站不直 */ : EYE_UP : EYE + (sill ? 2.9 : 0), Math.min(1, dt * 5.5));

  if (S.wheel) { // 跑得越久，惯性留下的掩护越长，封顶 13 秒
    // 上来时镜头会转，手里还按着原来那个键：没换方向之前都算在跑，不然一上来就被判成要走
    if (wheelLock && S.wheelT < .1) wheelLock = { x: r, y: f }; else if (wheelLock && (S.wheelT > .5 && !tp || m < .2 || r * wheelLock.x + f * wheelLock.y < .7 * Math.min(1, m))) wheelLock = null;
    const along = wheelLock || (tp ? vz < .6 * Math.min(1, m) : vx > .5 * Math.min(1, m)), go = !S.wheelOut && m > .2 && along; wheelAway = !along && m > .3 ? wheelAway + dt : 0; wheelIdle = go ? 0 : wheelIdle + dt; /* 只要没在跑就算歇着：摇杆只歪一点点时，既不算跑也不算走开，会一直站在里面 */ if (go) { S.cover = Math.max(S.cover - dt, Math.min(13 + 5 * S.rev, S.cover + dt * (run ? 4.4 : 3.2))); if (S.cover >= 13) S.rev = own.st !== 'awake' ? Math.min(1, S.rev + dt / (run ? 2 : 3.6)) : run ? Math.min(1, S.rev + dt / 3) : Math.max(Math.min(S.rev, .22), S.rev - dt * .5) /* 给她跑的时候：不加速就一直稳稳的，加速也慢一点才失控，来得及松手 */; /* 满了还跑：越转越急 */ if (S.rev >= 1 && tight()) hotter(dt, run); P.step += dt * 15 * (1 + S.rev * .6 + S.hot * .5); P.speed = 44 + 18 * S.rev + 16 * S.hot; if (S.rev > .3) { once('rev', '越转越快了……腿快跟不上了。', 3); if (!calm) P.shake = Math.max(P.shake, .03 + S.rev * .07 + S.hot * .12); } } else { P.speed = 0; if (!S.wheelOut) P.step += dt * 15 * Math.min(1.4, tread() / 44); }
    // 上去和下来都用零点几秒转过去，不硬切：现在是走着走着就上去的，画面突然一甩会懵。转完鼠标就归玩家
    const out = S.wheelOut > 0, k = Math.min(1, dt * 10), face = out ? Math.PI : -Math.PI / 2; S.wheelT += dt; if (out) { S.wheelOut += dt; P.speed = 0; }
    P.x = lerp(P.x, cx - 30, k); P.z = out ? cz + lerp(S.wheelZ, -4.5, (q => q * (2 - q))(Math.min(1, S.wheelOut / WHEEL_OUT))) /* 和 tread 是同一条曲线：走出来的每一步都踩得住 */ : lerp(P.z, cz - 13, k); if (out || S.wheelT < .5) { P.by += angle((out && !tp && !S.wheelTurn ? P.yaw : face) - P.by) * k; if (!tp) { if (!out || S.wheelTurn) P.yaw += angle(face - P.yaw) * k; } else if (!out) P.yaw += angle(.35 - P.yaw) * k; P.pitch = lerp(P.pitch, tp ? P.pitch : 0, k); } else if (!tp) P.by = face;
    if (!S.sway) P.wa = lerp(P.wa, calm || !go ? 0 : .34 * ez((S.rev - .3) / .7) + S.hot * (.45 + .4 * Math.sin(S.t * 5.5)), Math.min(1, dt * (out ? 10 : 6))); if (S.rev >= 1 && go) { if (!tight()) { S.flung++; return fling(); } if (S.hot >= 1) return splat(); } // 跟不上轮子，身子一点点被带到后面去
    P.f = B; P.y = B + (out ? lerp(1.6, 0, clamp(S.wheelOut / .3, 0, 1)) : lerp(0, 1.6, clamp(S.wheelT / .3, 0, 1))) + P.h + (calm ? 0 : Math.sin(P.step * 2) * .16 * (out ? 0 : Math.min(1, tread() / 44)));
    if (S.wheelOut > WHEEL_OUT) { S.wheel = false; S.wheelOut = 0; P.z = cz - 4.5; } else if (wheelAway > .1) offWheel(false); else if (S.sway ? S.sway.done : wheelIdle > .7) offWheel(Math.abs(angle(P.yaw + Math.PI / 2)) < .9); return; // 自己歇下来的才帮忙转身朝外；按着方向下来的不动镜头
  }
  P.wa = lerp(P.wa, 0, Math.min(1, dt * 9)); if (S.climb) return S.climb.grab ? grabbing(dt, into(S.climb) < -.3) : climbing(dt, S.climb.tag ? m > .3 && into(S.climb) > -.45 * m || up : into(S.climb) > .2 || up, S.climb.tag && !(m > .3 && into(S.climb) < -.45 * m)); if (S.hang) return hanging(dt, m > .3 && into(S.hang) > -.45 * m || up, into(S.hang) < -.45 * m && m > .3); // 挂上去以后，只有明确往回拉才算下来，歪着推、往旁边推都接着爬：镜头一转，“往前”就不正对着布了
  if (S.roll > 0) { // 动作本身在 hamster.js 的 bathe；这里管挪到沙盆中间、扬沙、压出窝
    const b = Hamster.BATH - S.roll, k = Math.min(1, dt * 4); S.roll -= dt; P.speed = 0; P.h = lerp(P.h, S.roll > .3 ? 2 : EYE, Math.min(1, dt * 9)); P.y = P.f + P.h; P.x = lerp(P.x, clamp(P.x, cx - 37, cx - 27), k); P.z = lerp(P.z, clamp(P.z, cz + 14, cz + 16), k); P.by += angle((Math.sin(P.by) < 0 ? -1 : 1) * Math.PI / 2 - P.by) * k; if (b < .5) World.sandPress(P.x - cx, P.z - cz, .02); else if (b < 2.4) World.sandPress(P.x - cx, P.z - cz, .05);
    if ((sandT -= dt) < 0) { const hit = [.8, 1.4, 2.62, 3.2].some(h => Math.abs(b - h) < .07); sandT = b < .5 ? .09 : hit ? .05 : .16; puff(P.x + rnd(-2, 2), P.f + .7, P.z + rnd(-2, 2), hit ? 6 : 2, World.M.sand, hit ? 12 : 7); if (b < .5 || hit) A.dig(); else A.cloth(); } return; } if (S.sip) return sipping(dt, m, vx); reach(dt);
  const cage = S.zone === 'cage', slow = (1 - load() * .045) * (1 - .4 * ez(((P.hill || 0) - .4) / .5)) /* 上陡坡是一步一步爬的 */, dash = run && m > .3 && !S.lay && !rear && !S.drag ? (P.rt = (P.rt || 0) + dt) : (P.rt = 0), v0 = (S.lay ? 4.5 : rear ? 8 : run ? RUN * (1 + .3 * Math.exp(-dash / .16)) : WALK) * slow * Math.min(1, m), v = P.air ? Math.min(v0, 50) /* 跳得多远不跟着变，不然原来要垫脚的地方一跳就过去了 */ : v0, hd = tp ? m > .05 ? Math.atan2(-vx, -vz) : P.by : P.yaw, s = Math.sin(hd), c = Math.cos(hd), ox = P.x, oz = P.z;
  if (dash && dash <= dt && !P.vy) Hamster.bump(3); const digs = P.dig > .3; let blocked = null; if (tp) f = Math.min(1, m); // 从这里往下，f 都是“往身体前方使多大劲”
  S.ahead = !S.drag && P.vy > -25 ? climbable(-s, -c, 4.6) : null; if (P.air && S.ahead && S.ahead.top - P.f0 > P.cl) S.ahead = null; S.cloth = !cage && (!P.vy || P.air) && !S.ahead && clothAt(hd, P.speed < 9); hangT = S.cloth && (f > .3 || up) ? hangT + dt : Math.max(0, hangT - dt * .6);
  const mm = Math.max(.01, Math.min(1, m)), into2 = !cage && m > .3 && !digs && !P.air && denIn(vx / mm, vz / mm); if (into2) { S.ahead = S.cloth = null; hangT = climbT = 0; if ((denT += dt) > .1) { denT = 0; return enterDen(into2.d, into2.i); } } else denT = 0;
  if (cage && !digs && walkInto(dt, vx / mm, vz / mm, m)) return;
  // 跳得多高：刚好一级矮台阶。更高的还是得爬，不然垫脚、找布就都没意义了。腮帮子越满越跳不动
  const hop = 43 * (1 - load(9) * .055), low = S.ahead && S.ahead.top - P.f < hop * hop / 400 - .5; if ((press && (m > .05 || low) || free && P.spT < .24 && !P.hopped) && !S.cloth && (!S.ahead || low)) P.buf = .14;
  if (P.buf > 0 && !P.vy && P.f - ground(P.x, P.z, P.f) < 1.2 && !S.drag && !S.lay && !digs && !inNest() && !(!cage && Room.wall(P.x, P.z, P.f + 2.6)) && !(S.gap > 0 && (atLid() || mouth()))) { P.buf = 0; P.f0 = P.f; P.hopped = P.air = true; P.vy = hop; P.top = P.f; P.lunge = low && m < .05 ? 1 : 0; climbT = 0; A.hop(); Hamster.bump(-5); }
  if (P.air && P.vy < 8 && P.vy > -60 && !digs && !S.drag && (m > .05 ? f > .3 : P.lunge)) { const h = catchable(-s, -c); if (h) return startGrab(h); }
  if (P.air && P.lunge && m < .05) { P.x -= s * 17 * dt; P.z -= c * 17 * dt; } // 站着对准台阶按空格，会往前蹦上去
  if (hangT > .18) { hangT = 0; P.air = false; P.brink = null; S.hang = { dx: S.cloth ? S.cloth.dx : -s, dz: S.cloth ? S.cloth.dz : -c, t: 0, s: 0 }; once('hang', '布和绳子，爪子勾得住。多高都能爬。', 4.5); return; } climbT = S.ahead && f > .3 && S.ahead.d < 3.4 ? climbT + dt : Math.max(0, climbT - dt * .6); if (S.ahead && !digs && !P.air && (up || climbT > .3 && f > .3)) return startClimb(S.ahead); // 空格也能爬：很多人看到台阶会先按空格
  /* 刚从布上翻上来，手里多半还按着“往前”。布的顶边很窄，照走就从另一头掉下去，白爬一趟。所以先替它在边上停住；
     真想下去：松开过手，再朝外一直顶将近一秒。只是松一下再按不算，很多人就是一下一下按的。跳、走出一段了，也不再拦 */
  if (P.brink) { const b = P.brink; if (m < .2 || vx * b.dx + vz * b.dz < -.3 * m) b.let = true; b.w = b.hit ? (b.w || 0) + dt : 0; b.hit = false; if (P.air || P.vy < -40 || b.let && b.w > .9 || Math.hypot(P.x - b.x, P.z - b.z) > 32) P.brink = null; }
  if (S.drag) dragging(vx, vz, dt); else { const f1 = P.f, go = m > .05 && !digs, n = go ? Math.max(1, Math.ceil(v * dt / 1.6)) : 1; if (P.air) P.f = Math.min(P.f, P.f0 + 2.6); for (let i = 0; i < n; i++) { const x0 = P.x, z0 = P.z; if (go) { const u = v * dt / n * (cage ? 1 : clamp(1.2 - (P.up || 0) * .5, .3, 1)); /* 踩上衣服、裤腿这种软坎：身子先上去再往前，不然脸会从布里穿过去 */ P.x += vx * u; P.z += vz * u; } blocked = collide() || blocked; if (!cage && (P.brink || !go && !P.vy) && !P.air) { const a = ground(P.x, P.z, f1), b = ground(x0, z0, f1); if (a < f1 - 5 && b >= f1 - 5 || P.brink && a < P.brink.f - 7 && a < b - .2) { P.x = x0; P.z = z0; if (P.brink) P.brink.hit = true; } } /* 在 collide 之后查：旁边的椅背、墙也会把它从边上挤下去。背包顶是一小截一小截低下去的，所以也看离最高处差了多少 */ } /* 卡顿时一帧能跑出去四厘米，分几小步走，不然会穿过薄的东西 */ P.f = f1; if (!cage) plugged(ox);
    if (m < .05) wheelHold = false; const toWheel = cage && !wheelHold && !P.vy && !digs && !S.lay && m > .3 && P.f < B + 5 && Math.abs(P.x - cx + 30) < 8 && P.z - cz > -8 && P.z - cz < -7.8 + R + .8 && vz < -(tp ? .55 : .8) * Math.min(1, m) && (tp || f > .3 && c > .8); wheelIn = toWheel ? wheelIn + dt : 0; if (wheelIn > .12) return onWheel(); } // 跳只够翻上一级矮台阶：不能把跳的高度和爬的高度加在一起
  const tall = cage && blocked && blocked < 60 && blocked > P.f + P.cl && f > .3 && !S.drag && !inNest() && ground(P.x - s * 3.4, P.z - c * 3.4, 99) > P.f + P.cl; clawT -= dt; P.scr = lerp(P.scr, tall || clawT > 0 ? 1 : 0, Math.min(1, dt * 8));
  if (tall) { if ((shortT -= dt) < 0) { shortT = 9; say(P.f > B + 2 ? '还差一截。再垫高一点。' : '太高了，一次只爬得上矮的。'); } if ((scrT -= dt) < 0) { scrT = .16; A.dig(); } } else shortT = Math.min(shortT, 3);
  const real = Math.hypot(P.x - ox, P.z - oz) / dt; P.speed = lerp(P.speed, real, Math.min(1, dt * 18));
  const was = Math.floor(P.step / Math.PI); P.step += real * dt * .62 / Math.max(1, real / 42) ** .6 /* 跑快了步子也迈大，脚步声不至于连成一片 */; const hit = Math.floor(P.step / Math.PI) !== was && real > 3;

  // 高度：矮的自动爬上去，悬空就掉下来
  const g = ground(P.x, P.z, P.f); if (!cage && blocked && !blocked.soft && !blocked.hatch && f > .3 && !S.ahead && !S.cloth && real < 4 && (scrT += dt) > .5) { scrT = -6; once('hard', '太滑了，抓不住。得找布，或者能垫脚的。'); }
  if (P.f < g && g - P.f > 2.4 && !P.air && cage && !S.drag && m > .05) { const h = climbable(vx / Math.hypot(vx, vz), vz / Math.hypot(vx, vz), 3); if (h) return startClimb(h); }
  if (P.air && P.vy > 0 && P.f < g && g - P.f < 1.6) P.f = g + .01; // 垫料有小坡，刚离地时别被坡面吃掉这一跳
  P.up = P.air ? 0 : Math.max(0, g - P.f); if (P.f < g) { P.air = false; const up = g - P.f; P.f = Math.min(g, P.f + (up > 1.5 ? 20 : 34) * Math.max(1, real / 42) * dt); P.vy = 0; if (up > 2.4 && !P.climb) { P.climb = true; A.bonk(); if (cage && g > ROOF - .5) once('roof', '到屋顶了。往上顶。'); } }
  else if (P.f > g + .9 || P.vy) { if (P.vy === 0) P.top = P.f; P.vy -= (P.vy > 0 ? 200 : 260) * dt; P.top = Math.max(P.top, P.f); if (!P.vy) P.vy = -.01; if (!cage && P.vy < -20 && !onCush() /* 抱枕上是往下跳，不是勾着布往下滑 */ && clothNear()) { P.vy = -30; P.top = P.f; if (P.f > g + 4) once('slide', '爪子勾着布，刺溜滑下来。'); } P.f += P.vy * dt; if (cage && P.vy > 0 && P.f > ROOF && P.f > lidY(P.x - cx) - 4.4) { P.vy = -.01; A.bonk(); } /* 撞到天窗 */ if (P.f <= g) { P.f = g; P.vy = 0; const h = P.air; P.air = false; if (!boing(P.top - g)) land(P.top - g, h); } }
  else { P.f = lerp(P.f, g, Math.min(1, dt * Math.max(14, real / 3))); P.climb = false; }

  const air = !!P.vy, surf = cage ? 'bed' : Room.surface(P.x, P.z, P.f) || (onRug() ? 'rug' : 'wood'); if (hit && !air) { A.step(surf); if (cage && run && onSoil()) puff(P.x, P.f + .5, P.z, 2, World.M.curl, 5); }
  if (!cage && real > 3 && !air && S.phase === 'night') {
    if (surf === 'foil') { noise(run ? 130 : 46, dt); once('chips', '哗啦——！轻点！'); }
    else if (surf === 'keys') { noise(run ? 122 : 65, dt); if (S.buzzK !== S.day) { S.buzzK = S.day; Room.screen(true); setTimeout(() => Room.screen(false), 9000); once('keys', '踩到键盘了！屏幕亮了！'); } }
    else if (surf === 'wood') { if (real > LOUD) { noise(32, dt); /* 吵多少按跑过的路算，和以前一样：跑得快，一秒里就响得多 */ if (S.wake > 24) once('run', '木头太响，她睡得不安稳了。慢慢走，或者走地毯和衣服。', 5); } else if (S.cheeks > 3) noise(3 + S.cheeks * .6, dt); } else if (S.cheeks > MAXC) noise(1.5 + (S.cheeks - MAXC) * .5, dt); /* 脸拖在地上，毯子上也有声音了 */
    else if (surf === 'rug' || surf === 'cloth') once('rug', '软的。跑起来也没声音。');
    if (P.x > 72 && P.z < 39 && P.f < 10) once('under', '床底下。谁也看不见我。');
  }
  if (cage && !S.drag && smell()) once('smell', '这底下有瓜子味。');
  { let e = 0; if (!cage && !tp && real > 2) for (const d of [.8, 2, 3.2]) e = Math.max(e, ground(P.x - s * d, P.z - c * d, P.f) + 1.7 - P.f - P.h); P.eh = lerp(P.eh || 0, clamp(e, 0, 2.4), Math.min(1, dt * 16)); } // 鼠眼：前面是布的软坎，先把头抬过去，眼睛别从布里穿
  P.y = P.f + P.h + P.eh;

  // 钻天窗：开了缝，往外走就会往外挤；按空格也行，不用对方向
  const slip = S.phase === 'night' || own.st === 'away' || own.st === 'nosy', leap = press && slip && S.gap > 0; if (leap && atLid()) push = 9; if (leap && mouth()) pushIn = 9; const toOut = atLid() && slip && S.gap > 0 && vx > .4 && m > .5 && P.x > cx + 29; push = toOut || push > 8 ? push + dt : 0;
  if (push > .3) { push = -.9; if (S.cheeks > cap()) wedge(); else { S.squeeze = { t: 0, x: P.x, z: P.z }; A.squeeze(); } }
  const toIn = slip && mouth() && S.gap > 0 && vx < -.4 && m > .5 && P.x < cx + 41; pushIn = toIn || pushIn > 8 ? pushIn + dt : 0; // 回家也一样：往缝里走就会挤进去
  if (pushIn > .25) { pushIn = -.9; if (S.cheeks > cap()) wedge(true); else { S.squeeze = { t: 0, x: P.x, z: P.z, in: true }; A.squeeze(); } }
  if (S.jam && ((S.jam.t += dt) > 1.6 || !(atLid() || mouth()))) { S.jam.p -= dt * .25; if (S.jam.p <= 0 || !(atLid() || mouth())) S.jam = null; } // 歇着就慢慢滑回来，走开就算了
}
/* 脸比天窗大：不拦着，自己硬挤。每按一下空格（或往里拱一下）进去一点，超出多少就要多挤几下，每下都咯吱响。
   以前是“卡住了，吐一样”，等于一道墙；现在是一笔账：吐掉一样，还是赌她听不见。歇一口气她的呼吸会稳回来，可脸也会慢慢滑回来。 */
function wedge(back) {
  const n = 1 + S.cheeks - cap(), j = S.jam ||= { p: 0, k: 0, t: 0 }; j.p += 1 / n; j.t = 0; j.k++; noise(40, .1); Hamster.bump(j.k % 2 ? 4.5 : 3); if (!calm) P.shake = Math.max(P.shake, .3); A.squeeze(); $('squeeze').animate([{ opacity: 0 }, { opacity: .8 }, { opacity: 0 }], 380);
  if (j.p < .999) { if (j.k === 1 && !once('jam', '脸卡住了！……使劲！', 3)) say('又卡住了。使劲！', 2); return; }
  S.jam = null; S.squeeze = { t: .12, x: P.x, z: P.z, in: back }; A.pop(); Hamster.bump(7); if (n > 5) found('jam'); say('啵。', 1.6);
}
function land(h, hop) { Hamster.bump(clamp(h * .55, 1.5, 9)); if (hop && h < 9) { const w = S.zone === 'cage' ? 'bed' : Room.surface(P.x, P.z, P.f) || (onRug() ? 'rug' : 'wood'); A.step(w); if (w === 'bed') puff(P.x, P.f + .5, P.z, 3, World.M.curl, 6); else if (S.phase === 'night' && own.st === 'sleep' && !(S.boom > 0) /* 雷声盖得住跑步声，也该盖得住落地声 */ && ['wood', 'foil', 'keys', 'plate'].includes(w)) { S.wake = Math.min(100, S.wake + (w === 'wood' ? 7 : 22) * nearK()); if (S.wake >= 100) rouse(); } } // 硬地上蹦，落地那一下她听得见 // 从笼顶跳到备用垫料袋上是软的，直接跳到地板上是一声闷响
  if (h < 5) return; if (S.zone === 'cage') return A.soft(); const w = Room.surface(P.x, P.z, P.f), soft = w === 'cloth' || (!w && onRug() && h < 12);
  const rug = !w && onRug(); if (soft) { A.soft(); if (!calm) P.shake = .1; if (h > 12) once('bag', '软的。没出声。'); }
  else { A.thud(clamp(h / 40, .12, 1) * (rug ? .5 : 1)); if (h > HIGH && !rug) daze(h); if (h > 9) { if (!calm) P.shake = clamp(h / 70, .1, .45); if (own.st === 'sleep' && S.phase === 'night' && !(S.boom > 0)) { S.wake = Math.min(100, S.wake + clamp(h * (rug ? .7 : 1.7), 14, 88)); // 地毯垫着，只有一半响，也不会摔懵
       if (h > 25 && !S.daze) say('咚！……还好有地毯。'); if (S.wake >= 100) rouse(); } } }
}
/* 摔懵。从 25 厘米以上掉到硬地：趴着动不了一两秒，腮帮子里掉出一样。不会死，也不扣别的：
   仓鼠三十厘米外就看不清，看不见的高度不该一下判死；但也不能白摔，不然找布、找软的地方落脚就没有意义。
   最长 1.9 秒，比她醒来到打手电的 3.3 秒短，摔醒了她也还来得及躲 */
// 四周泛红，摔得越高越红，跟着缓过来一起褪掉。只红一下、不闪；开了色盲模式就用仓鼠眼里的红：一片发暗
const HIGH = 25, hurt = (k, sec) => { $('hurt').classList.toggle('dich', !!S.dich); $('hurt').animate([{ opacity: 0 }, { opacity: k, offset: .03 }, { opacity: k * .72, offset: .4 }, { opacity: 0 }], sec * 1000); };
function daze(h) {
  S.daze = { t: 0, d: 1 + clamp((h - HIGH) / 50, 0, 1) * .9 }; P.air = false; P.vy = P.buf = P.speed = 0; S.ahead = S.cloth = null; S.stress = Math.min(1, S.stress + .06); A.ring(S.daze.d); hurt(.55 + .45 * clamp((h - HIGH) / 50, 0, 1), S.daze.d + .8);
  if (!S.bag.length) return say('脑袋嗡嗡的……', S.daze.d + 1);
  const kind = S.bag.pop(), f0 = F(); let a = f0; for (let i = 0; i < 12; i++) { const b = f0 + (i % 2 ? 1 : -1) * (.5 + i * .26), x = P.x - Math.sin(b) * 10, z = P.z - Math.cos(b) * 10; if (Math.abs(Room.top(x, z, P.f, 2) - P.f) < 1.5 && !Room.wall(x, z, P.f) && !Room.wall(P.x - Math.sin(b) * 5, P.z - Math.cos(b) * 5, P.f)) { a = b; break; } } // 往空地上滚，别滚进墙里或床沿外
  drawSeeds(); A.pop(); const s = addFood(kind, P.x - Math.sin(a) * 3, P.f + 1.5, P.z - Math.cos(a) * 3, 24, -Math.sin(a) * 13, -Math.cos(a) * 13); s.wait = 1; if (S.walk && S.walk.got) S.walk.got = 0; say(tr('脑袋嗡嗡的……{0}飞出去了。', tr(FOOD[kind].n)), S.daze.d + 1.6);
}
function dazing(dt) {
  const q = S.daze; q.t += dt; P.tap = false; P.sp = true; S.lay = false; P.flat = lerp(P.flat, 1, Math.min(1, dt * 16)); P.h = lerp(P.h, 1.5, Math.min(1, dt * 14)); P.f = lerp(P.f, ground(P.x, P.z, P.f), Math.min(1, dt * 14)); P.y = P.f + P.h;
  if (q.t >= q.d) { S.daze = null; Hamster.doShake(); if (q.soft) return; setTimeout(() => S.mode === 'play' && !S.daze && ['sleep', 'sit'].includes(own.st) && once('daze', '下次先找软的地方落脚，或者抓着布滑下去。', 5), 1500); }
}
// 站在高处的边上提醒一声。仓鼠看不出下面有多深，画面里也只是一片糊。
// 照真的掉下去算一遍：边上有布能勾住就会滑下去，底下是软的也没事，这两种都不提醒。每 .12 秒算一次就够
let cliffT = 0, cliffA = false;
function cliff() {
  if (S.zone !== 'room' || P.vy || P.f <= HIGH || own.st === 'home' || own.st === 'grab' || own.st === 'shell') return null; if (Math.abs(S.t - cliffT) > .12) { cliffT = S.t; cliffA = falls(); } return cliffA ? { id: 'cliff', label: '太高了，会摔懵', off: true } : null;
}
function falls() {
  const s = -Math.sin(F()), c = -Math.cos(F()), go = (P.rt ? RUN : WALK) * .04; /* 一步 .04 秒走多远，和 move 用同一个速度 */ let x = P.x, z = P.z, y = P.f, d = 0;
  for (; d < 6; d += .75) { x = P.x + s * d; z = P.z + c * d; if (Room.wall(x + s, z + c, P.f)) return false; if (P.f - Room.top(x, z, P.f, 2) > 3) break; } if (d >= 6) return false;
  for (let i = 0, v = 0, top = y; i < 40; i++) {
    const nx = x + s * go, nz = z + c * go; if (!Room.wall(nx, nz, y)) { x = nx; z = nz; } v -= 10.4; const ny = y + v * .04, g = Room.top(x, z, y, 2.4);
    if (ny <= g) { const w = Room.surface(x, z, g); return top - g > HIGH && w !== 'cloth' && (!!w || !onRug(x, z)); } y = ny;
    for (let k = 0; k < 8; k++) if (Room.soft(x + Math.cos(k * .785) * 3.3, z + Math.sin(k * .785) * 3.3, y, 1)) { v = -30; top = y; break; }
  } return false;
}
function squeezing(dt) {
  /* 出去：扒住窗框，拉长了把自己拽上去，翻过框，落在外面。回来：头朝下探进来，前爪先够到屋脊，再把后半身放下来。爪子怎么抓见 slip */
  const q = S.squeeze, i = q.in; q.t += dt / 2; const t = q.t, k = ez(t), rf = ROOF + roofUp(-9.5); q.f ??= P.f;
  P.x = i ? lerp(lerp(q.x, cx + 35.5, ez(t / .4)), cx + 30, ez((t - .5) / .42)) : lerp(lerp(q.x, cx + 33.6, ez(t / .16)), cx + 42, ez((t - .56) / .42)); P.z = lerp(q.z, cz - 9.5, ez(t / .2)); P.f = i ? lerp(q.f, rf, ez((t - .3) / .45)) : lerp(q.f, TOPY, .3 * ez((t - .16) / .16) + .38 * ez((t - .33) / .15) + .32 * ez((t - .5) / .16)); P.y = P.f + lerp(P.h, EYE, k);
  P.by = P.yaw += angle((i ? 1 : -1) * Math.PI / 2 - P.yaw) * Math.min(1, dt * 9); P.pitch = lerp(P.pitch, 0, dt * 5); P.grip = Math.sin(k * Math.PI); $('squeeze').style.opacity = Math.sin(k * Math.PI) * .9 * (1 - P.tk); /* 脸被挤住的黑边只属于鼠眼 */
  if (q.t >= 1) { S.squeeze = null; $('squeeze').style.opacity = 0; P.vy = 0; if (i) { S.zone = 'cage'; P.f = ground(P.x, P.z, ROOF + 3); say(S.bag.length ? '到家了。回窝里，把吃的吐出来。' : '到家了。', 4.5); } else { S.zone = 'room'; Track.begin(0); P.f = TOPY; lastX = P.x; lastZ = P.z; if (!S.landed) { S.landed = true; S.trips++; S.buzz = 55; } if (S.phase === 'day') { S.nosyAt = Math.min(S.nosyAt || 1e9, S.t + 2.5); say('出来了！……她听见了。', 2.5); } else if (S.last) say('有风。从门那边吹来的。', 5); else if (!once('out', '出来了！那条毛巾一直垂下去，勾得住。回来也走这儿。', 5.5)) say('又出来了。'); } drawSeeds(); }
}

// ---------- 主循环 ----------
let amb = 2, rungA = 0, lidA = 0;
function update(dt) {
  { const g = P.gk > .35 || !!S.gv || ['ride', 'sniff', 'home'].includes(own.st); if (g !== own.gaze && (g || sayT <= 0)) { own.gaze = g; document.body.classList.toggle('gaze', g); } const cut = S.mode === 'play' && (['ride', 'sniff', 'home', 'fetch'].includes(own.st) && own.t > .6 || own.st === 'grab' || !!S.fin); const hug = !third() && S.mode === 'play' && !!own.f.hf?.eyes; if (hug !== !!own.hug) { own.hug = hug; document.body.classList.toggle('hug', hug); } if (cut !== !!own.cut) { own.cut = cut; document.body.classList.toggle('cut', cut); } /* 被捧着、被抓着时什么也按不了：按键和时间先收起来，画面留给她和仓鼠 */ } /* 竖屏上抬头看她的时候，字挪到上面去，别盖住她的脸；一句话没说完不挪回来 */
  S.t += dt; talkOn(dt); if (sayT > 0 && (sayT -= dt) <= 0) $('thought').classList.remove('on');
  for (const d of dust) if (d.l > 0) { d.l -= dt; d.v.y -= 40 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += dt * 9; if (d.l <= 0) d.m.visible = false; }
  packing(); Room.nuts.tick(dt); if (!S.last && S.zone === 'room' && S.mode === 'play' && S.phase === 'night' && sayT <= 0 && P.f < 3 && Math.hypot(P.x - Room.nuts.x, P.z - Room.nuts.z) < 13) { if (S.day < 2); else if (S.nut.clip) once('nutClip', '夹上了。……她知道是我。', 5); else if (!S.nut.open) once('nut', '坚果！就隔着一层塑料。', 4.5); }
  for (const s of seeds) { if (s.wait > 0) s.wait -= dt; if (s.m.glow) { const q = s.m.position, n = clamp(1.25 - Math.hypot(q.x - P.x, q.z - P.z, (q.y - P.y) * .8) / 45, 0, 1); s.m.glow.material.opacity = n * (S.phase === 'night' ? .3 : .1) * (1 + Math.sin(S.t * 2.4 + q.x) * .25); } if (s.bury) continue; if (s.grow) { const q = s.m.position, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz) || 1, a = S.zone === 'cage' ? clamp(1.35 - d / 4.6, 0, 1) * .75 : 0; s.a = lerp(s.a || 0, a, Math.min(1, dt * 9)); s.m.rotation.set(dz / d * s.a, s.ry, -dx / d * s.a + (calm ? 0 : Math.sin(S.t * 1.7 + q.x) * .025)); if (d < 15 && S.mode === 'play' && (found('sprout'), 1)) once('sprout', '湿木屑里冒了棵苗。……是我忘了吃的那颗瓜子。', 5); } const p = s.m.position, g = floorAt(s); if (p.y > g + .05) { s.vy -= 90 * dt; p.y += s.vy * dt; p.x += s.vx * dt; p.z += s.vz * dt; if (p.y <= g) { p.y = g; s.vy = s.vx = s.vz = 0; if (S.mode === 'play' && !s.quiet) A.step('bed'); s.quiet = false; } } else p.y = g; }
  lidA = lerp(lidA, own.st === 'grab' && S.zone === 'cage' ? LID / .17 /* 整个翻平，她的胳膊要从这儿进来 */ : S.squeeze ? Math.max(S.gap, 1 + .75 * Math.sin(clamp(S.squeeze.t, 0, 1) * Math.PI)) /* 钻的时候是拿背顶着门过去的 */ : S.gap + S.bite, Math.min(1, dt * 9)); if (own.st !== 'visit') lid.rotation.z = lidAng(lidA);
  if (S.wheel && !S.wheelOut && P.speed < 1 && !calm && S.mode === 'play') sway(dt); else { S.sway = null; spinW = lerp(spinW, spinTo(), Math.min(1, dt * 8)); }
  const rv = spinW * dt; if (S.mode === 'play' && !(S.wheel && P.speed > 1) && !S.fling && !S.daze && !S.squeeze) S.cover = Math.max(0, S.cover - dt); /* 惯性只在这里减：以前放在 move 里，钻进布洞、被抱起来时 move 不走，轮子就一直不停。甩飞、晕着、钻天窗那一两秒不减：人动不了，不该白白扣掉掩护 */ if (!S.fling && !(S.wheel && P.speed > 1)) S.rev = Math.max(0, S.rev - dt * .14); if (!(S.wheel && P.speed > 1 && S.rev >= 1) && S.hot && !(S.hot = Math.max(0, S.hot - dt * .5))) S.hotN = 0; rock(); World.spinG.rotation.z -= rv; rungA += Math.abs(rv); if (rungA > .5) { rungA = 0; const v = S.zone === 'cage' ? 1 : .35; const far = S.zone === 'room', wave = far && S.t - wheelT > 1.5; if (wave) wheelT = S.t; hear('wheel', wave ? .4 : 0, () => { A.rung(v); if (Math.random() < .55 + S.rev * .45) A.squeak(v, S.rev); }); }
  if (S.mode === 'play') {
    if (own.st !== 'grab' && own.st !== 'shell') { if (S.fin) parting(dt); else if (S.squeeze) squeezing(dt); else if (own.st === 'sniff' || own.st === 'ride' || own.st === 'fetch' || own.st === 'peer' || own.st === 'home' || own.st === 'swap' && own.t > 2.4) { P.speed = 0; } else { if (own.pat && !own.gave || S.gv && S.gv.t < .8) { P.speed = 0; } else if (S.fling) flinging(dt); else if (S.daze) dazing(dt); else if (S.stuff) stuffing(dt); else if (S.fly) flying(dt); else if (S.ride) riding(dt); else if (S.cup) cupping(dt); else move(dt); } }
    if (S.mode !== 'play') return;
    S.hid = S.zone === 'room' && !S.den && shaded(); owner(dt); if (S.mode !== 'play') return; interact(dt); loose(dt); watched(dt); groupNews(); Shell.tick(dt); feel(dt);
    if (S.phase === 'day') {
      S.morn ??= ITEMS.map(t => [t.x, t.z]); S.fuss = Math.max(0, S.fuss - dt * 4);
      if (own.st === 'away') {
        if (odd()) S.nosyAt ||= S.t + rnd(12, 20); else if (!near2() && S.zone === 'cage') S.nosyAt = 0; // 留着痕迹，她早晚会路过看见；自己挪回去了就没事
        const come = !S.visitedDay && S.t > S.visitAt && !(bedDay(S.day) && !S.calls && !S.fed) || S.peekAt && S.t > S.peekAt;
        if (S.nosyAt && S.t > S.nosyAt || come && odd()) { S.nosyAt = 0; S.peekAt = 0; if (!S.visitedDay) S.visitAt = Math.max(S.visitAt, S.t + 9); setOwn('nosy'); }
      } else if (['visit', 'peek', 'show'].includes(own.st) && own.t > .9 && red()) caught('day'); // 她就在跟前
      if (own.st === 'away' && !S.visitedDay && S.t > S.visitAt) { S.visitedDay = S.visited = true; own.leave = own.pat = own.gave = own.palm = 0; own.pry = null; setOwn(bedDay(S.day) && !S.calls && !S.fed ? 'swap' : 'visit'); }
      if (own.st === 'away' && S.peekAt && S.t > S.peekAt) { S.peekAt = 0; setOwn('peek'); }
      if (own.st === 'away' && S.showAt && S.t > S.showAt) { S.showAt = 0; setOwn('show'); }
      if (S.day > 1 && own.st === 'away' && !S.visitedDay && S.t > 9 && S.visitAt - S.t > 6 && sayT <= 0 && !S.calls && !S.seen.has('call')) once('callHint', '她还没来。去角落里挠玻璃，她听得见。', 5.5);
      if (S.nestHint > 0 && own.st === 'away' && S.visited && (S.nestHint -= dt) <= 0) say('困了。回木屋里睡一觉，等天黑。', 5);
      if ((amb -= dt) < 0) { amb = rnd(3, 7); hear('win', 0, A.bird); }
    } else if (own.st !== 'peer') {
      if (inPail()) { if (!S.pailT) say(S.seen.has('pail') ? '……又是这个桶。' : '滑进来了。……壁好滑，爬不上去。', 4.5); S.seen.add('pail'); found('pail'); S.pailT += dt; } else S.pailT = 0;
      S.visitedDay = false; if (!(own.st === 'awake' && own.f.ph === 2 && own.f.t > 60)) S.night += dt; /* 她等你的时候，头一分钟以后夜就不往前走：想久一点不吃亏 */ if (own.st === 'sleep') doze(dt);
      if ((amb -= dt) < 0) { amb = rnd(1.2, 2.6); hear('win', 0, A.cricket); }
      if (S.idea && !S.last && own.st === 'sleep' && sayT <= 0 && zz === 0 && (S.ideaT -= dt) < 0) { S.seen.add('idea_' + S.idea[0]); say(S.idea[2], 5.5); S.sqHint = S.idea[0] === 'lure' ? 9 : 0; S.idea = null; } // 等没人说话的时候才冒出来
      weather(dt); if (S.zone === 'room' && own.st === 'sleep' && !S.squeeze && !S.fin && (S.buzz -= dt) <= 0) { S.buzz = 60; if (S.ev === 'pee' && !S.peed) { S.peed = true; S.outNs = 0; rouse(false, true); } else rouse(true); }
      if (S.zone === 'cage' && own.st === 'sleep' && !S.trips && !S.seen.has('roof')) stuckHint(dt);
      if (S.gifts.length && P.f > 44 && sayT <= 0 && Math.hypot(P.x - 41.5, P.z + 127) < 13) S.gifts.length > 2 ? once('row3', '都摆在这儿。……她一颗也没吃。', 5.5) : once('row1', '我给她的那颗。……她没吃。', 5);
      if (S.last) { if (S.zone === 'room') nearDoor(dt); if (S.night >= dawn() && own.st !== 'home' && still4()) part('dawn', () => full('dawn')); if (S.night > dawn() - 45) once('lateL', '天快亮了。', 5); }
      else if (S.night >= dawn() && own.st !== 'grab') { if (inPail()) { if (own.st === 'sleep') pailed(); } else if (S.zone === 'room') { if (!S.fin) caught('dawn'); } else if (own.st === 'sleep' && still4()) part('light', endNight); } else if (S.zone === 'cage' && S.night > dawn() - 30 && !inNest() && sayT <= 0) once('lateC' + S.day, '天快亮了。该回窝了。', 4); else if (S.zone === 'room' && S.night > dawn() - 60) once('late' + S.day, '天快亮了。该往回走了。', 5);
      const mins = 23 * 60 + Math.floor(Math.min(dawn(), S.night) / NIGHT * 42) * 10, ck = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`; $('clock').textContent = ck; World.setClock(ck); drawEye(dt);
    }
  }
}
/* 第一晚就要搭台阶，这是全游戏最难想到的一步，卡住的人会直接关掉。
   一开始不说破，让人自己试；过一会儿还没上去，才由它自己嘀咕一句，一句比一句具体。上过一次屋顶就再也不出现。 */
const STUCK1 = [[40, '木桩和拱门挨在一起。……还差一级。'], [85, '花盆拖到拱门和木屋中间，就能一级一级爬上去。'], [140, '天窗就在木屋屋顶上面。爬上去，往上顶。']];
const STUCK = [[40, '木桩、拱门、花盆、木屋……一个比一个高。'], [85, '花盆拖到木屋边上，拱门挨着花盆，木桩挨着拱门。一级一级爬。'], [140, '天窗就在木屋屋顶上面。爬上去，往上顶。']];
function stuckHint(dt) { S.stuck += dt; if (sayT > 0 || S.drag) return; for (const [t, l] of S.day < 4 ? STUCK1 : STUCK) if (S.stuck > t && !S.seen.has('stuck' + t + S.day)) { S.seen.add('stuck' + t + S.day); if (t === 40 && built()) continue; return say(l, 5.5); } }
// 压力：不给数字。心跳、呼吸、视野变窄，都是你自己的感觉
// 仓鼠的心一秒跳五六下，听起来不是咚、咚，是一串很轻的突突突。
// 屏幕边缘的暗角不跟着一下一下闪：这个频率的闪烁会让人不舒服，所以只让它慢慢起伏
let beat = 0, pulse = 0, pant = 0;
function feel(dt) {
  const day = S.phase === 'day', bad = !day && own.st !== 'sleep' && !own.out && own.st !== 'home' && own.st !== 'awake' && !(own.st === 'call' && own.soft), d = S.wheel && P.speed > 1 ? -.075 : P.dig > .3 ? -.03 : bad ? hidden() || inNest() ? .01 : S.cup ? .025 : .06 : inNest() ? -.02 : S.zone === 'cage' && day ? .003 : -.006;
  S.stress = clamp(S.stress + d * dt, 0, 1); const s = clamp((S.stress - .45) / .4, 0, 1); P.fear = lerp(P.fear, s, Math.min(1, dt * 2.5)); pulse = .5 + .5 * Math.sin(performance.now() / 420);
  const hb = bad ? Math.max(s, .35) : s; if (bad && own.st === 'warn') beat = .3; // 她睁眼、配乐一收，紧接着就听见自己的心跳
  const edge = !day && own.st === 'sleep' && zz === 2 && S.mode === 'play'; tense = lerp(tense, edge ? 1 : 0, Math.min(1, dt * (edge ? 5 : 1.4))); if (edge && hb <= .3 && (beat -= dt) < 0) { beat = .3; A.heart(.34); } // 她快醒了：心跳先轻轻地起来
  if (hb > .3 && (beat -= dt) < 0) { beat = lerp(.23, .155, hb); if (own.st !== 'warn') A.heart(lerp(.45, 1, hb)); }
  if (s > .55 && (pant -= dt) < 0) { pant = lerp(.52, .38, s); if (own.st !== 'warn') A.breath(s); }
  $('fear').style.opacity = Math.max(P.fear * (.72 + (calm ? 0 : pulse * .28)), own.st === 'sleep' ? tense * .6 : 0); if (day && S.stress > .68 && own.st === 'away' && sayT <= 0) once('tight', '心跳好快。去跑轮，或者在沙盆里打个滚。', 5.5);
}
let eyeO = 0, breath = 0;
function drawEye(dt) { // 只在她醒着时睁开。睡着时藏起来，睡得多沉要自己听（doze）
  const up = own.st !== 'sleep', o = eyeO = lerp(eyeO, own.st === 'awake' ? 1 - .85 * (own.f.l || 0) /* 眼皮跟着她一起沉下去 */ : up ? 1 : 0, Math.min(1, dt * 8)), y = lerp(24, 1, o), d = `M4 14Q24 ${y} 44 14Q24 27 4 14Z`; $('watch').classList.toggle('on', up);
  $('eclip').setAttribute('d', d); $('ewhite').setAttribute('d', d); $('elid').setAttribute('d', `M4 14Q24 ${y} 44 14M4 14Q24 27 44 14`);
  if (up) { const safe = S.zone === 'room' && own.st !== 'grab' && own.st !== 'shell' && !own.out && (hidden() ? '照不到你' : blob() ? S.cup ? '像个杯子' : onSoft() ? '像一团毛' : '像张便利贴' : ''), l = tr(own.out ? '出去了' : safe || '醒了'), c = safe || own.out ? '#9fe0ca' : '#ff7d61'; $('elid').setAttribute('stroke', c); if ($('mood').textContent !== l) $('mood').textContent = l; $('mood').style.color = c; }
  $('spin').style.opacity = clamp(S.cover / 3, 0, 1); $('spinG').style.stroke = S.rev > .3 && (S.wheel || S.fling) ? '#ffb37a' : ''; $('spinG').setAttribute('transform', `rotate(${World.spinG.rotation.z * -57.3 % 360} 17 17)`);
}
// 第三人称镜头：跟在身后绕着它转。挡在中间的东西变网点（world.js），只有镜头自己要钻进实心东西里时才往前收
const gzP = new T.Vector3(), hv = new T.Vector3(), hu = new T.Vector3(), cq = new T.Quaternion(), ce = new T.Euler(0, 0, 0, 'YXZ');
// 进了木屋，镜头不跟进去：里面太窄，只能贴着毛拍。留在外面，把挡着的墙和屋顶整片变透，像看娃娃屋（nw：洞开多大）
function orbit(dt, k, sh) {
  P.nw = lerp(P.nw || 0, inNest() ? 1 : 0, Math.min(1, dt * 6)); P.fw = lerp(P.fw || 0, S.fling && !S.fling.spin ? 1 : S.wheel ? ez((S.rev - .25) / .6) : 0, Math.min(1, dt * (S.wheel ? 5 : 3))); // fw：轮子越转越急，镜头先拉远，翻那一圈才看得全
  const pk = P.pk = lerp(P.pk || 0, inPail() ? 1 : 0, Math.min(1, dt * 4)), pe = P.pe = lerp(P.pe || 0, own.st === 'peer' ? 1 : 0, Math.min(1, dt * 4)); // 掉进桶里，从桶口往下看才看得见自己；她探头进来时退远一点，脸和桶都在画面里
  const hk = P.hk = lerp(P.hk || 0, own.st === 'home' && own.t > PERCH ? 1 : 0, Math.min(1, dt * 1.8)); // 最后一晚被捧起来：镜头退远、放低，抬头看得见她的脸
  const tk = P.ptk = lerp(P.ptk || 0, own.st === 'visit' && own.pat && !own.gave ? 1 : 0, Math.min(1, dt * 2.6)); // 被摸的时候镜头退一点、放低一点：手和脸都要在画面里
  const gk = P.gk || 0; // 抬头看她（见 lookUp）：镜头绕到仓鼠另一边、放低、仰起来
  const sk = P.sk = lerp(P.sk || 0, own.f.hf ? 1 : 0, Math.min(1, dt * 2)); // 吸一口的时候：镜头平视、退到两张脸都在画面里
  const rk = P.rk = lerp(P.rk || 0, S.zone === 'cage' && P.f > ROOF - 1 && P.f < TOPY - 4 && P.lift < 1 ? 1 : 0, Math.min(1, dt * 5)); // 站在屋顶上，头顶就是笼顶：镜头放平，不然会顶到网，被挤得贴在毛上
  const ck = P.ck = lerp(P.ck || 0, P.gz > 0 && (own.st === 'call' && own.f.stop != null || own.st === 'home' && own.t < PERCH) ? 1 : 0, Math.min(1, dt * 1.6)); // 最后一晚她跪下来：退远一点、再仰一点，手和脸要在同一个画面里
  const held = own.st === 'sniff' || own.st === 'ride' || own.st === 'home' && own.t > PERCH || own.st === 'fetch' || own.st === 'sit' && own.t < 1, ride = own.st === 'ride' && (own.t > 1.5 || own.on.t0) || own.st === 'sniff' && own.t > .7, cage = S.zone === 'cage' && !ride, want = (1 + .5 * tk) * (1 + .75 * ck) * (S.fin?.k === 'door' && S.fin.t > 1 ? (S.fin.met ? 2 : 1.5) : 1) * (1 - .2 * (P.sk2 || 0)) * lerp(lerp(lerp((innerWidth > innerHeight ? 16.5 : 21) * (held ? 2.05 : own.st === 'shell' ? 1.9 : own.st === 'grab' && !own.f.in ? 1.45 : 1) * (1 + .75 * P.fw) * (1 + .55 * (P.fk = lerp(P.fk || 0, S.fly ? 1 : S.ride ? .8 : byCup() ? 1.5 : S.wind ? .35 : 0, Math.min(1, dt * 2.5)))) /* 飞的时候镜头退远一点，看得见要落在哪 */, 27, pk), innerWidth > innerHeight ? 60 : 72, pe), innerWidth > innerHeight ? 71 : 80, hk) * (1 + .15 * gk) * lerp(1, own.st === 'home' ? .6 : 1.12, sk) * (1 - .22 * (P.sn = lerp(P.sn || 0, own.f.hf ? own.f.hf.near || 0 : 0, Math.min(1, dt * 2.4)))), // sn：鼻子贴上来以后镜头推近，看得见它埋在毛里 // 在手上拉高拉远些，手、袖子和房间都看得见
     yaw = P.yaw, y0 = lerp(P.py, Math.min(P.py, ROOF + 3.9), rk) + 3.1 + 7 * P.fw, el0 = lerp(1, .8, tk) * lerp(lerp(lerp(clamp((held ? .68 : .47) - P.pitch * .95, .03, 1.32), clamp(1.14 - P.pitch * .3, .95, 1.3), pk), .74, pe), .06 + .2 * P.sn /* 高一点，越过她的拇指看得见你 */, Math.max(hk, gk, sk)) /* 从头顶上方看过去：再低，身体会挡住正前方的脚印 */, el = lerp(el0, Math.min(el0, Math.asin(clamp((TOPY - 2.5 - y0) / want, -.2, 1))), rk), cy = Math.sin(el), ch = Math.cos(el), sx = Math.sin(yaw), sz = Math.cos(yaw), at = d => [P.x + sx * ch * d, y0 + cy * d, P.z + sz * ch * d];
  const petted = own.st === 'visit' && own.pat && !own.gave, wt = petted ? want * 1.5 / (1 + .5 * tk) : want; let d = want; const hall = S.last && P.z > 120, bad = ([x, y, z]) => hall && z > 150 && z < 240 && x > DOOR.x0 + 4 && x < DOOR.x1 - 4 && y > 1 ? false : Math.abs(x) > 185 || Math.abs(z) > 155 || petted && (z > cz + 23 || Math.abs(x - cx) > 46) || (cage && !inNest() && P.f < ROOF - 2 && y < ROOF + .6 + roofUp(z - cz) && inBox(L(13, 39.4, -21, -.4), x, z)) || (cage ? z < cz - 25 && Math.abs(x - cx) < 49 ? false : y < soil.height(x - cx, z - cz) + .8 && Math.abs(x - cx) < 50 && Math.abs(z - cz) < 26 || y > TOPY - 2.4 && P.f < TOPY - 4 && P.lift < 1 : y < 1 || !!Room.wall(x, z, y - 2.2)); if (P.gz > 0) { if (P.go == null) { // 每个方向先算能退多远，再扣掉偏了多少：竖屏窄，偏一点她的脸就出画面了，宁可贴近一点
    const pen = innerWidth > innerHeight ? .5 : 1.5; let top = -9; for (const q of [0, .2, -.2, .4, -.4, .6, -.6, .85, -.85, 1.1, -1.1, 1.4, -1.4]) { const a = P.gy + q, clear = v => !bad([P.x + Math.sin(a) * v, P.py + 4.4, P.z + Math.cos(a) * v]); let v = 5; while (v < wt && clear(v + 1)) v += 1; const m = Math.min(1, v / wt) - Math.abs(q) * pen - (v < 8 ? .6 : 0) /* 连 8 都退不了，镜头就贴在墙里了 */; if (m > top) { top = m; P.go = q; P.gd = Math.max(7.5, v); } } } } else { P.go = null; P.gd = 0; } P.gs = lerp(P.gs || 0, P.gz > 0 && !petted ? (P.go || 0) * .55 : 0, Math.min(1, dt * 3)); // 身后有木屋挡着，就从旁边绕；绕开多少，镜头再往回转一半，不然她的脸会跑出画面
  if (P.gd) d = Math.min(d, P.gd); while (d > 6.5 && bad(at(d))) d -= .5;
  P.dist = lerp(P.dist, d, Math.min(1, dt * (d < P.dist ? 14 : 3))); const c = at(P.dist); c[0] = clamp(c[0], -186, 186); c[2] = clamp(c[2], -156, hall ? 240 : 156);
  cam.position.lerp(hv.set(c[0] + rnd(-sh, sh) * .3, Math.max(.7, c[1] + rnd(-sh, sh) * .5), c[2]), k); ce.set(-el + lerp(.13 + Math.max(0, P.pitch - .34) * .9 * (1 - pk), .4, pe) + .265 * hk * (1 - .8 * sk) + .16 * gk + .1 * ck - .4 * (P.cp = lerp(P.cp || 0, own.st === 'home' && own.t < PERCH ? 1 : 0, Math.min(1, dt * 3))) /* 站上手心：低头看那双在抖的手 */ + .19 * (P.cm = lerp(P.cm || 0, S.fin?.met ? 1 : 0, Math.min(1, dt * 1.6))) /* 在门槛上回头：抬起来一点，看得见她的脸 */, yaw - P.gs, 0); cam.quaternion.slerp(cq.setFromEuler(ce), k);
  const sc = own.st === 'ride' && own.shot; P.sk2 = lerp(P.sk2 || 0, sc ? 1 : 0, Math.min(1, dt * 2.6)); if (sc) (P.sa ||= new T.Vector3(...sc.slice(1))).lerp(hv.set(...sc.slice(1)), P.sk2 < .1 ? 1 : Math.min(1, dt * 3)); if (P.sk2 > .01 && P.sa) { hv.set(P.x, P.py + 2, P.z).sub(cam.position).normalize(); hu.copy(P.sa).sub(cam.position).normalize(); hv.lerp(hu, .6).normalize(); cq.setFromEuler(ce.set(Math.asin(hv.y), Math.atan2(-hv.x, -hv.z), 0)); cam.quaternion.slerp(cq, P.sk2 * k); } // 对着你和那样东西的中间：两样都在画面里
  cam.updateMatrixWorld(); const q = World.seeThru; hv.set(P.x, P.f + P.lift + 1.9, P.z).applyMatrix4(cam.matrixWorldInverse); P.ww = lerp(P.ww || 0, S.wheel ? 1 : 0, Math.min(1, dt * 6)); q.uHT.value = lerp(q.uHT.value, own.st === 'sniff' || own.st === 'ride' || own.st === 'home' || own.st === 'grab' && own.f.w > 0 ? .6 : .94, Math.min(1, dt * 14)); q.uHC.value.set(hv.x, hv.y, hv.z, S.den ? 0 : clamp(k * 2 - 1, 0, 1) * (1 + P.nw) * (1 - P.ww)); /* 在跑轮里不打洞：挡在前面的只有那圈边，打了反而一片麻点 */ hu.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); hv.set(P.x, P.f + 1.2, P.z).applyMatrix4(cam.matrixWorldInverse); q.uHU.value.set(hu.x, hu.y, hu.z, hv.dot(hu));
}
// 把玩法状态翻译成仓鼠的动作。鼠眼视角里身体不画，但影子还在：低头能看见自己的影子
const freeAhead = (dx, dz) => { for (let d = 1.6; d < 4.4; d += .4) { const x = P.x + dx * d, z = P.z + dz * d; if (S.zone === 'cage' ? Math.abs(x - cx) > 49.4 || Math.abs(z - cz) > 25.4 || ground(x, z, 99) > P.f + 2.6 : solidAt(x, z, P.f)) return d; } return 4.4; };
/* 往上爬的样子。真仓鼠爬布、爬绳不是整只平移上去的：一只前爪先伸过头顶勾住，身子拉成长条，再把自己拽上去，后腿跟着蹬一步。
   最要紧的只有一条：抓住了的爪子在世界里是不动的，动的是身子。所以爪子的位置都按“爬了多高”算，不按时间算——爬得快慢、停下、往下滑，都不会打滑。
   STRIDE：四只爪子各挪一次，身子上去多少厘米；DUTY：一圈里有多少是抓着的。
   下面每种爬法都返回 { s 沿着前进方向多远, y 世界高度, x 离中线多远, a 那个面有多陡, w 抓多牢 }，由 puppet 换算成仓鼠自己的坐标，交给 hamster.js 的 pin。 */
const STRIDE = 5.6 /* 小步快倒。步子大了，手就得伸得老长去够 */, DUTY = .62, gait = p => { p -= Math.floor(p); if (p < DUTY) return { r: .5 - p / DUTY, up: 0 }; const q = (p - DUTY) / (1 - DUTY); return { r: ez(q) - .5, up: Math.sin(q * Math.PI) }; };
const legAt = (d, f) => (d > 0 ? 0 : .5) + (f ? 0 : .56); // 对角的两只一前一后
// 布面在身子前面多远；y 比布顶还高就返回 null
const faceAt = (h, y, side) => { for (let d = 0; d < 6.5; d += .3) { const x = P.x + h.dx * d - h.dz * side, z = P.z + h.dz * d + h.dx * side; if (Room.peak(x, z, y - 4) > y) return Math.max(0, d - .15); } return null; };
function clothPins(h, yc) { // 吊在布上、绳子上
  const p = P.hp / TAU, lo = ground(P.x, P.z, P.f), L = STRIDE * DUTY; if (h.nar == null) h.nar = faceAt(h, P.f + 2, 1.5) == null || faceAt(h, P.f + 2, -1.5) == null ? .42 : 1.75; // 绳子细，两只手得抓在一起
  return (d, f) => { const g = gait(p + legAt(d, f)), wide = h.nar > 1; let x = f ? h.nar + (wide ? .85 : 0) - (wide ? .35 * Math.max(0, g.r) : 0) : wide ? 2.6 : .7 /* 四只爪子张开抓着布，像老鼠爬窗帘。以前都收在身子底下，从背后一只也看不见 */, y = Math.max(lo, yc + (f ? 3.3 : -2.3) /* 手扒在脸颊两边，胳膊短短的，只露出小臂和爪子 */ + g.r * L), a = Math.PI / 2, s = faceAt(h, y, d * x); if (s == null && wide) { x = 2.1; s = faceAt(h, y, d * x); } /* 布边上够不着那么宽，就往里收 */ for (let i = 0; s == null && i < 8; i++) { y -= .6; a = .5; s = faceAt(h, y, d * x); } return { s: (s ?? 3) + (wide ? -.25 /* 爪子按在布面上：再往里就陷进布里看不见了 */ : .55 /* 绳子比挡人的那块细 */) - g.up * .9, y, x, a, ry: wide ? d * (f ? .3 : .6) : 0 /* 脚尖朝外撇 */, far: .22, w: h.cl || 0 /* 刚跳上去的第一帧 cl 还没有值：不垫个 0，爪子的位置会变成无效数字，而且一直坏下去，整只仓鼠就不见了 */ }; };
}
// 一只爪子按时间表换抓点：[什么时候松手, 什么时候抓住, s, y, a]
const holds = (u, K) => { let i = 0; while (i < K.length - 1 && u > K[i + 1][0]) i++; const b = K[i], c = K[Math.max(0, i - 1)], q = i ? clamp((u - b[0]) / (b[1] - b[0]), 0, 1) : 1, e = ez(q), up = Math.sin(q * Math.PI) * .8; return { s: lerp(c[2], b[2], e) - up * .5, y: lerp(c[3], b[3], e) + up * .6, a: lerp(c[4], b[4], e) }; };
function ledgePins(c, u) { // 爬台阶：伸手扒住边，后腿在立面上一脚一脚蹬，翻上去。跳上来扒住的（grab）是从吊着开始
  const H = c.top - c.f0, V = Math.PI / 2, fx = c.tag ? Math.min(1.5, c.tag) : 1.5, s1 = c.rd - .15, w = ez(u / (c.grab || c.tag ? .06 : .1)) * (1 - ez((u - .92) / .08)), in1 = c.rd + 1;
  return (d, f) => {
    const l = d > 0 ? 0 : 1; if (f) return { x: fx, w, ...holds(u, c.grab ? [[0, 0, c.rd + 1.2, c.top + .15, .15], [.7 + l * .08, .84 + l * .08, c.e + 2.2, c.top, 0]] : [c.tag ? [0, 0, s1, c.f0 + 4 - l * 2, V] : [0, 0, 2.2, c.f0, 0], [.03 + l * .07, .15 + l * .08, c.rd + 1.2, c.top + .15, .15], [.62 + l * .09, .76 + l * .09, c.e + 2.2, c.top, 0]]) };
    if (c.grab) { const n = clamp((u - .14) / .5, 0, 1) * 3, i = Math.min(2, Math.floor(n)), mine = i % 2 === l, q = n - i, y = c.top - 3.6 + i * .75; return u > .64 ? { x: 1.5, w, ...holds(u, [[0, 0, s1, c.top - 2.2, V], [.66 + l * .1, .8 + l * .1, in1, c.top, 0]]) } : { x: 1.5, s: s1 - (mine ? 0 : .5), y: mine ? y - Math.max(0, q - .45) * 1.6 : y + .2 + ez(q) * .9, a: V, w }; } // 蹬一脚，滑一点，换另一脚
    return { x: 1.95, w, ...holds(u, [c.tag ? [0, 0, s1, c.f0 - .6 - l * 1.4, V] : [0, 0, -.9, c.f0, 0], [.27 + l * .13, .37 + l * .13, s1, c.f0 + H * (.22 + l * .16), V], [.5 + l * .1, .59 + l * .1, s1, c.top - .9, V], [.72 + l * .11, .84 + l * .11, in1, c.top, 0]]) };
  };
}
const RIM = 36.4; // 天窗靠外那条框
function slipPins(q) { // 钻天窗。s 从 q.x 算起，往前进的方向
  const t = q.t, i = q.in, V = Math.PI / 2, S1 = u => i ? q.x - cx - u : cx + u - q.x, S0 = u => i ? q.x - (cx + u) : S1(u), rf = ROOF + roofUp(-9.5), w = ez(t / .05) * (1 - ez((t - .93) / .07));
  return (d, f) => { const l = d > 0 ? 0 : 1, F1 = i ? [[0, 0, S0(q.x - cx - 2.2), TOPY, 0], [.04 + l * .08, .13 + l * .08, S0(RIM + .4), TOPY + .1, 0], [.24 + l * .08, .33 + l * .08, S0(35.5), 39.4 - l, V], [.4 + l * .09, .53 + l * .09, S0(33 - l), rf + .1, 0], [.62 + l * .12, .74 + l * .12, S0(27.8), rf, 0]] : [[0, 0, 2.2, q.f, 0], [.03 + l * .05, .11 + l * .05, S1(RIM - .1), TOPY + .1, .35], [.56 + l * .08, .66 + l * .08, S1(39.6), TOPY, 0], [.78 + l * .07, .87 + l * .07, S1(44.2), TOPY, 0]],
    H1 = i ? [[0, 0, -1.4, TOPY, 0], [.14 + l * .1, .24 + l * .1, S0(RIM + 2.2), TOPY, 0], [.36 + l * .08, .45 + l * .08, S0(RIM + .2), TOPY + .1, 0], [.6 + l * .1, .74 + l * .1, S0(31.4), rf, 0]] : [[0, 0, -.6, q.f, 0], [.2 + l * .1, .29 + l * .1, S1(35.6), 38 + l * .8, V], [.42 + l * .09, .5 + l * .09, S1(35.6), 40.2, V], [.6 + l * .09, .7 + l * .09, S1(RIM + .7), TOPY + .1, 0], [.82 + l * .06, .92 + l * .06, S1(40.6), TOPY, 0]];
    return { x: f ? 1.1 : 1.6, w, ...holds(t, f ? F1 : H1) }; };
}
/* 顶天窗。第一档：踮在屋脊上，前爪举过头顶撑着门，门抬多少手就跟多少，腿一点点蹬直。
   再往上手就够不着了：改成扒住窗框，把上半身拽出去，拿头顶。最后踩上窗框，再用手撑一把。
   身子的高度 yc 是从门的高度倒着推的，所以门和它永远贴着 */
const pushAt = base => { const out = S.zone === 'room', u = out ? cx - P.x + 73 : P.x - cx, hy = lidY(out ? RIM : u + 2), k2 = out ? 0 : ez((lidA - .96) / .22), yc = lerp(clamp(hy - 6.1, base + 1.3, base + 4.4), hy - 4.9, k2), k3 = out ? 0 : ez((yc - 42.3) / .8); return { out, u, k2, k3, yc: lerp(yc, Math.min(yc, 43.4), k3) }; };
function pushPins(q, base, gap, ph) {
  const { u, k2, k3, out, yc } = q, side = clamp((yc - base - 4.2) / 1.2, 0, 1), mix = (a, b, t) => ({ s: lerp(a.s, b.s, t), y: lerp(a.y, b.y, t), a: lerp(a.a, b.a, t) });
  return (d, f) => { const l = d > 0 ? 0 : 1;
    if (f) { const s = out ? 40 - RIM - .2 : 1.5 + l * .5, top = { s, y: lidY(out ? RIM : u + s) - .15, a: 2.5 }, rim = { s: RIM - u, y: TOPY + .15, a: .35 }, hi = { s: 2.6 + l * .4, y: lidY(u + 2.8) - .15, a: 2.5 }; return { x: 1.35, w: P.pu, ...mix(mix(top, rim, k2), hi, k3) }; }
    const kick = Math.max(0, Math.sin(ph + l * Math.PI)), foot = { s: out ? -1 : -.5, y: base, a: 0 }, wall = { s: 35.5 - u, y: Math.min(40.6, yc - 3.4) + kick * .7, a: Math.PI / 2 }, on = { s: RIM - u + .1, y: TOPY + .1, a: 0 }; return { x: 1.55, w: P.pu, ...mix(mix(foot, wall, side), on, k3) }; };
}
function slopePins(tilt, bk, h0) { // 走陡坡：四只爪子都踩在坡面上，步子迈大。bk、h0：身子往后让了多少、那里的地有多高
  const p = P.sl, c = Math.cos(tilt), L = 7 * DUTY, sx = Math.sin(P.by), sz = Math.cos(P.by); return (d, f) => { const g = gait(p + legAt(d, f)), q = ((f ? 2.7 : -1.7) + g.r * L) * c, r = q + bk, x = f ? 1.25 : 1.8, line = h0 + Math.tan(tilt) * q, y = ground(P.x - sx * r + sz * d * x * -1, P.z - sz * r + sx * d * x, line + .5); return { s: r, y: clamp(y, line - 1.1, line + 1.1) + g.up * .8, x, a: tilt, w: P.sw }; };
}
/* 坐在手里：身子落到手心真正的高度，四只爪子踩在手心的坡面上。
   以前脚底高度和手心高度是两个写死的数，中间总差一两厘米；手一晃，差得更多。现在每帧都去问手（person.palmY），手怎么动它都贴着。 */
const HOLD = ['sniff', 'ride', 'home', 'fetch', 'grab', 'shell'], seatN = [[2.3, 1.25], [2.3, -1.25], [-1.5, 1.9], [-1.5, -1.9], [.3, 0], [0, 2.3], [0, -2.3]];
function seat(y, dt) {
  const on = HOLD.includes(own.st) && person.visible; if (!on) { P.hd = 0; return null; }
  person.palmPrep(); const s = Math.sin(P.by), c = Math.cos(P.by), at = (f, r, top) => person.palmY(P.x - s * f + c * r, P.z - c * f - s * r, top), q = seatN.map(([f, r]) => at(f, r, y + 5)), v = q.filter(h => h != null);
  const ok = v.length > 4, mid = ok ? v.reduce((a, b) => a + b, 0) / v.length : y; P.hd = lerp(P.hd || 0, ok ? 1 : 0, Math.min(1, dt * 9)); if (P.hd < .01) return null;
  const F2 = (a, b) => a == null ? b ?? mid : b == null ? a : (a + b) / 2, fr = F2(q[0], q[1]), bk = F2(q[2], q[3]), tl = clamp(Math.atan2(fr - bk, 3.8), -.4, .4);
  P.hs = lerp(P.hd < .1 ? mid : P.hs ?? mid, mid, Math.min(1, dt * 30)); P.ht = lerp(P.ht || 0, tl, Math.min(1, dt * 8)); const base = P.hs - SINK;
  return { y: lerp(y, base, P.hd), tilt: P.ht * P.hd, pin: (d, f) => { const r = d * (f ? 1.02 : 1.9), z = f ? 2.3 : -1.35, h = at(z, -r, base + 5) ?? base, h2 = at(z + .7, -r, base + 5) ?? h; return { x: Math.abs(r), y: Math.min(h, base + 1.6) + .05, s: z, a: clamp(Math.atan2(h2 - h, .7), -.7, .7), w: P.hd, soft: 1 }; } };
}
let SINK = .35; // 手心是软的，身子会陷进去一点
function puppet(dt, k) {
  nuzzle(dt);
  World.face.value.set(Math.sin(P.by), Math.cos(P.by)); World.tread.value.set(P.x, P.z, P.f + P.lift < 3 ? 1 : 0); World.press.value.set(P.x, P.z, S.zone === 'cage' && P.f + P.lift < 19 ? 1 : 0, P.f + P.lift - .05);
  Hamster.mode(k > .3 ? 'full' : S.mode === 'play' && own.st !== 'ride' && own.st !== 'sniff' ? 'shadow' : 'none'); P.py = P.warp ? P.f : lerp(P.py, P.f + P.lift, Math.min(1, dt * 11));
  const c = S.climb, h = S.hang, u = c ? clamp(c.u, 0, 1) : 0, yaw = c ? c.yaw : h ? Math.atan2(-h.dx, -h.dz) : P.by, dx = -Math.sin(yaw), dz = -Math.cos(yaw), st = clamp((P.h - EYE) / (EYE_UP - EYE), 0, 1);
  let rs = 0, tilt = 0, off = 0, y = P.f + P.lift, reach = 0, edge = null, long = 0, sway = 0, nod = 0, grips = null, from = 0, hill = false, crawl = 0, bk = 0, h0 = P.f; const wall = Math.max(P.scr, P.grip * (S.drag ? .35 : 0)), sq = S.squeeze;
  P.pu = lerp(P.pu || 0, P.pushing ? 1 : 0, Math.min(1, dt * (P.pushing ? 6 : 5))); P.pushing = false; if (P.pu < .01) P.pu = 0;
  if (h) { // 伸得最长的一刻是手刚够到的时候，拽上来以后身子缩回去；哪只手在上，身子就往哪边斜
    const p = P.hp, yc = y + 2.4 * (h.cl || 0), d0 = faceAt(h, yc, 0) ?? 3, d1 = faceAt(h, yc + 2.4, 0) ?? d0, d2 = faceAt(h, yc - 2, 0) ?? d0; tilt = clamp(Math.atan2(4.4, d1 - d2), 1, 1.66); off = d0 - (h.nar < 1 ? .1 : .55); y = yc; long = .28 + .22 * Math.cos(2 * p + .5); /* 再长就成了一根贴在布上的香肠，看不出是仓鼠 */ sway = Math.cos(p) * .4; nod = .2 - .1 * Math.cos(2 * p); /* 仰着头看要去的地方。头和身子一条直线时，从背后只看得见一个头顶，像一颗花生 */ grips = clothPins(h, yc); crawl = 1; }
  else if (c) { // 够到边之前拉到最长，翻上去的时候缩回来
    const g = c.grab, up = c.ti0 ? lerp(c.ti0, g ? 1.45 : 1.3, ez(u / .15)) : .84 * ez(u / .17); /* 斜趴在边上，不是笔直站着：站直了脸冲着天花板，看不见 */ tilt = up * (1 - ez((u - .58) / .32)); off = Math.max(0, c.rd - .15 - (c.go || 0)) * (c.ti0 ? 1 : ez(u / .22)) * (1 - ez((u - .55) / .3)); y += (g ? .4 : 1.5) * Math.sin(tilt); const n = clamp((u - (g ? .14 : .26)) / .5, 0, 1) * 3; long = (c.tag ? 1 : ez(u / .16)) * (1 - ez((u - .62) / .3)) * (.3 + .34 * Math.cos(n * TAU)); /* 一缩一伸往上拱。一直伸得长长的，就像贴在墙上的一条面包 */ sway = (n > 0 && n < 3 ? Math.sin(n * Math.PI) * .36 : 0); nod = -(g ? .2 : .42) * ez((u - .12) / .14) * (1 - ez((u - .8) / .2)) - .4 * ez((u - .42) / .2) * (1 - ez((u - .8) / .2)); grips = ledgePins(c, u); from = (P.x - c.x0) * dx + (P.z - c.z0) * dz; crawl = 1; }
  else if (sq) { const t = sq.t, i = sq.in; tilt = i ? -1.12 * ez((t - .26) / .16) * (1 - ez((t - .66) / .24)) : 1.42 * ez(t / .13) * (1 - ez((t - .56) / .26)); y += i ? 0 : 1.4 * Math.sin(tilt) * (1 - ez((t - .3) / .2)); off = i ? 0 : 1.5 * ez((t - .12) / .12) * (1 - ez((t - .5) / .2)); long = i ? .8 * ez((t - .26) / .14) * (1 - ez((t - .74) / .2)) : ez(t / .12) * (1 - ez((t - .7) / .25)) * (.8 + .2 * Math.cos(t * 34)); sway = calm ? 0 : Math.sin(t * 17) * .18 * Math.sin(t * Math.PI); grips = slipPins(sq); from = (P.x - sq.x) * (i ? -1 : 1); /* 带正负：站得太靠前时身子会先退一步，算成往前爪子就跑到背上去了 */ crawl = 1; }
  else if (P.pu) { const q = pushAt(y), beat = calm ? 0 : Math.sin(S.t * 11), b0 = y; y = lerp(y, q.yc + beat * .12, P.pu); tilt = lerp(q.out ? 1.05 : 1.42, 1.3, q.k2) * P.pu; off = lerp(q.out ? .8 : .5, 2.7, q.k2) * P.pu + q.k3 * .9; long = P.pu * (.8 + .2 * beat) * (1 - .35 * q.k3); nod = lerp(.1, -.55, q.k2 * (1 - q.k3)) * P.pu; sway = calm ? 0 : Math.sin(S.t * 5.5) * .1 * P.pu; grips = pushPins(q, b0, S.gap, S.t * 5.5); crawl = P.pu; }
  else if (own.st === 'ride') { y += calm ? 0 : Math.sin(own.t * 4.2) * .35; tilt = -.12 * Math.cos(P.by - own.ph); } // 跟着手一起晃，顺着手心的坡度趴
  else if (S.ride) { const w = S.ride, k = w.st === 'go' ? 1 : w.st === 'hop' ? ez(w.t / .34) : 0; tilt = lerp(.36, .12, piled()) * k; sway = -w.lean * .22 * k; } // 坐在斗里：前半身扒着车顶往前看
  else if (!S.wheel && !S.den && !P.vy && S.mode === 'play') { // 顺着地面的坡度趴；鼻子快碰到墙就往后缩一点，不插进墙里
    /* bk：鼻子快碰到墙时，身子已经往后让了多少。坡度、高度、四只脚都得跟着让：以前只有身子让，脚还钉在原地，后脚就卡到肚子底下，把侧腹的皮拽出一个洞 */ bk = Math.min(0, P.back); const gr = v => ground(P.x + dx * v, P.z + dz * v, P.f), g1 = gr(bk + 2.6), g2 = gr(bk - 2.6), dh = bk ? gr(bk) - gr(0) : 0, lim = S.zone === 'room' && Room.surface(P.x, P.z, P.f) === 'cloth' ? 4.6 : 2.7 /* 软的坡走得上更陡的 */, a = Math.abs(g1 - P.f) < lim ? g1 : P.f, b = Math.abs(g2 - P.f) < lim ? g2 : P.f; tilt = Math.atan2(a - b, 5.2); hill = true; h0 = P.f + (Math.abs(dh) < lim ? dh : 0); y = Math.max(y + h0 - P.f, (a + b) / 2 + P.lift); off = -clamp(4.4 - freeAhead(dx, dz), 0, 2.4) * (1 - st) * .85; if (S.zone === 'room' && onRug() && P.f > .5 && P.f < 1.5) rs = .3;
  } P.rs = lerp(P.rs || 0, rs, Math.min(1, dt * 10)); y -= P.rs; /* 地毯的绒毛比脚高：站在毛尖上，四条腿整根露着，像踩高跷。脚陷进毛里，只露出身子 */ const st0 = k > .3 ? seat(y, dt) : null; if (st0) { y = st0.y; tilt = lerp(tilt, st0.tilt, P.hd); grips = st0.pin; }
  P.hill = lerp(P.hill || 0, hill ? tilt : 0, Math.min(1, dt * 10)); P.sl = (P.sl || 0) + P.speed * dt / 7; P.sw = lerp(P.sw || 0, hill && !S.lay && P.dig < .1 ? ez((Math.abs(tilt) - .3) / .2) : 0, Math.min(1, dt * 9));
  if (hill && P.sw > .01) { grips = slopePins(tilt, bk, h0); long = ez((Math.abs(P.hill) - .3) / .45) * (.6 + .3 * Math.cos(P.sl * TAU * 2) * Math.min(1, P.speed / 6)) * clamp(1 + bk / 1.5, 0, 1) /* 前面顶着东西就别再拉长，不然鼻子会插进去 */; sway = Math.cos(P.sl * TAU) * .16 * P.sw * Math.min(1, P.speed / 6); }
  { const o = !h && !c && P.speed > 2 && !calm ? over() * Math.min(1, P.speed / 12) : 0; P.wag = lerp(P.wag || 0, o, Math.min(1, dt * 6)); sway += Math.sin(P.step) * .3 * P.wag; } /* 脸太沉：走一步，整只往那边甩一下 */ if (S.sip) off = .2; /* 让水嘴正好碰到嘴唇，鼻子不插进去 */ P.back = lerp(P.back, off, Math.min(1, dt * 12)); if (S.fling && !S.fling.spin) y = B + 1.5; if (S.wheel) y = B + 1.34 * clamp(S.wheelOut ? 1 - S.wheelOut / .3 : S.wheelT / .3, 0, 1); if (P.vy) tilt = P.air ? clamp(P.vy / 43 * .42, -.32, .42) : -.25; const gy = y + P.scr * .4, gs = from + P.back, pin = grips && ((d, f) => { const q = grips(d, f); return { x: d * q.x, y: q.y - gy, z: q.s - gs, a: q.a, w: q.w, soft: q.soft, far: q.far }; });
  const lk = angle(P.yaw - P.by), pat = own.st === 'visit' && own.pat && !own.gave, pq = pat && own.f.pet, dark = S.phase === 'night' && own.st !== 'sleep' && own.st !== 'awake';
  // 情绪都写在脸上：被摸、吃到东西眯眼；白天没人管就犯困；闻到吃的、有人来就好奇；使劲时皱着脸
  const ea = P.heard; if (ea) ea.t -= dt; const still = tread() < 1, food = still && seeds.some(q => q.zone === S.zone && !q.bury && Math.hypot(q.m.position.x - P.x, q.m.position.z - P.z) < 13); P.glee = P.stuff > .1 ? 1 : Math.max(0, (P.glee || 0) - dt * .4); const hf = own.f.hf || { joy: 0, fe: 0, sh: 0, sq: 0 }, vis = own.st === 'visit' || own.st === 'ride' || own.st === 'sit';
  Room.nuts.cut(inBag() && cam.position.x < 12); P.sq = Math.max(0, (P.sq || 0) - dt * 4.2); Hamster.tick(dt, S.pose = { chirp: P.sq, bowl: S.wheel ? .5 / WHEEL_R : 0, carried: HOLD.includes(own.st), beam: pat ? !(pq && pq.rest > 0) : undefined /* 被摸的时候一直眯着眼笑；她一停就睁开看看 */, nz, joy: pat ? 1 : Math.max(hf.joy, own.palm ? .45 : 0, P.glee * .7, S.roll > 0 ? .6 : 0), chew: P.glee > 0 && P.glee < 1 ? 1 : 0, sleepy: S.phase === 'day' && own.st === 'away' && still && !(ea && ea.t > 0) && S.zone === 'cage' ? .55 : S.fin && P.flat > .3 && S.fin.k !== 'gap' ? .9 : 0, keen: dark ? 0 : food ? .8 : vis ? .5 : 0, long, sway, nod, wall: h ? 1 : 0, pin, strain: hf.sh > .4 || S.squeeze || S.drag || P.pu > .5 || c?.grab || S.stuff?.jam ? 1 : 0, edge, hear: ea && ea.t > 0 ? { a: clamp(angle(Math.atan2(P.x - ea.x, P.z - ea.z) - P.by), -1.4, 1.4), v: ea.v * Math.min(1, ea.t) } : null, warp: P.warp, x: P.x + dx * P.back - Math.sin(P.wa) * WHEEL_R, y: y + P.scr * .4 + (1 - Math.cos(P.wa)) * WHEEL_R, spin: P.wa + (S.fling?.spin && !calm ? ez(S.fling.t) * TAU : S.ride?.st === 'toss' && !calm ? ez(S.ride.t / S.ride.d) * TAU : 0), z: P.z + dz * P.back, yaw: yaw + Math.sin(P.step - .7) * .2 * P.wag, tilt: tilt + P.scr * .55, speed: crawl > .5 ? 2 : tread(), step: h ? P.hp : c ? u * 9 : P.step, climb: crawl > .5, cheeks: (own.st === 'shell' ? Math.min(1.25, face(S.cheeks)) : 0) || face(S.cheeks + (S.stuff ? S.stuff.p * S.stuff.n : 0)) * (S.jam ? .8 + .2 * Math.min(1, S.jam.t * 5) : 1), flat: S.den ? .28 : Math.max(P.flat, hf.sq, (P.cower || 0) * .62, (P.pet || 0) * (pq && pq.mode !== 'back' ? .5 : .86) + (pq ? pq.w * .07 : 0), sq ? .42 * Math.sin(clamp(sq.t, 0, 1) * Math.PI) : 0) /* 越摸越摊，最后是一张饼；手指每过一下再扁一点 */, rear: P.pu ? 0 : Math.max(st, S.stuff ? .62 * ez(S.stuff.t / CRAM) : 0, S.gv ? .5 * ez(S.gv.t / .2) * (1 - ez((S.gv.t - .7) / .4)) : 0, S.drag || sq || P.pu ? 0 : P.grip * .8), held: S.stuff ? (S.stuff.n - .6) * .42 * (1 - S.stuff.p) : 0, pitch: S.tp ? P.pitch * .7 : 0, look: Math.abs(lk) < 1.9 && !S.wheel ? lk : 0, dig: P.dig, reach: Math.max(reach, wall), scr: P.scr > .3, air: P.vy && P.air ? clamp(P.vy / 43, -1, 1) || .1 : 0, roll: S.roll > 0 ? Math.max(.001, Hamster.BATH - S.roll) : 0, drink: P.sip = lerp(P.sip || 0, S.sip && S.sip.t > .3 ? 1 : 0, Math.min(1, dt * 9)), sipUp: clamp((B - P.f) * .13, -.12, .4), dizzy: S.daze ? P.dz : 0, shutD: S.fin?.go && P.flat > .3 && S.fin.k !== 'gap' ? 1 : S.daze ? S.daze.t < S.daze.d * .55 ? 1 : 0 : hf.sh, eye: 1 - k, stuff: P.stuff > 0 ? Math.min(1, P.stuff * 5) : 0, fear: Math.max(P.fear, hf.fe, dark && !own.f.hf ? .5 : 0), busy: pat || dark || own.st === 'visit' && own.palm });
  P.stuff = Math.max(0, (P.stuff || 0) - dt); if (S.rolled && S.roll <= 0) { Hamster.doShake(); S.shed = .75; A.rustle(); } S.rolled = S.roll > 0; P.warp = false; Reel.rec(dt, S.pose, S.mode === 'play' && S.phase === 'night' && own.st === 'sleep' && !S.last); // 滚完抖一抖沙子
  if (S.shed > 0) { S.shed -= dt; if ((sandT -= dt) < 0) { sandT = .05; puff(P.x + rnd(-1.5, 1.5), P.f + 3, P.z + rnd(-1.5, 1.5), 3, World.M.sand, 13); } }
}
// 鼠眼：十厘米内清楚，三十厘米外只剩色块。只有主人在跟前和散步时放宽，不然看不清她的脸，也记不住路
const eye = { a: 11, b: 42, far: 1 };
function sight(dt, tz) {
  const near = ['visit', 'life', 'sniff', 'ride', 'sit', 'fetch', 'peek', 'nosy', 'show', 'look', 'grab', 'shell', 'hunt', 'swap', 'peer', 'call', 'home', 'awake'].includes(own.st), [a, b, f] = own.st === 'ride' && own.shot || own.st === 'life' && S.life === 'pack' ? [60, 260, .2] /* 正在讲那样东西，得看得清 */ : P.watch > 0 ? [70, 260, .3] /* 小车冲出去了：盯着它看，不然撞没撞上只有色块 */ : near ? [16, 92, .75] : S.phase === 'day' ? [11, 42, 1] : [10, 34, 1], e = Math.min(1, dt * (P.watch > 0 ? 6 : 1.6)), m = Post.mix.uniforms, q = Post.fin.uniforms;
  eye.a = lerp(eye.a, a, e); eye.b = lerp(eye.b, b, e); eye.far = lerp(eye.far, f, e); { const z = (1 + (S.phase === 'day' ? .4 : .95) * tz) * /* 夜里要认路：身后视角看得远一点，鼠眼不变 */ (1 - .74 * (P.dz || 0) * (1 - tz * .75)); m.rng.value.set(eye.a * z, eye.b * z); } m.foc.value = 1; q.far.value = eye.far; q.dich.value = lerp(q.dich.value, S.dich ? 1 : 0, Math.min(1, dt * 6)); // 第三人称多给四成：从身体中心量，身子自己就占掉五厘米
  cam.updateMatrixWorld(); hv.set(P.x, P.f + P.lift + 2.5, P.z).applyMatrix4(cam.matrixWorldInverse); if (P.cu2) hv.copy(duA).applyMatrix4(cam.matrixWorldInverse); m.ctr.value.set(hv.x, hv.y, hv.z, tz); const me = { x: lerp(cam.position.x, P.x, tz), y: lerp(cam.position.y, P.f + P.lift + EYE, tz), z: lerp(cam.position.z, P.z, tz), by: P.by }; if (S.mode === 'play') listen(dt); Sense.tick(S.mode === 'play' ? dt : 0, cam, cam.rotation.y, P.ear || 0, S.phase === 'day' && S.zone === 'cage' && own.st !== 'away' && own.st !== 'peek' && own.st !== 'nosy' ? 0 : 1, me, tz);
  // 腮帮子越满，吃的香气越淡，自己的脚印越清楚：同一时间只有一样在带路
  const held = BUSY.includes(own.st) || S.squeeze || inNest() || own.st === 'visit' && own.pat && !own.gave /* 被摸的时候什么都不闻 */, top = Nose.tick(S.mode === 'play' ? dt : 0, cam, cam.rotation.y, S.last && S.zone === 'room' ? own.st === 'sleep' ? [WIND] : [] : seeds.filter(s => s.zone === S.zone && !(s.wait > 0)).concat(S.zone === 'room' && S.day > 1 && !S.nut.open && !S.nut.clip && Math.hypot(P.x - 15, P.z - 129) > 16 /* 到跟前就散开，不挡着洞里的坚果 */ ? scent : []), (.05 + .95 * (P.ear || 0)) * Math.max(.1, 1 - .9 * S.cheeks / MAXC) ** 2, held ? 0 : 1, me, tz);
  Glint.tick(S.mode === 'play' ? dt : 0, seeds.filter(s => s.zone === S.zone && !(s.wait > 0) ), held || S.mode !== 'play' ? 0 : 1, me, S.phase === 'day' ? 1 : 0);
  const out = S.zone === 'room' && !held, lv = .05 + .95 * (P.ear || 0), old = Track.tick(S.mode === 'play' ? dt : 0, P.x, P.f, P.z, lv * (S.cheeks ? .7 + .5 * Math.min(2, S.cheeks / MAXC) : .5), out ? 1 : 0, tz);
  if (out && S.mode === 'play' && !S.climb && !S.den && !P.vy) Track.step(P.x, P.f, P.z, F(), S.hang, Math.hypot(P.x + 60, P.z + 117, P.f - 42));
  if (old && S.cheeks && sayT <= 0 && S.mode === 'play') once('track', '是自己的味道。跟着它就能回家。', 5);
  if (S.mode === 'play' && S.phase === 'day' && S.t > 2.5 && sayT <= 0) once('blur', '鼻子跟前才看得清。远的，靠听、靠闻。', 5);
  if (top > .3 && sayT <= 0 && S.mode === 'play' && S.zone === 'room' && !S.last) once('nose', '有香味飘过来。顺着它走。', 5);
}
function view(dt) {
  const t = performance.now() / 1000; World.tick(t); Room.abed(World.sleeper.visible); { // 胸口鼓起来的那一下，就是呼吸盖得住你的那一下；快醒时几乎不动
    const nap = own.st === 'sleep' && S.mode === 'play', L = snL + 1.3, b = nap ? snA < L ? Math.sin(Math.PI * snA / L) : 0 : .5 + .5 * Math.sin(t * 1.45); breath = lerp(breath, b * (nap && zz ? .55 : 1), Math.min(1, dt * 7)); turnK = lerp(turnK, turnTo, Math.min(1, dt * 3.2)); turnA += dt; const w = turnA < 1.5 ? Math.sin(turnA / 1.5 * Math.PI) : 0;
    World.sleeper.scale.setScalar(1 + breath * .015); World.sleeper.rotation.y = turnK; if (World.sleeper.visible) World.sleeper.strands.spread(World.bed.userData.top); World.tuck.fists.forEach(h => h.visible = World.sleeper.visible); /* 坐起来以后，被沿上不能还留着两只手 */ World.tuck.scale.y = 1 + breath * .05; World.tuck.position.y = 50 + w * .9; World.tuck.rotation.z = w * Math.sin(turnA * 9) * .022; }
  if (Reel.on) { Reel.view(dt); return wearMemo(Reel.memo); } // 贴着便利贴的那段，录像里也贴着
  if (S.mode === 'title' || S.gag || S.mode === 'end' && !$('end').hidden) { // 标题和结局：它就蹲在那儿，自己洗脸、张望、抖毛
    const wide = innerWidth > innerHeight, full = S.endK === 'full', door = S.mode === 'end' && !full; const gag = S.gag; if (gag) { gag.run(gag.t += dt, dt); if (S.mode === 'gag' && gag.t > gag.end) gag.then(); } Hamster.mode('full'); Hamster.tick(dt, S.stage); if (gag?.after) gag.after(gag.t, dt); World.seeThru.uHC.value.w = 0; Post.mix.uniforms.rng.value.set(70, 260); Post.mix.uniforms.foc.value = .75; Post.fin.uniforms.far.value = Post.mix.uniforms.ctr.value.w = 0; { const q = Post.fin.uniforms.dich; q.value = lerp(q.value, S.dich && S.mode === 'title' ? 1 : 0, Math.min(1, dt * 6)); } /* 首页直接预览色盲；结局保持原色 */ Sense.clear(); Sense.tick(dt, cam, 0, 0, 0); Nose.tick(dt, cam, 0, [], 0, 0, P, 0);
    if (gag) gag.cam(wide, gag.t); else if (door && S.last) { cam.position.set(wide ? 103 : 120, wide ? 17 : 19, wide ? 246 : 258); cam.lookAt(wide ? 99 : 120, wide ? 25 : -8, 88); } else if (door) { cam.position.set(wide ? 116 : 122, 7, 108); cam.lookAt(wide ? 116 : 124, wide ? 8 : 3, 150); } else if (full && S.mode === 'end') { const c = Room.trip.crate; cam.position.set(c.x - (wide ? 52 : 74), wide ? 11 : 15, c.z - 6); cam.lookAt(c.x, wide ? 9.5 : 1, c.z - (wide ? 9 : 0)); } else { const e = S.mode === 'end'; cam.position.set(cx + (wide ? e ? 3 : -1 : e ? 7 : 2), 19, cz + (wide ? 49 : 60)); cam.lookAt(cx + (wide ? e ? 1 : -3 : e ? 8 : 3.5), wide ? 18.5 : 12, cz + 18); } return;
  }
  if (S.mode === 'end' || S.mode === 'gag') return;
  P.dz = lerp(P.dz || 0, S.daze ? 1 - .45 * ez((S.daze.t / S.daze.d - .5) * 2) : 0, Math.min(1, dt * (S.daze ? 18 : 3.5))); const wob = calm ? 0 : P.dz * (.13 + Math.sin(t * 3.4) * .06); // 摔懵：歪着头，画面慢慢晃
  P.shake = Math.max(0, (P.shake || 0) - dt); const sh = P.shake && !calm ? P.shake * .7 : 0, bob = calm ? 0 : Math.min(1, P.speed / 20);
  const cl = S.climb, cu = cl ? clamp(cl.u, 0, 1) : 0, hump = (a, b) => Math.sin(clamp((cu - a) / (b - a), 0, 1) * Math.PI), e8 = Math.min(1, dt * 10); // 爬：先抬头看边，翻上去时低头
  P.cp = lerp(P.cp, cl && !calm ? .2 * hump(0, .55) - .3 * hump(.5, 1) : S.hang ? S.hang.cp || 0 : 0, S.hang ? e8 * .4 : e8); P.cr = lerp(P.cr, cl && !calm ? Math.sin(cu * TAU * 2.2) * .05 : 0, e8); P.cg = lerp(P.cg, cl && cu < .9 ? Math.max(0, Math.cos(P.yaw - cl.yaw)) : hg0(), Math.min(1, dt * 14)); if (cl) P.rim = cl.top;
  P.gz = (P.gz || 0) - dt; P.gk = lerp(P.gk || 0, P.gz > 0 && !P.gl ? 1 : 0, Math.min(1, dt * 3)); if (P.gz > 0) { const hp = head.getWorldPosition(gzP), e = Math.min(1, dt * 2.2); P.gy = P.gf; P.yaw += angle(P.gy + (third() ? P.go || 0 : 0) - P.yaw) * e * (own.st === 'grab' ? 3.4 : 1.4); if (!P.gl) P.pitch = lerp(P.pitch, third() ? .2 : clamp(Math.atan2(hp.y - P.y - P.lift, Math.hypot(hp.x - P.x, hp.z - P.z)) - .06, 0, 1.2), e); }
  const hg = S.hang ? 1 : 0; const pit = P.pitch + P.cp - (P.sill || 0) * .34, fv = lerp(FOV(), (innerWidth > innerHeight ? 50 : 62) + 12 * (P.gk || 0), ez(P.tk)) - (calm ? 0 : P.fear * 9 + pulse * P.fear * 1.5) * (1 - P.tk * .6); if (Math.abs(cam.fov - fv) > .04) { cam.fov = fv; cam.updateProjectionMatrix(); }
  if (hg) { P.hx = S.hang.dx; P.hz = S.hang.dz; } P.hb = lerp(P.hb || 0, hg * 3.6 * P.cg, Math.min(1, dt * 5)); // 镜头离布远一点，才看得见两边和顶
  const tk = P.tk = clamp(P.tk + (third() ? dt : -dt) / .42, 0, 1), tz = ez(tk);
  cam.position.set(P.x - (P.hx || 0) * P.hb + rnd(-sh, sh) * .4, P.y + P.scr * (calm ? .4 : .5 + Math.sin(t * 13) * .22) + P.lift + P.bump + Math.abs(Math.sin(P.step)) * .28 * bob + rnd(-sh, sh), P.z - (P.hz || 0) * P.hb); cam.rotation.set(pit + rnd(-sh, sh) * .05, P.yaw, calm ? 0 : Math.sin(P.step) * (.008 + .03 * over()) * bob + P.cr + wob + (calm ? 0 : nz.r * .16 - nz.y * .06) + (hg && !calm ? Math.sin(P.hp) * .03 : 0));
  if (Math.abs(P.wa) > .001) { const a = P.wa, h = P.h; cam.position.x += Math.sin(a) * (h - WHEEL_R); cam.position.y += (1 - Math.cos(a)) * (WHEEL_R - h); cam.rotation.x -= a; } // 粘在轮子上：脚在轮壁，头朝着轴心
  if (tz > 0) { orbit(dt, tz, sh); closeUp(); } else World.seeThru.uHC.value.w = 0; sight(dt, tz);
  puppet(dt, tz); morsel(tz); if (own.st === 'shell') rocked(); if (S.fly) banked(); wearMemo(); gnawed(tz); Hamster.faceTo(cam); lump(dt);
  // 身体：走路时爪子交替、抓栏杆时抬起、胡须一直在动
  body.k = lerp(body.k, Math.min(1.9, face(S.cheeks + (S.stuff ? S.stuff.p * S.stuff.n : 0))) /* 鼠眼：脸大到挡住两边，但中间要留着看路 */, Math.min(1, dt * 6)); const gp = P.grip, ts = performance.now() / 1000;
  // 前爪长在下巴底下，比鼻子还看不见，所以走路、站着时都在画面外。
  // 只有真伸到脸前面（刨、抓、挠、爬、起跳）或者低头看的时候才露出来：这时候它是在告诉你手上正在干什么
  body.up = lerp(body.up, Math.max(Math.min(1, P.dig * 3), S.stuff ? 1 : 0, gp, P.scr, P.cg, P.pu || 0, P.vy && P.air ? 1 : 0, clamp((-P.pitch - .55) / .3, 0, 1)), Math.min(1, dt * 10)); const drop = (1 - body.up) * (cam.aspect > 1 ? 1.6 : 2.4);
  body.paws.forEach((p, i) => { const s = i ? 1 : -1, ph = P.step + (i ? 0 : Math.PI); p.position.set(s * lerp(1.15, .7, gp), lerp(-1.62 + Math.max(0, Math.sin(ph)) * .28 * bob - P.dig * .15 + P.dig * Math.sin(ts * 26 + (i ? 0 : Math.PI)) * .3, -.95, gp) - P.pitch * .5 * (1 - gp) - drop, lerp(-2.6 - Math.cos(ph) * .5 * bob + P.dig * Math.cos(ts * 26 + (i ? 0 : Math.PI)) * .5, -2.5, gp)); p.rotation.x = gp * .9;
    const st = clamp((P.h - EYE) / (EYE_UP - EYE), 0, 1) * (1 - gp) * (1 - P.cg); if (st > .01) { p.position.lerp(tmpP.set(s * .62, -1.3 - drop, -2.1), st); p.rotation.x += st * .75; } // 站起来：前爪收在胸前
    if (S.stuff) { const q = S.stuff, w = 1.05 + q.n * .22, l = ez(q.t / CRAM); p.position.lerp(tmpP.set(s * lerp(w, .75, q.p), lerp(-1.45, -1.75, q.p) + Math.sin(ts * 23) * .04, -2.5), l); p.rotation.x = lerp(p.rotation.x, .6, l); } // 两只爪子捧着往嘴里推
    if (P.scr > .01) { p.position.lerp(tmpP.set(s * .75, -.55 + Math.sin(ts * 21 + (i ? 0 : Math.PI)) * .28, -2.35), P.scr); p.rotation.x = lerp(p.rotation.x, .75, P.scr); } // 够不着：在墙上挠
    if (P.pu > .01) { p.position.lerp(tmpP.set(s * .95, .5 - P.pitch * .6 + (calm ? 0 : Math.sin(S.t * 11) * .05), -2.4), P.pu); p.rotation.x = lerp(p.rotation.x, .9, P.pu); } // 顶天窗：两只爪子撑在头顶上
    if (P.cg > .01) { const h = (P.rim ?? 0) - cam.position.y + .1, y = hg ? -.75 + Math.sin(P.hp + (i ? 0 : Math.PI)) * .55 : clamp(h * Math.cos(pit) - 2.4 * Math.sin(pit), -1.85, .75) + Math.max(0, Math.sin(cu * TAU * 2.6 + (i ? 0 : Math.PI))) * .16; p.position.lerp(tmpP.set(s * .78, y, -2.45), P.cg); p.rotation.x = lerp(p.rotation.x, clamp((y + 1.6) * .38, 0, .75), P.cg); } // 爪子钉在边沿上，身体往上走
  });
  const tw = Math.sin(ts * 11) * (Math.sin(ts * .9) > 0 ? 1 : .15);
  body.whisk.forEach(m => { const { s, k } = m.userData; m.rotation.z = s * (tw * .03 + Math.sin(ts * 2 + k) * .02 + gp * .05); const w = clamp(cam.aspect / 1.65, .4, 1); m.position.x = s * (1.46 + k * .17) * w; m.scale.x = w; });
  body.cheeks.forEach((c, i) => { const k = body.k; c.visible = k > .02; const s = i ? 1 : -1, wide = Math.min(1, cam.aspect / 1.6); const sx = .5 + k * .75, sy = .5 + k * .85, ov = clamp((k - 1) / .9, 0, 1); /* 再大也往两边和下面鼓：中间总留一条缝，不然没法玩 */ c.position.set(s * Math.max(lerp(2.9, 2.35, k) * lerp(.5, 1, wide), sx * 1.1 + lerp(.9, .42, ov) * lerp(.55, 1, wide)), Math.min(lerp(-2.3, -1.55, k), lerp(-.1, .42, ov) - sy), -2); c.scale.set(sx, sy, .8); });
}
const hg0 = () => S.hang ? Math.max(0, Math.cos(P.yaw - Math.atan2(-S.hang.dx, -S.hang.dz))) : 0;
const WHITE = new T.Color(1, 1, 1);
function light() { const { hemi, sun, env, scene } = World; bs.environment = scene.environment; bh.color.copy(hemi.color).lerp(WHITE, .45); bh.groundColor.copy(hemi.groundColor).lerp(WHITE, .3); World.wm.color.setScalar(env.night ? .62 : 1); wm.color.copy(World.wm.color); if (env.night) World.wm.color.setRGB(.34, .37, .46); bh.intensity = hemi.intensity * 1.1 + env.lamp * .3; bd.color.copy(sun.color).lerp(WHITE, .4); bd.intensity = (env.night ? .5 : 1.1) * (inNest() ? .35 : 1) + env.lamp * .4; }
let last = 0;
// 配乐只在夜里：她在睡就跟着「快醒」走，睁眼收掉，被抓和黑屏时不放
function music() { const st = own.st, on = S.mode === 'play' && S.phase === 'night' && st !== 'grab' && st !== 'shell' && !S.last; A.score(S.wake / 100, !on ? 'off' : st === 'sleep' ? 'play' : st === 'warn' ? 'warn' : 'hush', S.zone === 'cage' ? 2.6 : 3.3);
  A.box(S.mode === 'play' && (S.phase === 'day' || S.last) || S.mode === 'end' && S.endK === 'full' && !$('end').hidden, st !== 'away' && !S.last && S.mode === 'play', S.mode === 'end' ? 'full' : S.last ? 'last' : 'day'); }
/* 自动画质：跟不上 50 帧就降一档。两件事要当心：
   - 偶尔卡一下不算，连着慢才算。
   - 手机开了低电量模式，浏览器会锁在 30 帧，降多少档都不会变快，只会白白变糊。所以降完要看有没有变快，没变快就还回去，今天不再试 */
function pace(ms) {
  const lone = ms > 60 && gap0 <= 60; gap0 = ms; if (ms > 200 || lone) return; slow = lerp(slow, ms, .03); if (fr < 120 || kept || S.grade != null) return;
  if (was && slow > was * .94) { kept = true; was = 0; grade(tier - 1); } else if (slow > 20 && tier < 2) { was = slow; grade(tier + 1); } else was = 0;
}
/* 开场先量一次，挑好档再让人看见，免得玩着玩着画面忽然变糊。量的是显卡画一帧实际花多久，不受屏幕刷新率影响。
   显卡刚从省电里醒来时会偏慢，所以连着量几轮、取最快的一轮；拿不准就留在高一档，真跟不上还有 pace 接着 */
async function gauge() {
  if (S.grade != null) return grade(S.grade); grade(0); const log = [];
  for (; ;) { let ms = 1e9; for (let r = 0; r < 4 && ms > 12; r++) { await Load.drain(ren); const t = performance.now(); for (let i = 0; i < 5; i++) draw(); await Load.drain(ren); ms = Math.min(ms, (performance.now() - t) / 5); if (r && ms > 60) break; } log.push(ms); if (ms < 22 || tier > 1) return log; grade(ms > 40 ? 2 : tier + 1); }
}
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || .016); pace(now - last); last = now; if (S.mode !== 'pause') update(dt); Group.tick(dt); if (S.snap && S.mode === 'play') snapshot(); music(); view(dt); light(); if (Reel.on) { draw(); Reel.draw(); } else if (!Xray.on) draw(); /* 被 X 光画面整个盖住了，屋子不用再画 */ requestAnimationFrame(frame); }
/* 预热：把整间屋子和所有人、所有道具都当着面画一遍，再开始玩。
   显卡第一次画某种材质时要现编一段程序，手机上一次几十到上百毫秒。以前是玩家第一次转向哪边，就在那一刻编哪边的，
   转一圈要编四十多段，看起来就是“转身会卡，转过一次又流畅了”。现在挪到加载时，盖在开场淡入后面。
   藏着的东西（主人、手电的光、水桶）也要画到，不然她第一次走进来那一下会卡。灯不能动：亮着的灯数一变，所有程序都要重编 */
function stage() { // 把所有东西都摆出来，返回一个「收回去」
  const sc = World.scene, hid = [], cul = [], lit = [], tmp = []; for (const k in FOOD) if (k !== 'tissue') tmp.push(Room.food(k, 0, 40, 0)); World.patchHole(); // 吃的是进了游戏才撒的，先借来各画一颗
  for (const r of [sc, bs]) r.traverseVisible(o => o.isLight && lit.push(o));
  const all = o => { if (o.userData.off || o.userData.cast) return; if (o.isLight) { if (o.visible && !lit.includes(o)) { hid.push([o, true]); o.visible = false; } } else if (!o.visible) { hid.push([o, false]); o.visible = true; } if (o.frustumCulled) { cul.push(o); o.frustumCulled = false; } o.children.forEach(all); };
  all(sc); all(bs); for (const o of [Nose.slots[0].m, Glint.star[0]]) { hid.push([o, o.visible]); o.visible = true; } Post.warming = true;
  return () => { Post.warming = false; hid.forEach(([o, v]) => o.visible = v); cul.forEach(o => o.frustumCulled = true); tmp.forEach(m => sc.remove(m)); };
}
function warm() {
  const back = stage(); for (const n of [false, true]) { World.setNight(n); light(); for (const l of [World.torch, World.mush.light]) l.shadow.needsUpdate = true; ren.shadowMap.needsUpdate = true; Post.render(ren, World.scene, cam, bs, bcam); } back();
}
/* 程序编好了，每样东西第一次真画时显卡还要再备一次料，第一次打开时全部一起画会冻上十几秒。
   所以一小批一小批地画到一张小画布上，每批之间让页面喘口气，进度条跟着走。以前打开过的话显卡有存货，一批会越放越大，几下就过去。
   用图层藏东西，不用 visible：灯挂在别的东西下面，藏了灯，程序就全变了 */
async function inch(tick) {
  const back = stage(), to = Post.like(64), seen = new Set(), all = []; World.setNight(true); light();
  World.scene.traverse(o => { if (o.material && (o.isMesh || o.isPoints || o.isLine) && !o.userData.off && !o.userData.cast) all.push([o, o.layers.mask]); });
  const list = all.filter(([o]) => { const k = [].concat(o.material).map(m => m.uuid).join() + !!o.isInstancedMesh + !!o.isSkinnedMesh; return seen.has(k) ? false : seen.add(k); });
  all.forEach(([o]) => o.layers.mask = 0); ren.shadowMap.needsUpdate = false;
  for (let i = 0, n = 2; i < list.length;) {
    const part = list.slice(i, i += n), t = performance.now(); part.forEach(([o, m]) => o.layers.mask = m); ren.setRenderTarget(to); ren.clear(); ren.render(World.scene, cam); part.forEach(([o]) => o.layers.mask = 0); await Load.drain(ren);
    const ms = performance.now() - t; n = ms < 50 ? n * 2 : ms > 160 ? Math.max(1, n >> 1) : n; tick(Math.min(1, i / list.length));
  }
  all.forEach(([o, m]) => o.layers.mask = m); ren.setRenderTarget(null); to.depthTexture.dispose(); to.dispose(); back();
}
// 影子只在有东西动的时候每帧重算，其余时间隔几帧刷新一次
function draw() { fr++; ren.shadowMap.needsUpdate = fr % (S.cover > 0 || person.visible || S.mode === 'title' || S.mode === 'end' || S.gag || S.drag || S.fly || S.ride || S.cup || S.memo || squash.v || Loose.live || P.dig > .1 || P.speed > .5 || S.climb || S.hang || P.tk > 0 || own.st === 'sweep' || own.st === 'pee' ? GRADES[tier].shade : 10) === 0; if (ren.shadowMap.needsUpdate) Cast.scan(); Post.render(ren, World.scene, cam, S.mode !== 'title' && S.mode !== 'end' && body.g.visible && P.tk <= 0 ? bs : null, bcam); Cast.done(); }

// ---------- 输入 ----------
let locked = false, drag = null;
const lock = () => { if (document.body.classList.contains('touch')) return; try { const p = cv.requestPointerLock?.(); p?.catch?.(() => { }); } catch { } }; // 锁不住鼠标时，按住拖动也能看四周
const look = (dx, dy, k = .0023) => { if (S.mode !== 'play' || HOLD.includes(own.st)) return; /* 被捧着的时候镜头是排好的，鼠标不抢：一抢就看不见字幕在说什么了 */ own.look = performance.now(); if (S.fling) return; k *= S.sens; if (S.daze) k *= .25; P.yaw -= dx * k; /* 懵着的时候脑袋沉 */ P.pitch = clamp(P.pitch - dy * k, -1.15, 1.35); };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.target.id === 'lang') return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && S.mode === 'play') e.preventDefault(); if (e.repeat) return; key[e.code] = true; P.hit = (P.hit || 0) + 1; if (e.code === 'Space') P.tap = true; if (e.code === 'KeyQ') spit(); if (e.code === 'KeyF') squeak(); if (e.code === 'KeyM') mute(); if (e.code === 'KeyV') swap(); if (e.code === 'Escape') { if (!$('log').hidden) closeLog(); else if (S.mode === 'play' && !locked) pause(); } });
addEventListener('keyup', e => key[e.code] = false);
addEventListener('blur', () => { for (const k in key) key[k] = false; });
document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === cv; if (!l && locked && S.mode === 'play') pause(); locked = l; key.act = false; });
document.addEventListener('mousemove', e => { if (locked) look(clamp(e.movementX, -200, 200), clamp(e.movementY, -200, 200)); });
const touches = {};
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') { document.body.classList.add('touch'); cv.setPointerCapture(e.pointerId); const left = e.clientX < innerWidth * .45 && !stick.on; touches[e.pointerId] = { x: e.clientX, y: e.clientY, left }; if (left) { stick.on = true; $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; } return; }
  if (S.mode !== 'play') return; P.hit = (P.hit || 0) + 1; if (locked) key.act = true; else { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); lock(); }
});
cv.addEventListener('pointermove', e => {
  const q = touches[e.pointerId]; if (q) { const dx = e.clientX - q.x, dy = e.clientY - q.y; if (q.left) { const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 46); stick.x = dx / d * k; stick.y = dy / d * k; $('stick').firstElementChild.style.transform = `translate(${stick.x * 46}px,${stick.y * 46}px)`; } else { look(dx, dy, .0052); q.x = e.clientX; q.y = e.clientY; } return; }
  if (drag && !locked) { look(e.clientX - drag.x, e.clientY - drag.y, .004); drag = { x: e.clientX, y: e.clientY }; }
});
const unstick = () => { stick.x = stick.y = 0; stick.on = false; $('stick').hidden = true; $('stick').firstElementChild.style.transform = ''; };
const lift = e => { const q = touches[e.pointerId]; if (q?.left) unstick(); delete touches[e.pointerId]; drag = null; key.act = false; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
const pad = (id, k) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); key[k] = true; P.hit = (P.hit || 0) + 1; if (k === 'stand') P.tap = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => key[k] = false); };
// 点一下的按钮。左手按着走路时，右手点按钮是“第二根手指”，手机浏览器不会给它发 click，要自己听抬起；万一两个都来了，只算一次
const tap = (id, f) => { const b = $(id); let t = -1e4; b.addEventListener('click', () => { if (performance.now() - t > 500) f(); }); b.addEventListener('pointerup', e => { if (e.pointerType === 'touch' && !e.isPrimary) { t = performance.now(); f(); } }); };
const eyes = document.querySelectorAll('.eyes button'); eyes.forEach(b => b.onclick = () => { if (!!+b.dataset.tp !== S.tp) swap(); });
// 触屏的说明首页和暂停用同一份，不另写，免得两边对不上
document.querySelector('#pause .keys').after(document.querySelector('#title .touchonly').cloneNode(true));
pad('bAct', 'act'); pad('bStand', 'stand'); pad('bFlat', 'flat'); tap('bView', swap); tap('bSpit', spit); tap('bSq', squeak); tap('bPause', () => { if (S.mode === 'play') pause(); });
function swap() { if (S.mode !== 'play' && S.mode !== 'pause') return; /* 暂停时也能换：看着按键表按一下，右边画面当场就变 */ S.tp = !S.tp; S.viewT = 0; S.seen.add('view'); showOpts(); keepOpts(); if (S.wheel && !S.wheelOut) P.yaw = S.tp ? .35 : P.by; else if (!S.tp) P.yaw = P.by; }
const spds = document.querySelectorAll('.spd [data-k]'); spds.forEach(b => b.onclick = () => { S.sens = +b.dataset.k; showOpts(); keepOpts(); });
document.querySelectorAll('.logB').forEach(b => b.onclick = () => openLog(b)); $('logX').onclick = closeLog;
const looks = document.querySelectorAll('.look button'); looks.forEach(b => b.onclick = () => { S.grade = b.dataset.g === '' ? null : +b.dataset.g; kept = false; was = 0; slow = 16; grade(S.grade ?? 0); showOpts(); keepOpts(); }); // 换回自动就从最高档重新来，跟不上再降
document.querySelectorAll('.sw').forEach(b => b.onclick = () => { S.dich = !S.dich; showOpts(); keepOpts(); });
function showOpts() { document.body.classList.toggle('tp', S.tp); eyes.forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.tp === S.tp)); $('bView').setAttribute('aria-pressed', S.tp); spds.forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === S.sens)); looks.forEach(b => b.setAttribute('aria-pressed', b.dataset.g === String(S.grade ?? ''))); document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-checked', !!S.dich)); }
function pause() { S.mode = 'pause'; cutOff(); A.think(); A.score(0, 'off'); A.rain(0); $('hud').hidden = true; $('pause').hidden = false; for (const k in key) key[k] = false; for (const k in touches) delete touches[k]; unstick(); /* 手指还按着摇杆就暂停的话，回来不能自己接着走 */ }
$('resume').onclick = () => { $('pause').hidden = true; $('hud').hidden = false; S.mode = 'play'; cv.focus(); lock(); A.start(); if (S.phase === 'night' && S.ev === 'storm') A.rain(1); };
function mute() { const on = A.toggle(); $('waves').style.display = on ? '' : 'none'; $('mute').setAttribute('aria-pressed', !on); }
$('mute').onclick = () => { mute(); if (S.mode === 'play') cv.focus(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && S.mode === 'play') pause(); });

// 花色：点一下，首页那只当场换。选了就记住
function dress(k) { if (!Hamster.COATS[k]) k = 'caramel'; S.coat = k; Hamster.dye(k); World.snaps(k); $('coatN').textContent = tr(Hamster.COATS[k].name); document.querySelectorAll('#coats button').forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-label', tr(Hamster.COATS[b.dataset.k].name)); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); try { localStorage.setItem('hamster-coat', k); } catch { } }
{ const hex = c => '#' + c.clone().convertLinearToSRGB().getHexString(); for (const [k, c] of Object.entries(Hamster.COATS)) { const b = document.createElement('button'); b.dataset.k = k; b.setAttribute('role', 'radio'); const h = c.spot ? hex(c.spot) : '', e = hex(c.ear); // 一张小脸，一眼能看出是哪种毛色
    b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="7" cy="8.5" r="4.6" fill="${e}"/><circle cx="25" cy="8.5" r="4.6" fill="${e}"/><circle cx="7" cy="8.8" r="2.5" fill="#f0aca0"/><circle cx="25" cy="8.8" r="2.5" fill="#f0aca0"/><ellipse cx="16" cy="18.500" rx="13.500" ry="11.500" fill="${hex(c.back)}"/>${h ? `<path d="M19 7.400C25 8.200 29.500 13 29.500 18.500 27 23 19 22 18.500 15z" fill="${h}"/>` : `<path d="M14 7.100h4l-.8 6.400h-2.400z" fill="${hex(c.stripe)}" opacity="${Math.min(1, c.sa)}"/>`}<ellipse cx="16" cy="25" rx="9" ry="5" fill="${hex(c.belly)}"/><circle cx="9.600" cy="18" r="2.300" fill="#130b0e"/><circle cx="22.400" cy="18" r="2.300" fill="#130b0e"/><circle cx="10.300" cy="17.200" r=".8" fill="#fff"/><circle cx="23.100" cy="17.200" r=".8" fill="#fff"/><ellipse cx="16" cy="21.600" rx="1.500" ry="1" fill="#e78e8b"/></svg>`;  b.onclick = () => dress(k); $('coats').append(b); }
  $('coats').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...$('coats').children], b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; b.focus(); b.click(); }); }

function begin(n) { S.turn = null; $('end').classList.remove('bare', 'late', 'hold'); A.start(); $('hud').hidden = false; $('title').hidden = $('end').hidden = true; Xray.hide(); Reel.hide(); unGag(); cv.focus(); lock(); drawSeeds(); S.visited = false; blink(tr('第 {0} 天', n), '', () => { if (n > 1 && S.items) { ITEMS.forEach((t, i) => { if (S.items[i]) [t.x, t.z] = S.items[i]; }); ITEMS.forEach(World.settle); } S.items = null; S.last ? lastNight() : startDay(n); }, 2000); }
$('play').onclick = () => begin(S.day);
const anew = () => { const v = S.seen.has('view'); S.seen.clear(); if (v) S.seen.add('view'); /* 会换视角了，重玩不用再教 */ S.viewDay = S.snackN = 0; S.items = null; S.last = false; Object.assign(S, { gap: 0, bite: 0, cheeks: 0, pats: 0, petDays: 0, gifts: [], dug: 0, bag: [], stash: [] }); Room.heap([], 0, 0, 0); begin(1); };
$('again').onclick = $('fresh').onclick = anew;
$('end').addEventListener('pointerdown', () => S.turn?.()); addEventListener('keydown', e => { if (S.turn && !$('end').hidden && !e.repeat && !e.metaKey && !e.ctrlKey) S.turn(); });
$('back').onclick = () => { Room.heap([], 0, 0, 0); S.gap = S.bite = 0; if (restore0(get(SAVE))) begin(S.day); };

/* 存档：每天早上存一次，存在这台设备的浏览器里。中途关掉，回来从当天早上重新开始。
   不在夜里存：满嘴吃的、人在半路的状态很多，存了反而容易坏；一天只有几分钟，丢得起。
   「从第 1 天重新开始」不会马上抹掉旧存档，要等新的一轮活到第 2 天才盖过去：点错了，刷新就能回来。
   搭好的台阶（家具位置）一起存，不然回来还得重搭。
   到了结局也不清：最后一晚单独存一次，两个结局都能回到那天晚上，看看另一边。 */
const SAVE = 'hamster-save', OPTS = 'hamster-opts', LOG = 'hamster-log', put = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { } }, get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const snap = () => ({ coat: S.coat, day: S.day, pats: S.pats, petDays: S.petDays, gifts: S.gifts, hoard: S.hoard, missing: S.missing, art: S.art || [], bun: S.bun, loot: S.loot, lootDay: S.lootDay, hugs: S.hugs, hugDay: S.hugDay, bag: S.bag, cargo: S.cargo, stash: S.stash, trust: S.trust, stress: S.stress, trips: S.trips, caughtN: S.caughtN, outN: S.outN, evL: S.evL, snackN: S.snackN || 0, nut: S.nut, guard: S.guard, named: S.named, last: S.last, seen: [...S.seen], items: ITEMS.map(t => [t.x, t.z]) });
function keepSave() { put(SAVE, snap()); }
function keepOpts() { put(OPTS, { v: 2, tp: S.tp, dich: !!S.dich, sens: S.sens, grade: S.grade ?? null }); }
/* 只给本地测试用：直接跳到要评估的那一天，不用从第一天玩起。公开的页面上没有入口（见最下面的 HAM）。
   3 瓜子发芽（第 3 天） 4 换垫料（第 4 天早上） 5 水桶（夜里，人已经站在台阶前） 10 她睡不着的第 4 晚 9 最后一晚（和主人处得好；想看处得不好的，先 HAM.S.trust = 0 再走到门口） 11 她收拾箱子的傍晚（第 3 天） 12 粮攒够那天的傍晚，接着就是最后一晚 */
function jump(k) {
  A.start(); $('hud').hidden = false; $('title').hidden = true; cv.focus(); lock();
  if (k === 9) { S.mode = 'play'; startDay(1); startDay(5); Object.assign(S, { trust: 3, trips: 4, caughtN: 1, stash: ['cheese', 'cheese', 'cookie', 'cookie', 'almond', 'almond', 'peanut', 'seed', 'seed', 'cookie'] }); return dusk(); }
  if (k === 12) return blink(tr('第 {0} 天', 5), '', () => { startDay(1); startDay(5); Object.assign(S, { trust: 3, trips: 4, caughtN: 1, visited: true, named: true, stash: ['cheese', 'cheese', 'cookie', 'cookie', 'almond', 'almond', 'peanut', 'seed', 'seed', 'cookie'] }); pile(); S.mode = 'play'; farewell(); }, 2000);
  if (k === 11) return blink(tr('第 {0} 天', 3), '', () => { startDay(1); startDay(3); Object.assign(S, { trust: 2, visited: true, named: true, stash: ['almond', 'seed', 'peanut'] }); S.mode = 'play'; evening(); }, 2000);
  if (k === 10) return blink(tr('第 {0} 天', 4), '', () => { startDay(1); startDay(4); Object.assign(S, { trust: 3, visited: true, named: true, stash: ['almond', 'almond', 'seed', 'seed', 'peanut'] }); S.mode = 'play'; startNight(); }, 2000);
  blink(tr('第 {0} 天', k > 4 ? 2 : k), '', () => { S.force = { 7: 'pee', 8: 'storm' }[k];
    startDay(1); S.visited = true; S.stash = ['seed', 'seed', 'seed', 'almond', 'berry', 'cheese']; if (k === 5) S.outN = 2; startDay(k > 4 ? 2 : k); if (k < 5) return;
    startNight(); S.force = null; if (k === 7) S.buzz = 8; S.zone = 'room'; S.trips = 1; S.landed = true; P.x = lastX = Room.pail.x + 1; P.z = lastZ = Room.pail.z - 58; P.f = 0; P.y = EYE; P.yaw = P.by = Math.PI; if (k === 6) { P.x = lastX = Room.nuts.x - 24; P.z = lastZ = Room.nuts.z; P.yaw = P.by = -Math.PI / 2; } P.py = 0; P.warp = true; Track.begin(60); drawSeeds();
  }, 2000);
}

// 首页的主按钮。有存档就是「继续」，旁边再给一个从头来的小按钮
function label() { if ($('play').disabled) return; $('play').textContent = S.day > 1 ? tr('继续第 {0} 天', S.day) : tr('住进笼子'); $('fresh').hidden = S.day < 2; }
Lang.on(() => { A.learn(Lang.id); dress(S.coat); label(); deeds(); drawSeeds(); shown = ''; unsay(); if (S.mode === 'end' && S.ending) ending(); });

addEventListener('resize', size);
function restore0(saved) { // 存档可能是旧版本留下的，也可能坏了：只认得的才收，读不通就当没有
  if (saved && saved.day > 1 && Array.isArray(saved.stash) && Array.isArray(saved.bag)) { const l = q => q.map(k => FOOD[k] ? k : 'worm'); S.petDays = Math.min(saved.pats || 0, saved.day - 1); /* 旧存档没记被摸过几天，按次数估一个 */ for (const k of ['pats', 'petDays', 'trust', 'stress', 'trips', 'caughtN', 'outN', 'hugs', 'hugDay', 'snackN']) if (Number.isFinite(saved[k])) S[k] = saved[k]; Object.assign(S, { day: saved.day | 0, bag: l(saved.bag), cargo: l(Array.isArray(saved.cargo) ? saved.cargo : []), stash: l(saved.stash), gifts: l(Array.isArray(saved.gifts) ? saved.gifts : []), loot: l(Array.isArray(saved.loot) ? saved.loot : []), lootDay: saved.lootDay | 0, hoard: (Array.isArray(saved.hoard) ? saved.hoard : []).filter(mine), missing: (Array.isArray(saved.missing) ? saved.missing : []).filter(mine), art: (Array.isArray(saved.art) ? saved.art : []).filter(k => k === 'rub' || k === 'lost'), bun: saved.bun | 0, nut: { ...S.nut, ...saved.nut }, guard: !!saved.guard, named: !!saved.named, last: !!saved.last, seen: new Set(Array.isArray(saved.seen) ? saved.seen : []), items: saved.items, evL: saved.evL || '', big: null, coat: saved.coat || S.coat }); return true; }
}
async function boot(saved) {
  saved = saved?.day ? saved : get(SAVE); restore0(saved); { const l = get(LOG); if (Array.isArray(l)) l.forEach(k => DEEDS.some(d => d[0] === k) && done.add(k)); deeds(); }
  { const o = get(OPTS); if (o) { if (o.v > 1) S.tp = !!o.tp; /* 旧版本存下的“鼠眼”只是那时候的默认，不是自己选的，不算数 */ S.dich = !!o.dich; if ([.6, 1, 1.6].includes(o.sens)) S.sens = o.sens; if ([0, 1, 2].includes(o.grade)) S.grade = o.grade; } showOpts(); }
  size(); { let k = S.coat; try { if (!saved?.coat) k = localStorage.getItem('hamster-coat') || k; } catch { } dress(k); }
  // 先等光照图和扫描材质到齐再画第一帧，不让人看到新旧画面跳一下；取不到就用原来的画面照常开始
  try { await Look.load(); } catch (e) { console.warn('用原来的画面开始：', e); }
  /* 着色程序先空跑一遍、让显卡一起编，编齐了再真画，见 load.js */
  World.patchHole(); Load.say('正在点灯…'); Load.go(.46, 1.5); await Load.next(); const free = await Load.prep(ren, [() => World.bakeEnv(ren), warm], k => Load.go(.46 + k * .1, .5));
  await inch(k => Load.go(.56 + k * .32, .4)); Load.go(.98, 2.5); await Load.next(); World.bakeEnv(ren); await Load.drain(ren); warm(); free?.(); await Load.drain(ren); Cast.track(World.sun); Cast.track(World.mush.light); Cast.whole(World.torch); Cast.start(ren, World.scene, [World.ham, World.person, World.sleeper]); World.setNight(true); World.setLamp(.35); World.setClock('23:40'); body.g.visible = false; $('acts').innerHTML = '';
  S.stage = { x: cx + (innerWidth > innerHeight ? 3.7 : 4.6), y: B + 1.15, /* 嘴比以前低，站高一点，不然木屑会埋到嘴 */ z: cz + 20.6, yaw: Math.PI - .62, cheeks: .08 }; /* 侧一点站，看得见凸出来的口鼻和身子；正对镜头就只剩一张宽脸 */ World.patchHole(); cam.fov = innerWidth > innerHeight ? 34 : 46; cam.updateProjectionMatrix();
  view(.016); light(); const took = await gauge(); if (window.HAM) HAM.took = took; $('play').disabled = false; label(); requestAnimationFrame(t => { last = t; frame(t); cv.classList.add('on'); });
}
const hot = window.claude?.hot; hot?.snapshot?.(snap);
const go = d => boot(d).catch(Load.fail); hot?.ready ? hot.ready(go) : go(hot?.data);
// 调试入口：只在自己电脑上跑的时候才有，公开的网址上没有
if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) window.HAM = { splat, feast, stomp, groupNews, Group, ending, caught, grade, pace, get tier() { return tier; }, moved, jump, addFood, take, cam, shaded, hidden, A, ren, S, P, key, own, update, view, draw, startNight, startDay, endNight, rouse, found, done, weather, music, win, full, dusk, lastNight, World, Room, Loose, FOOD, pailed, inPail, freshBed, chew, spill, get snT() { return snT; }, set snT(v) { snT = v; }, get zz() { return zz; }, get snA() { return snA; }, set snA(v) { snA = v; }, get hush() { return under(); }, get tense() { return tense; }, get seeds() { return seeds; } };
}
