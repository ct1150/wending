import arenaHeavenImg from '../../../assets/arenas/arena-heaven.jpg';
import arenaImmortalImg from '../../../assets/arenas/arena-immortal.jpg';
import arenaMortalImg from '../../../assets/arenas/arena-mortal.jpg';
import arenaSpiritImg from '../../../assets/arenas/arena-spirit.jpg';
import type { ActNumber, WorldId } from '../../core/types';

export function getArenaStageBackdrop(act: ActNumber, world: WorldId): string {
  if (act === 10) return arenaHeavenImg;
  if (world === 'immortal') return arenaImmortalImg;
  if (world === 'spirit') return arenaSpiritImg;
  return arenaMortalImg;
}
