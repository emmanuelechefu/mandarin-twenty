// Per theme: a countable object with its classifier and a fitting description,
// followed by three compatible actions. Each entry is Hanzi | Pinyin | English.
// The English verbs are in the base form. Templates below supply tense and person.
const topics = [
  [
    "张|zhāng|",
    "天气图|tiānqì tú|weather map|weather maps",
    "清楚|qīngchu|clear",
    "看|kàn|check",
    "天气预报|tiānqì yùbào|the weather forecast",
    "记录|jìlù|record",
    "气温|qìwēn|the temperature",
    "观察|guānchá|observe",
    "云|yún|the clouds",
  ],
  [
    "个|ge|",
    "苹果|píngguǒ|apple|apples",
    "甜|tián|sweet",
    "喝|hē|drink",
    "茶|chá|tea",
    "吃|chī|eat",
    "饺子|jiǎozi|dumplings",
    "煮|zhǔ|cook",
    "面条|miàntiáo|noodles",
  ],
  [
    "个|ge|",
    "行李箱|xínglixiāng|suitcase|suitcases",
    "重|zhòng|heavy",
    "参观|cānguān|visit",
    "博物馆|bówùguǎn|the museum",
    "预订|yùdìng|book",
    "酒店|jiǔdiàn|a hotel",
    "游览|yóulǎn|tour",
    "古城|gǔchéng|the old town",
  ],
  [
    "本|běn|",
    "词典|cídiǎn|dictionary|dictionaries",
    "厚|hòu|thick",
    "练习|liànxí|practise",
    "发音|fāyīn|pronunciation",
    "翻译|fānyì|translate",
    "句子|jùzi|sentences",
    "回答|huídá|answer",
    "问题|wèntí|questions",
  ],
  [
    "个|ge|",
    "钱包|qiánbāo|wallet|wallets",
    "大|dà|big",
    "比较|bǐjiào|compare",
    "价格|jiàgé|prices",
    "检查|jiǎnchá|check",
    "账单|zhàngdān|the bill",
    "试穿|shìchuān|try on",
    "外套|wàitào|a coat",
  ],
  [
    "张|zhāng|",
    "车票|chēpiào|ticket|tickets",
    "贵|guì|expensive",
    "坐|zuò|take",
    "地铁|dìtiě|the underground",
    "骑|qí|ride",
    "自行车|zìxíngchē|a bicycle",
    "买|mǎi|buy",
    "车票|chēpiào|tickets",
  ],
  [
    "把|bǎ|",
    "吉他|jítā|guitar|guitars",
    "贵|guì|expensive",
    "看|kàn|watch",
    "电影|diànyǐng|a film",
    "听|tīng|listen to",
    "音乐|yīnyuè|music",
    "弹|tán|play",
    "吉他|jítā|the guitar",
  ],
  [
    "个|ge|",
    "篮球|lánqiú|basketball|basketballs",
    "大|dà|big",
    "踢|tī|play",
    "足球|zúqiú|football",
    "打|dǎ|play",
    "篮球|lánqiú|basketball",
    "看|kàn|watch",
    "比赛|bǐsài|the match",
  ],
  [
    "张|zhāng|",
    "全家福|quánjiāfú|family photo|family photos",
    "清楚|qīngchu|clear",
    "看望|kànwàng|visit",
    "奶奶|nǎinai|Grandma",
    "照顾|zhàogù|look after",
    "孩子|háizi|the children",
    "联系|liánxì|contact",
    "家人|jiārén|the family",
  ],
  [
    "本|běn|",
    "小说|xiǎoshuō|novel|novels",
    "厚|hòu|thick",
    "读|dú|read",
    "小说|xiǎoshuō|novels",
    "练习|liànxí|practise",
    "书法|shūfǎ|calligraphy",
    "看|kàn|read",
    "漫画|mànhuà|comics",
  ],
  [
    "本|běn|",
    "课本|kèběn|textbook|textbooks",
    "厚|hòu|thick",
    "写|xiě|write",
    "报告|bàogào|a report",
    "做|zuò|do",
    "作业|zuòyè|homework",
    "提交|tíjiāo|submit",
    "文件|wénjiàn|the documents",
  ],
  [
    "份|fèn|",
    "计划书|jìhuàshū|written plan|written plans",
    "详细|xiángxì|detailed",
    "制定|zhìdìng|make",
    "计划|jìhuà|plans",
    "设定|shèdìng|set",
    "目标|mùbiāo|goals",
    "寻找|xúnzhǎo|look for",
    "机会|jīhuì|opportunities",
  ],
  [
    "份|fèn|",
    "报纸|bàozhǐ|newspaper|newspapers",
    "厚|hòu|thick",
    "看|kàn|watch",
    "新闻|xīnwén|the news",
    "研究|yánjiū|study",
    "经济|jīngjì|the economy",
    "讨论|tǎolùn|discuss",
    "选举|xuǎnjǔ|the election",
  ],
  [
    "副|fù|",
    "眼镜|yǎnjìng|pair of glasses|pairs of glasses",
    "贵|guì|expensive",
    "选|xuǎn|choose",
    "颜色|yánsè|colours",
    "染|rǎn|dye",
    "头发|tóufa|hair",
    "搭配|dāpèi|match",
    "衣服|yīfu|clothes",
  ],
  [
    "张|zhāng|",
    "时间表|shíjiānbiǎo|timetable|timetables",
    "详细|xiángxì|detailed",
    "安排|ānpái|schedule",
    "会议|huìyì|meetings",
    "查看|chákàn|check",
    "日历|rìlì|the calendar",
    "调整|tiáozhěng|adjust",
    "时间表|shíjiānbiǎo|the timetable",
  ],
  [
    "把|bǎ|",
    "尺子|chǐzi|ruler|rulers",
    "长|cháng|long",
    "测量|cèliáng|measure",
    "长度|chángdù|the length",
    "计算|jìsuàn|calculate",
    "面积|miànjī|the area",
    "估计|gūjì|estimate",
    "距离|jùlí|the distance",
  ],
  [
    "件|jiàn|",
    "毛衣|máoyī|jumper|jumpers",
    "厚|hòu|thick",
    "洗|xǐ|wash",
    "衣服|yīfu|clothes",
    "打扫|dǎsǎo|clean",
    "房间|fángjiān|the room",
    "收拾|shōushi|tidy",
    "厨房|chúfáng|the kitchen",
  ],
  [
    "份|fèn|",
    "病历|bìnglì|medical record|medical records",
    "详细|xiángxì|detailed",
    "测量|cèliáng|measure",
    "血压|xuèyā|blood pressure",
    "看|kàn|see",
    "医生|yīshēng|a doctor",
    "检查|jiǎnchá|check",
    "视力|shìlì|eyesight",
  ],
  [
    "张|zhāng|",
    "疏散图|shūsàntú|evacuation map|evacuation maps",
    "清楚|qīngchu|clear",
    "检查|jiǎnchá|check",
    "安全出口|ānquán chūkǒu|the emergency exit",
    "参观|cānguān|visit",
    "消防队|xiāofángduì|the fire brigade",
    "学习|xuéxí|study",
    "急救知识|jíjiù zhīshi|first aid",
  ],
  [
    "张|zhāng|",
    "身份证|shēnfènzhèng|ID card|ID cards",
    "新|xīn|new",
    "写|xiě|write",
    "名字|míngzi|names",
    "介绍|jièshào|introduce",
    "新朋友|xīn péngyou|new friends",
    "确认|quèrèn|confirm",
    "身份|shēnfèn|identity",
  ],
  [
    "本|běn|",
    "日记本|rìjìběn|diary|diaries",
    "厚|hòu|thick",
    "表达|biǎodá|express",
    "感受|gǎnshòu|feelings",
    "分享|fēnxiǎng|share",
    "想法|xiǎngfǎ|ideas",
    "记录|jìlù|record",
    "梦|mèng|dreams",
  ],
  [
    "个|ge|",
    "箱子|xiāngzi|box|boxes",
    "重|zhòng|heavy",
    "搬|bān|move",
    "箱子|xiāngzi|boxes",
    "拉|lā|pull",
    "绳子|shéngzi|the rope",
    "拿|ná|pick up",
    "剪刀|jiǎndāo|the scissors",
  ],
  [
    "个|ge|",
    "包裹|bāoguǒ|parcel|parcels",
    "重|zhòng|heavy",
    "寄|jì|send",
    "包裹|bāoguǒ|a parcel",
    "送|sòng|give",
    "礼物|lǐwù|gifts",
    "收|shōu|collect",
    "信|xìn|the post",
  ],
  [
    "件|jiàn|",
    "工具|gōngjù|tool|tools",
    "重|zhòng|heavy",
    "使用|shǐyòng|use",
    "工具|gōngjù|tools",
    "整理|zhěnglǐ|organise",
    "材料|cáiliào|the materials",
    "检查|jiǎnchá|check",
    "设备|shèbèi|the equipment",
  ],
  [
    "张|zhāng|",
    "变化图|biànhuàtú|chart of changes|charts of changes",
    "清楚|qīngchu|clear",
    "分析|fēnxī|analyse",
    "结果|jiéguǒ|the results",
    "记录|jìlù|record",
    "变化|biànhuà|changes",
    "观察|guānchá|observe",
    "反应|fǎnyìng|the reaction",
  ],
  [
    "张|zhāng|",
    "地图|dìtú|map|maps",
    "详细|xiángxì|detailed",
    "寻找|xúnzhǎo|look for",
    "线索|xiànsuǒ|clues",
    "检查|jiǎnchá|check",
    "名单|míngdān|the list",
    "查看|chákàn|consult",
    "地图|dìtú|the map",
  ],
  [
    "份|fèn|",
    "协议|xiéyì|agreement|agreements",
    "详细|xiángxì|detailed",
    "讨论|tǎolùn|discuss",
    "建议|jiànyì|the proposal",
    "交换|jiāohuàn|exchange",
    "意见|yìjiàn|opinions",
    "说明|shuōmíng|explain",
    "理由|lǐyóu|the reasons",
  ],
].map((row) => row.map((s) => s.split("|")));

// Spaces mark Mandarin tile boundaries. Capital letters are whole-word
// slots. Restore punctuation for speech and review.
const frames = [
  [
    [2, "我 V O", "I v o"],
    [3, "这 是 一 M N", "This is a N"],
    [4, "这 M N 很 A", "This N is A"],
    [2, "我们 W P", "We w p"],
    [3, "那 是 一 M N", "That is a N"],
    [2, "他们 X Q", "They x q"],
  ],
  [
    [14, "这 是 我 的 N", "This is my N"],
    [18, "我 有 三 M N", "I have three Ns"],
    [20, "那 M N 是 你 的 吗？", "Is that N yours?"],
    [19, "我们 有 两 M N", "We have two Ns"],
    [14, "那 是 他 的 N", "That is his N"],
    [20, "这 M N 是 我 的", "This N is mine"],
  ],
  [
    [31, "我 不 V O", "I do not v o"],
    [36, "我们 没 W P", "We did not w p"],
    [34, "我 没有 N", "I do not have a N"],
    [33, "这 不是 我 的 N", "This is not my N"],
    [38, "我 不再 X Q", "I no longer x q"],
    [32, "那 M N 不 A", "That N is not A"],
  ],
  [
    [47, "你 V O 吗？", "Do you v o?"],
    [48, "你 想 不 想 W P？", "Do you want to w p?"],
    [58, "你 什么时候 X Q？", "When do you x q?"],
    [50, "你 有没有 N？", "Do you have a N?"],
    [54, "谁 想 V O？", "Who wants to v o?"],
    [59, "你 为什么 W P？", "Why do you w p?"],
  ],
  [
    [73, "我 今天 V O", "I will v o today"],
    [78, "我 跟 朋友 一起 W P", "I w p with friends"],
    [73, "我们 明天 X Q", "We will x q tomorrow"],
    [74, "下午， 我们 V O", "In the afternoon we v o"],
    [78, "我们 跟 老师 一起 X Q", "We x q with the teacher"],
    [73, "我 晚上 W P", "I w p in the evening"],
  ],
  [
    [94, "我 想 V O", "I want to v o"],
    [98, "你 可以 W P", "You may w p"],
    [102, "我 需要 X Q", "I need to x q"],
    [107, "我们 打算 V O", "We plan to v o"],
    [99, "你 应该 W P", "You should w p"],
    [108, "我 决定 X Q", "I decided to x q"],
  ],
  [
    [121, "我 正在 V O", "I am vg o"],
    [126, "我 W 过 P", "I have wp p before"],
    [133, "我 还 没 X Q", "I have not xp q yet"],
    [123, "我 V 了 O", "I vp o"],
    [158, "你 X 过 Q 吗？", "Have you ever xp q?"],
    [135, "我们 还 在 W P", "We are still wg p"],
  ],
  [
    [159, "这 M N 非常 A", "This N is very A"],
    [172, "这 M N 比 那 M A", "This N is Aer than that one"],
    [165, "这 M N 太 A 了！", "This N is too A!"],
    [170, "那 M N 更 A", "That N is Aer"],
    [166, "这 M N 不够 A", "This N is not A enough"],
    [178, "这 M N 跟 那 M 一样 A", "This N is as A as that one"],
  ],
  [
    [187, "请 V O", "Please v o"],
    [188, "别 忘了 W P", "Do not forget to w p"],
    [194, "我们 一起 X Q 吧", "Let’s x q together"],
    [201, "要不要 一起 V O？", "Shall we v o together?"],
    [197, "麻烦 你 W P", "Please w p for me"],
    [198, "能不能 帮 我 X Q？", "Could you help me x q?"],
  ],
  [
    [214, "我 找 到 了 那 M N", "I found that N"],
    [216, "我 看 见 了 你 的 N", "I saw your N"],
    [227, "我 找 不 到 我 的 N", "I cannot find my N"],
    [213, "我 放 好 了 这 M N", "I put this N away"],
    [214, "我们 没 找 到 那 M N", "We did not find that N"],
    [226, "你 看 得 见 这 M N 吗？", "Can you see this N?"],
  ],
  [
    [241, "他 拿 着 N 走 进来 了", "He walked in carrying a N"],
    [242, "她 拿 着 N 走 出去 了", "She walked out carrying a N"],
    [245, "他 带 着 N 回来 了", "He came back with a N"],
    [246, "请 拿 着 N 走 过来", "Please walk over here with a N"],
    [245, "她 带 着 N 回去 了", "She went back with a N"],
    [
      251,
      "他 拿 着 N 走 进 房间 来 了",
      "He walked into the room towards me carrying a N",
    ],
  ],
  [
    [257, "我 想 V O， 但是 没有 时间", "I want to v o but I have no time"],
    [261, "如果 有 时间， 我 就 W P", "If I have time I will w p"],
    [259, "我 没 X Q， 因为 太 忙 了", "I did not x q because I was too busy"],
    [
      260,
      "虽然 很 忙， 但是 我 还是 想 V O",
      "Although I am busy I still want to v o",
    ],
    [
      258,
      "因为 没有 时间， 所以 我 没 W P",
      "Because I had no time I did not w p",
    ],
    [263, "要么 今天 X Q， 要么 明天 X Q", "Either x q today or x q tomorrow"],
  ],
  [
    [267, "V O 之前， 我 先 休息 一下", "Before vg o I take a short break"],
    [268, "W P 以后， 我 就 回家", "After wg p I go home"],
    [269, "我 X Q 的 时候， 他 在 工作", "While I was xg q he was working"],
    [270, "我 一 到家 就 V O", "As soon as I get home I v o"],
    [274, "等 你 回来， 我们 再 W P", "When you come back we will w p"],
    [
      277,
      "我 刚 开始 X Q， 他 就 来 了",
      "I had just started xg q when he arrived",
    ],
  ],
  [
    [283, "这 是 我 要 的 N", "This is the N I want"],
    [284, "那 是 我 昨天 找到 的 N", "That is the N I found yesterday"],
    [283, "这 是 你 带来 的 N 吗？", "Is this the N you brought?"],
    [282, "拿 着 N 的 人 是 我 朋友", "The person holding a N is my friend"],
    [288, "V O 的 人 很 多", "Many people v o"],
    [284, "这 是 他 刚才 拿走 的 N", "This is the N he just took away"],
  ],
  [
    [292, "我 把 N 放 在 桌子 上 了", "I put the N on the table"],
    [296, "我 的 N 被 他 拿走 了", "My N was taken away by him"],
    [299, "我 是 昨天 V O 的", "It was yesterday that I vp o"],
    [293, "请 把 N 还给 我", "Please return the N to me"],
    [297, "那 M N 被 拿走 了", "That N was taken away"],
    [294, "我 没 把 N 收好", "I did not put the N away properly"],
  ],
  [
    [306, "我们 都 想 V O", "We all want to v o"],
    [307, "我 也 想 W P", "I also want to w p"],
    [308, "我 只 想 X Q", "I only want to x q"],
    [312, "我 还 想 V O", "I still want to v o"],
    [327, "我 一定 会 W P", "I will definitely w p"],
    [332, "难道 你 不 想 X Q 吗？", "Don’t you want to x q?"],
  ],
  [
    [355, "只要 有 时间， 我 就 V O", "Whenever I have time I v o"],
    [356, "只有 周末， 我 才 W P", "I only w p at weekends"],
    [341, "即使 很 忙， 我 也 要 X Q", "Even if I am busy I will x q"],
    [358, "不管 多 忙， 我 都 会 V O", "No matter how busy I am I will v o"],
    [359, "万一 没有 时间 W P， 怎么办？", "What if we have no time to w p?"],
    [
      352,
      "既然 你 来 了， 就 一起 X Q 吧",
      "Since you are here let’s x q together",
    ],
  ],
  [
    [367, "我 觉得 这 M N 很 A", "I think this N is A"],
    [373, "我 听说 你 想 V O", "I heard you want to v o"],
    [370, "我 以为 你 在 W P", "I thought you were wg p"],
    [378, "我 想 知道 你 为什么 X Q", "I want to know why you x q"],
    [386, "我 希望 你 能 V O", "I hope you can v o"],
    [374, "我 记得 他 W 过 P", "I remember that he wp p before"],
  ],
  [
    [389, "你 想 V O 吗？", "Do you want to v o?"],
    [391, "我 还 在 W P 呢", "I am still wg p"],
    [392, "他 应该 在 X Q 吧？", "He is probably xg q right?"],
    [390, "你 的 N 呢？", "What about your N?"],
    [396, "我 只是 想 V O 而已", "I just want to v o"],
    [398, "这 M N 是 谁 的 来着？", "Whose N is this again?"],
  ],
  [
    [400, "我 的 意思 是， 我们 可以 V O", "I mean we can v o"],
    [401, "你 的 意思 是 你 想 W P？", "Do you mean you want to w p?"],
    [407, "说实话， 我 不 想 X Q", "To be honest I do not want to x q"],
    [414, "对了， 你 想 V O 吗？", "By the way do you want to v o?"],
    [416, "问题 是 我 没有 时间 W P", "The problem is I have no time to w p"],
    [420, "你 不 觉得 这 M N 太 A 了 吗？", "Don’t you think this N is too A?"],
  ],
];

const framePinyin = Object.fromEntries(
  `我:wǒ 这:zhè 是:shì 很:hěn 我们:wǒmen 那:nà 他们:tāmen 的:de 有:yǒu 三:sān 你:nǐ 吗:ma 两:liǎng 他:tā 不:bù 没:méi 没有:méiyǒu 不是:búshì 不再:búzài 想:xiǎng 什么时候:shénme_shíhou 有没有:yǒu_méi_yǒu 谁:shéi 为什么:wèishénme 今天:jīntiān 跟:gēn 朋友:péngyou 一起:yìqǐ 明天:míngtiān 下午:xiàwǔ 老师:lǎoshī 晚上:wǎnshang 可以:kěyǐ 需要:xūyào 打算:dǎsuàn 应该:yīnggāi 决定:juédìng 正在:zhèngzài 过:guo 还:hái 了:le 在:zài 非常:fēicháng 比:bǐ 太:tài 更:gèng 不够:búgòu 一样:yíyàng 请:qǐng 别:bié 吧:ba 要不要:yào_bu_yào 麻烦:máfan 能不能:néng_bu_néng 帮:bāng 找:zhǎo 到:dào 看:kàn 见:jiàn 放:fàng 好:hǎo 得:de 拿:ná 着:zhe 走:zǒu 进来:jìnlái 她:tā 出去:chūqù 带:dài 回来:huílái 过来:guòlái 回去:huíqù 进:jìn 房间:fángjiān 来:lái 但是:dànshì 时间:shíjiān 如果:rúguǒ 就:jiù 因为:yīnwèi 忙:máng 虽然:suīrán 还是:háishi 所以:suǒyǐ 要么:yàome 之前:zhīqián 先:xiān 洗手:xǐshǒu 以后:yǐhòu 回家:huíjiā 时候:shíhou 工作:gōngzuò 一:yí 到家:dàojiā 等:děng 再:zài 刚:gāng 开始:kāishǐ 要:yào 昨天:zuótiān 找到:zhǎodào 带来:dàilái 人:rén 多:duō 刚才:gāngcái 拿走:názǒu 把:bǎ 桌子:zhuōzi 上:shang 被:bèi 还给:huángěi 收好:shōuhǎo 都:dōu 也:yě 只:zhǐ 一定:yídìng 会:huì 难道:nándào 只要:zhǐyào 只有:zhǐyǒu 才:cái 即使:jíshǐ 不管:bùguǎn 万一:wànyī 怎么办:zěnmebàn 既然:jìrán 觉得:juéde 听说:tīngshuō 以为:yǐwéi 知道:zhīdào 希望:xīwàng 能:néng 记得:jìde 呢:ne 只是:zhǐshì 而已:éryǐ 来着:láizhe 意思:yìsi 说实话:shuō_shíhuà 对了:duì_le 问题:wèntí`
    .split(" ")
    .map((s) => s.replaceAll("_", " ").split(":")),
);
const curriculum = STAGES.flatMap((stage) => stage.patterns);
Object.assign(framePinyin, {
  周末: "zhōumò",
  忘了: "wàngle",
  休息: "xiūxi",
  一下: "yíxià",
});
const irregular = {
  drink: ["drank", "drunk"],
  eat: ["ate", "eaten"],
  take: ["took", "taken"],
  ride: ["rode", "ridden"],
  buy: ["bought"],
  write: ["wrote", "written"],
  do: ["did", "done"],
  submit: ["submitted"],
  make: ["made"],
  set: ["set"],
  choose: ["chose", "chosen"],
  see: ["saw", "seen"],
  send: ["sent"],
  give: ["gave", "given"],
  read: ["read"],
};
function verbForms(phrase) {
  const [v, ...rest] = phrase.split(" ");
  const complete = (word) => [word, ...rest].join(" ");
  const past =
    irregular[v]?.[0] ||
    (v.endsWith("e")
      ? v + "d"
      : /[^aeiou]y$/.test(v)
        ? v.slice(0, -1) + "ied"
        : v + "ed");
  const stem =
    { see: "see", dye: "dye", submit: "submitt", set: "sett" }[v] ||
    v.replace(/e$/, "");
  return [
    phrase,
    complete(past),
    complete(irregular[v]?.[1] || past),
    complete(stem + "ing"),
  ];
}
function themedSentences(lesson, topic, rotation = 0) {
  const bank = topics[topic],
    offset = (rotation % 3) * 2;
  const [M, N, A] = bank;
  const terms = [...bank.slice(3 + offset), ...bank.slice(3, 3 + offset)];
  const slots = Object.fromEntries(
    [..."MNAVOWPXQ"].map((name, i) => [name, [M, N, A, ...terms][i]]),
  );
  const english = {
    N: N[2],
    Ns: N[3],
    A: A[2],
    Aer: {
      clear: "clearer",
      sweet: "sweeter",
      heavy: "heavier",
      thick: "thicker",
      big: "bigger",
      expensive: "more expensive",
      detailed: "more detailed",
      long: "longer",
      new: "newer",
    }[A[2]],
  };
  for (const key of ["V", "W", "X"]) {
    const k = key.toLowerCase();
    const [base, past, perfect, continuous] = verbForms(slots[key][2]);
    english[k] = base;
    english[k + "p"] = lesson === 6 && key !== "V" ? perfect : past;
    english[k + "g"] = continuous;
  }
  for (const key of ["O", "P", "Q"]) english[key.toLowerCase()] = slots[key][2];
  return frames[lesson].map(([id, formula, gloss]) => {
    const z = [],
      p = [];
    let hz = "";
    const pieces = formula.split(" ");
    for (const [idx, piece] of pieces.entries()) {
      const word = piece.replace(/[，！？]/g, ""),
        sign = piece.slice(word.length);
      const text = slots[word]?.[0] ?? word;
      let reading = slots[word]?.[1] ?? framePinyin[word];
      if (word === "一" && pieces[idx + 1] === "M")
        reading = ["个", "份", "件", "副"].includes(M[0]) ? "yí" : "yì";
      if (word === "不" && [48, 227].includes(id)) reading = "bu";
      else if (word === "不") {
        const following =
          slots[pieces[idx + 1]?.replace(/[，！？]/g, "")]?.[1] || "";
        const tone = following
          .normalize("NFD")
          .match(/[\u0300\u0301\u0304\u030c]/u);
        if (tone?.[0] === "\u0300") reading = "bú";
      }
      z.push(text);
      hz += text + sign;
      p.push(reading + (sign === "，" ? "," : ""));
    }
    if (!/[？！]$/.test(hz)) hz += "。";
    let en = gloss
      .replace(/\b(?:Ns?|Aer|A|[vwx][pg]?|[opq])\b/g, (k) => english[k])
      .replace(/\ba (apple|ID card|agreement|evacuation map)\b/g, "an $1")
      .replace(
        /^(To be honest|By the way|If I have time|Although I am busy|Since you are here|Even if I am busy|No matter how busy I am|Whenever I have time|When you come back|As soon as I get home|In the afternoon|Because I had no time) /,
        "$1, ",
      )
      .replace(/^((?:Before|After) .+?) I /, "$1, I ")
      .replace(/^(While I was .+?) he /, "$1, he ")
      .replace(" right?", ", right?");
    if (!/[?!]$/.test(en)) en += ".";
    const py =
      p.join(" ").replace(/^./, (c) => c.toUpperCase()) +
      { "。": ".", "？": "?", "！": "!" }[hz.at(-1)];
    return { hz, py, en, z, e: englishTiles(en), pattern: curriculum[id - 1] };
  });
}
function englishTiles(s) {
  return s
    .replace(/[.,!?;:“”"]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}
// Reference exercises keep the curriculum’s original Mandarin and English paired.
const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("zh", { granularity: "word" })
    : null;
function sourceExample(pattern) {
  const [hz, py, en] = [pattern.hz, pattern.py, pattern.en].map((s) =>
    s.split(" / ")[0].trim(),
  );
  let z = segmenter
    ? Array.from(segmenter.segment(hz))
        .filter((x) => x.isWordLike)
        .map((x) => x.segment)
    : [];
  if (z.length < 2) z = Array.from(hz.replace(/[，。？！、：；…“”\s]/gu, ""));
  return { hz, py, en, z, e: englishTiles(en), pattern };
}
