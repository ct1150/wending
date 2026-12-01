import { ACT_TITLES } from '../content/lineages';
import { SeededRng } from './rng';
import type { ActNumber, MapNode, MapNodeType, NodeAnomalyId, PastLifeRemnant } from './types';

type ScenicNodeType = Exclude<MapNodeType, 'remnant' | 'boss'>;

const MYSTERY_NAMES: Record<'mortal' | 'spirit' | 'immortal', string[]> = {
  mortal: ['云雾迷谷', '无名古修洞', '荒山残碑', '鬼市暗巷', '断崖剑痕', '古井灵光'],
  spirit: ['蛮荒空间缝', '失落古传送阵', '灰雾浮空岛', '太古残墟', '冥河迷渡', '万族秘窟'],
  immortal: ['岁月残流眼', '无常黑市舟', '破碎仙人洞天', '大墟迷阵', '混沌陨星坑', '太古仙碑林'],
};

const SCENIC_NAMES_BY_ACT: Record<Exclude<ActNumber, 10>, Record<Exclude<ScenicNodeType, 'mystery'>, string[]>> = {
  1: {
    battle: ['七玄门后山', '太南谷林径', '血色禁地外围', '野狼帮荒岭', '燕翎堡古道', '百草园石阶'],
    elite: ['血禁中心祭坛', '千竹教傀儡窟', '合欢宗暗哨'],
    'fury-elite': ['血禁墨蛟寒潭'],
    event: ['神手谷药庐', '太南小会茶棚', '嘉元城古宅', '越国皇城密道'],
    abode: ['黄枫谷百药园', '灵眼之泉静室'],
    shop: ['天星宗坊市', '岳麓殿散修摊'],
    auction: ['燕家堡夺宝会'],
  },
  2: {
    battle: ['外星海妖岛', '奇渊岛虫谷', '阴冥鬼雾涧', '内星海珊瑚礁', '碧灵岛矿脉', '乱星海风暴带'],
    elite: ['虚天殿外殿冰廊', '逆星盟镇守坛', '极阴岛万魂窟'],
    'fury-elite': ['虚天内殿血玉台'],
    event: ['天星城圣山', '绿液催熟秘窟', '妙音门密阁', '阴冥暴风谷'],
    abode: ['天星城洞府第', '伴妖草灵岛'],
    shop: ['天星城奇珍楼', '魁星岛海市'],
    auction: ['天星宗百年大拍'],
  },
  3: {
    battle: ['慕兰草原圣庙', '坠魔谷外瘴林', '大晋北冥冰原', '黄泉鬼道', '天澜草原祭坛', '南海乱礁'],
    elite: ['坠魔谷古魔坑', '昆吾山镇魔塔', '小极宫寒髓殿'],
    'fury-elite': ['坠魔谷空间裂隙'],
    event: ['大衍神君坐化洞', '大晋皇城叶家', '昆吾铸灵殿', '涪陵山灵脉'],
    abode: ['落云宗云梦山', '昆吾灵树仙台'],
    shop: ['大晋晋京仙坊', '天机阁分号'],
    auction: ['大晋天机阁盛会'],
  },
  4: {
    battle: ['飞仙台戈壁', '天渊城外巡防线', '蛮荒雷泽', '落日之墓荒沙', '风元古林', '灰雾海崖'],
    elite: ['广寒界仙殿', '地渊一层冥河', '角蚩族前锋营'],
    'fury-elite': ['地渊妖王血坛'],
    event: ['广寒化仙池', '木族青元宫', '天渊卫戍殿', '灵族圣树下'],
    abode: ['天渊城翠微居', '广寒界药园'],
    shop: ['天渊万族坊市', '风元仙城宝阁'],
    auction: ['天渊万族大拍卖'],
  },
  5: {
    battle: ['魔金山脉裂谷', '血天大陆前线', '小修罗界冰谷', '苦灵岛迷林', '魔斑荒原', '倚天城外海'],
    elite: ['魔界始祖祭坛', '噬金虫变异巢', '天外魔渊关隘'],
    'fury-elite': ['圣岛镇魔煞眼'],
    event: ['冥河青元宫', '镇魔锁神塔', '冰海真灵穴', '万妖谷圣坛'],
    abode: ['苦灵岛韩府洞天', '圣岛灵脉静室'],
    shop: ['倚天城万宝栈', '圣岛备战仙集'],
    auction: ['幻夜城至尊拍场'],
  },
  6: {
    battle: ['摩诃雷海边缘', '冥河黄泉渡', '失落界面断崖', '太古真灵废墟', '九霄罡风层', '万族古战场'],
    elite: ['螟虫之母巢穴', '五光族古圣殿', '修罗蛛母深渊'],
    'fury-elite': ['雷海太古狂雷眼'],
    event: ['真灵山问道碑', '赫连商盟秘库', '青元剑冢', '灵界飞升前哨'],
    abode: ['青元仙府闭关室', '飞升台聚元池'],
    shop: ['万族商盟总阁', '赫连仙船坊'],
    auction: ['灵界万族压轴盛会'],
  },
  7: {
    battle: ['北寒高升客栈外', '烛龙道试炼峰', '黑风海域荒岛', '冥寒仙府外殿', '霜白冰原', '古云大陆仙径'],
    elite: ['冥寒仙府太乙殿', '烛龙道镇宗阁', '天庭北寒监察司'],
    'fury-elite': ['冥寒道果争夺台'],
    event: ['灵寰界掌天瓶醒', '百造山炼器殿', '苍流宫论道席', '蛮荒真灵王庭'],
    abode: ['烛龙道赤霞峰洞府', '仙窍聚灵洞天'],
    shop: ['北寒仙宫仙市', '百造山仙器坊'],
    auction: ['北寒千年仙缘拍场'],
  },
  8: {
    battle: ['灰界阴括城外', '积鳞空境荒原', '洗煞池死气渊', '金源仙域古道', '大墟煞雷谷', '九幽冥河岸'],
    elite: ['真言门岁月宝塔', '积鳞空境大罗殿', '九幽修罗王庭'],
    'fury-elite': ['灰界寂灭煞脉源'],
    event: ['真言门弥罗讲道台', '积鳞空境蟹道人', '金源仙宫秘藏', '岁月神灯残墟'],
    abode: ['花枝空间洞天', '洗煞池金身台'],
    shop: ['金源仙域万仙坊', '黑市轮回殿暗铺'],
    auction: ['仙界金源仙宝大拍'],
  },
  9: {
    battle: ['金源仙宫外阙', '百造山灵矿脉', '太乙仙墟石林', '星辰海古栈道', '万仙盟试剑崖', '九霄云海仙桥'],
    elite: ['金源大罗镇殿', '百造山神兵窟', '轮回殿暗哨坛'],
    'fury-elite': ['太岁仙府凶煞眼'],
    event: ['轮回殿主密约', '百造山天工炉', '金源太乙论道', '无常盟悬赏阁'],
    abode: ['百造山聚仙洞天', '金源灵脉丹室'],
    shop: ['金源万宝仙楼', '轮回殿黑市铺'],
    auction: ['金源太乙压轴拍场'],
  },
};

type LaneArchetype = 'slayer' | 'mystic' | 'steady';

export function generateBossRushMap(): MapNode[] {
  return [
    { id: 'br-r0-c1', act: 4, row: 0, col: 1, type: 'shop', label: '巅峰整备 · 超级仙城坊市', nextIds: ['br-r1-c1'], visited: false },
    { id: 'br-r1-c1', act: 2, row: 1, col: 1, type: 'boss', label: '第一战 · 乱星海虚天魔尊', nextIds: ['br-r2-c1'], visited: false },
    { id: 'br-r2-c1', act: 5, row: 2, col: 1, type: 'boss', label: '第二战 · 灵界六极圣祖', nextIds: ['br-r3-c1'], visited: false },
    { id: 'br-r3-c1', act: 7, row: 3, col: 1, type: 'boss', label: '第三战 · 北寒仙宫主萧晋寒', nextIds: ['br-r4-c1'], visited: false },
    { id: 'br-r4-c1', act: 10, row: 4, col: 1, type: 'fury-elite', label: '第四战 · 九阳道祖赤融', nextIds: ['br-r5-c1'], visited: false },
    { id: 'br-r5-c1', act: 10, row: 5, col: 1, type: 'boss', label: '终局决战 · 时间道祖古或今', nextIds: [], visited: false },
  ];
}

export function generateActMap(
  act: ActNumber,
  rng: SeededRng,
  remnant: PastLifeRemnant | null,
): MapNode[] {
  // 隐藏第四幕（act === 10）：凌霄天庭决战长阶（5 节点高潮决战）
  if (act === 10) {
    const n1: MapNode = { id: 'a10-r0-c1', act: 10, row: 0, col: 1, type: 'elite', label: '南天门 · 镇狱大罗天尊', nextIds: ['a10-r1-c0', 'a10-r1-c2'], visited: false };
    const n2a: MapNode = { id: 'a10-r1-c0', act: 10, row: 1, col: 0, type: 'abode', label: '九元观洞天 · 终战整备', nextIds: ['a10-r2-c1'], visited: false };
    const n2b: MapNode = { id: 'a10-r1-c2', act: 10, row: 1, col: 2, type: 'shop', label: '轮回殿战前秘市', nextIds: ['a10-r2-c1'], visited: false };
    const n3: MapNode = { id: 'a10-r2-c1', act: 10, row: 2, col: 1, type: 'fury-elite', label: '凌霄菩提宴 · 九阳道祖赤融', nextIds: ['a10-r3-c1'], visited: false };
    const boss: MapNode = { id: 'a10-r3-c1', act: 10, row: 3, col: 1, type: 'boss', label: ACT_TITLES[10].bossName, nextIds: [], visited: false };
    return [n1, n2a, n2b, n3, boss];
  }

  // 第 1~3 大幕（act 1~9）：10 步全动态非对称分岔灵脉图（row 0..8 探索 + row 9 守关大 Boss）
  const totalRows = 9;
  const world = ACT_TITLES[act].world;
  const rows: MapNode[][] = [];
  const usedNames = new Set<string>();

  // 每局随机打乱左/中/右三条主干灵脉性格（杀伐险道 / 天机诡道 / 稳健仙途），彻底杜绝左路永远精英、右路永远商店！
  const laneRoles = rng.shuffle<LaneArchetype>(['slayer', 'mystic', 'steady']);

  const pickScenicLabel = (type: ScenicNodeType): string => {
    const list = type === 'mystery' ? MYSTERY_NAMES[world] : SCENIC_NAMES_BY_ACT[act][type];
    const unused = list.filter((n) => !usedNames.has(n));
    const chosen = unused.length > 0 ? rng.pick(unused) : rng.pick(list);
    usedNames.add(chosen);
    return chosen;
  };

  const pickTypeForCell = (row: number, col: number): ScenicNodeType => {
    const role = laneRoles[col] ?? 'steady';
    if (row === 0) {
      // 起步第一层：普通斗法为主，诡道概率出现天机迷雾（最左侧节点恒为斗法，保证必有战斗入口）
      if (col === 0) return 'battle';
      return role === 'mystic' && rng.next() < 0.45 ? 'mystery' : 'battle';
    }
    if (row === totalRows - 1) {
      // Boss 前第 9 层：非一刀切全洞府！稳健/诡道给洞府，杀伐险道概率给精英或坊市冲刺
      if (role === 'slayer' && rng.next() < 0.55) {
        return rng.next() < 0.55 ? 'shop' : 'elite';
      }
      return 'abode';
    }

    if (role === 'slayer') {
      return rng.weightedPick<ScenicNodeType>(
        ['battle', 'elite', 'fury-elite', 'mystery', 'abode', 'shop'],
        (t) =>
          t === 'elite' && row >= 2
            ? 32
            : t === 'fury-elite' && row >= 4 && row <= 7
              ? 18
              : t === 'battle'
                ? 24
                : t === 'abode' && row >= 3
                  ? 12
                  : t === 'mystery'
                    ? 9
                    : 5,
      );
    }

    if (role === 'mystic') {
      return rng.weightedPick<ScenicNodeType>(
        ['mystery', 'event', 'auction', 'shop', 'battle', 'elite'],
        (t) =>
          t === 'mystery'
            ? 36
            : t === 'event'
              ? 20
              : t === 'auction' && row >= 3 && row <= 7
                ? 14
                : t === 'shop' && row >= 2
                  ? 12
                  : t === 'battle'
                    ? 12
                    : 6,
      );
    }

    // steady lane
    return rng.weightedPick<ScenicNodeType>(
      ['battle', 'abode', 'shop', 'event', 'mystery', 'elite'],
      (t) =>
        t === 'battle'
          ? 34
          : t === 'abode' && row >= 2
            ? 18
            : t === 'shop' && row >= 2
              ? 16
              : t === 'mystery'
                ? 14
                : t === 'event'
                  ? 10
                  : 8,
    );
  };

  for (let row = 0; row < totalRows; row++) {
    const colCount =
      row === 0
        ? rng.int(2, 3)
        : row === totalRows - 1
          ? rng.int(2, 3)
          : rng.weightedPick([2, 3], (n) => (n === 3 ? 64 : 36));
    const cols = colCount === 3 ? [0, 1, 2] : rng.pick([[0, 2], [0, 1], [1, 2]]);
    const rowNodes: MapNode[] = [];

    for (const col of cols) {
      const type = pickTypeForCell(row, col);
      rowNodes.push({
        id: `a${act}-r${row}-c${col}`,
        act,
        row,
        col,
        type,
        label: pickScenicLabel(type),
        nextIds: [],
        visited: false,
      });
    }
    rows.push(rowNodes);
  }

  // 保底校验：确保 Boss 前一行至少有 1 座洞府（供回血升阶或凝练青木秘钥）
  if (!rows[totalRows - 1].some((n) => n.type === 'abode')) {
    const target = rng.pick(rows[totalRows - 1]);
    target.type = 'abode';
    target.label = pickScenicLabel('abode');
  }

  // 保底校验：全图至少存在 1 处【秘境凶煞】（赤血秘钥主要获取途径）、1 处【仙城坊市】、1 处【拍卖会】和至少 2 处【天机迷雾】
  const midNodes = rows.slice(2, totalRows - 1).flat();
  const ensureOneOf = (neededType: ScenicNodeType, minRow = 2) => {
    const all = rows.slice(minRow, totalRows - 1).flat();
    if (!all.some((n) => n.type === neededType)) {
      const protectedTypes: MapNodeType[] = ['fury-elite', 'shop', 'auction', 'remnant'];
      const candidates = all.filter((n) => n.type === 'battle' || n.type === 'event');
      const fallback = all.filter((n) => !protectedTypes.includes(n.type));
      const pick = candidates.length > 0 ? rng.pick(candidates) : fallback.length > 0 ? rng.pick(fallback) : undefined;
      if (pick) {
        pick.type = neededType;
        pick.label = pickScenicLabel(neededType);
      }
    }
  };
  ensureOneOf('fury-elite', 4);
  ensureOneOf('shop', 2);
  ensureOneOf('auction', 3);
  if (midNodes.filter((n) => n.type === 'mystery').length < 2) {
    ensureOneOf('mystery', 1);
    ensureOneOf('mystery', 4);
  }

  // 防止全图凶煞过多（控制在 1~2 处，保持稀缺压迫感）
  const furyNodes = rows.flat().filter((n) => n.type === 'fury-elite');
  for (const extra of furyNodes.slice(2)) {
    extra.type = 'elite';
    extra.label = pickScenicLabel('elite');
  }

  // 连接上下层灵脉，消除同列连续两个商店/连续两个洞府的乏味情况
  for (let r = 0; r < rows.length - 1; r++) {
    const curr = rows[r];
    const next = rows[r + 1];
    const incoming = new Set<string>();

    for (const node of curr) {
      const sorted = [...next].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const primary = sorted[0];
      node.nextIds.push(primary.id);
      incoming.add(primary.id);
      if (sorted.length > 1 && Math.abs(sorted[1].col - node.col) <= 1 && rng.next() < 0.62) {
        node.nextIds.push(sorted[1].id);
        incoming.add(sorted[1].id);
      }
    }

    for (const target of next) {
      if (!incoming.has(target.id)) {
        const nearest = [...curr].sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        if (!nearest.nextIds.includes(target.id)) {
          nearest.nextIds.push(target.id);
        }
      }
    }
  }

  // 去重相邻非战斗同质节点（洞府连洞府 / 坊市连坊市）
  const byId = new Map(rows.flat().map((n) => [n.id, n]));
  for (let r = 1; r < totalRows - 1; r++) {
    for (const nd of rows[r]) {
      if (nd.type === 'shop' || nd.type === 'abode' || nd.type === 'auction') {
        const hasSameChild = nd.nextIds.some((cid) => byId.get(cid)?.type === nd.type);
        const isLastOfKind = rows.flat().filter((x) => x.type === nd.type).length <= 1;
        if (hasSameChild && !isLastOfKind) {
          nd.type = 'mystery';
          nd.label = pickScenicLabel('mystery');
        }
      }
    }
  }

  // 前世遗蜕节点随机嵌入本幕中段
  const stage = ACT_TITLES[act].stage;
  if (remnant && (remnant.stage ?? 1) === stage) {
    const targetRow = rng.int(2, 5);
    const candidate =
      rows[targetRow].find((n) => n.type !== 'fury-elite' && n.type !== 'auction' && n.type !== 'shop') ?? rows[targetRow][0];
    candidate.type = 'remnant';
    candidate.label = `前世遗蜕 · ${remnant.name}`;
  }

  // 终局保底复检：遗蜕嵌入后仍确保凶煞 / 坊市 / 拍卖会各至少 1 处
  ensureOneOf('fury-elite', 4);
  ensureOneOf('shop', 2);
  ensureOneOf('auction', 3);

  // 随机赋予 2 个战斗/精英节点【灵脉天象异变】词缀！
  const combatCandidates = rows
    .slice(1, totalRows - 1)
    .flat()
    .filter((n) => n.type === 'battle' || n.type === 'elite');
  const anomalyPool: NodeAnomalyId[] = ['spirit-gorge', 'ancient-fiend', 'hermit-trove'];
  for (const target of rng.shuffle(combatCandidates).slice(0, 2)) {
    target.anomaly = rng.pick(anomalyPool);
  }

  const bossNode: MapNode = {
    id: `a${act}-r${totalRows}-c1`,
    act,
    row: totalRows,
    col: 1,
    type: 'boss',
    label: ACT_TITLES[act].bossName,
    nextIds: [],
    visited: false,
  };
  for (const lastNode of rows[totalRows - 1]) {
    lastNode.nextIds = [bossNode.id];
  }
  rows.push([bossNode]);

  return rows.flat();
}

export function getReachableNodeIds(map: MapNode[], currentNodeId: string | null): string[] {
  if (!currentNodeId) {
    return map.filter((n) => n.row === 0).map((n) => n.id);
  }
  const curr = map.find((n) => n.id === currentNodeId);
  return curr ? curr.nextIds : [];
}
