/* =========================================================
 * 《雨停之前 · 奶蛙恋物语》完整三幕互动剧本
 *   核心原则：说什么不重要，你做了什么才重要。
 * ========================================================= */
(function () {
  'use strict';

  var CHAPTERS = [
    { id: 'ch1', no: '第一幕', title: '漏雨的棚子', sub: '梅雨黄昏 · 绣球花站台', thumb: 'dusk', start: 's1_dusk' },
    {
      id: 'ch2', no: '第二幕', title: '夏夜与花火', sub: '盛夏归途 · 浴衣与阵雨', thumb: 'festival', start: 's2_festival',
      setup: function (api, S) { S.items = ['umbrella']; S.flags.gaveScarf = false; }
    },
    {
      id: 'ch3', no: '第三幕', title: '末班车前', sub: '深秋暴雨 · 20:50 的选择', thumb: 'night', start: 's3_night',
      setup: function (api, S) {
        if (S.items.indexOf('umbrella') < 0) S.items = ['umbrella'];
        S.heart = 3; S.heartLog = ['第一幕的伞与长椅', '第二幕的夏夜花火'];
      }
    }
  ];

  var ENDINGS = [
    { id: 'te', rank: 'TE', name: '雨停之前，我刚好有伞', desc: '整夜的雨终于在清晨停了。你们并肩站在微亮的阳光里，不必再说什么，心里早就有了答案。', cg: 'te', weather: 'sunbeams', bgm: 'end', hint: '几乎没有钝感失误，在每一幕都用心照顾到了她的感受。' },
    { id: 'he', rank: 'HE', name: '热奶茶与长椅', desc: '虽然偶尔还是会慢半拍，但热乎乎的罐装奶茶和并肩坐下的心意，她全都收到了。', cg: 'he', weather: 'rain-soft', bgm: 'end', hint: '留下来陪她度过暴雨夜，并有至少几处真心的照顾。' },
    { id: 'gag', rank: '??', name: '绣球花下的两只社恐', desc: '冷天买冰汽水、烟花下大喊“啊？你说啥？”，你用离谱到家的方式把所有尴尬全变成了笑声。', cg: 'gag', weather: 'fireflies', bgm: 'festival', hint: '在黄昏递出过冰汽水，又在花火大会时打断过她的话，最后仍决定留下。' },
    { id: 'ne', rank: 'NE', name: '同路，但各自打伞', desc: '你们还是并肩走回了那条街，只是各自撑着自己的伞，中间始终隔着一点雨丝的空隙。', cg: 'ne', weather: 'rain-soft', bgm: 'rain', hint: '没有错过她，但也错过了太多可以靠近的瞬间。' },
    { id: 'be', rank: 'BE', name: '末班车开走了', desc: '尾灯在雨幕里渐渐远去。你以为只是少了一句话，其实少的是往前迈的那一步。', cg: 'be', weather: 'rain', bgm: 'sad', hint: '在 20:50 的末班车到来时选择了离开或沉默退缩。' }
  ];

  var CGS = [
    { id: 'title', name: '雨停之前' },
    { id: 'umbrella', name: '漏雨棚下的伞' },
    { id: 'festival', name: '夏夜花火与浴衣' },
    { id: 'te', name: '清晨放晴时' },
    { id: 'he', name: '暖光与热饮' },
    { id: 'ne', name: '各自撑伞的归途' },
    { id: 'be', name: '独留的站台' },
    { id: 'gag', name: '社恐的双重奏' }
  ];

  var ITEMS = {
    umbrella: { name: '透明雨伞', desc: '伞骨很结实，刚好够遮住两只奶蛙。' },
    scarf: { name: '浅蓝围巾', desc: '软乎乎的针织围巾，还带着一点体温。' },
    hottea: { name: '热奶茶', desc: '还烫手的罐装奶茶，甜度刚刚好。' },
    coldtea: { name: '冰汽水', desc: '冒着冷气的苏打罐，大晴天才喝的东西。' },
    hydrangea: { name: '蓝紫绣球', desc: '沾着夏夜露水的花球，和她的浴衣一模一样。' }
  };

  /* ---------------- 场景定义 ---------------- */
  var SCENES = {
    /* ========= 第一幕：漏雨的棚子 ========= */
    s1_dusk: {
      chapter: 'ch1',
      name: '绣球花站台',
      time: '18:15 · 梅雨',
      bg: 'dusk',
      tone: 'tone-dusk',
      weather: 'rain',
      ambience: 'rain',
      bgm: 'rain',
      hint: function (f) {
        if (!f.s1_roof) return '先别急着光顾着聊天——抬头看看她头顶的雨棚，或者看看周围的设施吧。';
        if (!f.s1_umbDone) return '把随身的「透明雨伞」拖给小粉，帮她挡住漏水吧。';
        return '长椅、自动贩卖机、站牌和积水洼都能仔细看看；随身物品都可以拖给她。';
      },
      chars: [
        { id: 'me', x: 745, y: 848, h: 395, pose: function (f) { return f.gaveScarf ? 'idle' : 'scarf'; } },
        { id: 'her', x: 1035, y: 842, h: 385, pose: 'idle' }
      ],
      enter: function (api) {
        api.give('umbrella');
        api.give('scarf');
        return [
          { who: 'nar', text: '梅雨季的黄昏总是来得很慢，天边刚染上一层紫红，雨就先一步落了下来。' },
          { who: 'me', text: '（……咦，前面那个站在站台边上的，是……之前在店里见过面的小粉吗？）' },
          { who: 'nar', text: '她抱着几本画册站在雨棚边缘，正有点手忙脚乱地往里缩了缩肩膀。' }
        ];
      },
      hotspots: [
        {
          id: 'roof', label: '生锈的雨棚接缝', rect: [780, 215, 295, 130],
          on: function (api, f) {
            f.s1_roof = true;
            if (f.s1_umbDone) return [{ who: 'me', text: '接缝处还在往下滴水，幸好已经帮她撑好伞了。' }];
            return [
              { who: 'nar', text: '雨棚靠右的接缝锈了一道口子，雨水正一滴一滴往下漏。' },
              { who: 'me', text: '（刚好全滴在她那一块地上……光说"你往里站站"好像有点敷衍，我有带伞呢。）' }
            ];
          }
        },
        {
          id: 'bench', label: '木长椅', rect: [425, 625, 235, 165],
          on: function (api, f) {
            if (f.s1_benchDone) return [{ who: 'nar', text: '木长椅左边干干爽爽的，还留着一小块能坐的地方。' }];
            return [
              { who: 'nar', text: '长椅右边被斜风吹湿了一大片，只有靠左侧还算干燥。' },
              {
                choice: [
                  {
                    text: '掏出纸巾擦干长椅，让出干爽的那一边',
                    then: function (api, f) {
                      f.s1_benchDone = true;
                      f.s1_acts = (f.s1_acts || 0) + 1;
                      api.heart('擦干雨棚下的木长椅让给她坐');
                      return [
                        { who: 'her', face: { her: 'smile' }, text: '谢谢……刚才一直在犹豫要不要坐呢。' },
                        { who: 'me', face: { me: f.gaveScarf ? 'blush' : 'scarf_blush' }, text: '没、没事！刚好口袋里带着纸巾！' }
                      ];
                    }
                  },
                  {
                    text: '自己走过去先坐下，顺便招呼她站着聊',
                    then: function (api, f) {
                      f.s1_benchDone = true;
                      api.dumb('自己坐下了干爽的长椅，忘了她站着没伞');
                      return [
                        { who: 'her', face: { her: 'idle' }, text: '嗯……没事，我站着等车就好。' },
                        { who: 'me', text: '（好像哪里怪怪的……）' }
                      ];
                    }
                  }
                ]
              }
            ];
          }
        },
        {
          id: 'sign', label: '公交站牌', rect: [1325, 255, 145, 390],
          on: function (api, f) {
            f.s1_sign = true;
            return [
              { who: 'nar', text: '站牌贴着一张临时通知：「梅雨道路积水，18:20 班车预计晚点 20 分钟；末班车 20:50。」' },
              { who: 'me', text: '（还要再等二十来分钟呢……旁边那台自动贩卖机还亮着暖光。）' }
            ];
          }
        },
        {
          id: 'puddle', label: '倒映路灯的积水洼', rect: [125, 860, 460, 165],
          on: function (api, f) {
            if (f.s1_puddleDone) return [{ who: 'nar', text: '橘色的路灯倒影在水洼里一圈一圈晃动。' }];
            f.s1_puddleDone = true;
            return [
              { who: 'nar', sfx: 'bus', text: '远处忽然亮起两道车灯——一辆面包车正沿着积水路边开过来！' },
              {
                choice: [
                  {
                    text: '快步站到她靠马路这一侧，帮她挡住水花',
                    then: function (api, f) {
                      f.s1_acts = (f.s1_acts || 0) + 1;
                      api.heart('车驶过水洼时挡在她靠路的一侧');
                      return [
                        { who: 'nar', sfx: 'splash_big', text: '车轮碾过水洼溅起一片水花，全落在了你裤脚边，她连一滴水星都没沾到。' },
                        { who: 'her', face: { her: 'shy' }, text: '你、你衣服湿了呀……干嘛挡那么靠外……' },
                        { who: 'me', face: { me: f.gaveScarf ? 'blush' : 'scarf_blush' }, text: '哈哈，皮糙肉厚，没关系的！' }
                      ];
                    }
                  },
                  {
                    text: '自己往后退一步避开水花',
                    then: function (api) {
                      api.dumb('车子经过水洼时只顾着自己躲开');
                      return [
                        { who: 'nar', sfx: 'splash_big', text: '水花飞溅起来，她急忙把画册抱在胸前躲了躲。' },
                        { who: 'her', face: { her: 'sad' }, text: '呜……还好画本没湿。' }
                      ];
                    }
                  }
                ]
              }
            ];
          }
        },
        {
          id: 'vending', label: '自动贩卖机', rect: [1540, 425, 230, 330],
          on: function (api, f) {
            if (f.s1_bought) return [{ who: 'me', text: '（饮料已经买好了，在随身栏里呢。）' }];
            api.mini('vending', {}, function (pick) {
              if (!pick) return;
              f.s1_bought = true;
              api.give(pick);
              return [{ who: 'me', text: '（买到了！可以把它拖到她身上递过去。）' }];
            });
          }
        },
        {
          id: 'her', label: '小粉', char: 'her',
          on: function (api, f) {
            var acts = f.s1_acts || 0;
            if (acts < 1 && !f.s1_talked) {
              f.s1_talked = true;
              return [
                { who: 'me', text: '那个……好巧啊！' },
                { who: 'her', face: { her: 'idle' }, text: '……嗯，好巧。今天雨下得真大。' },
                {
                  choice: [
                    {
                      text: '「今天湿度肯定有百分之九十五，你看天气预报了吗？」',
                      then: function (api) {
                        api.dumb('在漏雨的屋檐下跟她硬聊天气预报');
                        return [
                          { who: 'her', text: '……哈哈，没怎么看。（她悄悄把身子往没漏水的那半厘米挪了挪。）' },
                          { who: 'me', text: '（聊不下去了……还是多注意周围环境，用行动照顾她吧。）' }
                        ];
                      }
                    },
                    {
                      text: '先闭嘴观察一下她周围，看看有什么能帮她的',
                      then: function () {
                        return [{ who: 'me', text: '（对，先看看头顶、长椅和贩卖机再说！）' }];
                      }
                    }
                  ]
                }
              ];
            }
            if (acts < 2) {
              return [
                { who: 'her', text: '刚才谢谢你……不过车好像还得等一会儿。' },
                { who: 'me', text: '（要不要再看看附近还有什么能照顾她的？比如棚顶、贩卖机或围巾——或者现在就陪她等车。）' },
                {
                  choice: [
                    { text: '继续四处看看再陪她等车', then: function () { return []; } },
                    { text: '安静陪她一起站着等公交车', then: function (api) { return finishCh1(api); } }
                  ]
                }
              ];
            }
            return [
              { who: 'her', face: { her: 'smile' }, text: '跟你站在一起等车，好像连梅雨都没那么闷了。' },
              {
                choice: [
                  { text: '等 18:40 晚点的公交车进站', then: function (api) { return finishCh1(api); } },
                  { text: '再看看站台有没有漏掉的地方', then: function () { return []; } }
                ]
              }
            ];
          },
          use: {
            umbrella: function (api, f) {
              if (f.s1_umbDone) return [{ who: 'me', text: '（已经帮她挡好漏水啦。）' }];
              f.s1_umbDone = true;
              f.s1_acts = (f.s1_acts || 0) + 1;
              api.heart('发现雨棚漏水，默默把伞斜着撑在她头顶');
              return [
                { who: 'nar', cg: 'umbrella', text: '你撑开透明雨伞，轻轻举过她头顶——挡住了从生锈接缝滴下来的水线。' },
                { who: 'her', text: '咦……？棚子明明还在上面呀，你干嘛打开伞——' },
                { who: 'nar', text: '她顺着伞沿往上看了一眼，这才注意到锈蚀接缝正在往下渗水。' },
                { who: 'her', text: '……谢谢。可你自己这边不是淋着了吗？', then: function (api) { api.cg(null); } },
                { who: 'me', face: { me: f.gaveScarf ? 'blush' : 'scarf_blush' }, text: '我头顶上没漏，真的！' }
              ];
            },
            hottea: function (api, f) {
              api.take('hottea');
              f.s1_acts = (f.s1_acts || 0) + 1;
              api.heart('雨夜从贩卖机买了热奶茶暖她的手');
              return [
                { who: 'her', face: { her: 'shy' }, text: '哇……是热的！我手刚好冻得有点凉……' },
                { who: 'me', face: { me: f.gaveScarf ? 'blush' : 'scarf_blush' }, text: '你刚才抱着画册没手插兜嘛，拿着暖暖手。' }
              ];
            },
            coldtea: function (api, f) {
              api.take('coldtea');
              f.cold_drink = true;
              f.s1_acts = (f.s1_acts || 0) + 1;
              api.dumb('梅雨大风天从贩卖机买了一罐冰镇汽水给她');
              return [
                { who: 'her', face: { her: 'idle' }, text: '……？这罐子外面全是冰水珠呀。' },
                { who: 'me', sfx: 'laugh', face: { me: f.gaveScarf ? 'blush' : 'scarf_blush' }, text: '呃、哦齁齁齁……因为、因为我觉得喝凉的能提神！' },
                { who: 'her', face: { her: 'smile' }, text: '噗……哪有人雨天给人带冰汽水的啦。不过……谢谢你特意去买。' }
              ];
            },
            scarf: function (api, f) {
              api.take('scarf');
              f.gaveScarf = true;
              f.s1_acts = (f.s1_acts || 0) + 1;
              api.face('me', 'idle');
              api.heart('把自己的浅蓝针织围巾围在她肩上');
              return [
                { who: 'me', text: '雨风有点凉，我的围巾先借你围着。' },
                { who: 'her', face: { her: 'smile' }, text: '好软……上面还有点暖暖的味道。那下一次我洗好带来还给你。' },
                { who: 'me', text: '（"下一次"……！太好了！）' }
              ];
            }
          }
        }
      ]
    },

    /* ========= 第二幕：夏夜与花火 ========= */
    s2_festival: {
      chapter: 'ch2',
      name: '夏夜站台',
      time: '21:10 · 盛夏',
      bg: 'festival',
      tone: 'tone-festival',
      weather: 'fireflies',
      ambience: 'festival',
      bgm: 'festival',
      hint: function (f) {
        if (!f.s2_flowerDone) return '去看看雨棚后面的蓝紫绣球花，也留意一下她脚上的新木屐。';
        return '准备好了就和「小粉」搭话，一起走回夜色里——夏夜的风和烟花很快就要来了。';
      },
      chars: [
        { id: 'me', x: 745, y: 848, h: 395, pose: 'idle' },
        { id: 'her', x: 1035, y: 842, h: 385, pose: 'yukata' }
      ],
      enter: function (api, f) {
        api.take('scarf');
        return [
          { who: 'nar', text: '转眼到了七月盛夏。她穿着深蓝底绣球花纹的浴衣，踩着木屐从花火街口轻轻走回站台。' },
          { who: 'her', face: { her: 'yukata' }, text: '久等啦——这条浴衣就是按照我们上次遇见的绣球花挑的呢。' }
        ];
      },
      hotspots: [
        {
          id: 'hydrangeas', label: '带露水的绣球花丛', rect: [105, 455, 285, 245],
          on: function (api, f) {
            if (f.s2_flowerDone) return [{ who: 'nar', text: '夏夜的绣球花在远方灯火反光下泛着温柔的靛蓝。' }];
            f.s2_flowerDone = true;
            api.give('hydrangea');
            return [{ who: 'me', text: '（好大一朵蓝紫绣球……和她浴衣上的花纹几乎一模一样。可以送给她。）' }];
          }
        },
        {
          id: 'geta', label: '她脚边的新木屐', rect: [960, 790, 150, 68],
          on: function (api, f) {
            if (f.s2_getaDone) return [{ who: 'nar', text: '她坐着晃了晃脚，木屐看着舒服多了。' }];
            f.s2_getaDone = true;
            return [
              { who: 'nar', text: '走近一点才看见，她脚背被新木屐的粉色带子磨得微微发红，她却一直忍着没说。' },
              {
                choice: [
                  {
                    text: '请她先到旁边木长椅坐下歇会儿，自己去多站几步',
                    then: function (api) {
                      api.heart('发现她新木屐磨脚，及时让她坐下休息');
                      return [
                        { who: 'her', face: { her: 'yukata_shy' }, text: '哎……这也被你发现啦。我本来想忍到回家呢。' },
                        { who: 'me', face: { me: 'blush' }, text: '穿着木屐走了一晚上肯定疼呀，歇一歇！' }
                      ];
                    }
                  },
                  {
                    text: '「新鞋都会这样，走习惯就好了。」',
                    then: function (api) {
                      api.dumb('看见木屐磨脚却只说"习惯就好了"');
                      return [
                        { who: 'her', face: { her: 'yukata' }, text: '……嗯，也是呢。' }
                      ];
                    }
                  }
                ]
              }
            ];
          }
        },
        {
          id: 'her', label: '穿浴衣的小粉', rect: [925, 470, 220, 315],
          on: function (api, f) {
            if (f.s2_startedRain) return [{ who: 'nar', text: '准备进入下一幕……' }];
            return [
              { who: 'her', face: { her: 'yukata' }, text: '天边好像起风了……不会又要像上次一样下雨吧？' },
              {
                choice: [
                  {
                    text: '撑开伞，准备一起面对这场夏夜阵雨与花火',
                    then: function (api, f) {
                      f.s2_startedRain = true;
                      return startFestivalSequence(api, f);
                    }
                  },
                  { text: '再四处逛逛（拿绣球花 / 留意她）', then: function () { return []; } }
                ]
              }
            ];
          },
          use: {
            hydrangea: function (api) {
              api.take('hydrangea');
              api.heart('把带露水的绣球花送给穿绣球花浴衣的她');
              return [
                { who: 'her', face: { her: 'yukata_shy' }, text: '呀——跟我浴衣上的花真的好像！好漂亮，我会好好插在瓶子里的。' },
                { who: 'me', face: { me: 'blush' }, text: '我觉得今天这朵最配你了。' }
              ];
            },
            umbrella: function (api) {
              return [{ who: 'me', text: '（现在还没落雨呢，等风吹过来再一起撑吧。）' }];
            }
          }
        }
      ]
    },

    /* ========= 第三幕：末班车前 ========= */
    s3_night: {
      chapter: 'ch3',
      name: '暴雨夜站台',
      time: '20:40 · 深秋',
      bg: 'night',
      tone: 'tone-night',
      weather: 'rain',
      ambience: 'rain',
      bgm: 'sad',
      hint: function (f) {
        var step = f.s3_step || 0;
        if (step < 2) return '她正在气你迟到又淋雨。别光嘴上硬着解释——买热奶茶给她、把伞或长椅让给她吧。';
        return '20:50 的末班车很快就要进站了。点「小粉」或把「透明雨伞」拖给她，决定你的答案。';
      },
      chars: [
        { id: 'me', x: 745, y: 848, h: 395, pose: 'idle' },
        { id: 'her', x: 1035, y: 842, h: 385, pose: 'sad' }
      ],
      enter: function (api, f) {
        if (!api.has('umbrella')) api.give('umbrella');
        if (!f.gaveScarf && !api.has('scarf')) api.give('scarf');
        return [
          { who: 'nar', text: '深秋的夜风卷着冷雨拍打在雨棚顶上。你加班误了车，赶到站台时已经过了约定时间四十分钟。' },
          { who: 'her', face: { her: 'sad' }, text: '……我还以为你今天不会来了呢。电话也没打通。' }
        ];
      },
      hotspots: [
        {
          id: 'vending', label: '夜晚发光的贩卖机', rect: [1540, 425, 230, 330],
          on: function (api, f) {
            if (f.s3_bought) return [{ who: 'me', text: '（热奶茶就在手边了，赶紧递给她暖暖身子吧。）' }];
            api.mini('vending', {}, function (pick) {
              if (!pick) return;
              f.s3_bought = true;
              api.give(pick);
              return [{ who: 'me', text: '（赶紧带过去给小粉。）' }];
            });
          }
        },
        {
          id: 'bench', label: '木长椅', rect: [425, 625, 235, 165],
          on: function (api, f) {
            if (f.s3_bench) return [{ who: 'nar', text: '你们挨着坐在长椅上，肩膀之间隔着半拳距离。' }];
            f.s3_bench = true;
            advanceNightClock(api, f);
            api.heart('深夜陪她安静地坐在木长椅上听雨');
            return [
              { who: 'nar', text: '你什么辩解都没急着说，只是在她旁边的木长椅坐下，留出刚好不被雨斜吹到的位置。' },
              { who: 'her', face: { her: 'idle' }, text: '……坐下吧，站着脚凉。' }
            ];
          }
        },
        {
          id: 'sign', label: '末班车时刻表', rect: [1325, 255, 145, 390],
          on: function (api, f) {
            return [{ who: 'nar', text: '冰冷的站牌上写着：「末班车 20:50」。今晚这班车走后，直到天亮前都不会再有车了。' }];
          }
        },
        {
          id: 'her', label: '低着头的小粉', char: 'her',
          on: function (api, f) {
            var step = f.s3_step || 0;
            if (step < 2) {
              return [
                {
                  prompt: '她还红着眼眶站在雨夜冷风里，你要怎么做？',
                  choice: [
                    {
                      text: '「我真不是故意的，地铁突然延误了半小时我能怎么办嘛！」',
                      then: function (api, f) {
                        api.dumb('她委屈难过时只顾着理直气壮地解释理由');
                        advanceNightClock(api, f);
                        return [
                          { who: 'her', face: { her: 'sad' }, text: '……我知道你忙。我只是觉得冷而已。' },
                          { who: 'me', text: '（越解释她越往后退……得做点真正让她暖和起来的事。）' }
                        ];
                      }
                    },
                    {
                      text: '先去周围想想办法（贩卖机热饮 / 长椅 / 随身物品）',
                      then: function () { return []; }
                    }
                  ]
                }
              ];
            }
            return triggerFinalBus(api, f);
          },
          use: {
            hottea: function (api, f) {
              api.take('hottea');
              api.heart('深秋暴雨夜递上热奶茶暖她的手');
              advanceNightClock(api, f);
              return [
                { who: 'her', face: { her: 'shy' }, text: '……你总是记得我喜欢这个。手一下子暖起来了。' },
                { who: 'me', face: { me: 'blush' }, text: '对不起让你等这么久……以后不会让你一个人在站台吹冷风了。' }
              ];
            },
            coldtea: function (api, f) {
              api.take('coldtea');
              f.cold_drink = true;
              api.dumb('深秋暴雨夜又买了一罐冰汽水');
              advanceNightClock(api, f);
              return [
                { who: 'her', face: { her: 'idle' }, text: '……大秋天暴雨夜里……你又拿了一罐冰汽水？！' },
                { who: 'me', sfx: 'laugh', text: '（坏了，手滑按错蓝灯了……）' }
              ];
            },
            scarf: function (api, f) {
              api.take('scarf');
              f.gaveScarf = true;
              api.face('me', 'idle');
              api.heart('深秋冷风里把围巾紧紧绕在她脖子上');
              advanceNightClock(api, f);
              return [
                { who: 'me', text: '围上这个，刚才风太大了。' },
                { who: 'her', face: { her: 'smile' }, text: '嗯……这次真的不冷了。' }
              ];
            },
            umbrella: function (api, f) {
              if ((f.s3_step || 0) < 2) {
                advanceNightClock(api, f);
                return [
                  { who: 'me', text: '雨越下越大，先把伞拿出来护着风口。' },
                  { who: 'her', face: { her: 'idle' }, text: '……谢谢。' }
                ];
              }
              return triggerFinalBus(api, f);
            }
          }
        }
      ]
    },

    /* ========= 终章：雨停清晨（仅真结局展开） ========= */
    s4_dawn: {
      chapter: 'ch3',
      name: '雨停后的清晨',
      time: '06:10 · 放晴',
      bg: 'dawn',
      tone: 'tone-dawn',
      weather: 'sunbeams',
      ambience: 'shop',
      bgm: 'end',
      hint: '雨停了，点一点小粉，听完最后的话吧。',
      chars: [
        { id: 'me', x: 745, y: 848, h: 395, pose: 'scarf' },
        { id: 'her', x: 1035, y: 842, h: 385, pose: 'smile' }
      ],
      enter: function (api) {
        return [
          { who: 'nar', text: '你们就这样靠着彼此在站台等到天亮。不知什么时候，敲打雨棚的滴答声停了。' },
          { who: 'nar', text: '橘金色的晨光穿过薄雾斜斜地照在积水洼上，空气里全是被雨水洗过的青草与绣球花香。' }
        ];
      },
      hotspots: [
        {
          id: 'her', label: '晨光里的小粉', char: 'her',
          on: function (api) {
            return [
              { who: 'her', face: { her: 'smile' }, text: '你看——雨真的停了。' },
              { who: 'me', face: { me: 'scarf_blush' }, text: '幸好我昨晚带了伞……而且，幸好我留下来了。' },
              { who: 'her', text: '以后不管再下几场雨，只要你还在我旁边，我就一点都不怕等车了。' },
              { who: 'nar', cg: 'te', text: '在天亮后的站台前，两只奶蛙并肩迈出第一步——这一次，不用各自打伞了。', then: function (api) { api.finish('te'); } }
            ];
          }
        }
      ]
    }
  };

  /* ---------------- 剧情辅助流程 ---------------- */
  function finishCh1(api) {
    return [
      { who: 'nar', sfx: 'bus', text: '远处的公车灯划破了雨幕，稳稳停在站牌旁。' },
      { who: 'her', face: { her: 'shy' }, text: '我的车到啦……下周夏祭花火大会，结束后我也还是坐这班车回去。' },
      { who: 'me', text: '那我下周还在这个站台等你！' },
      { who: 'her', face: { her: 'smile' }, text: '好，一言为定。', then: function (api) { api.chapter('ch2'); } }
    ];
  }

  function startFestivalSequence(api, f) {
    api.setBg('night', 'tone-night');
    api.fx('setWeather', 'rain');
    return [
      { who: 'nar', text: '夏夜的阵雨说来就来。远方的灯火刚暗下去，大滴大滴的雨点就敲在了树叶上。' },
      { who: 'me', text: '（快撑起透明雨伞护住她！）', then: function (api) {
        api.mini('umbrella_hold', {}, function (res) {
          var beats = [];
          if (res.dry >= 70 && res.tilted) {
            api.heart('夏夜阵雨中把伞偏向她，淋湿了自己半边肩膀');
            beats.push({ who: 'her', face: { her: 'yukata_shy' }, text: '哎……你的左肩都湿透了！笨蛋，伞明明可以往中间移一点的呀……' });
          } else {
            api.dumb('阵雨来的时候没太注意把伞往她那边倾斜');
            beats.push({ who: 'her', face: { her: 'yukata' }, text: '风好大呀，差点就被雨吹到了。' });
          }
          beats.push({ who: 'nar', text: '几分钟后阵雨忽然收住了脚，天边轰然亮起第一朵金色花火！', then: function (api) {
            api.setBg('festival', 'tone-festival');
            api.fx('setWeather', 'fireflies');
            api.mini('fireworks_listen', {}, function (fw) {
              var out = [];
              if (fw.gagged >= 2) {
                f.gag_laugh = true;
                out.push({ who: 'me', sfx: 'laugh', face: { me: 'blush' }, text: '啊？！你说啥？！这烟花炸得我耳膜都要飞啦——哦齁齁齁！' });
                out.push({ who: 'her', face: { her: 'yukata_shy' }, text: '噗哈哈哈！算了算了，跟你说悄悄话根本白费！' });
              }
              if (fw.heard >= 2) {
                api.heart('在花火轰鸣的间隙认真听清了她的心里话');
                out.push({ who: 'nar', cg: 'festival', text: '漫天绚丽的花火映亮了站台。你们并肩站着，每一句轻声的话都稳稳落进了彼此心里。' });
              } else if (fw.gagged < 2) {
                api.dumb('花火太吵时没能听清她低声说的话');
                out.push({ who: 'her', face: { her: 'yukata' }, text: '……没事，下次再慢慢跟你说。' });
              }
              out.push({ who: 'nar', text: '夏夜过去，很快到了深秋。一场约好的夜晚，却偏偏遇上了倾盆暴雨。', then: function (api) {
                api.cg(null);
                api.chapter('ch3');
              } });
              return out;
            });
          } });
          return beats;
        });
      } }
    ];
  }

  function advanceNightClock(api, f) {
    f.s3_step = (f.s3_step || 0) + 1;
    var times = ['20:40 · 深秋', '20:44 · 深秋', '20:47 · 深秋', '20:50 · 末班车'];
    api.time(times[Math.min(times.length - 1, f.s3_step)]);
  }

  function triggerFinalBus(api, f) {
    return [
      { who: 'nar', sfx: 'bus', text: '两道刺眼的车灯穿过暴雨。20:50 的末班车缓缓停在了积水洼前，车门发出泄气的轻响。' },
      { who: 'her', face: { her: 'idle' }, text: '……末班车到了。你不坐这班车回去吗？' },
      {
        prompt: '雨还在下。末班车的车门只开三十秒。',
        choice: [
          {
            text: '收起伞留下来：「我不坐了，陪你等到雨停再一起走。」',
            then: function (api, f) {
              api.heart('放弃末班车，选择在雨夜陪她等到天亮');
              if (f.cold_drink && f.gag_laugh) {
                return [
                  { who: 'her', face: { her: 'yukata_shy' }, text: '你这个人从夏天到秋天就没正常过……连买水都要按成冰的。' },
                  { who: 'me', sfx: 'laugh', face: { me: 'blush' }, text: '哦齁齁齁！但是能让你笑出来不就值了吗！' },
                  { who: 'nar', text: '两只离谱又温柔的奶蛙，在绣球花站台下又吵又笑地等到了雨停。', then: function (api) { api.finish('gag'); } }
                ];
              }
              if (api.S.dumb === 0 && api.S.heart >= 5) {
                return [
                  { who: 'her', face: { her: 'smile' }, text: '……笨蛋。这把伞，我们好像从夏天撑到了现在呢。' },
                  { who: 'nar', text: '车灯渐渐远去，可雨棚下却一点都不冷。你们靠在一起，安静地等着天亮。', then: function (api) { api.go('s4_dawn'); } }
                ];
              }
              if (api.S.dumb <= 2 && api.S.heart >= 3) {
                return [
                  { who: 'her', face: { her: 'shy' }, text: '真是拿你没办法……那这只长椅，今天也让给我一半吧。' },
                  { who: 'nar', text: '贩卖机的暖光映在积水里。有些笨拙没关系，她全都懂。', then: function (api) { api.finish('he'); } }
                ];
              }
              return [
                { who: 'her', face: { her: 'idle' }, text: '嗯……谢谢你送我回去。其实你也不用勉强自己的。' },
                { who: 'nar', text: '后来雨变小了些，你们各自撑起自己的伞，沿着熟悉的街角并肩走着，却始终隔着一步的距离。', then: function (api) { api.finish('ne'); } }
              ];
            }
          },
          {
            text: '点点头准备上车：「嗯，那我先回去了，你路上小心。」',
            then: function (api) {
              api.dumb('在20:50末班车前松开了手，独自离开');
              return [
                { who: 'her', face: { her: 'sad' }, text: '……嗯。再见。' },
                { who: 'nar', sfx: 'bus', text: '车门关上。你透过起雾的车窗回头看了一眼——她孤零零地站在雨棚下，雨比刚才更大了。', then: function (api) { api.finish('be'); } }
              ];
            }
          }
        ]
      }
    ];
  }

  GAME.register({
    chapters: CHAPTERS,
    endings: ENDINGS,
    cgs: CGS,
    items: ITEMS,
    scenes: SCENES
  });
})();
