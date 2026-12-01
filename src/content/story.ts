import { ACT_TITLES, LINEAGES, REALM_NAMES, SUPREME_LAWS, TRUE_SPIRITS, getRootById } from './lineages';
import { SECONDARY_METHODS } from './methods';
import type { ActNumber, LineageId, RunState } from '../core/types';

export interface ActPrologue {
  act: ActNumber;
  scrollTag: string;
  couplet: string;
  lore: string;
}

/** 10 卷平行长卷与隐藏第四幕 · 水墨开卷判词（轻量 2 句，零阻塞） */
export const ACT_PROLOGUES: Record<ActNumber, ActPrologue> = {
  1: {
    act: 1,
    scrollTag: '人界平行卷·甲',
    couplet: '七玄寒山藏残瓶，血禁深处筑道基。',
    lore: '越国七派十年一度的血色禁地已开，灵药与杀机并生。唯有凭一口凡心韧性熬过九霄筑基雷劫，方算真正踏入仙途。',
  },
  2: {
    act: 2,
    scrollTag: '人界平行卷·乙',
    couplet: '星海千岛风波恶，虚天内殿鼎影寒。',
    lore: '乱星海妖风骤起，逆星盟与星宫暗流涌动。百年一开的虚天殿即将现世，正魔元婴老怪齐聚一堂，谁能笑到最后？',
  },
  3: {
    act: 3,
    scrollTag: '人界平行卷·丙',
    couplet: '坠魔谷裂古魔出，昆吾山崩破界去。',
    lore: '大晋皇朝暗潮汹涌，坠魔谷空间裂缝隐隐震颤。人界灵气渐竭，唯斩断古魔牵绊、硬闯空间节点，方可飞升灵界！',
  },
  4: {
    act: 4,
    scrollTag: '灵界平行卷·甲',
    couplet: '飞仙台下青冥阔，天渊城外万族烽。',
    lore: '初登灵界风元大陆，异族强敌环伺。天渊城青冥卫的战鼓已鸣，广寒界与地渊秘藏正待飞升修士以血开路。',
  },
  5: {
    act: 5,
    scrollTag: '灵界平行卷·乙',
    couplet: '魔劫漫天血月悬，圣岛孤舟镇太古。',
    lore: '三界大魔劫提前降临，魔界始祖携无边煞云压境。苦灵岛与雷鸣圣岛退无可退，唯有借真灵血脉逆斩圣祖法相！',
  },
  6: {
    act: 6,
    scrollTag: '灵界平行卷·丙',
    couplet: '摩诃雷海照大乘，螟母巢深问飞升。',
    lore: '纵横灵界数千载，终抵大乘之巅。摩诃雷海尽头便是真仙界接引光柱，斩尽太古凶虫与飞升天劫，白日飞升就在今日！',
  },
  7: {
    act: 7,
    scrollTag: '仙界平行卷·甲',
    couplet: '北寒霜雪锁烛龙，冥寒府内争道果。',
    lore: '初入北寒仙域，掌天瓶灵光再醒，仙窍煞气却如影随形。烛龙道与北寒仙宫步步紧逼，稍有不慎便会沦为棋子。',
  },
  8: {
    act: 8,
    scrollTag: '仙界平行卷·乙',
    couplet: '灰界阴风吹积鳞，真言遗塔岁月沉。',
    lore: '流落灰界积鳞空境，九幽煞潮与天庭追兵接踵而至。唯有在真言门遗迹与洗煞池中斩灭恶尸，方可直面大罗天威。',
  },
  9: {
    act: 9,
    scrollTag: '仙界平行卷·丙',
    couplet: '金源仙宫百造鸣，轮回密约暗流生。',
    lore: '金源仙域万仙云集，百造山神兵出世，轮回殿与天庭监察司暗战不休。集齐三枚掌天秘钥者，方可轰开中土南天门！',
  },
  10: {
    act: 10,
    scrollTag: '隐藏第四幕 · 终局',
    couplet: '三钥共鸣碎天门，独上凌霄斩光阴！',
    lore: '赤血、青木、玄金三钥合一，中土南天门轰然洞开！九阳道祖与时间道祖古或今高坐凌霄之上——百世问鼎，今朝定鼎！',
  },
};

export interface EnemyBarkSet {
  intro: string;
  phase2?: string;
  defeat?: string;
}

const ENEMY_BARKS: Record<string, EnemyBarkSet> = {
  // ===== 第一幕人界 Boss & 凶煞 =====
  'e1-boss-tribulation': {
    intro: '九霄阴云压顶，天道岂容凡胎轻易筑基！',
    phase2: '雷劫化紫霄神雷，道心不坚者灰飞烟灭！',
    defeat: '劫云散尽，漫天霞光落入丹田……',
  },
  'e1-fury-mojia': {
    intro: '嘶——敢闯寒潭采摘暖阳宝玉，留作本座血食！',
    defeat: '墨蛟长吟一声，沉入血禁深潭。',
  },
  'e2-boss-demon': {
    intro: '桀桀桀……小小结丹，也敢窥伺虚天鼎？',
    phase2: '元刹圣祖法相降临！今日便拿你炼作血丹！',
    defeat: '可恶……此界竟有这等狠角色……',
  },
  'e2-fury-manbeard': {
    intro: '哈哈哈哈！宝物有德者居之，蛮某的托天魔功先掂量掂量你！',
    defeat: '好小子，竟挡住了蛮某的极山印！',
  },
  'e3-boss-ascension': {
    intro: '空间节点狂潮滔天，想破界飞升？先问过本座！',
    phase2: '界面排斥法则全开，给我跌回凡尘罢！',
    defeat: '空间壁垒轰然洞开，灵界接引金光直贯九霄！',
  },
  'e3-fury-yuansha': {
    intro: '本圣祖的分魂虽残，捏死你这人界蝼蚁仍如反掌！',
    defeat: '待本祖真身跨界，必将你抽魂炼魄……',
  },

  // ===== 第二幕灵界 Boss & 凶煞 =====
  'e4-boss-saint': {
    intro: '区区下界飞升之辈，也配站在天渊城前？',
    phase2: '异族圣祖真身显化！万灵俯首！',
    defeat: '人族竟又出了一位大敌……',
  },
  'e4-fury-ape': {
    intro: '吼！地渊血坛之下，连炼虚修士也难逃俺这一棒！',
    defeat: '巨猿伏地哀鸣，妖丹裂空。',
  },
  'e5-boss-nirvana': {
    intro: '六极魔祖在此，灵界气数已尽！',
    phase2: '涅槃魔火焚天！你杀得死本祖一次，杀得死第二次么？',
    defeat: '不……这不可能……魔界大计竟毁于你手！',
  },
  'e5-fury-yuanyan': {
    intro: '元魇圣祖法旨：凡阻魔劫者，神魂俱灭！',
    defeat: '煞云溃散，魔影遁回幽冥。',
  },
  'e6-boss-ascend-tribulation': {
    intro: '大乘飞升九九天劫！度过则登临真仙，败则化作劫灰！',
    phase2: '太乙天雷降世！万法皆寂！',
    defeat: '劫雷化作仙霞，仙界大门在云端缓缓开启！',
  },
  'e6-fury-kunpeng': {
    intro: '雷海之中，太古鲲鹏真灵残影岂容亵渎！',
    defeat: '一道金翅残羽化作灵光没入你的眉心。',
  },

  // ===== 第三幕仙界 Boss & 凶煞 =====
  'e7-boss-xiaojinhan': {
    intro: '北寒仙宫之主萧晋寒在此，交出掌天瓶，留你全尸！',
    phase2: '玄冰冻元仙域·全开！冻结你的仙灵力！',
    defeat: '掌天瓶……竟然真的择了你为主……',
  },
  'e7-fury-ouyang': {
    intro: '冥寒仙府道果是我的！谁敢伸手便斩谁！',
    defeat: '不甘心……太乙道果近在咫尺……',
  },
  'e8-boss-corpse-self': {
    intro: '我即是你心底最深的执念与煞气——斩不了我，便永困大罗之外！',
    phase2: '三尸合流！吞噬你的道心，由我取而代之！',
    defeat: '恶尸消散如烟，你的大罗道心彻底圆融无瑕。',
  },
  'e8-fury-jiuyou': {
    intro: '灰界九幽煞脉乃死域，活人休想走出积鳞空境！',
    defeat: '煞脉平息，天穹透出一缕真仙清光。',
  },
  'e9-boss-jiaosan': {
    intro: '轮回殿主在此试道：若连我都胜不过，谈何杀上中土天庭？',
    phase2: '六道轮回盘转！让你见识真正的仙界秘辛！',
    defeat: '好！你有资格推开那扇南天门了，去斩了古或今吧！',
  },
  'e9-fury-kuangshi': {
    intro: '太岁仙府凶煞现世，大罗金仙也得脱层皮！',
    defeat: '凶煞伏诛，掌天赤血秘光冲天而起。',
  },

  // ===== 隐藏第四幕 · 凌霄天庭 =====
  'e9-elite-jiuyuan': {
    intro: '南天门禁地！奉天庭法旨，格杀一切逆天僭越者！',
    defeat: '南天门守印已破，凌霄阶梯就在前方！',
  },
  'e9-fury-chirong': {
    intro: '凌霄菩提宴岂容外人放肆？接本座九阳焚天真火！',
    phase2: '九日同辉！焚尽三界因果！',
    defeat: '道祖之下……竟真有人能斩灭九阳……',
  },
  'e9-boss-guhuojin': {
    intro: '区区凡胎，历经百世轮回竟真走到了凌霄殿前？光阴长河之下，万物皆为刍狗！',
    phase2: '时间法则·混沌终极！逆转过去未来，抹去你的存在！',
    defeat: '时间长河……竟然被你一剑斩断了……这三界，归你了……',
  },
};

export function getEnemyBark(
  defId: string,
  tier: string,
  moment: 'intro' | 'phase2' | 'defeat',
  lineage?: LineageId,
): string | null {
  // 少量道统宿命彩蛋台词
  if (moment === 'intro' && defId === 'e9-boss-guhuojin' && lineage === 'sword') {
    return '又是青竹蜂云剑的气息？纵使剑道通神，也斩不断本祖的时间长河！';
  }
  if (moment === 'intro' && defId === 'e2-fury-manbeard' && lineage === 'demon') {
    return '哦？同为魔道中人？那更要试试谁的魔功更霸道了！';
  }

  const exact = ENEMY_BARKS[defId];
  if (exact) {
    if (moment === 'intro') return exact.intro;
    if (moment === 'phase2') return exact.phase2 ?? '气势陡然暴涨，第二重杀招已然蓄满！';
    if (moment === 'defeat') return exact.defeat ?? null;
  }

  if (moment === 'phase2') {
    return '强敌破境爆发！气息骤然翻涌，切莫大意！';
  }
  if (moment === 'intro' && (tier === 'boss' || tier === 'fury' || tier === 'elite')) {
    return tier === 'fury'
      ? '凶煞威压铺天盖地而来，今日必有一战！'
      : '强敌拦路，灵压逼人，速以神通破之！';
  }
  return null;
}

/** 根据本局实际走过的平行卷、血脉、法则、因果与结局，动态生成《百世道纪》传记 */
export function buildDaoChronicle(run: RunState): string[] {
  const root = getRootById(run.rootId);
  const lin = LINEAGES[run.lineage];
  const routeNames = (run.routeActs?.length ? run.routeActs : [run.act])
    .map((a) => ACT_TITLES[a]?.partName ?? `第${a}卷`)
    .join(' ➔ ');

  const lines: string[] = [];
  lines.push(
    `第 ${run.generation} 世，道号【${run.name}】，身负${root.name}入${lin.name}门下，历经【${routeNames}】，一路斩敌 ${run.stats.battlesWon} 战，共鸣灵印 ${run.stats.resonancesTriggered} 次。`,
  );

  const milestones: string[] = [];
  if (run.trueSpirit && TRUE_SPIRITS[run.trueSpirit]) {
    milestones.push(`破界灵界后觉醒【${TRUE_SPIRITS[run.trueSpirit].name}】真灵血脉`);
  }
  if (run.secondaryMethod && SECONDARY_METHODS[run.secondaryMethod]) {
    milestones.push(`兼修【${SECONDARY_METHODS[run.secondaryMethod].name}】融汇异派`);
  }
  if (run.supremeLaw && SUPREME_LAWS[run.supremeLaw]) {
    milestones.push(`登临仙界参悟【${SUPREME_LAWS[run.supremeLaw].name}】`);
  }
  const hatchedNames = (run.karmaSeeds ?? [])
    .filter((k) => k.hatched)
    .map((k) =>
      k.id === 'egg-beetle'
        ? '噬金虫王'
        : k.id === 'egg-tihun'
          ? '啼魂冥兽'
          : k.id === 'seed-yinyue'
            ? '银月器灵'
            : k.id === 'seed-quhun'
              ? '曲魂金丹傀儡'
              : k.id === 'seed-xiedao'
                ? '蟹道人法相'
                : '掌天仙灵',
    );
  if (hatchedNames.length > 0) {
    milestones.push(`并得跨界因果相伴（${hatchedNames.join('、')}）`);
  }
  if (milestones.length > 0) {
    lines.push(`此世机缘深厚，${milestones.join('，')}，曾轰出 ${run.stats.maxSingleHit ?? 0} 点惊天一击。`);
  }

  if (run.phase === 'victory') {
    if (run.stage === 4 || run.act === 10) {
      lines.push(
        `终局之际三枚掌天秘钥共鸣合一，${run.name}独闯南天门、斩灭九阳与时间道祖古或今，以${REALM_NAMES[run.realm]}之姿超脱光阴长河，名垂三界青史！`,
      );
    } else {
      lines.push(
        `终以${REALM_NAMES[run.realm]}之境镇压真仙界一方霸主（已集 ${run.heavenKeys?.length ?? 0}/3 枚掌天秘钥），威震仙域，静待来世聚齐三钥直叩凌霄！`,
      );
    }
  } else {
    lines.push(
      `惜乎道途险恶，止步于【${ACT_TITLES[run.act]?.partName ?? `第${run.act}卷`}】${REALM_NAMES[run.realm]}（${run.deathCause ?? '身死道消'}），一缕不灭道魂已携核心绝学化作前世遗蜕，待来世重续仙缘。`,
    );
  }

  return lines;
}
