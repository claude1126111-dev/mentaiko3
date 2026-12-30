// 由 assets/manifest.json 產生；兩者內容必須一致
window.ASSET_MANIFEST = {
  "note": "所有路徑都相對於 index.html。程式只能透過這份清單取得素材路徑。",
  "characters": {
    "語柔": {
      "outfits": {
        "casual": {
          "開心": "assets/sprites/yurou_happy.webp",
          "發亮": "assets/sprites/yurou_happy.webp",
          "認真": "assets/sprites/yurou_serious.webp",
          "堅定": "assets/sprites/yurou_serious.webp",
          "害羞": "assets/sprites/yurou_shy.webp",
          "感動": "assets/sprites/yurou_moved.webp",
          "驚嚇": "assets/sprites/yurou_shocked.webp",
          "憤怒": "assets/sprites/yurou_angry.webp"
        },
        "cop": {
          "開心": "assets/sprites/yurou_cop_happy.webp",
          "發亮": "assets/sprites/yurou_cop_happy.webp",
          "認真": "assets/sprites/yurou_cop_serious.webp",
          "堅定": "assets/sprites/yurou_cop_determined.webp",
          "害羞": "assets/sprites/yurou_cop_soft.webp",
          "感動": "assets/sprites/yurou_cop_soft.webp",
          "驚嚇": "assets/sprites/yurou_cop_shocked.webp",
          "憤怒": "assets/sprites/yurou_cop_angry.webp"
        }
      },
      "default": "開心"
    },
    "玲玲": {
      "outfits": {
        "default": {
          "冷淡": "assets/sprites/lingling_cold.webp",
          "微笑": "assets/sprites/lingling_smile.webp",
          "溫柔": "assets/sprites/lingling_gentle.webp",
          "腹黑": "assets/sprites/lingling_scheming.webp",
          "霸氣": "assets/sprites/lingling_domineering.webp",
          "堅定": "assets/sprites/lingling_determined.webp",
          "害羞": "assets/sprites/lingling_shy.webp",
          "驚訝": "assets/sprites/lingling_surprised.webp",
          "感動": "assets/sprites/lingling_moved.webp",
          "吃醋": "assets/sprites/lingling_jealous.webp",
          "受傷": "assets/sprites/lingling_hurt.webp"
        }
      },
      "default": "冷淡"
    },
    "怡亘": {
      "outfits": {
        "default": {
          "魅惑": "assets/sprites/yigen_seductive.webp",
          "玩味": "assets/sprites/yigen_playful.webp",
          "冷笑": "assets/sprites/yigen_sneer.webp",
          "認真": "assets/sprites/yigen_serious.webp",
          "狼狽": "assets/sprites/yigen_disheveled.webp",
          "驚訝": "assets/sprites/yigen_surprised.webp"
        }
      },
      "default": "魅惑"
    },
    "Orm": {
      "outfits": {
        "default": {
          "落寞": "assets/sprites/orm_lonely.webp",
          "崩潰": "assets/sprites/orm_breakdown.webp",
          "淺笑": "assets/sprites/orm_smirk.webp",
          "認真": "assets/sprites/orm_serious.webp",
          "驚訝": "assets/sprites/orm_surprised.webp",
          "魅惑": "assets/sprites/orm_seductive.webp",
          "溫柔": "assets/sprites/orm_gentle.webp"
        }
      },
      "default": "落寞"
    },
    "惡婆婆亘": {
      "outfits": {
        "default": {
          "驚訝": "assets/sprites/gen_surprised.webp",
          "動搖": "assets/sprites/gen_shaken.webp",
          "高傲": "assets/sprites/gen_haughty.webp",
          "感動": "assets/sprites/gen_moved.webp",
          "害羞": "assets/sprites/gen_shy.webp",
          "花痴": "assets/sprites/gen_flirty.webp"
        }
      },
      "default": "高傲"
    },
    "田阿國": {
      "outfits": {
        "default": {
          "兔牙笑": "assets/sprites/aguo_bunnysmile.webp",
          "營業笑容": "assets/sprites/aguo_service.webp",
          "困擾": "assets/sprites/aguo_flustered.webp",
          "認真": "assets/sprites/aguo_serious.webp"
        }
      },
      "default": "兔牙笑"
    }
  },
  "noSprite": [
    "周隊長",
    "黑衣手下",
    "侍酒師"
  ],
  "outfitRules": {
    "語柔": [
      {
        "from": "序幕",
        "to": "第三幕",
        "outfit": "casual"
      },
      {
        "from": "第四幕",
        "to": "終幕：醫院",
        "outfit": "cop"
      },
      {
        "from": "終幕：隔天早晨",
        "to": "結局",
        "outfit": "casual"
      }
    ]
  },
  "backgrounds": {
    "bedroom_morning": "assets/bg/bg_bedroom_morning.jpg",
    "home_kitchen": "assets/bg/bg_home_kitchen.jpg",
    "living_room_night": "assets/bg/bg_living_room_night.jpg",
    "night_market": "assets/bg/bg_night_market.jpg",
    "cafe": "assets/bg/bg_cafe.jpg",
    "parking_garage": "assets/bg/bg_parking_garage.jpg",
    "dock_warehouse": "assets/bg/bg_dock_warehouse.jpg",
    "warehouse_stairs": "assets/bg/bg_warehouse_stairs.jpg",
    "rooftop_night": "assets/bg/bg_rooftop_night.jpg",
    "rooftop_dawn": "assets/bg/bg_rooftop_dawn.jpg",
    "hospital_er": "assets/bg/bg_hospital_er.jpg"
  },
  "sceneToBackground": [
    {
      "match": "主臥室",
      "bg": "bedroom_morning"
    },
    {
      "match": "開放式廚房",
      "bg": "home_kitchen"
    },
    {
      "match": "夜市",
      "bg": "night_market"
    },
    {
      "match": "咖啡廳",
      "bg": "cafe"
    },
    {
      "match": "客廳",
      "bg": "living_room_night"
    },
    {
      "match": "停車場",
      "bg": "parking_garage"
    },
    {
      "match": "廚房．深夜",
      "bg": "home_kitchen",
      "filter": "night"
    },
    {
      "match": "七號倉庫外",
      "bg": "dock_warehouse"
    },
    {
      "match": "樓梯間",
      "bg": "warehouse_stairs"
    },
    {
      "match": "頂樓．月光下",
      "bg": "rooftop_night"
    },
    {
      "match": "頂樓．黎明前",
      "bg": "rooftop_night",
      "filter": "predawn"
    },
    {
      "match": "頂樓．日出",
      "bg": "rooftop_dawn"
    },
    {
      "match": "急診室",
      "bg": "hospital_er"
    }
  ],
  "fight": {
    "backgrounds": {
      "stage1": "assets/fight/fight_bg_dock.jpg",
      "stage2": "assets/fight/fight_bg_warehouse.jpg",
      "boss": "assets/fight/fight_bg_rooftop.jpg"
    },
    "yurou": {
      "idle": "assets/fight/f_yurou_idle.webp",
      "walk": "assets/fight/f_yurou_walk.webp",
      "jump": "assets/fight/f_yurou_jump.webp",
      "kick": "assets/fight/f_yurou_kick.webp",
      "jumpkick": "assets/fight/f_yurou_jumpkick.webp",
      "sweep": "assets/fight/f_yurou_sweep.webp",
      "throw_grab": "assets/fight/f_yurou_throw_grab.webp",
      "throw_slam": "assets/fight/f_yurou_throw_slam.webp",
      "hurt": "assets/fight/f_yurou_hurt.webp",
      "ko": "assets/fight/f_yurou_ko.webp"
    },
    "grunt": {
      "walk": "assets/fight/f_grunt_walk.webp",
      "punch": "assets/fight/f_grunt_punch.webp",
      "hurt": "assets/fight/f_grunt_hurt.webp",
      "ko": "assets/fight/f_grunt_ko.webp"
    },
    "baton": {
      "walk": "assets/fight/f_baton_walk.webp",
      "swing": "assets/fight/f_baton_swing.webp",
      "hurt": "assets/fight/f_baton_hurt.webp",
      "ko": "assets/fight/f_baton_ko.webp"
    },
    "brute": {
      "walk": "assets/fight/f_brute_walk.webp",
      "charge": "assets/fight/f_brute_charge.webp",
      "hurt": "assets/fight/f_brute_hurt.webp",
      "ko": "assets/fight/f_brute_ko.webp"
    },
    "yigen": {
      "idle": "assets/fight/f_yigen_idle.webp",
      "walk": "assets/fight/f_yigen_walk.webp",
      "spinkick": "assets/fight/f_yigen_spinkick.webp",
      "throwknife": "assets/fight/f_yigen_throwknife.webp",
      "backflip": "assets/fight/f_yigen_backflip.webp",
      "hurt": "assets/fight/f_yigen_hurt.webp",
      "ko": "assets/fight/f_yigen_ko.webp"
    },
    "items": {
      "riceball": "assets/fight/item_riceball.webp",
      "knife": "assets/fight/item_knife.webp"
    },
    "icons": {
      "yurou": "assets/fight/icon_yurou.webp",
      "yigen": "assets/fight/icon_yigen.webp"
    },
    "facing": "所有格鬥圖都面朝右；面朝左時用 CSS/Canvas 水平翻轉"
  },
  "cg": {
    "黎明的頂樓": "assets/cg/cg_rooftop_dawn.jpg",
    "重案組的新搭檔": "assets/cg/cg_new_partner.jpg"
  },
  "ui": {
    "title": "assets/ui/title_screen.jpg"
  },
  "bgm": {
    "folder": "assets/bgm/",
    "ids": [
      "title_theme",
      "piano_soft",
      "guitar_light",
      "market_bustle",
      "jazz_lazy",
      "strings_tense",
      "drums_low",
      "electro_tense",
      "fight_theme",
      "boss_theme",
      "piano_solo_sad",
      "piano_soft_reprise",
      "ending_theme"
    ],
    "note": "assets/bgm/<id>.mp3 存在就播放檔案，否則用 Web Audio 程式產生"
  }
};
