import spritePlayerSword from '../../../assets/sprites/player-sword.webp';
import spritePlayerAlchemy from '../../../assets/sprites/player-alchemy.webp';
import spritePlayerArray from '../../../assets/sprites/player-array.webp';
import spritePlayerDemon from '../../../assets/sprites/player-demon.webp';
import spritePlayerBody from '../../../assets/sprites/player-body.webp';

import spriteEnemyBeast from '../../../assets/sprites/enemy-beast.webp';
import spriteEnemyCultivator from '../../../assets/sprites/enemy-cultivator.webp';
import spriteEnemySword from '../../../assets/sprites/enemy-sword.webp';
import spriteEnemyThunder from '../../../assets/sprites/enemy-thunder.webp';
import spriteEnemyCelestial from '../../../assets/sprites/enemy-celestial.webp';
import spriteEnemyDragon from '../../../assets/sprites/enemy-dragon.webp';
import spriteEnemyDemon from '../../../assets/sprites/enemy-demon.webp';
import spriteEnemySplitSlime from '../../../assets/sprites/enemy-split-slime.webp';
import spriteEnemyThiefMonkey from '../../../assets/sprites/enemy-thief-monkey.webp';
import spriteEnemyBombSpirit from '../../../assets/sprites/enemy-bomb-spirit.webp';
import spriteEnemyGuhuojin from '../../../assets/sprites/enemy-guhuojin.webp';
import spriteEnemyE2BossDemon from '../../../assets/sprites/enemy-e2-boss-demon.webp';
import spriteEnemyE3BossAscension from '../../../assets/sprites/enemy-e3-boss-ascension.webp';
import spriteEnemyE5BossNirvana from '../../../assets/sprites/enemy-e5-boss-nirvana.webp';
import spriteEnemyE1BossTribulation from '../../../assets/sprites/enemy-e1-boss-tribulation.webp';
import spriteEnemyE4BossDao from '../../../assets/sprites/enemy-e4-boss-dao.webp';

import type { EnemyDef, LineageId } from '../../core/types';

export const PLAYER_BATTLE_SPRITES: Record<LineageId, string> = {
  sword: spritePlayerSword,
  alchemy: spritePlayerAlchemy,
  array: spritePlayerArray,
  demon: spritePlayerDemon,
  body: spritePlayerBody,
};

const ENEMY_SPRITE_OVERRIDES: Record<string, string> = {
  // 妖兽 / 凶虫 / 巨猿
  'e1-wolf': spriteEnemyBeast,
  'e1-centipede': spriteEnemyBeast,
  'e4-thunder-beast': spriteEnemyBeast,
  'e4-fury-ape': spriteEnemyBeast,
  'e5-beetle-king': spriteEnemyBeast,
  'e6-elite-locust': spriteEnemyBeast,
  // 邪修 / 魔宗长老 / 散修
  'e1-bandit': spriteEnemyCultivator,
  'e1-elite-steward': spriteEnemyCultivator,
  'e1-fury-mojia': spriteEnemyCultivator,
  'e2-elite-elder': spriteEnemyCultivator,
  'e2-fury-manbeard': spriteEnemyCultivator,
  'e7-corpse-immortal': spriteEnemyCultivator,
  'e7-elite-zhulong': spriteEnemyCultivator,
  'e7-fury-ouyang': spriteEnemyCultivator,
  'e8-grey-lord': spriteEnemyCultivator,
  // 剑修 / 傀儡 / 铁甲战将
  'e1-elite-golem': spriteEnemySword,
  'e2-corpse': spriteEnemySword,
  'e2-sword-disciple': spriteEnemySword,
  'e4-horn-warrior': spriteEnemySword,
  'e6-corpse-emperor': spriteEnemySword,
  'e9-baizao-golem': spriteEnemySword,
  'e9-elite-dongfang': spriteEnemySword,
  // 蛟龙 / 真灵 / 鲲鹏
  'e3-dragon': spriteEnemyDragon,
  'e3-elite-phoenix': spriteEnemyDragon,
  'e5-elite-baohua': spriteEnemyDragon,
  'e6-thunder-dragon': spriteEnemyDragon,
  'e6-fury-kunpeng': spriteEnemyDragon,
  'e8-jilin-beast': spriteEnemyDragon,
  // 天劫雷灵 / 雷将 / 时间道兵
  'e1-boss-tribulation': spriteEnemyE1BossTribulation,
  'e3-boss-ascension': spriteEnemyE3BossAscension,
  'e6-boss-immortal-tribulation': spriteEnemyThunder,
  'e8-time-soldier': spriteEnemyThunder,
  // 魔尊 / 古魔 / 煞祖
  'e2-boss-demon': spriteEnemyE2BossDemon,
  'e3-fury-yuansha': spriteEnemyDemon,
  'e5-demon-lord': spriteEnemyDemon,
  'e5-fury-yuanyan': spriteEnemyDemon,
  'e5-boss-nirvana': spriteEnemyE5BossNirvana,
  'e8-boss-corpse-self': spriteEnemyDemon,
  'e8-fury-jiuyou': spriteEnemyDemon,
  'e9-fury-kuangshi': spriteEnemyDemon,
  'e9-boss-jiaosan': spriteEnemyDemon,
  'e9-fury-chirong': spriteEnemyDemon,
  // 仙宫天兵 / 道祖 / 仙界巨擘
  'e3-immortal-envoy': spriteEnemyCelestial,
  'e4-elite-guard': spriteEnemyCelestial,
  'e4-boss-dao': spriteEnemyE4BossDao,
  'e7-court-envoy': spriteEnemyCelestial,
  'e7-boss-xiaojinhan': spriteEnemyCelestial,
  'e9-gold-guard': spriteEnemyCelestial,
  'e9-elite-jiuyuan': spriteEnemyCelestial,
  // v29.0.0 商业美术第一弹：三大机制怪 + 终极时间道祖古或今 专属全身立绘
  'e1-split-slime': spriteEnemySplitSlime,
  'e2-thief-monkey': spriteEnemyThiefMonkey,
  'e3-bomb-spirit': spriteEnemyBombSpirit,
  'e9-boss-guhuojin': spriteEnemyGuhuojin,
};

const ENEMY_SPRITE_BY_STYLE: Record<EnemyDef['artStyle'], string> = {
  beast: spriteEnemyBeast,
  cultivator: spriteEnemyCultivator,
  demon: spriteEnemyDemon,
  thunder: spriteEnemyThunder,
  celestial: spriteEnemyCelestial,
};

export function getEnemyBattleSprite(enemyDefId: string, artStyle: EnemyDef['artStyle']): string {
  return ENEMY_SPRITE_OVERRIDES[enemyDefId] ?? ENEMY_SPRITE_BY_STYLE[artStyle] ?? spriteEnemyCultivator;
}

export function getMinionBattleSprite(minionName: string): string {
  if (/狼|兽|虫|蚁|蝗|蟒|虎|猿/.test(minionName)) return spriteEnemyBeast;
  if (/龙|蛟|鹏|凤/.test(minionName)) return spriteEnemyDragon;
  if (/剑|尸|傀|兵|卫|斥候/.test(minionName)) return spriteEnemySword;
  if (/雷|电|劫/.test(minionName)) return spriteEnemyThunder;
  if (/仙|天|金|道/.test(minionName)) return spriteEnemyCelestial;
  if (/魔|焰|煞|血/.test(minionName)) return spriteEnemyDemon;
  return spriteEnemyCultivator;
}
