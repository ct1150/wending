import playerSwordImg from '../../../assets/portraits/player-sword.webp';
import playerDemonImg from '../../../assets/portraits/player-demon.webp';
import playerAlchemyImg from '../../../assets/portraits/player-alchemy.webp';
import playerArrayImg from '../../../assets/portraits/player-array.webp';
import playerBodyImg from '../../../assets/portraits/player-body.webp';

import e1WolfImg from '../../../assets/portraits/enemy-beast.webp';
import e1BanditImg from '../../../assets/portraits/enemy-cultivator.webp';
import e1CentipedeImg from '../../../assets/portraits/e1-centipede.webp';
import e1StewardImg from '../../../assets/portraits/e1-elite-steward.webp';
import e1GolemImg from '../../../assets/portraits/e1-elite-golem.webp';
import e1TribulationImg from '../../../assets/portraits/enemy-thunder.webp';

import e2CorpseImg from '../../../assets/portraits/e2-corpse.webp';
import e2SwordDiscipleImg from '../../../assets/portraits/e2-sword-disciple.webp';
import e2ElderImg from '../../../assets/portraits/e2-elite-elder.webp';
import e2DemonBossImg from '../../../assets/portraits/enemy-demon.webp';

import e3DragonImg from '../../../assets/portraits/e3-dragon.webp';
import e3EnvoyImg from '../../../assets/portraits/e3-immortal-envoy.webp';
import e3PhoenixImg from '../../../assets/portraits/e3-elite-phoenix.webp';
import e3AscensionImg from '../../../assets/portraits/e3-boss-ascension.webp';

import e4GuardImg from '../../../assets/portraits/e4-elite-guard.webp';
import e4DaoBossImg from '../../../assets/portraits/enemy-celestial.webp';
import e5NirvanaImg from '../../../assets/portraits/e5-boss-nirvana.webp';
import e6LocustImg from '../../../assets/portraits/e6-elite-locust.webp';
import e7XiaojinhanImg from '../../../assets/portraits/e7-boss-xiaojinhan.webp';
import e8TimeSoldierImg from '../../../assets/portraits/e8-time-soldier.webp';
import e8CorpseSelfImg from '../../../assets/portraits/e8-boss-corpse-self.webp';
import e9GuhuojinImg from '../../../assets/portraits/e9-boss-guhuojin.webp';

import e1FuryMojiaImg from '../../../assets/portraits/e1-fury-mojia.webp';
import e2FuryManbeardImg from '../../../assets/portraits/e2-fury-manbeard.webp';
import e3FuryYuanshaImg from '../../../assets/portraits/e3-fury-yuansha.webp';
import e4FuryApeImg from '../../../assets/portraits/e4-fury-ape.webp';
import e5FuryYuanyanImg from '../../../assets/portraits/e5-fury-yuanyan.webp';
import e6FuryKunpengImg from '../../../assets/portraits/e6-fury-kunpeng.webp';
import e7FuryOuyangImg from '../../../assets/portraits/e7-fury-ouyang.webp';
import e8JilinBeastImg from '../../../assets/portraits/e8-jilin-beast.webp';
import e8FuryJiuyouImg from '../../../assets/portraits/e8-fury-jiuyou.webp';
import e9FuryChirongImg from '../../../assets/portraits/e9-fury-chirong.webp';

import type { EnemyDef, LineageId } from '../../core/types';
import {
  getEnemyBattleSprite,
  getMinionBattleSprite,
  PLAYER_BATTLE_SPRITES,
} from './BattleSprites';

export const PLAYER_PORTRAITS: Record<LineageId, string> = {
  sword: playerSwordImg,
  demon: playerDemonImg,
  alchemy: playerAlchemyImg,
  array: playerArrayImg,
  body: playerBodyImg,
};

export const ENEMY_PORTRAITS_BY_ID: Record<string, string> = {
  // 人界篇 (Acts 1~3)
  'e1-wolf': e1WolfImg,
  'e1-bandit': e1BanditImg,
  'e1-centipede': e1CentipedeImg,
  'e1-elite-steward': e1StewardImg,
  'e1-elite-golem': e1GolemImg,
  'e1-fury-mojia': e1FuryMojiaImg,
  'e1-boss-tribulation': e1TribulationImg,
  'e2-corpse': e2CorpseImg,
  'e2-sword-disciple': e2SwordDiscipleImg,
  'e2-elite-elder': e2ElderImg,
  'e2-fury-manbeard': e2FuryManbeardImg,
  'e2-boss-demon': e2DemonBossImg,
  'e3-dragon': e3DragonImg,
  'e3-immortal-envoy': e3EnvoyImg,
  'e3-elite-phoenix': e3PhoenixImg,
  'e3-fury-yuansha': e3FuryYuanshaImg,
  'e3-boss-ascension': e3AscensionImg,
  // 灵界篇 (Acts 4~6)
  'e4-horn-warrior': e2SwordDiscipleImg,
  'e4-thunder-beast': e1WolfImg,
  'e4-elite-guard': e4GuardImg,
  'e4-fury-ape': e4FuryApeImg,
  'e4-boss-dao': e4DaoBossImg,
  'e5-demon-lord': e1StewardImg,
  'e5-beetle-king': e1CentipedeImg,
  'e5-elite-baohua': e3PhoenixImg,
  'e5-fury-yuanyan': e5FuryYuanyanImg,
  'e5-boss-nirvana': e5NirvanaImg,
  'e6-thunder-dragon': e3DragonImg,
  'e6-corpse-emperor': e2CorpseImg,
  'e6-elite-locust': e6LocustImg,
  'e6-fury-kunpeng': e6FuryKunpengImg,
  'e6-boss-immortal-tribulation': e3AscensionImg,
  // 仙界篇 (Acts 7~9)
  'e7-court-envoy': e3EnvoyImg,
  'e7-corpse-immortal': e2ElderImg,
  'e7-elite-zhulong': e1BanditImg,
  'e7-fury-ouyang': e7FuryOuyangImg,
  'e7-boss-xiaojinhan': e7XiaojinhanImg,
  'e8-grey-lord': e1StewardImg,
  'e8-jilin-beast': e8JilinBeastImg,
  'e8-time-soldier': e8TimeSoldierImg,
  'e8-fury-jiuyou': e8FuryJiuyouImg,
  'e8-boss-corpse-self': e8CorpseSelfImg,
  'e9-gold-guard': e4GuardImg,
  'e9-baizao-golem': e1GolemImg,
  'e9-elite-dongfang': e2SwordDiscipleImg,
  'e9-fury-kuangshi': e5FuryYuanyanImg,
  'e9-boss-jiaosan': e5NirvanaImg,
  'e9-elite-jiuyuan': e4GuardImg,
  'e9-fury-chirong': e9FuryChirongImg,
  'e9-boss-guhuojin': e9GuhuojinImg,
};

export const ENEMY_FALLBACK_PORTRAITS: Record<EnemyDef['artStyle'], string> = {
  beast: e1WolfImg,
  cultivator: e1BanditImg,
  demon: e2DemonBossImg,
  thunder: e1TribulationImg,
  celestial: e4DaoBossImg,
};

export function PlayerPortrait({
  lineage,
  hasBlock,
  swordIntent,
  arrayCount,
  hasTrueSpirit,
  hasSupremeLaw,
  hitFlash,
}: {
  lineage: LineageId;
  hasBlock: boolean;
  swordIntent: number;
  arrayCount: number;
  hasTrueSpirit?: boolean;
  hasSupremeLaw?: boolean;
  hitFlash?: boolean;
}) {
  return (
    <div
      class={`sts2-sprite-actor is-player lineage-${lineage}${hasBlock ? ' has-block' : ''}${hasSupremeLaw ? ' has-supreme' : ''}${hasTrueSpirit ? ' has-spirit' : ''}${swordIntent > 0 ? ' has-sword-intent' : ''}${arrayCount > 0 ? ' has-array-ring' : ''}${hitFlash ? ' is-hit' : ''}`}
    >
      <div class="sts2-ground-shadow" aria-hidden="true" />
      {(hasSupremeLaw || hasTrueSpirit) && (
        <div class={`sts2-feet-aura${hasSupremeLaw ? ' supreme' : ' spirit'}`} aria-hidden="true" />
      )}
      {arrayCount > 0 && <div class="sts2-feet-array" title="场上阵盘运转中" aria-hidden="true" />}
      <img
        src={PLAYER_BATTLE_SPRITES[lineage]}
        alt="我方修士全身战斗立绘"
        class="sts2-sprite-img"
        draggable={false}
      />
    </div>
  );
}

export function EnemyPortrait({
  enemyDefId,
  enemyName,
  artStyle,
  tier,
  hasBlock,
  isPoisoned,
  isPhase2,
  hitFlash,
}: {
  enemyDefId: string;
  enemyName: string;
  artStyle: EnemyDef['artStyle'];
  tier?: EnemyDef['tier'];
  hasBlock: boolean;
  isPoisoned: boolean;
  isPhase2?: boolean;
  hitFlash?: boolean;
}) {
  const src = getEnemyBattleSprite(enemyDefId, artStyle);
  const scaleClass =
    tier === 'boss' || tier === 'fury' || tier === 'tribulation'
      ? ' is-boss'
      : tier === 'elite'
        ? ' is-elite'
        : '';
  return (
    <div
      class={`sts2-sprite-actor is-enemy foe-${artStyle}${scaleClass}${hasBlock ? ' has-block' : ''}${isPoisoned ? ' is-poisoned' : ''}${isPhase2 ? ' is-phase2' : ''}${hitFlash ? ' is-hit' : ''}`}
    >
      <div class="sts2-ground-shadow" aria-hidden="true" />
      {isPhase2 && <div class="sts2-feet-aura phase2" aria-hidden="true" />}
      <img
        src={src}
        alt={`${enemyName}全身战斗立绘`}
        class="sts2-sprite-img"
        draggable={false}
      />
    </div>
  );
}

export function MinionSprite({
  name,
  hasBlock,
}: {
  name: string;
  hasBlock: boolean;
}) {
  return (
    <div class={`sts2-sprite-actor is-minion${hasBlock ? ' has-block' : ''}`}>
      <div class="sts2-ground-shadow" aria-hidden="true" />
      <img
        src={getMinionBattleSprite(name)}
        alt={`${name}护法随从立绘`}
        class="sts2-sprite-img"
        draggable={false}
      />
    </div>
  );
}
