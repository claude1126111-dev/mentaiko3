// 由 tools/parse-script.mjs 從 script.md 產生，請勿手改
window.STORY = {
 "chapters": [
  {
   "title": "序幕：刑警的早晨",
   "events": [
    {
     "type": "scene",
     "text": "玲玲豪宅．主臥室．平日早晨",
     "bgm": "piano_soft",
     "bg": "bedroom_morning",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "婆婆點頭之後的第三個月。日子過得像冬天裡剛泡好的熱可可，暖得讓人捨不得放下。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "每個禮拜天，我們會帶一盒義大利麵回鄺家吃飯。婆婆嘴上說「普通」，每次都吃兩盤。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "……然後，今天是禮拜一。"
    },
    {
     "type": "scene",
     "text": "開放式廚房",
     "bgm": "guitar_light",
     "bg": "home_kitchen",
     "outfit": "casual"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "微笑",
     "text": "早。蛋是流心的，咖啡加了牛奶。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "Teerak 最好了！"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我一邊咬著滿福堡，一邊把一個黑色皮夾塞進外套內袋。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "皮夾裡是一枚警徽。市刑大重案組，偵查佐，語柔。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "是的，那個在聖誕市集被噁女亘嚇得躲到玲玲身後的我，其實是刑警。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "那天我沒動手，是因為休假中不想把事情鬧大……才不是因為玲玲護著我的樣子太帥。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "冷淡",
     "text": "今天又要出勤？"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "嗯，最近夜市有一個連續扒手，今天要收網。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "……小心一點。你上次手臂的瘀青，三個禮拜才退。"
    },
    {
     "type": "choice",
     "n": 1,
     "prompt": "玲玲幫你整理外套領口時，你會？",
     "options": [
      {
       "key": "A",
       "text": "踮腳在她臉頰親一下：「放心，我可是重案組最強的吃貨！」",
       "score": 1,
       "start": 15
      },
      {
       "key": "B",
       "text": "握住她的手：「我答應你，每天都會回家吃晚餐。」",
       "score": 2,
       "start": 18
      }
     ]
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "微笑",
     "text": "最強的吃貨，記得把自己完整帶回來。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "遵命，總經理！"
    },
    {
     "type": "jump",
     "to": 20
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "害羞",
     "text": "……那我今天也早點下班。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "晚餐我來煮。你負責活著回來吃。"
    },
    {
     "type": "merge"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "出門前，我回頭看了一眼。玲玲靠在門邊，白襯衫的袖子捲到手肘，對我揮了揮手。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "那時候的我還不知道，才過一個禮拜，我就差點失去這樣平凡的早晨。"
    }
   ]
  },
  {
   "title": "第一幕：夜市追捕與神秘女子怡亘",
   "events": [
    {
     "type": "scene",
     "text": "夜市．晚上八點，人潮擁擠",
     "bgm": "market_bustle",
     "bg": "night_market",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "烤香腸、蚵仔煎、烤飯糰。我在攤位之間慢慢走，手上拿著一支烤玉米當掩護。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "耳機裡傳來周隊長的聲音。"
    },
    {
     "type": "line",
     "who": "周隊長",
     "text": "目標灰色帽 T，在妳十點鐘方向。別打草驚蛇。",
     "radio": true
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "收到。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "灰帽 T 的手，滑進一位長髮女子的皮包。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "下一秒他開始跑。我把玉米塞進嘴裡，追了上去。"
    },
    {
     "type": "effect",
     "kind": "dash"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "跳過一箱高麗菜，從兩個攤位中間鑽過去，追到巷口時壓低身子，一記掃堂腿把他絆倒。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "警察！別動！"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "灰帽 T 臉朝下趴在地上，手腕已經被我扣住。玉米還在我嘴裡，一顆都沒掉。"
    },
    {
     "type": "line",
     "who": "周隊長",
     "text": "……妳每次都要邊吃邊抓人嗎？",
     "radio": true
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "玉米涼了就不好吃了嘛！"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "好俐落的身手。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "剛剛被扒的那位長髮女子走過來。黑色風衣，紅唇，眼睛像夜裡的貓。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "謝謝妳，警官小姐。我叫怡亘。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "我的皮夾裡沒什麼錢，但有一張我很珍惜的照片。妳救了它。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "害羞",
     "text": "呃、這是我的工作……"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "工作做得這麼好的人，下班後通常很寂寞吧？"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她靠得太近了。香水味像雨後的玫瑰。"
    },
    {
     "type": "choice",
     "n": 2,
     "prompt": "怡亘說要請你吃宵夜答謝，你會？",
     "options": [
      {
       "key": "A",
       "text": "婉拒：「謝謝，但我家裡有人在等我吃晚餐。」",
       "score": 2,
       "start": 21
      },
      {
       "key": "B",
       "text": "打哈哈：「那、那就一顆烤飯糰吧，我自己付！」",
       "score": 1,
       "start": 25
      }
     ]
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "家裡有人？真可惜。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "不過，等待的人，往往等不到想等的。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "……這句話是什麼意思？"
    },
    {
     "type": "jump",
     "to": 28
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "自己付？真是有原則的警官。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她買了兩支，把其中一支塞進我手裡，指尖在我掌心輕輕劃過。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "驚嚇",
     "text": "哇！"
    },
    {
     "type": "merge"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "這是我的名片。哪天想聊聊，隨時打給我。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "名片上只有名字和電話，沒有公司，沒有職稱。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "當刑警的直覺告訴我，這個人不對勁。"
    },
    {
     "type": "choice",
     "n": 3,
     "prompt": "你要怎麼處理這張名片？",
     "options": [
      {
       "key": "A",
       "text": "當場還給她：「不好意思，我不收陌生人的名片。」",
       "score": 2,
       "start": 33
      },
      {
       "key": "B",
       "text": "收下，回去查查她的底細",
       "score": 1,
       "start": 37
      }
     ]
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "哎呀，被拒絕了。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "沒關係，我很有耐心。我們一定會再見面的，語柔警官。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "……我有跟她說過我的名字嗎？"
    },
    {
     "type": "jump",
     "to": 40
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "好，我收下了。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "真乖。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "回到局裡，我用她的名字查了一整晚。什麼都沒有。乾淨得像一張白紙。"
    },
    {
     "type": "merge"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "那天晚上我回到家，已經十一點了。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "餐桌上放著兩盤蓋好保鮮膜的義大利麵。玲玲窩在沙發上睡著了，手機還亮著，停在我們的聊天室。"
    }
   ]
  },
  {
   "title": "第二幕：裂痕",
   "events": [
    {
     "type": "scene",
     "text": "警局對面的咖啡廳．中午",
     "bgm": "jazz_lazy",
     "bg": "cafe",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "接下來的一個禮拜，怡亘像影子一樣，總是「剛好」出現。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "禮拜二，她在警局門口「剛好」路過。禮拜四，她「剛好」坐在我常去的便當店。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "今天，她「剛好」在咖啡廳，桌上還「剛好」放著兩杯拿鐵。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "妳每天中午十二點零五分進來買咖啡，比我的手錶還準時。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "怡亘小姐，妳到底想做什麼？"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "追一個人，需要理由嗎？"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "妳抓了一輩子的壞人，難道不想被壞人抓一次？"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她從座位上站起來，在我耳邊很輕很輕地說——"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "笑一個。今天的妳，很上鏡。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她的嘴唇擦過我的臉頰。我立刻往後退，可是她已經笑著走出店門了。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "……上鏡？"
    },
    {
     "type": "scene",
     "text": "玲玲豪宅．客廳．夜",
     "bgm": "strings_tense",
     "bg": "living_room_night",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "那天晚上，客廳只開了一盞落地燈。玲玲坐在沙發上，平板放在腿上。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "冷淡",
     "text": "今天下午，有人寄了這個到我的公司信箱。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "螢幕上是一張照片。從對街拍的。怡亘靠在我耳邊，從那個角度看——像在接吻。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "驚嚇",
     "text": "這、這是角度問題！她根本沒有——"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "吃醋",
     "text": "她是誰？"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "吃醋",
     "text": "為什麼你最近每天都晚回家？為什麼你從來沒提過她？"
    },
    {
     "type": "choice",
     "n": 4,
     "prompt": "面對玲玲的質問，你會？",
     "options": [
      {
       "key": "A",
       "text": "坦白一切：「她叫怡亘，一個禮拜前在夜市認識的，她一直纏著我，我本來想查清楚再跟你說。」",
       "score": 2,
       "start": 20
      },
      {
       "key": "B",
       "text": "想讓氣氛輕鬆一點：「Teerak 吃醋的樣子好可愛喔～」",
       "score": 1,
       "start": 24
      }
     ]
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "冷淡",
     "text": "查清楚再說？"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "吃醋",
     "text": "所以在你心裡，她是『案子』，我是『可以等』的那個。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我張開嘴，卻一句話也說不出來。"
    },
    {
     "type": "jump",
     "to": 27
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "冷淡",
     "text": "……"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "冷淡",
     "text": "我沒有在開玩笑。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她的聲音比聖誕夜的風還冷。我的笑僵在臉上。"
    },
    {
     "type": "merge"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "吃醋",
     "text": "Teerak，我不是不相信你。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "吃醋",
     "text": "我只是……不喜歡只有我一個人不知道的感覺。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她關掉平板，起身走進書房。她沒有甩門，只是輕輕把門帶上。可是那一聲輕響，比任何一次爭吵都讓我難受。"
    },
    {
     "type": "choice",
     "n": 5,
     "prompt": "獨自留在客廳的你，會？",
     "options": [
      {
       "key": "A",
       "text": "在書房門口坐下，隔著門說：「對不起。我會在這裡，等到你想談談的時候。」",
       "score": 2,
       "start": 32
      },
      {
       "key": "B",
       "text": "傳訊息給怡亘：「請你不要再出現在我面前。」",
       "score": 1,
       "start": 35,
       "sent": "請你不要再出現在我面前。"
      }
     ]
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "門的另一邊沒有回答。可是過了很久，門縫下面慢慢塞出一條毯子。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "感動",
     "text": "……笨蛋。"
    },
    {
     "type": "jump",
     "to": 38
    },
    {
     "type": "phone",
     "who": "怡亘",
     "text": "生氣的樣子也很可愛。不過，妳確定要把時間花在我身上？"
    },
    {
     "type": "phone",
     "who": "怡亘",
     "text": "妳家那位，現在一個人在書房吧。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "驚嚇",
     "text": "……她怎麼會知道？"
    },
    {
     "type": "merge"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "隔天早上，餐桌上沒有滿福堡。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "只有一張便條紙：「今天開會，先出門了。晚上可能加班。」"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "這是我們在一起以來，第一個沒有早餐的早晨。"
    }
   ]
  },
  {
   "title": "第三幕：綁架",
   "events": [
    {
     "type": "pov",
     "who": "玲玲"
    },
    {
     "type": "scene",
     "text": "鄺氏集團地下停車場．晚上九點",
     "bgm": "strings_tense",
     "bg": "parking_garage",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "玲玲",
     "text": "其實今天沒有加班。我只是不知道該用什麼心情回家。"
    },
    {
     "type": "narration",
     "who": "玲玲",
     "text": "口袋裡的手機亮了又暗。語柔傳了一張照片：兩盤她自己煮的義大利麵，麵條糊成一團。"
    },
    {
     "type": "narration",
     "who": "玲玲",
     "text": "……真是的。我忍不住笑了。回家吧。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "鄺總經理，笑起來真好看。"
    },
    {
     "type": "narration",
     "who": "玲玲",
     "text": "照片裡的那個女人，站在我的車旁。我還來不及後退，一塊布捂上了我的口鼻。"
    },
    {
     "type": "effect",
     "kind": "blackout"
    },
    {
     "type": "pov",
     "who": "語柔"
    },
    {
     "type": "scene",
     "text": "玲玲豪宅．廚房．深夜",
     "bgm": "none",
     "bg": "home_kitchen",
     "filter": "night",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "十一點。十二點。義大利麵熱了第三次。玲玲的手機沒人接。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她從來不會不接我電話。就算在生氣，她也會回一個「嗯」。"
    },
    {
     "type": "effect",
     "kind": "videocall"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "視訊通話。來電顯示：玲玲。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "Teerak！你在哪——"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "晚安，語柔警官。義大利麵煮糊了吧？"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "鏡頭一轉。玲玲被綁在一張鐵椅上，嘴角破了，白襯衫上沾了灰。她的腳邊，放著一個閃著紅燈的黑色盒子。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "受傷",
     "text": "Teerak……別來。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "規則很簡單。天亮之前，西碼頭七號倉庫。你一個人來。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "看到一台警車，或是我的手下覺得你帶了竊聽器——我就按下這個盒子的按鈕。你不會想知道接下來會發生什麼事。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "你不是很會抓壞人嗎？來抓我啊。"
    },
    {
     "type": "choice",
     "n": 6,
     "prompt": "通話結束前，你有一句話可以對玲玲說：",
     "options": [
      {
       "key": "A",
       "text": "「Teerak，等我。這次換我保護你。」",
       "score": 2,
       "start": 22
      },
      {
       "key": "B",
       "text": "「對不起，是我沒有先告訴你她的事。」",
       "score": 1,
       "start": 25
      }
     ]
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "受傷",
     "text": "……笨蛋。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "感動",
     "text": "義大利麵……留一點給我。"
    },
    {
     "type": "jump",
     "to": 27
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "受傷",
     "text": "現在不是道歉的時候……"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "堅定",
     "text": "回家之後，再慢慢道歉。"
    },
    {
     "type": "merge"
    },
    {
     "type": "effect",
     "kind": "hangup"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "「很上鏡」。照片。「妳家那位現在一個人」。原來她的目標從一開始，就不是我。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "她接近我，是為了把我們分開。最危險的地方就是最安全的——一個罪犯，天天坐在警局對面喝咖啡。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "憤怒",
     "text": "……我抓了這麼多壞人，竟然被人玩弄在掌心裡。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "手機裡，周隊長的號碼就在第一個。"
    },
    {
     "type": "choice",
     "n": 7,
     "prompt": "在出發前，你會？",
     "options": [
      {
       "key": "A",
       "text": "寫好一封定時簡訊給周隊長，設定在早上六點發送",
       "score": 2,
       "start": 34
      },
      {
       "key": "B",
       "text": "把警徽放在餐桌上，關掉手機定位，誰也不告訴",
       "score": 1,
       "start": 37
      }
     ]
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "如果六點我還沒有取消，就代表……需要支援了。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "一個人去。但不是一個人打到底。這是作為刑警的基本概念。"
    },
    {
     "type": "jump",
     "to": 39
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "今天晚上，我不是警察。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我只是一個要把女朋友帶回家吃麵的人。"
    },
    {
     "type": "merge"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我綁緊鞋帶，把頭髮紮成馬尾。關門之前，我抱了一下沙發上的信天翁玩偶。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "等我把你媽媽帶回來。"
    }
   ]
  },
  {
   "title": "第四幕：直搗黃龍（格鬥關卡一）",
   "events": [
    {
     "type": "scene",
     "text": "西碼頭．七號倉庫外．凌晨三點",
     "bgm": "drums_low",
     "bg": "dock_warehouse",
     "outfit": "cop"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "海風帶著鐵鏽味。貨櫃疊成一道一道黑色的牆，倉庫門口亮著一盞黃燈。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "門口六個，貨櫃上兩個，左邊鐵欄杆後面還有菸頭的光。至少十個人。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "平常這種場面，重案組會出動一整個小隊。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "……一個人，也夠了。"
    },
    {
     "type": "line",
     "who": "黑衣手下",
     "text": "大姐說的那個女警來了！就她一個？"
    },
    {
     "type": "line",
     "who": "黑衣手下",
     "text": "這麼小隻？哈哈哈，還以為是來送宵夜的！"
    },
    {
     "type": "choice",
     "n": 8,
     "prompt": "面對嘲笑你的手下們，你會？",
     "options": [
      {
       "key": "A",
       "text": "把馬尾紮緊：「沒有宵夜，但會讓你們吃飽拳頭。」",
       "score": 1,
       "start": 8
      },
      {
       "key": "B",
       "text": "大聲喝：「玲玲在哪裡？一分鐘內交人，我可以讓你們少痛一點。」",
       "score": 2,
       "start": 11
      }
     ]
    },
    {
     "type": "line",
     "who": "黑衣手下",
     "text": "……她是不是在嗆我們？"
    },
    {
     "type": "line",
     "who": "黑衣手下",
     "text": "上！全部上！"
    },
    {
     "type": "jump",
     "to": 13
    },
    {
     "type": "line",
     "who": "黑衣手下",
     "text": "口氣很大嘛！"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "憤怒",
     "text": "不是口氣大。是你們綁錯人了。"
    },
    {
     "type": "merge"
    },
    {
     "type": "effect",
     "kind": "round",
     "n": 1
    },
    {
     "type": "fight",
     "n": 1,
     "preBoss": []
    },
    {
     "type": "effect",
     "kind": "clear"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "最後一個倒下的是那個說我「來送宵夜」的。他趴在地上，小聲地說了一句「對不起」。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我的指節破了，左肩很痛。可是我一點都不想退縮。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "玲玲在哪裡？"
    },
    {
     "type": "line",
     "who": "黑衣手下",
     "text": "頂……頂樓……大姐在上面等妳……"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我推開倉庫的鐵門。樓梯往上，一層接著一層，空間裡迴盪著腳步聲。"
    }
   ]
  },
  {
   "title": "第五幕：倉庫頂樓的對決（格鬥關卡二與怡亘）",
   "events": [
    {
     "type": "scene",
     "text": "七號倉庫．內部樓梯間",
     "bgm": "electro_tense",
     "bg": "warehouse_stairs",
     "outfit": "cop"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "二樓、三樓。每一個轉角都有人衝出來。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "可是每爬一層，我就離玲玲近一點。"
    },
    {
     "type": "effect",
     "kind": "round",
     "n": 2
    },
    {
     "type": "fight",
     "n": 2,
     "preBoss": [
      {
       "type": "line",
       "who": "怡亘",
       "expr": "玩味",
       "text": "十五分鐘。比我預估的快了五分鐘。"
      },
      {
       "type": "line",
       "who": "怡亘",
       "expr": "魅惑",
       "text": "來吧，語柔警官。跳支舞。"
      },
      {
       "type": "line",
       "who": "語柔",
       "expr": "憤怒",
       "text": "我不跳舞。我抓人。"
      }
     ]
    },
    {
     "type": "effect",
     "kind": "clear"
    },
    {
     "type": "scene",
     "text": "七號倉庫．頂樓．月光下",
     "bgm": "strings_tense",
     "bg": "rooftop_night",
     "outfit": "cop"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "怡亘後背撞上水塔的鐵柱，慢慢滑坐在地上。她的嘴角流著血，卻還在笑。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "頂樓另一頭，玲玲還被綁在鐵椅上。那個黑色盒子上的紅燈，還在一閃一閃。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "狼狽",
     "text": "……好痛。妳打人都不會手下留情的嗎？"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "憤怒",
     "text": "那個盒子怎麼關？"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "那個？一個紅色 LED 燈，接兩顆三號電池。我在五金行買的，一百二。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "驚嚇",
     "text": "……假的？"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "我是賊，不是殺手。殺人太麻煩了，而且——委託人交代過，不准傷她一根寒毛。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "……委託人？"
    },
    {
     "type": "choice",
     "n": 9,
     "prompt": "你要先做什麼？",
     "options": [
      {
       "key": "A",
       "text": "立刻跑向玲玲，幫她解開繩子",
       "score": 2,
       "start": 16
      },
      {
       "key": "B",
       "text": "先把怡亘銬上手銬，確保她不會再動手",
       "score": 1,
       "start": 20
      }
     ]
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我的手在發抖，繩結解了三次才解開。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "受傷",
     "text": "……你的手在流血。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "感動",
     "text": "你的嘴角也是。我們一人一半。"
    },
    {
     "type": "jump",
     "to": 23
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "嗯，很專業。先制伏嫌犯，再救人質。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "不過妳女朋友看著妳先抱我的表情，很精彩。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "害羞",
     "text": "這叫銬人，不叫抱！"
    },
    {
     "type": "merge"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "玲玲靠在我肩上。她的手很冰，可是一直緊緊抓著我的袖子。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "怡亘。委託人是誰？"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "認真",
     "text": "我從不出賣客戶。這是職業道德。"
    },
    {
     "type": "choice",
     "n": 10,
     "prompt": "要怎麼讓怡亘開口？",
     "options": [
      {
       "key": "A",
       "text": "用她的方式：「妳說妳是賊，不是殺手。那妳應該看得出來，妳的委託人從一開始就不是要錢。」",
       "score": 2,
       "start": 28
      },
      {
       "key": "B",
       "text": "按規矩來：「綁架、恐嚇、妨害自由。主動交代共犯，法官會少判幾年。」",
       "score": 1,
       "start": 32
      }
     ]
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "驚訝",
     "text": "……"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "狼狽",
     "text": "哈。好吧，妳比我想的聪明。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "認真",
     "text": "她要的不是錢。她要的是——讓玲玲覺得，妳不會來。"
    },
    {
     "type": "jump",
     "to": 34
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "警察的台詞，真無聊。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "認真",
     "text": "……不過她該付的尾款還沒付。跟不付錢的人，我不講義氣。"
    },
    {
     "type": "merge"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "而且，妳不用問我了。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "冷笑",
     "text": "她自己來了。"
    },
    {
     "type": "effect",
     "kind": "door"
    }
   ]
  },
  {
   "title": "第六幕：幕後真相",
   "events": [
    {
     "type": "scene",
     "text": "七號倉庫．頂樓．黎明前",
     "bgm": "piano_solo_sad",
     "bg": "rooftop_night",
     "filter": "predawn",
     "outfit": "cop"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "黑色窄裙，酒紅色的唇。她站在鐵門口，風把她的捲髮吹得亂七八糟。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "驚訝",
     "text": "……Orm？"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "本來……應該是我第一個跑上來的。"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "天亮的時候，她沒有來，我來了。然後你就會知道，誰才是永遠會奔向你的那個人。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我想起那些照片。那句「很上鏡」。寄到玲玲公司信箱的郵件。知道玲玲一個人在書房的人。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "只有一個人，可以知道玲玲的公司信箱、行程，還有她幾點會到地下停車場。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "認真",
     "text": "怡亘是妳請來的。先勾引我，拍照片讓玲玲誤會。這樣還不夠，就綁走她。"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "崩潰",
     "text": "對！是我！"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "崩潰",
     "text": "我在她身邊二十年！她吃的第一個生日蛋糕是我切的！她第一次失眠是我陪她熬到天亮的！"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "崩潰",
     "text": "然後妳出現了。一個會把醬沾在嘴邊的小女生。她就開始笑了。二十年來我從來沒讓她那樣笑過！"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "我只是想……讓她看一次我。一次就好。"
    },
    {
     "type": "choice",
     "n": 11,
     "prompt": "Orm 蹲在地上哭了。你會？",
     "options": [
      {
       "key": "A",
       "text": "走過去，蹲在她面前：「Orm，妳不是壞人。可是妳做的事，是犯罪。」",
       "score": 2,
       "start": 13
      },
      {
       "key": "B",
       "text": "擋在玲玲前面：「不管妳有什麼理由，妳都不該讓她受傷。」",
       "score": 1,
       "start": 16
      }
     ]
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "崩潰",
     "text": "……妳為什麼連這種時候都不會變成壞人……"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "因為玲玲喜歡的人，不會是壞人。"
    },
    {
     "type": "jump",
     "to": 18
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "……我知道。"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "崩潰",
     "text": "看到她嘴角的傷，我就知道我輸了。"
    },
    {
     "type": "merge"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "受傷",
     "text": "Orm。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "玲玲扶著我的肩，慢慢走到 Orm 面前。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "小時候我失眠，你陪我到天亮。那一晚，我一直都記得。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "堅定",
     "text": "可是我沒辦法用你想要的方式喜歡你。以前不行，以後也不行。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "去自首吧。等你出來，如果你願意，我還是會請你喝一杯。"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "……帶上你家那位？"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "微笑",
     "text": "帶上我家那位。"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "崩潰",
     "text": "……語柔。如果是妳，妳會放手嗎？"
    },
    {
     "type": "choice",
     "n": 12,
     "prompt": "你要怎麼回答 Orm？",
     "options": [
      {
       "key": "A",
       "text": "「不會。但我也不會用讓她受傷的方法留住她。」",
       "score": 2,
       "start": 28
      },
      {
       "key": "B",
       "text": "「我不知道。我只知道，如果她會痛，那就不是愛了。」",
       "score": 1,
       "start": 31
      }
     ]
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "……這就是我跟妳的差別吧。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "感動",
     "text": "……"
    },
    {
     "type": "jump",
     "to": 33
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "淺笑",
     "text": "……妳這個小吃貨，說話怎麼那麼討厭。"
    },
    {
     "type": "line",
     "who": "Orm",
     "expr": "落寞",
     "text": "可是……妳說得對。"
    },
    {
     "type": "merge"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "天邊開始泛白。我用玲玲的手機打給周隊長。不到二十分鐘，警笛聲從碼頭那一頭傳來。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "玩味",
     "text": "哎，客戶自首，尾款是真的拿不到了。"
    },
    {
     "type": "line",
     "who": "怡亘",
     "expr": "魅惑",
     "text": "語柔警官，妳比我想的難搞得多。下次——我會挑一個更好騙的。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "沒有下次了。妳有很長的時間，可以在裡面想台詞。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "警車開走的時候，Orm 從車窗裡看了玲玲很久。玲玲對她點了點頭。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "那大概是她們二十年的友情裡，最難過的一次道別。"
    }
   ]
  },
  {
   "title": "終幕：早餐的約定",
   "events": [
    {
     "type": "scene",
     "text": "七號倉庫．頂樓．日出",
     "bgm": "piano_soft_reprise",
     "bg": "rooftop_dawn",
     "outfit": "cop"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "太陽從海面升起來，把整個碼頭染成橘色。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "我們坐在頂樓邊緣，玲玲披著我的外套，頭靠在我的肩上。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "害羞",
     "text": "Teerak。那天晚上……對不起。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "吃醋",
     "text": "我第一次吃醋，不太會吃。吃得太用力了。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "感動",
     "text": "該道歉的是我。我以為不讓你擔心，就是在保護你。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "堅定",
     "text": "以後不管是案子、怪人、還是夜市新開的攤位，我都第一個告訴你。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "微笑",
     "text": "最後一個最重要。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "腹黑",
     "text": "還有——你剛剛把人摔出去的時候，大喊的那句話，我聽得很清楚。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "害羞",
     "text": "哪、哪一句？"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "腹黑",
     "text": "『把玲玲還來！』。喊了十幾次。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "害羞",
     "text": "……那是招式！招式名稱！"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "嗯。我很喜歡這個招式。"
    },
    {
     "type": "effect",
     "kind": "cg",
     "name": "黎明的頂樓"
    },
    {
     "type": "scene",
     "text": "醫院．急診室．早上七點",
     "bgm": "guitar_light",
     "bg": "hospital_er",
     "outfit": "cop"
    },
    {
     "type": "line",
     "who": "惡婆婆亘",
     "expr": "驚訝",
     "text": "玲玲！！誰敢動我女兒！！"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "婆婆穿著睡袍外面罩一件貂皮大衣衝進來，後面跟著提著保溫壺、氣喘吁吁的田阿國。"
    },
    {
     "type": "line",
     "who": "田阿國",
     "expr": "困擾",
     "text": "亘姐……我本來只是來送外帶的……"
    },
    {
     "type": "line",
     "who": "惡婆婆亘",
     "expr": "動搖",
     "text": "嘴角都破了……我的寶貝……"
    },
    {
     "type": "line",
     "who": "惡婆婆亘",
     "expr": "高傲",
     "text": "語柔！"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "驚嚇",
     "text": "是！！"
    },
    {
     "type": "line",
     "who": "惡婆婆亘",
     "expr": "感動",
     "text": "……你手上那些傷，等一下讓醫生好好看。"
    },
    {
     "type": "line",
     "who": "惡婆婆亘",
     "expr": "害羞",
     "text": "還有，下禮拜天的義大利麵，煮三盤。我一盤，玲玲一盤，……你自己一盤。"
    },
    {
     "type": "line",
     "who": "田阿國",
     "expr": "兔牙笑",
     "text": "亘姐的意思是，你已經是自家人了！"
    },
    {
     "type": "line",
     "who": "惡婆婆亘",
     "expr": "花痴",
     "text": "阿國，多嘴。……不過說得好。"
    },
    {
     "type": "scene",
     "text": "玲玲豪宅．開放式廚房．隔天早晨",
     "bgm": "piano_soft",
     "bg": "home_kitchen",
     "outfit": "casual"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "隔天早上，我被奶油和烤麵包的香味叫醒。"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "玲玲站在流理台前，嘴角貼著 OK 繃，白襯衫的袖子捲到手肘。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "微笑",
     "text": "早。蛋是流心的，咖啡加了牛奶。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "……Teerak 最好了！"
    },
    {
     "type": "narration",
     "who": "語柔",
     "text": "同樣的一句話，同樣的早晨。可是這一次，我知道它有多珍貴。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "Teerak。"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "溫柔",
     "text": "謝謝你來接我回家。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "感動",
     "text": "不管你去哪裡，我都會在。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "因為我是重案組最強的——"
    },
    {
     "type": "line",
     "who": "玲玲",
     "expr": "微笑",
     "text": "吃貨。"
    },
    {
     "type": "line",
     "who": "語柔",
     "expr": "開心",
     "text": "……也是你的女朋友！"
    }
   ]
  }
 ],
 "epilogues": [
  {
   "min": 25,
   "max": 28,
   "line": {
    "type": "phone",
    "who": "怡亘",
    "text": "看守所的伙食太難吃了。語柔警官，探監的時候記得帶一份夜市的烤飯糰來，我告訴妳一個大案子的線索。"
   },
   "cg": "重案組的新搭檔"
  },
  {
   "min": 19,
   "max": 24,
   "line": {
    "type": "line",
    "who": "玲玲",
    "expr": "腹黑",
    "text": "下次要是有人再對你放電，我就先把她過肩摔。"
   }
  },
  {
   "min": 14,
   "max": 18,
   "line": {
    "type": "narration",
    "who": "語柔",
    "text": "全身痠痛了一個禮拜，但玲玲每天幫我揉肩膀。……好像也不錯。"
   }
  }
 ],
 "endingTitle": "明太子之戀Ⅲ：把玲玲還來！",
 "bgmFiles": []
};
