/* 四种语言。每行一句：简体、繁体、日语、英语。简体就是钥匙，代码里照写简体，显示前过一遍 tr()。
   {0} {1} 是会变的词。加新句子时四种都要写；漏了的会直接显示简体。
   繁体按台湾的说法写（滑鼠、起司、滾輪、墊材），不是逐字转换。
   口吻：仓鼠自言自语，短、嘴硬。日语不写「私」，主人叫「あの人」；卡片和说明里叫「飼い主」。英语里主人是 she。 */
const Lang = (() => {
  const ROWS = [
    // ---- 她和你 ----
    ['换成鼠眼看', '換成鼠眼看', 'ハムスターの目線にする', 'See through hamster eyes'],
    ['好大一块……得慢慢塞，跑不了。', '好大一塊……得慢慢塞，跑不了。', 'でっかい……。詰めこむあいだは動けない。', 'This one’s big… I can’t move until it’s in.'],
    ['从头顶下来的，都没好事。', '從頭頂下來的，都沒好事。', '上から来るものに、ろくなものはない。', 'Nothing good ever comes from above.'],
    ['她把手放得很低，从旁边慢慢过来的。', '她把手放得很低，從旁邊慢慢過來的。', '今度は、低いところからそーっと来た。', 'This time her hand came in low, slowly, from the side.'],
    ['蹭哪边，她就摸哪边。', '蹭哪邊，她就摸哪邊。', '寄ったほうを、なでてくれる。', 'Whichever side I lean, that’s the side she pets.'],
    ['她把脸埋进来了……！', '她把臉埋進來了……！', '顔をうずめてきた……！', 'She buried her face in my fur…!'],
    ['她在闻我？……我有那么好闻吗。', '她在聞我？……我有那麼好聞嗎。', 'においをかいでる？……そんなにいいにおい？', 'Is she sniffing me? …Do I smell that good?'],
    ['又来了。……我也闻闻她。嗯，泡面味。', '又來了。……我也聞聞她。嗯，泡麵味。', 'まただ。……こっちもかいでみよう。うん、カップ麺のにおい。', 'Again. …Fine, I’ll sniff her back. Yep. Instant noodles.'],
    ['她又把脸埋进来了。', '她又把臉埋進來了。', 'また、顔をうずめてきた。', 'She buried her face in my fur again.'],
    ['她把脸埋进来，吸了好大一口气。', '她把臉埋進來，吸了好大一口氣。', '顔をうずめて、思いきり吸いこんでる。', 'She buried her face in my fur and took a deep, deep breath.'],
    ['咔嚓咔嚓咔嚓。……她要拍多少张？', '喀嚓喀嚓喀嚓。……她要拍幾張？', 'カシャカシャカシャ。……何枚撮るんだろう。', 'Click, click, click. …How many is she going to take?'],
    ['她拍了好多张。全是我的屁股。', '她拍了好多張。全是我的屁股。', 'いっぱい撮ってた。ぜんぶおしりだけど。', 'She took so many photos. They’re all of my butt.'],
    ['分给她：{0}', '分給她：{0}', '{0}をあげる', 'Give her: {0}'],
    ['给你。……你也要过冬的。', '給你。……你也要過冬的。', 'あげる。……冬を越すのは、そっちも同じでしょ。', 'Here. …You’ve got a winter to get through too.'],
    ['又分了她一颗。', '又分了她一顆。', 'また、ひとつあげた。', 'Gave her another one.'],
    ['都摆在这儿。……她一颗也没吃。', '都擺在這兒。……她一顆也沒吃。', '全部ここに並べてある。……ひとつも食べてない。', 'They’re all lined up here. …She hasn’t eaten a single one.'],
    ['我给她的那颗。……她没吃。', '我給她的那顆。……她沒吃。', 'あげたやつだ。……食べてない。', 'That’s the one I gave her. …She didn’t eat it.'],
    ['床头柜上那排吃的，\n她到现在也没舍得动。', '床頭櫃上那排吃的，\n她到現在也沒捨得動。', 'ベッドの横に並べた食べものは、\nいまも、もったいなくて食べられずにいる。', 'The row of snacks by her bed is still there.\nShe can’t bring herself to eat them.'],
    ['窝里那堆粮，也留给她了。\n和床头柜上那排摆在一起。', '窩裡那堆糧，也留給她了。\n和床頭櫃上那排擺在一起。', '巣にためた食べものも、置いてきた。\nベッドの横の、あの列に並んでいる。', 'You left her the pile in your nest, too.\nIt sits with the row by her bed.'],
    ['「嗡嗡嗡……嗡嗡？」', '「嗡嗡嗡……嗡嗡？」', '「もごもご……もご？」', '“Mmm mm mm… mm mm?”'],
    ['「嗡嗡……团子，嗡嗡。」', '「嗡嗡……麻糬，嗡嗡。」', '「もごもご……おもち、もごもご」', '“Mm mm… Mochi, mm mm.”'],
    ['……团子。她是在叫我？', '……麻糬。她是在叫我？', '……おもち。もしかして、呼ばれてる？', '…Mochi. Is that me?'],
    ['「团子，嗡嗡嗡。」', '「麻糬，嗡嗡嗡。」', '「おもち、もごもご」', '“Mochi, mm mm mm.”'],
    ['「嗡嗡……团子？」', '「嗡嗡……麻糬？」', '「もごもご……おもち？」', '“Mm mm… Mochi?”'],
    ['「……团子？」', '「……麻糬？」', '「……おもち？」', '“…Mochi?”'],
    ['「团子……！」', '「麻糬……！」', '「おもち……！」', '“Mochi…!”'],
    ['「……团子。」', '「……麻糬。」', '「……おもち」', '“…Mochi.”'],
    ['她松了一口气。……她以为我丢了。', '她鬆了一口氣。……她以為我不見了。', 'ほっとした顔をしてる。……いなくなったと思ったんだ。', 'She let out a long breath. …She thought she’d lost me.'],
    ['她在那儿。……今天起得真早。', '她在那兒。……今天起得真早。', 'あ、いる。……今日は早起きだ。', 'She’s right there. …Up early today.'],
    // ---- 起夜、雷雨 ----
    ['她掀开被子了……要起夜！快躲起来！', '她掀開被子了……要起來上廁所！快躲起來！', '布団をめくった……トイレだ！隠れろ！', 'She’s throwing off the covers… Bathroom trip! Hide!'],
    ['她出去了。……现在怎么吵都行！', '她出去了。……現在怎麼吵都行！', '出ていった。……今なら、いくら騒いでも平気！', 'She’s out. Make all the noise you want!'],
    ['冲水声停了。她要回来了！', '沖水聲停了。她要回來了！', '水の音が止まった。戻ってくる！', 'The flushing stopped. She’s coming back!'],
    ['出去了', '出去了', '部屋にいない', 'Out'],
    ['下雨了。雨天她睡得浅，一点动静就会醒。', '下雨了。雨天她睡得淺，一點動靜就會醒。', '雨だ。雨の夜は眠りが浅くて、ちょっとの音でも起きる。', 'Rain. She sleeps lightly on rainy nights. Any little noise could wake her.'],
    ['闪电。……雷马上就到。', '閃電。……雷馬上就到。', '光った。……もうすぐ雷が鳴る。', 'Lightning. Thunder’s coming.'],
    ['轰隆隆——！打雷这几秒，什么声音她都听不见。', '轟隆隆——！打雷這幾秒，什麼聲音她都聽不見。', 'ゴロゴロ……！鳴っている間は、何をしても聞こえない。', 'BOOM! While it rumbles, she can’t hear a thing.'],
    // ---- 散步时看到的 ----
    ['书桌。书堆上那块，是{0}。', '書桌。書堆上那塊，是{0}。', '机だ。本の山の上に、{0}がある。', 'The desk. On top of the books: {0}.'],
    ['书桌。盘子里那块，是{0}。', '書桌。盤子裡那塊，是{0}。', '机だ。お皿の上に、{0}がある。', 'The desk. On the plate: {0}.'],
    ['书桌。今天只有零碎的。', '書桌。今天只有零碎的。', '机だ。今日は小さいものしかない。', 'The desk. Just crumbs and bits today.'],
    ['她睡觉的地方。旁边有{0}。', '她睡覺的地方。旁邊有{0}。', 'あの人が寝るところ。横に{0}がある。', 'Where she sleeps. Right beside it: {0}.'],
    ['她睡觉的地方。{0}……就在她被子上！', '她睡覺的地方。{0}……就在她被子上！', 'あの人が寝るところ。{0}が……布団の上に！', 'Where she sleeps. And {0}… right on her blanket!'],
    ['她睡觉的地方。今天没放什么吃的。', '她睡覺的地方。今天沒放什麼吃的。', 'あの人が寝るところ。今日は、たいした食べものがない。', 'Where she sleeps. Nothing much to eat here today.'],
    ['地上那堆书顶上，有{0}的味道。', '地上那堆書頂上，有{0}的味道。', '床に積んだ本の上から、{0}のにおいがする。', 'I smell {0} on top of that pile of books on the floor.'],
    // ---- 卡住时自己嘀咕 ----
    ['木桩、拱门、花盆、木屋……一个比一个高。', '木樁、拱門、花盆、木屋……一個比一個高。', '切り株、アーチ、植木鉢、木のおうち……だんだん高くなってる。', 'Stump, arch, flowerpot, house… each one’s a bit taller.'],
    ['花盆拖到木屋边上，拱门挨着花盆，木桩挨着拱门。一级一级爬。', '花盆拖到木屋旁邊，拱門挨著花盆，木樁挨著拱門。一級一級爬。', '木のおうちの横に植木鉢、その隣にアーチ、その隣に切り株。一段ずつ登ろう。', 'Flowerpot by the house, arch by the flowerpot, stump by the arch. Climb step by step.'],
    ['天窗就在木屋屋顶上面。爬上去，往上顶。', '天窗就在木屋屋頂上面。爬上去，往上頂。', '天窓は、木のおうちの屋根のすぐ上。登って押し上げよう。', 'The hatch is right above the house roof. Climb up and push.'],
    // ---- 天窗她没关 ----
    ['天窗……她今晚没关。是给我留的？', '天窗……她今晚沒關。是留給我的？', '天窓が……今夜は開いてる。わざと？', 'The hatch… She left it open tonight. For me?'],
    // ---- 最后一晚：留下，还是走 ----
    ['她蹲在笼子前，看了那堆粮很久。', '她蹲在籠子前，看了那堆存糧很久。', '飼い主はケージの前にしゃがんで、たくわえを長いこと見ていた。', 'She crouched by the cage and looked at your food for a long time.'], ['今晚不用再找吃的了。', '今晚不用再找吃的了。', '今夜はもう、食べものを探さなくていい。', 'No need to look for food tonight.'],
    ['天窗开着。……门也开着。', '天窗開著。……門也開著。', '天窓が開いてる。……ドアも開いてる。', 'The hatch is open… So is the door.'], ['有风。从门那边吹来的。', '有風。從門那邊吹來的。', '風だ。ドアのほうから吹いてくる。', 'A breeze. It’s coming from the door.'],
    ['门开着。外面还有更大的外面。', '門開著。外面還有更大的外面。', 'ドアが開いてる。外には、もっと大きな外がある。', 'The door’s open. Past outside, there’s an even bigger outside.'], ['走出去，不回来了', '走出去，不回來了', '外に出て、もう戻らない', 'Walk out and never come back'],
    ['床响了一下。……她醒了。', '床響了一下。……她醒了。', 'ベッドがきしんだ。……起きたみたい。', 'The bed creaked… She’s awake.'], ['她没有抓我。只是把手摊在地上。', '她沒有抓我。只是把手攤在地上。', 'つかまえてこない。手を床に広げて、待ってる。', 'She didn’t grab me. She just laid her hands on the floor.'],
    ['外面好大。……她的手也好大。', '外面好大。……她的手也好大。', '外、広いな。……あの人の手も、大きいな。', 'It’s so big out there… Her hands are big, too.'], ['还是这么暖。', '還是這麼暖。', 'やっぱり、あったかい。', 'Still so warm.'], ['天快亮了。', '天快亮了。', 'もうすぐ朝だ。', 'It’s almost morning.'],
    ['第 {0} 天\n留下来过冬', '第 {0} 天\n留下來過冬', '{0}日目\nここで冬を越す', 'Day {0}\nHome for the winter'], ['那晚门开着。\n你爬回了她的手心。', '那晚門開著。\n你爬回了她的手心。', 'あの夜、ドアは開いていた。\nそれでも、飼い主の手のひらに戻った。', 'The door was open that night.\nYou climbed back into her hands.'],
    ['那晚门开着。\n你闻了闻外面的风，没有走。', '那晚門開著。\n你聞了聞外面的風，沒有走。', 'あの夜、ドアは開いていた。\n外の風のにおいをかいで、行くのをやめた。', 'The door was open that night.\nYou smelled the air outside, and stayed.'], ['那晚门开着。\n你没去看。', '那晚門開著。\n你沒去看。', 'あの夜、ドアは開いていた。\n見には行かなかった。', 'The door was open that night.\nYou never went to look.'],
    ['从那以后，天窗再也没关过。', '從那以後，天窗再也沒關過。', 'それから、天窓が閉まることはなかった。', 'She never closed the hatch again.'], ['她没有追出来。\n两只手还摊在地上，等着。', '她沒有追出來。\n兩隻手還攤在地上，等著。', '飼い主は追ってこなかった。\n両手を床に広げたまま、待っている。', 'She didn’t come after you.\nHer hands are still open on the floor, waiting.'],
    ['她翻了个身，没有醒。', '她翻了個身，沒有醒。', '飼い主は寝返りをうっただけで、起きなかった。', 'She rolled over and slept on.'], ['回到那天晚上', '回到那天晚上', 'あの夜に戻る', 'Back to that night'],
    // ---- 坏事清单 ----
    ['坏事清单', '壞事清單', 'いたずらリスト', 'Mischief list'], ['坏事清单 {0} / {1}', '壞事清單 {0} / {1}', 'いたずらリスト {0} / {1}', 'Mischief list {0} / {1}'], ['坏事 {0} / {1}：{2}', '壞事 {0} / {1}：{2}', 'いたずら {0} / {1}：{2}', 'Mischief {0} / {1}: {2}'],
    ['返回', '返回', '戻る', 'Back'], ['回到今天早上', '回到今天早上', '今朝に戻る', 'Back to this morning'], ['{0} 粮', '{0} 糧', '食料 {0}', '+{0} food'],
    ['咬破坚果袋', '咬破堅果袋', 'ナッツの袋をかじって開ける', 'Chew open the bag of nuts'], ['被跑轮甩飞', '被滾輪甩飛', '回し車から吹っ飛ぶ', 'Get flung off the wheel'],
    ['在手电底下装成一团毛', '在手電筒底下裝成一團毛', 'ライトの下で毛玉のふりをする', 'Pass for a ball of fluff in the flashlight beam'], ['躲在仓鼠拖鞋里骗过她', '躲在倉鼠拖鞋裡騙過她', 'ハムスターのスリッパに隠れてやりすごす', 'Fool her from inside the hamster slippers'],
    ['趁她上厕所，闹个够', '趁她上廁所，鬧個夠', 'トイレに行っているすきに大騒ぎ', 'Go wild while she’s in the bathroom'], ['趁着打雷，弄出大动静', '趁著打雷，弄出大動靜', '雷に紛れて大きな音を出す', 'Make a racket under cover of thunder'],
    ['爬上她的腿', '爬上她的腿', 'ひざの上に登る', 'Climb into her lap'], ['种出一棵瓜子苗', '種出一棵向日葵苗', 'ヒマワリの芽を育てる', 'Grow a sunflower sprout'], ['攒够过冬的粮', '存夠過冬的糧食', '冬の食料をためきる', 'Store enough food for winter'],
    ['真的走了', '真的走了', '本当に出ていく', 'Leave for good'], ['掉进她的圈套', '掉進她的陷阱', 'わなにはまる', 'Fall into her trap'], ['发现她没关天窗', '發現她沒關天窗', '天窓が開いているのに気づく', 'Notice she left the hatch open'],
    ['画质', '畫質', '画質', 'Graphics'], ['自动', '自動', '自動', 'Auto'], ['高', '高', '高', 'High'], ['中 ', '中', '中', 'Medium'], ['低', '低', '低', 'Low'],
    ['转头', '轉頭', '見回す速さ', 'Turn speed'], ['转头快慢', '轉頭快慢', '見回す速さ', 'Turn speed'], ['慢', '慢', '遅い', 'Slow'], ['中', '中', '普通', 'Normal'], ['快', '快', '速い', 'Fast'],
    // ---- 首页、按键、暂停 ----
    ['仓鼠越狱模拟器', '倉鼠越獄模擬器', 'ハムスター脱走シミュレーター', 'Hamster Escape Simulator'],
    ['白天，你是一只乖仓鼠。\n等主人睡着，就溜出去找吃的，\n天亮前带回窝，攒够过冬的粮。', '白天，你是一隻乖倉鼠。\n等主人睡著，就溜出去找吃的，\n天亮前帶回窩，存夠過冬的糧食。', '昼は、いい子のハムスター。\n飼い主が寝たら、こっそり食べもの探し。\n夜明け前に巣へ持ち帰り、冬に備えよう。', 'By day, you’re a well-behaved hamster.\nWhen your human sleeps, sneak out for food.\nGet it home by dawn. Stock up for winter.'],
    ['正在铺木屑…', '正在鋪木屑…', '床材を敷いています…', 'Fluffing the bedding…'],
    ['正在点灯…', '正在點燈…', 'あかりをつけています…', 'Turning on the lights…'],
    ['没加载出来，点这里重试', '載入失敗，點這裡重試', '読み込めませんでした。もう一度', 'Couldn’t load. Try again'],
    ['住进笼子', '住進籠子', 'ケージで暮らす', 'Move in'],
    ['继续第 {0} 天', '繼續第 {0} 天', '{0}日目から続ける', 'Continue day {0}'],
    ['从第 1 天重新开始', '從第 1 天重新開始', '最初からやり直す', 'Start over'],
    ['花色', '毛色', '毛色', 'Fur color'],
    ['焦糖', '焦糖', 'キャラメル', 'Caramel'], ['布丁', '布丁', 'プディング', 'Pudding'], ['三线', '三線', 'ノーマル', 'Striped'], ['银狐', '銀狐', 'パールホワイト', 'Pearl'], ['紫仓', '紫倉', 'ブルーサファイア', 'Sapphire'], ['奶牛', '乳牛', 'ぶち', 'Cow'],
    ['走', '走', '歩く', 'Move'],
    ['走；顶着往前，就会爬、会钻', '走；頂著往前，就會爬、會鑽', '歩く。進み続けると、登ったりもぐったりする', 'Move. Keep going to climb or crawl in'],
    ['鼠标', '滑鼠', 'マウス', 'Mouse'], ['看', '看', '見回す', 'Look around'],
    ['塞进腮帮子、刨、挠玻璃、按住拖家具', '塞進臉頰、挖、抓玻璃、按住拖家具', 'ほお袋に詰める、掘る、ガラスをカリカリ、長押しで家具を引く', 'Stuff cheeks, dig, scratch glass, hold to drag furniture'],
    ['跑', '跑', '走る', 'Run'],
    ['空格', '空白鍵', 'スペース', 'Space'], ['跳，按住是站起来张望', '跳，按住是站起來張望', 'ジャンプ。長押しで立って見渡す', 'Jump. Hold to stand and look around'],
    ['趴平躲手电；钻进裤腿、拖鞋更安全', '趴平躲手電筒；鑽進褲管、拖鞋更安全', '伏せて懐中電灯をやりすごす。ズボンやスリッパの中はもっと安全', 'Lie flat to dodge the flashlight. Pant legs and slippers are safer'],
    ['吐出一样', '吐出一樣', '1つ吐き出す', 'Spit one out'],
    ['像真仓鼠一样分不清红色', '像真倉鼠一樣分不清紅色', '本物のハムスターのように、赤が見分けられない', 'Red-blind, like a real hamster'],
    ['左半屏拖动走路，推到底是跑；右半屏拖动看四周。\n“跳”按住不放，是站起来张望。', '左半邊螢幕拖曳走路，推到底是跑；右半邊拖曳看四周。\n「跳」按住不放，是站起來張望。', '左半分をドラッグで歩く（大きく動かすと走る）。右半分をドラッグで見回す。\n「跳ぶ」を長押しで、立って見渡す。', 'Drag on the left to walk, farther to run. Drag on the right to look around.\nHold “Jump” to stand up.'],
    ['先装死一会儿', '先裝死一下', 'ちょっと死んだふり', 'Playing dead'], ['继续', '繼續', '続ける', 'Resume'],
    ['视角', '視角', '視点', 'View'], ['鼠眼', '鼠眼', 'ハムスター目線', 'Hamster eyes'], ['看着自己', '看著自己', '自分を見る', 'See yourself'],
    ['再住一次笼子', '再住一次籠子', 'もう一度ケージで暮らす', 'Move in again'],
    ['静音', '靜音', 'ミュート', 'Mute'], ['暂停', '暫停', '一時停止', 'Pause'], ['游戏画面', '遊戲畫面', 'ゲーム画面', 'Game view'], ['跑轮还在响', '滾輪還在響', '回し車が回っている', 'The wheel is still spinning'],
    ['跳', '跳', '跳ぶ', 'Jump'], ['跳，按住站起来', '跳，按住站起來', 'ジャンプ。長押しで立ち上がる', 'Jump. Hold to stand up'], ['趴平', '趴平', '伏せる', 'Flat'], ['吐', '吐', '出す', 'Spit'], ['动手', '動手', 'やる', 'Act'],
    ['腮帮子里：{0}', '臉頰裡：{0}', 'ほお袋の中：{0}', 'In your cheeks: {0}'], ['腮帮子空着', '臉頰空空的', 'ほお袋は空っぽ', 'Your cheeks are empty'],
    ['照不到你', '照不到你', '光は届かない', 'Out of the light'], ['像一团毛', '像一團毛', '毛玉に見える', 'Looks like fluff'], ['醒了', '醒了', '起きた', 'Awake'],
    // ---- 东西的名字（会填进别的句子里，英语用小写） ----
    ['瓜子', '葵瓜子', 'ヒマワリの種', 'sunflower seed'], ['面包虫干', '麵包蟲乾', '乾燥ミルワーム', 'dried mealworm'], ['饲料粮', '飼料', 'ペレット', 'pellet'], ['纸巾', '面紙', 'ティッシュ', 'tissue'], ['瓜子苗', '向日葵苗', 'ヒマワリの芽', 'sunflower sprout'],
    ['草莓干', '草莓乾', 'ドライいちご', 'dried strawberry'], ['花生', '花生', 'ピーナッツ', 'peanut'], ['杏仁', '杏仁果', 'アーモンド', 'almond'], ['威化饼干', '威化餅', 'ウエハース', 'wafer'], ['奶酪', '起司', 'チーズ', 'cheese'],
    ['木桩', '木樁', '切り株', 'stump'], ['拱门', '拱門', 'アーチ', 'arch'], ['花盆', '花盆', '植木鉢', 'flowerpot'],
    ['裤腿', '褲管', 'ズボンのすそ', 'pant leg'], ['裤腰', '褲頭', 'ズボンのウエスト', 'waistband'], ['袜子', '襪子', '靴下', 'sock'], ['拖鞋', '拖鞋', 'スリッパ', 'slipper'],
    // ---- 屏幕下方的动作提示 ----
    ['往前走，{0}', '往前走，{0}', '前に進んで{0}', 'Walk forward: {0}'],
    ['换视角，看着自己', '換視角，看著自己', '視点を変えて、自分を見る', 'Switch view to see yourself'],
    ['往外走就出来', '往外走就出來', '外へ歩けば出られる', 'Walk out to leave'], ['趴平，装成一团毛', '趴平，裝成一團毛', '伏せて、毛玉のふり', 'Lie flat and pretend to be fluff'],
    ['爬上去', '爬上去', '登る', 'Climb up'], ['抓着往上爬', '抓著往上爬', 'つかまって登る', 'Grab on and climb'], ['钻进{0}', '鑽進{0}', '{0}にもぐる', 'Crawl into the {0}'],
    ['拖着{0}', '拖著{0}', '{0}を引きずっている', 'Dragging the {0}'], ['抓住{0}，走着拖', '抓住{0}，走著拖', '{0}をつかんで引きずる', 'Grab the {0} and drag it'],
    ['蹭蹭手指', '蹭蹭手指', '指にすりすりする', 'Nuzzle her finger'], ['爬上手心', '爬上手心', '手のひらに乗る', 'Climb into her palm'], ['让她抱回去', '讓她抱回去', '抱っこで帰る', 'Let her carry me home'],
    ['刨垫料', '挖墊材', '床材を掘る', 'Dig'], ['打个滚', '打個滾', 'ころころする', 'Roll in the sand'], ['喝水', '喝水', '水を飲む', 'Drink'], ['挠玻璃', '抓玻璃', 'ガラスをカリカリする', 'Scratch the glass'], ['挠玻璃，叫她过来', '抓玻璃，叫她過來', 'ガラスをカリカリして呼ぶ', 'Scratch the glass to call her'],
    ['塞进腮帮子', '塞進臉頰', 'ほお袋に詰める', 'Stuff in cheeks'], ['塞进腮帮子：{0}', '塞進臉頰：{0}', 'ほお袋に詰める：{0}', 'Stuff in cheeks: {0}'], ['腮帮子装不下{0}', '臉頰裝不下{0}', '{0}はほお袋に入りきらない', 'Cheeks too full for {0}'], ['腮帮子塞不下了', '臉頰塞不下了', 'ほお袋がいっぱい', 'Cheeks are full'],
    ['偷偷再塞：{0}', '偷偷再塞：{0}', 'こっそり、もう1つ：{0}', 'Sneak one more: {0}'], ['钻出门缝', '鑽出門縫', 'ドアのすき間から出る', 'Slip through the door'],
    ['顶开天窗', '頂開天窗', '天窓を押し上げる', 'Push the hatch open'], ['再顶开一点', '再頂開一點', 'もう少し押し上げる', 'Push it wider'],
    ['钻出去', '鑽出去', '外に出る', 'Squeeze out'], ['上跑轮', '上滾輪', '回し車に乗る', 'Hop on the wheel'], ['钻回笼子', '鑽回籠子', 'ケージに戻る', 'Squeeze back in'], ['腮帮子卡住了，吐一样', '臉頰卡住了，吐一樣', 'ほお袋がつかえた。1つ出す', 'Cheeks stuck. Spit one out'],
    ['咬破袋子', '咬破袋子', '袋をかじる', 'Chew the bag open'], ['接着咬', '繼續咬', '続きをかじる', 'Keep chewing'], ['抽一张纸巾', '抽一張面紙', 'ティッシュを1枚引き抜く', 'Pull out a tissue'],
    ['睡到天黑', '睡到天黑', '夜まで寝る', 'Sleep until dark'], ['睡到天亮', '睡到天亮', '朝まで寝る', 'Sleep until morning'], ['哪儿也不去，睡到天亮', '哪裡也不去，睡到天亮', 'どこにも行かず、朝まで寝る', 'Stay in and sleep until morning'], ['等天亮', '等天亮', '朝を待つ', 'Wait for morning'],
    ['太高了，会摔懵', '太高了，會摔昏頭', '高すぎる。落ちたら目を回す', 'Too high. The fall would stun me'], ['钻出门缝，不回来了', '鑽出門縫，不回來了', 'すき間から出て、もう戻らない', 'Slip out and never come back'],
    // ---- 黑屏卡片 ----
    ['第 {0} 天', '第 {0} 天', '{0}日目', 'Day {0}'], ['第 {0} 天过完了', '第 {0} 天過完了', '{0}日目が終わった', 'End of day {0}'],
    ['今天攒下{0}。', '今天存下{0}。', '今日は{0}をためた。', 'Stored today: {0}.'], ['今天什么也没攒下。', '今天什麼也沒存到。', '今日は何もためられなかった。', 'Nothing stored today.'], ['窝里的粮：{0} / {1}', '窩裡的存糧：{0} / {1}', '巣のたくわえ：{0} / {1}', 'Food in the nest: {0} / {1}'],
    ['夜深了', '夜深了', '夜が更けた', 'Late at night'], ['主人打起了呼噜。', '主人開始打呼了。', '飼い主のいびきが聞こえる。', 'Your human is snoring.'], ['主人把一大袋新垫料放在笼子边，才去睡的。', '主人把一大袋新墊材放在籠子邊，才去睡的。', '飼い主は、新しい床材の大袋をケージの横に置いて寝た。', 'Your human left a big bag of new bedding by the cage and went to bed.'],
    ['天亮了', '天亮了', '夜が明けた', 'Morning'], ['散步回来了', '散步回來了', 'お散歩から帰ってきた', 'Back from the walk'], ['主人没发现你嘴里鼓着{0}。', '主人沒發現你嘴裡塞著{0}。', 'ほお袋に隠した{0}は、飼い主に気づかれなかった。', 'She didn’t notice what’s in your cheeks: {0}.'], ['路都记住了。', '路都記住了。', '道はしっかり覚えた。', 'You remember the way.'],
    ['她看出来了', '被她看出來了', 'バレた', 'She noticed'], ['被抓个正着', '被抓個正著', '現行犯でつかまった', 'Caught in the act'], ['她把你放回了窝里。', '她把你放回了窩裡。', '巣に戻された。', 'She put you back in your nest.'], ['散步提前结束了', '散步提早結束了', 'お散歩は早めにおしまい', 'The walk ended early'], ['多拿的{0}，她收走了。', '多拿的{0}，被她收走了。', 'こっそり取った{0}は、没収された。', 'She took back the extra food: {0}.'], ['她一直看着呢。', '她一直在看。', 'ずっと見られていた。', 'She was watching the whole time.'],
    ['被拎回来了', '被抓回來了', 'つかまって連れ戻された', 'Caught and carried home'], ['嘴里的{0}被没收了。', '嘴裡的{0}被沒收了。', 'ほお袋の{0}は没収された。', 'She took what was in your cheeks: {0}.'],
    ['她把{0}摆回了原位。', '她把{0}擺回了原位。', '{0}は元の場所に戻された。', 'She put the {0} back.'], ['她把{0}摆回了原位，又在天窗上压了一本书。', '她把{0}擺回了原位，又在天窗上壓了一本書。', '{0}は元の場所に戻され、天窓には本がのせられた。', 'She put the {0} back and set a book on the hatch.'],
    ['她在天窗上压了一本书。', '她在天窗上壓了一本書。', '天窓に本がのせられた。', 'She set a book on the hatch.'], ['天窗上压了一本书。', '天窗上壓了一本書。', '天窓に本がのせられた。', 'There’s a book on the hatch now.'], ['她打着哈欠，把你放回窝里。', '她打著哈欠，把你放回窩裡。', '飼い主はあくびをしながら、巣に戻してくれた。', 'She yawned and put you back in your nest.'],
    ['被捞出来了', '被撈出來了', 'すくい出された', 'Fished out'], ['桶里那颗花生，她让你留着。', '桶裡那顆花生，她讓你留著。', 'バケツのピーナッツは、もらえた。', 'She let you keep the peanut from the bucket.'],
    ['换垫料日', '換墊材日', '床材の交換日', 'Bedding day'], ['窝里的{0}放不住，被扔掉了。', '窩裡的{0}放不久，被丟掉了。', '巣の{0}は日持ちしないので、捨てられた。', 'She threw out what won’t keep: {0}.'], ['别的她一颗没动。', '其他的她一顆也沒動。', 'ほかの食べものは、そのまま残っている。', 'She left the rest alone.'], ['窝里的干粮她一颗没动。', '窩裡的存糧她一顆也沒動。', '巣のたくわえは、そのまま残っている。', 'She left the food in your nest alone.'], ['旧木屑整箱倒掉，铺上了新的。', '舊木屑整箱倒掉，鋪上了新的。', '古い床材を全部捨てて、新しいものを敷いてくれた。', 'She dumped the old bedding and put in fresh shavings.'],
    // ---- 结局 ----
    ['第 {0} 天\n过冬的粮攒够了', '第 {0} 天\n過冬的糧存夠了', '{0}日目\n冬のたくわえがそろった', 'Day {0}\nReady for winter'], ['出门 {0} 趟，被抓 {1} 次。', '出門 {0} 趟，被抓 {1} 次。', '外に出たのは{0}回、つかまったのは{1}回。', 'Trips outside: {0}. Times caught: {1}.'], ['一次也没出过笼子。日子也能这么过。', '一次也沒出過籠子。日子也能這樣過。', '一度もケージを出なかった。そんな暮らしもある。', 'You never left the cage. That’s a life, too.'],
    ['她又在笼边放了块饼干。\n粮已经够了。可那是饼干。', '她又在籠子邊放了塊餅乾。\n糧食已經夠了。可是，那是餅乾耶。', 'ケージのそばに、またウエハースが置いてある。\nたくわえはもう十分。でも、ウエハースだ。', 'She left another wafer by the cage.\nYou have plenty of food. But it’s a wafer.'], ['那只大手又伸进来了。\n今天让她多摸一会儿吧。', '那隻大手又伸進來了。\n今天讓她多摸一下吧。', 'また、あの大きな手が入ってきた。\n今日はもう少し長く、なでさせてあげよう。', 'That big hand is back.\nMaybe let her pet you a little longer today.'], ['她还是不太敢把手伸进来。', '她還是不太敢把手伸進來。', '飼い主は、まだ手を入れるのが少し怖いみたい。', 'She’s still a little scared to put her hand in.'],
    ['第 {0} 夜\n真的走了', '第 {0} 夜\n真的走了', '{0}日目の夜\n本当に出ていった', 'Night {0}\nReally gone'], ['腮帮子里带着{0}。', '臉頰裡帶著{0}。', 'ほお袋には{0}。', 'In your cheeks: {0}.'], ['什么也没带。', '什麼也沒帶。', '何も持っていかなかった。', 'You took nothing with you.'], ['窝里那堆粮，就留给她了。', '窩裡那堆存糧，就留給她了。', '巣のたくわえは、飼い主に残してきた。', 'The food in the nest is hers now.'], ['早上她会先看见空笼子，再看见地上的木屑。', '早上她會先看見空籠子，再看見地上的木屑。', '朝になったら、飼い主は空っぽのケージを見て、それから床に落ちた木くずを見つける。', 'In the morning, she’ll see the empty cage first, then the wood shavings on the floor.'],
    // ---- 仓鼠的自言自语：白天 ----
    ['醒了。木屑味，很安全。', '醒了。木屑味，很安全。', '目が覚めた。木のにおい。ここは安全。', 'I’m awake. It smells like wood shavings. I’m safe.'], ['新的一天。继续装乖。', '新的一天。繼續裝乖。', '新しい一日。今日もいい子のふり。', 'A new day. Keep acting innocent.'], ['她没全收走。', '她沒有全部收走。', '全部は持っていかれなかった。', 'She didn’t take everything.'], ['她好像在往这边看。', '她好像在往這邊看。', 'こっちを見てる気がする。', 'I think she’s looking this way.'],
    ['塑料袋哗啦哗啦的……她拎着什么过来了。', '塑膠袋沙沙作響……她提著什麼過來了。', '袋がガサガサいってる……何か持ってきた。', 'A plastic bag is rustling… She’s bringing something.'], ['明知道是圈套。可是真的很香。', '明知道是陷阱。可是真的很香。', 'わなだって分かってた。でも、すごくいいにおいだったんだ。', 'I knew it was a trap. But it smelled so good.'], ['心还在跳。先去跑两圈，或者打个滚。', '心還在怦怦跳。先去跑兩圈，或者打個滾。', 'まだドキドキしてる。回し車で走るか、砂でころころしよう。', 'My heart’s still pounding. I should run on the wheel or roll in the sand.'],
    ['鼻子跟前才看得清。远的，靠听、靠闻。', '鼻子前面才看得清楚。遠的，靠聽、靠聞。', 'はっきり見えるのは鼻先だけ。遠くは耳と鼻が頼り。', 'I can only see what’s right in front of my nose. For the rest, I listen and sniff.'], ['停下来，竖起耳朵听。', '停下來，豎起耳朵聽。', '止まって、耳をすまそう。', 'Stop and listen.'],
    ['碗里还有，她就没再加。', '碗裡還有，她就沒再加。', 'まだ残ってるから、足してくれなかった。', 'There’s still some in the bowl, so she didn’t add more.'], ['碗里还剩着饲料，她就没加新的。', '碗裡還剩著飼料，她就沒加新的。', 'お皿にペレットが残ってるから、足してくれなかった。', 'There are still pellets in the bowl, so she didn’t refill it.'], ['碗空了。可她今天不加了。', '碗空了。可是她今天不加了。', 'お皿は空っぽ。でも、今日はもう足してくれない。', 'The bowl is empty. But no more refills today.'], ['碗空了，她以为我全吃了，又添了一份。', '碗空了，她以為我全吃了，又添了一份。', 'お皿が空だから、全部食べたと思ったみたい。おかわりをくれた。', 'The bowl was empty, so she thinks I ate it all. She gave me more.'],
    ['瓜子！塞进腮帮子带走。', '葵瓜子！塞進臉頰帶走。', 'ヒマワリの種だ！ ほお袋に詰めて持っていこう。', 'Sunflower seeds! Stuff them in my cheeks and go.'], ['饲料粮。不好吃，也算不上过冬的粮。', '飼料。不好吃，也不能當過冬的糧食。', 'ペレットだ。おいしくないし、冬のたくわえにもならない。', 'A pellet. Not tasty, and it doesn’t count as winter food.'], ['好吃的挑完了。可碗里还有剩，她就不会再加。', '好吃的挑完了。可是碗裡還有剩，她就不會再加。', 'おいしいのは全部取った。でも、残っているうちは足してくれない。', 'I picked out all the good stuff. But she won’t refill the bowl while there’s some left.'],
    ['那只大手又来了。', '那隻大手又來了。', 'また、あの大きな手が来た。', 'Here comes that big hand again.'], ['太紧张了，这样会咬到她。先去跑两圈，或者打个滚。', '太緊張了，這樣會咬到她。先去跑兩圈，或者打個滾。', '緊張しすぎて、このままだとかんじゃう。先に回し車で走るか、砂でころころしよう。', 'I’m so tense I might bite her. I should run on the wheel or roll in the sand first.'], ['没忍住，咬了她一口。她把手缩回去了。', '沒忍住，咬了她一口。她把手縮回去了。', 'がまんできなくて、かんじゃった。手を引っこめられた。', 'I couldn’t help it. I bit her. She pulled her hand away.'],
    ['她把天窗上那本书拿走了。', '她把天窗上那本書拿走了。', '天窓の本をどけてくれた。', 'She took the book off the hatch.'], ['……还挺舒服的。', '……還滿舒服的。', '……けっこう気持ちいい。', '…That’s actually kind of nice.'], ['又让她摸了一次。', '又讓她摸了一次。', 'また、なでさせてあげた。', 'I let her pet me again.'], ['今天也勉强让她摸了。', '今天也勉強讓她摸了。', '今日もしかたなく、なでさせてあげた。', 'Fine. I let her pet me today, too.'],
    ['她把手心摊开了。要带我出去？', '她把手心攤開了。要帶我出去？', '手のひらを広げてる。外に連れていってくれるの？', 'She opened her hand. Is she taking me out?'], ['天窗……她每次都不扣。', '天窗……她每次都不扣。', '天窓……あの人、いつも留め具をかけない。', 'The hatch… She never latches it.'],
    ['等等，我还在上面——', '等等，我還在上面——', '待って、まだ上にいるんだけど——', 'Wait, I’m still up here—'], ['屋顶……飞走了。', '屋頂……飛走了。', '屋根が……飛んでった。', 'The roof… flew away.'], ['她把我的房子端走了。', '她把我的房子端走了。', 'おうちを持っていかれた。', 'She took my house away.'],
    ['全是新木屑味。只有旧纸巾，还是自己的味道。', '全是新木屑的味道。只有舊面紙，還是自己的味道。', '新しい床材のにおいばっかり。古いティッシュだけ、自分のにおいがする。', 'It all smells like fresh shavings. Only the old tissue still smells like me.'], ['全是新木屑味。这是……谁家？', '全是新木屑的味道。這是……誰家？', '新しい床材のにおいばっかり。ここ……だれのおうち？', 'It all smells like fresh shavings. Whose… house is this?'], ['新木屑里埋着瓜子。刨一刨，心也定下来了。', '新木屑裡埋著葵瓜子。挖一挖，心也靜下來了。', '新しい床材にヒマワリの種が埋まってる。掘ってると、気持ちも落ち着く。', 'There are seeds buried in the fresh shavings. Digging calms me down, too.'],
    ['……她在笑。', '……她在笑。', '……笑ってる。', '…She’s laughing.'], ['她在敲玻璃。躲着就好。', '她在敲玻璃。躲著就好。', 'ガラスをたたいてる。隠れていれば平気。', 'She’s tapping on the glass. Just stay hidden.'], ['咚咚咚！又在敲玻璃。', '叩叩叩！又在敲玻璃。', 'コンコンコン！ またガラスをたたいてる。', 'Tap tap tap! The glass again.'], ['闪光灯！', '閃光燈！', 'フラッシュだ！', 'A camera flash!'], ['她举着咬破的坚果袋，又看看我。', '她拿著咬破的堅果袋，又看看我。', 'かじられたナッツの袋を持って、こっちを見てる。', 'She’s holding up the chewed nut bag. Now she’s looking at me.'],
    ['起飞了——', '起飛了——', '飛んでる——', 'Liftoff—'], ['她让我自己走走。看好路，晚上再来。', '她讓我自己走走。記好路，晚上再來。', '好きに歩いていいみたい。道を覚えて、夜にまた来よう。', 'She’s letting me explore. I’ll learn the way and come back tonight.'], ['她打了个哈欠。快该回去了。', '她打了個哈欠。差不多該回去了。', 'あくびをした。そろそろ帰る時間かも。', 'She yawned. It’s almost time to go back.'], ['腿上很暖和。她一动也不敢动。', '腿上很暖和。她一動也不敢動。', 'ひざの上はあったかい。あの人、固まって動けないでいる。', 'Her lap is warm. She doesn’t dare move.'], ['回家了。把吃的吐进窝里。', '回家了。把吃的吐進窩裡。', 'ただいま。食べものを巣にしまおう。', 'I’m home. Time to empty my cheeks into the nest.'],
    ['她还没来。去角落里挠玻璃，她听得见。', '她還沒來。去角落抓玻璃，她聽得見。', 'まだ来ない。すみっこでガラスをカリカリすれば、聞こえるはず。', 'She’s not here yet. If I scratch the glass in the corner, she’ll hear me.'], ['有脚步声。她听见了。', '有腳步聲。她聽見了。', '足音だ。聞こえたみたい。', 'Footsteps. She heard me.'], ['她又过来了。', '她又過來了。', 'また来てくれた。', 'She’s coming over again.'], ['她头也没抬。今天叫太多次了。', '她頭也沒抬。今天叫太多次了。', '顔も上げてくれない。今日は呼びすぎたみたい。', 'She didn’t even look up. I’ve called her too many times today.'],
    ['困了。回木屋里睡一觉，等天黑。', '睏了。回木屋裡睡一覺，等天黑。', '眠くなってきた。木のおうちで、夜までひと眠りしよう。', 'I’m sleepy. I’ll nap in my wooden house until dark.'], ['湿木屑里冒了棵苗。……是我忘了吃的那颗瓜子。', '濕木屑裡冒出一棵苗。……是我忘了吃的那顆葵瓜子。', '湿った床材から芽が出てる。……食べ忘れたヒマワリの種だ。', 'There’s a sprout in the damp bedding. …It’s the seed I forgot to eat.'],
    ['一顶就动。……可她还醒着。', '一頂就動。……可是她還醒著。', '押すと動く。……でも、あの人はまだ起きてる。', 'It moves when I push it. …But she’s still awake.'], ['{0}，推得动。……可她还醒着。', '{0}，推得動。……可是她還醒著。', '{0}は動かせそう。……でも、あの人はまだ起きてる。', 'I can move the {0}. …But she’s still awake.'],
    ['脚步声……她听见了！', '腳步聲……她聽見了！', '足音だ……聞かれた！', 'Footsteps… She heard that!'], ['她过来了！', '她過來了！', 'こっちに来る！', 'She’s coming!'], ['我什么也没干。', '我什麼也沒做。', 'なんにもしてないよ。', 'I didn’t do anything.'], ['她醒着，一动就露馅。等她睡了再说。', '她醒著，一動就露餡。等她睡了再說。', '起きてるあいだは、すぐバレる。寝てからにしよう。', 'She catches everything while she’s awake. I’ll try again when she’s asleep.'], ['白天搬的，她没发现。今晚省事了。', '白天搬的，她沒發現。今晚省事了。', '昼に動かしたの、バレてない。今夜は楽ができる。', 'She didn’t notice what I moved today. That saves time tonight.'], ['坚果！……可她看着呢。', '堅果！……可是她在看。', 'ナッツだ！ ……でも、見られてる。', 'Nuts! …But she’s watching.'], ['门缝！……可她看着呢。', '門縫！……可是她在看。', 'ドアのすき間だ！ ……でも、見られてる。', 'A gap in the door! …But she’s watching.'], ['出来了！……她听见了。', '出來了！……她聽見了。', '出られた！ ……でも、聞かれた。', 'I’m out! …And she heard me.'],
    ['咕噜。铁味的水。', '咕嚕。鐵味的水。', 'ごくり。鉄の味がする水。', 'Gulp. It tastes like metal.'], ['沙子从毛里漏下去。舒服多了。', '沙子從毛裡漏下去。舒服多了。', '砂が毛のあいだをさらさら落ちていく。すっきりした。', 'Sand trickles out of my fur. Much better.'], ['吱嘎吱嘎。跑起来，心就不慌了。', '嘰嘎嘰嘎。跑起來，心就不慌了。', 'キコキコ。走ってると、気持ちが落ち着く。', 'Squeak, squeak. Running calms me down.'], ['越转越快了……腿快跟不上了。', '越轉越快了……腿快跟不上了。', 'どんどん速くなる……足が追いつかない。', 'It’s going faster and faster… My legs can’t keep up.'], ['……谁把地转起来了。', '……誰在轉地板。', '……だれ、地面を回したの。', '…Who made the floor spin?'], ['又被甩出来了。', '又被甩出來了。', 'また飛ばされた。', 'Thrown off again.'],
    ['刨出来的垫料堆在身后，踩上去能高一点。', '挖出來的墊材堆在身後，踩上去能高一點。', '掘った床材がうしろに積もった。乗れば少し高くなる。', 'The bedding I dig piles up behind me. If I stand on it, I’m a bit higher.'], ['这底下有瓜子味。', '這底下有葵瓜子的味道。', 'この下から、ヒマワリの種のにおいがする。', 'I smell a seed under here.'], ['埋着的瓜子！', '埋著的葵瓜子！', '埋まってたヒマワリの種だ！', 'A buried seed!'], ['摊成一片。软乎乎的。', '攤成一片。軟綿綿的。', 'ぺたーっ。ふにゃふにゃ。', 'Flat as a pancake. So squishy.'],
    // ---- 仓鼠的自言自语：夜里 ----
    ['她睡了。出去找吃的，天亮前回窝。得先垫高，够到天窗。', '她睡了。出去找吃的，天亮前回窩。得先墊高，才搆得到天窗。', '寝たみたい。夜明け前に、食べものを巣へ持ち帰ろう。まずは足場を積んで、天窓へ。', 'She’s asleep. Bring food home before dawn. First, stack something to reach the hatch.'], ['她睡了。今晚去哪儿找吃的？', '她睡了。今晚去哪裡找吃的？', '寝たみたい。今夜はどこへ食べものを探しに行こう？', 'She’s asleep. Where should I look for food tonight?'], ['她睡前在笼子外面放了块饼干。给我的？', '她睡前在籠子外面放了塊餅乾。給我的？', '寝る前に、ケージの外にウエハースを置いていった。くれるの？', 'She left a wafer outside the cage before bed. For me?'], ['笼子前面多了一段台阶。有花生味，好浓。', '籠子前面多了一段台階。有花生味，好濃。', 'ケージの前に階段ができてる。ピーナッツのにおいがすごい。', 'There are new steps in front of the cage. And a strong smell of peanuts.'],
    ['明天换垫料。窝里的奶酪、草莓干，她都会扔掉。', '明天換墊材。窩裡的起司、草莓乾，她都會丟掉。', '明日は床材の交換日。巣のチーズとドライいちごは捨てられちゃう。', 'Tomorrow is bedding day. She’ll throw out any cheese and dried strawberries in my nest.'], ['明天换垫料。地里的东西，今晚都收回来。', '明天換墊材。埋著的東西，今晚都挖回來。', '明日は床材の交換日。埋めたものは、今夜のうちに掘り出そう。', 'Tomorrow is bedding day. Tonight, I should dig up everything I’ve buried.'],
    ['她在天窗上压了本书。沉多了。', '她在天窗上壓了本書。重多了。', '天窓に本がのってる。ずっと重い。', 'She put a book on the hatch. It’s much heavier.'], ['太响了！她打呼噜那会儿，才盖得住。', '太大聲了！要趁她打呼的時候，才蓋得住。', '音が大きすぎる！ いびきの音に合わせれば、ごまかせる。', 'Too loud! Only her snoring can cover the noise.'], ['太响了，她的呼噜都乱了！跑轮转着的时候，她就听不见。', '太大聲了，她的鼾聲都亂了！滾輪在轉的時候，她就聽不見。', 'うるさすぎて、いびきが乱れた！ 回し車が回っていれば、聞こえないのに。', 'Too loud! It broke up her snoring. She can’t hear me while the wheel is spinning.'],
    ['开了条缝，可腮帮子太鼓。再顶开点，或者吐掉一样。', '開了一條縫，可是臉頰太鼓。再頂開一點，或者吐掉一樣。', 'すき間はできたけど、ほお袋がふくらみすぎ。もう少し開けるか、1つ出そう。', 'It’s open a crack, but my cheeks are too big. Push it wider or spit one out.'], ['全开了。', '全開了。', '全開だ。', 'Wide open.'], ['脑袋能过，身子就能过。', '頭過得去，身體就過得去。', '頭が通れば、体も通る。', 'If my head fits, the rest of me fits.'], ['腮帮子卡住了。把天窗再顶开点，或者吐一样。', '臉頰卡住了。把天窗再頂開一點，或者吐一樣。', 'ほお袋がつかえた。天窓をもう少し開けるか、1つ出そう。', 'My cheeks are stuck. Push the hatch wider or spit one out.'], ['卡住了。得吐一样。', '卡住了。得吐一樣。', 'つかえた。1つ出さなきゃ。', 'I’m stuck. I have to spit one out.'],
    ['抓牢了。走到哪，拖到哪。', '抓牢了。走到哪，拖到哪。', 'しっかりつかんだ。歩けばついてくる。', 'I’ve got a good grip. It goes where I go.'], ['还差一截。再垫高一点。', '還差一點。再墊高一些。', 'あと少し届かない。もっと高く積もう。', 'Almost. I need to stack it a bit higher.'], ['太高了，一次只爬得上矮的。', '太高了，一次只爬得上矮的。', '高すぎる。一度に登れるのは低いところだけ。', 'Too high. I can only climb a little at a time.'], ['太滑了，抓不住。得找布，或者能垫脚的。', '太滑了，抓不住。得找布，或者能墊腳的。', 'つるつるで、つかめない。布か、足場になるものを探そう。', 'Too slippery. I need some cloth or something to step on.'],
    ['布和绳子，爪子勾得住。多高都能爬。', '布和繩子，爪子勾得住。多高都能爬。', '布とひもなら、爪が引っかかる。どんなに高くても登れる。', 'My claws can grip cloth and cords. I can climb them to any height.'], ['一松手就滑下来了。一直往前使劲。', '一鬆手就滑下來了。一直往前用力。', '力を抜くと、すべり落ちる。前へ進み続けよう。', 'I slide down if I let go. Keep pushing forward.'], ['爪子勾着布，刺溜滑下来。', '爪子勾著布，咻地滑下來。', '布に爪を引っかけて、するーっと降りた。', 'Claws in the cloth, and down I slide.'], ['到屋顶了。往上顶。', '到屋頂了。往上頂。', '屋根に着いた。上に押そう。', 'I’m on the roof. Now push up.'],
    ['出来了！那条毛巾一直垂下去，勾得住。回来也走这儿。', '出來了！那條毛巾一直垂到下面，勾得住。回來也走這裡。', '出られた！ あのタオルは下まで垂れてて、爪も引っかかる。帰りもここを通ろう。', 'I’m out! That towel hangs all the way down, and I can grip it. I’ll come back this way, too.'], ['又出来了。', '又出來了。', 'また出られた。', 'Out again.'], ['到家了。', '到家了。', 'ただいま。', 'Home.'], ['到家了。回窝里，把吃的吐出来。', '到家了。回窩裡，把吃的吐出來。', '着いた。巣に戻って、食べものをしまおう。', 'I’m home. Go to the nest and empty my cheeks.'],
    ['是自己的味道。跟着它就能回家。', '是自己的味道。跟著它就能回家。', '自分のにおいだ。たどれば帰れる。', 'That’s my own scent. I can follow it home.'], ['有香味飘过来。顺着它走。', '有香味飄過來。順著它走。', 'いいにおいがする。たどってみよう。', 'Something smells good. Follow it.'],
    ['含在嘴里不算。天亮前带回窝，才是我的。', '含在嘴裡不算。天亮前帶回窩，才是我的。', '口に入れただけじゃだめ。夜明け前に巣へ持ち帰って、やっと自分のもの。', 'It doesn’t count until it’s in my nest. Get it home before dawn.'], ['越塞越沉了，走路也响。', '越塞越重了，走路也更大聲。', '詰めるほど重くなって、足音も大きくなる。', 'The more I stuff in, the heavier and louder I get.'], ['满了。再塞脸要裂了。', '滿了。再塞臉要裂了。', 'いっぱいだ。これ以上詰めたら、顔がはちきれる。', 'Full. Any more and my face will burst.'], ['满了。该回家了。', '滿了。該回家了。', 'いっぱいだ。もう帰ろう。', 'Full. Time to go home.'],
    ['满了。这个冬天不怕了。', '滿了。這個冬天不怕了。', 'いっぱいになった。これで冬も怖くない。', 'It’s full. I’m ready for winter.'], ['纸巾撕成条，铺上了。', '面紙撕成條，鋪好了。', 'ティッシュを細くちぎって敷いた。', 'I shredded the tissue and lined the nest.'], ['奶酪和草莓干放不住。她换垫料的时候会扔掉。', '起司和草莓乾放不久。她換墊材的時候會丟掉。', 'チーズとドライいちごは日持ちしない。床材を替えるときに捨てられちゃう。', 'Cheese and dried strawberries won’t keep. She’ll throw them out on bedding day.'], ['软的。铺在窝里，睡得更踏实。', '軟的。鋪在窩裡，睡得更安穩。', 'ふわふわ。巣に敷けば、もっとよく眠れる。', 'It’s soft. I’ll sleep better with this in my nest.'],
    ['坚果！就隔着一层塑料。', '堅果！就隔著一層塑膠。', 'ナッツだ！ 袋1枚の向こうにある。', 'Nuts! There’s only a layer of plastic in the way.'], ['夹上了。……她知道是我。', '夾起來了。……她知道是我。', 'クリップで留めてある。……犯人はばれてるみたい。', 'It’s clipped shut. …She knows it was me.'], ['哗啦——！……好多。', '嘩啦——！……好多。', 'ザザーッ！ ……いっぱい。', 'Whoosh! …So many.'],
    ['木头太响，她的呼噜都乱了。慢慢走，或者走地毯和衣服。', '木地板太響，她的鼾聲都亂了。慢慢走，或者走地毯和衣服。', '木の床は音が響いて、いびきが乱れた。ゆっくり歩くか、ラグや服の上を通ろう。', 'The wood is too loud. It broke up her snoring. Go slowly, or walk on the rug and clothes.'], ['软的。跑起来也没声音。', '軟的。跑起來也沒聲音。', 'ふわふわ。走っても音がしない。', 'It’s soft. I can run without a sound.'], ['软的。没出声。', '軟的。沒出聲。', 'ふわっ。音はしなかった。', 'Soft landing. No noise.'], ['哗啦——！轻点！', '沙——！輕一點！', 'ガサッ！ そーっと！', 'Crinkle! Careful!'], ['踩到键盘了！屏幕亮了！', '踩到鍵盤了！螢幕亮了！', 'キーボードを踏んじゃった！ 画面がついた！', 'I stepped on the keyboard! The screen lit up!'], ['床底下。谁也看不见我。', '床底下。誰也看不見我。', 'ベッドの下。だれにも見つからない。', 'Under the bed. Nobody can see me.'], ['夜里挠，会把她挠醒的。', '晚上抓，會把她吵醒的。', '夜にカリカリすると、起こしちゃう。', 'If I scratch at night, I’ll wake her up.'],
    ['咚！……还好有地毯。', '咚！……還好有地毯。', 'ドン！ ……ラグがあってよかった。', 'Thud! …Good thing there’s a rug.'], ['脑袋嗡嗡的……', '腦袋嗡嗡的……', '頭がくらくらする……', 'My head is spinning…'], ['脑袋嗡嗡的……{0}飞出去了。', '腦袋嗡嗡的……{0}飛出去了。', '頭がくらくらする……{0}が飛んでいった。', 'My head is spinning… There goes the {0}.'], ['下次先找软的地方落脚，或者抓着布滑下去。', '下次先找軟的地方落腳，或者抓著布滑下去。', '次はやわらかいところに降りるか、布をつたって降りよう。', 'Next time, I’ll land on something soft or slide down some cloth.'],
    ['她哼了一声。呼噜乱了。', '她哼了一聲。鼾聲亂了。', 'うーん、とうなった。いびきが乱れてる。', 'She grunted. Her snoring is uneven.'], ['呼噜停了……先别动。', '鼾聲停了……先別動。', 'いびきが止まった……今は動かない。', 'The snoring stopped… Don’t move.'], ['呼噜又响了。', '又開始打呼了。', 'またいびきが聞こえてきた。', 'She’s snoring again.'],
    ['她要醒了！快下去装乖！', '她要醒了！快下去裝乖！', '起きそう！ 早く降りて、いい子のふり！', 'She’s waking up! Get down and act innocent!'], ['她要醒了！别动！', '她要醒了！別動！', '起きそう！ 動いちゃだめ！', 'She’s waking up! Don’t move!'], ['手机响了……她醒了！快躲起来！', '手機響了……她醒了！快躲起來！', 'スマホが鳴った……起きた！ 隠れなきゃ！', 'Her phone rang… She’s awake! Hide!'], ['吵醒她了！快躲起来！', '吵醒她了！快躲起來！', '起こしちゃった！ 隠れなきゃ！', 'I woke her up! Hide!'],
    ['光被挡住了。躲在影子里，她就看不见。', '光被擋住了。躲在影子裡，她就看不見。', '光がさえぎられた。影にいれば見つからない。', 'Something blocked the light. She can’t see me in the shadows.'], ['光从外面扫过去了。她没发现。', '光從外面掃過去了。她沒發現。', '光が外を通りすぎた。気づかれてない。', 'The light swept past outside. She didn’t notice.'], ['光从背上扫过去了。她以为是团毛。', '光從背上掃過去了。她以為是一團毛。', '光が背中を通りすぎた。毛玉だと思ったみたい。', 'The light passed right over me. She thinks I’m a ball of fluff.'], ['差一点。地板上太显眼了，得趴在软的上面。', '差一點。地板上太顯眼了，得趴在軟的上面。', '危なかった。床の上は目立つから、やわらかいものの上で伏せなきゃ。', 'That was close. I stand out on the bare floor. I should lie flat on something soft.'],
    ['躲在仓鼠拖鞋里。她分不清哪只是真的。', '躲在倉鼠拖鞋裡。她分不清哪隻是真的。', 'ハムスターのスリッパに隠れた。どれが本物か、分からないはず。', 'I’m hiding in a hamster slipper. She can’t tell which one is real.'], ['刚好装得下一个我。', '剛好裝得下一個我。', 'ぴったりサイズ。', 'It’s just my size.'], ['又黑又暖。光照不进来，还能往里走。', '又黑又暖。光照不進來，還能往裡面走。', '暗くて、あったかい。光も届かないし、奥にも進める。', 'It’s dark and warm. No light gets in, and I can go deeper.'],
    ['她把天窗按了回去。没扣。', '她把天窗按回去了。沒扣。', '天窓を閉めていった。留め具はかけずに。', 'She pushed the hatch shut. She didn’t latch it.'], ['呼……装睡成功。', '呼……裝睡成功。', 'ふう……寝たふり成功。', 'Phew… Pretending to sleep worked.'], ['没事，我只是在跑轮。', '沒事，我只是在跑滾輪。', 'なんでもないよ。走ってただけ。', 'Nothing going on here. Just running on my wheel.'], ['她信了。', '她信了。', '信じてくれた。', 'She believed it.'], ['……又睡着了。', '……又睡著了。', '……また寝た。', '…She’s asleep again.'],
    ['滑进来了。……壁好滑，爬不上去。', '滑進來了。……壁好滑，爬不上去。', '落っこちた。……壁がつるつるで登れない。', 'I slid in. …The sides are too slippery to climb.'], ['……又是这个桶。', '……又是這個桶。', '……また、このバケツだ。', '…This bucket again.'],
    ['天快亮了。该往回走了。', '天快亮了。該往回走了。', 'もうすぐ朝だ。そろそろ帰ろう。', 'It’s almost morning. Time to head back.'], ['天亮了——', '天亮了——', '朝になっちゃった——', 'It’s morning—'], ['啊。', '啊。', 'あ。', 'Oh.'], ['心跳好快。去跑轮，或者在沙盆里打个滚。', '心跳好快。去跑滾輪，或者在沙盆裡打個滾。', '心臓がバクバクしてる。回し車で走るか、砂場でころころしよう。', 'My heart is racing. I should run on the wheel or roll in the sand bath.'], ['门缝。外面还有更大的外面。', '門縫。外面還有更大的外面。', 'ドアのすき間。外には、もっと大きな外がある。', 'A gap under the door. Past outside, there’s an even bigger outside.'],
  ];
  // 印在模型上的字。和上面分开：同一个词，印在包装上和说出来不是一种写法
  const SIGNS = {
    fragile: ['易碎', '易碎品', 'ワレモノ', 'FRAGILE'], password: ['请输入密码', '請輸入密碼', 'パスワードを入力', 'Enter password'], todo: ['待办', '待辦事項', 'やること', 'To do'], nuts: ['坚果', '堅果', 'ナッツ', 'NUTS'],
    book: ['仓鼠饲养入门', '倉鼠飼養入門', 'はじめてのハムスター', 'Your First Hamster'], slow: ['从旁边，慢慢来', '從旁邊，慢慢來', '横から、ゆっくり', 'From the side, slowly'], worms: ['面包虫干', '麵包蟲乾', 'ミルワーム', 'MEALWORMS'], treat: ['仓鼠零食', '倉鼠零食', 'ハムスターのおやつ', 'HAMSTER TREATS'],
  };
  const IDS = ['zh', 'tw', 'ja', 'en'], HTML = { zh: 'zh-CN', tw: 'zh-TW', ja: 'ja', en: 'en' }, D = new Map(ROWS.map(r => [r[0], r])), subs = [], signs = [];
  const near = l => /^zh-(hant|tw|hk|mo)/i.test(l) ? 'tw' : /^zh/i.test(l) ? 'zh' : /^ja/i.test(l) ? 'ja' : 'en';
  // 网址里 ?lang=ja 最优先（方便直接发某种语言的链接），其次是上次选的，再其次看浏览器
  let id = (() => { const q = new URLSearchParams(location.search).get('lang'); if (IDS.includes(q)) return q; try { const s = localStorage.getItem('hamster-lang'); if (IDS.includes(s)) return s; } catch { } return near(navigator.language || ''); })();
  const at = () => IDS.indexOf(id);
  const tr = (s, ...a) => { const r = D.get(s); let t = r ? r[at()] || s : s; a.forEach((v, i) => t = t.split(`{${i}}`).join(v)); return id === 'en' ? t.replace(/…/g, '...') : t; }; // 标题字体是日本字体，省略号悬在半空，英语里看着怪，换成三个句点
  // 「A、B 和 C」这样的一串
  const list = l => id === 'en' ? l.length > 2 ? l.slice(0, -1).join(', ') + ', and ' + l.at(-1) : l.join(' and ') : id === 'ja' ? l.join('、') : l.join('、').replace(/、([^、]+)$/, '和$1');
  const FACE = { zh: '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif', tw: '"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif', ja: '"Hiragino Sans","Yu Gothic UI","Meiryo","Noto Sans CJK JP",sans-serif', en: 'system-ui,"Helvetica Neue",Arial,sans-serif' };
  // 读完一句大概要几秒。同一句话日语、英语长得多，照中文的时间收走会读不完；中文的停留时间是逐句调过的，不动
  const read = t => id === 'ja' ? t.length / 9 + 1 : id === 'en' ? t.length / 17 + 1 : 0;
  // 往画布上印字：按当前语言选字体，太长就自动缩小到放得下。max 是最宽多少像素
  const put = (g, k, x, y, wt, px, max) => { const t = SIGNS[k][at()]; g.font = `${wt} ${px}px ${FACE[id]}`; const w = g.measureText(t).width; if (w > max) g.font = `${wt} ${Math.floor(px * max / w)}px ${FACE[id]}`; g.fillText(t, x, y); };
  // 印了字的贴图：换语言时重画一遍
  const sign = (tex, draw) => { const c = tex.image; signs.push(() => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.textAlign = 'start'; draw(g, c.width, c.height); tex.needsUpdate = true; }); return tex; };
  // 页面上写死的字：带 data-t 的换文字，带 data-ta 的换读屏标签
  function page() {
    document.documentElement.lang = HTML[id]; document.title = tr('仓鼠越狱模拟器');
    document.querySelectorAll('[data-t]').forEach(e => { e.dataset.t ||= e.textContent; e.textContent = tr(e.dataset.t); });
    document.querySelectorAll('[data-ta]').forEach(e => { e.dataset.ta ||= e.getAttribute('aria-label'); e.setAttribute('aria-label', tr(e.dataset.ta)); });
    document.getElementById('lang').value = id;
  }
  function set(v) { if (!IDS.includes(v) || v === id) return; id = v; try { localStorage.setItem('hamster-lang', v); } catch { } page(); signs.forEach(f => f()); subs.forEach(f => f()); }
  return { tr, list, read, put, sign, page, set, on: f => subs.push(f), get id() { return id; }, get sep() { return id === 'en' ? ', ' : '、'; }, get gap() { return id === 'en' ? ' ' : ''; }, ROWS, SIGNS };
})();
const tr = Lang.tr;
