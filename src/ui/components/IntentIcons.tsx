import type { EnemyIntent, EnemyTrait } from '../../core/types';

export type IntentIconKind =
  | 'attack'
  | 'heavy-attack'
  | 'shred-attack'
  | 'defend'
  | 'buff'
  | 'debuff'
  | 'steal'
  | 'bomb';

export function resolveIntentKind(
  intent: EnemyIntent,
  effectiveSingleDmg: number,
  enemyMeta?: { trait?: EnemyTrait; bombCountdown?: number },
): IntentIconKind {
  if (enemyMeta?.trait?.id === 'countdown-bomb' && (enemyMeta.bombCountdown ?? 0) > 0 && !intent.damage) {
    return 'bomb';
  }
  if (enemyMeta?.trait?.id === 'steal-card' && !intent.damage && !intent.block) {
    return 'steal';
  }
  if (intent.shredBlockPct) return 'shred-attack';
  if (intent.damage && intent.damage > 0) {
    const total = effectiveSingleDmg * (intent.hits ?? 1);
    return total >= 18 || (intent.hits ?? 1) >= 2 ? 'heavy-attack' : 'attack';
  }
  if (intent.block && intent.block > 0) return 'defend';
  if (intent.poison || intent.vulnerable || intent.weak || intent.addCurse) return 'debuff';
  return 'buff';
}

interface IntentIconProps {
  kind: IntentIconKind;
  size?: number;
}

export function IntentIcon({ kind, size = 18 }: IntentIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    class: `sts2-intent-svg kind-${kind}`,
    'aria-hidden': 'true' as const,
  };

  switch (kind) {
    case 'attack':
      return (
        <svg {...common}>
          <path
            d="M19.5 3.5L14.2 5.2L6.8 12.6L4.5 11.4L3.2 12.7L6.4 15.9L4.2 18.1L5.9 19.8L8.1 17.6L11.3 20.8L12.6 19.5L11.4 17.2L18.8 9.8L20.5 4.5Z"
            fill="#ff6c7c"
            stroke="#ffe6a8"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <path d="M18.4 5.6L9.6 14.4" stroke="#fff2cf" stroke-width="1.4" stroke-linecap="round" />
        </svg>
      );

    case 'heavy-attack':
      return (
        <svg {...common}>
          <path
            d="M4.5 4L10 6L18.5 14.5L20 13.5L21 14.5L18.5 17L20.5 19L19 20.5L17 18.5L14.5 21L13.5 20L14.5 18.5L6 10Z"
            fill="#ff495f"
            stroke="#ffd87a"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
          <path
            d="M19.5 4L14 6L5.5 14.5L4 13.5L3 14.5L5.5 17L3.5 19L5 20.5L7 18.5L9.5 21L10.5 20L9.5 18.5L18 10Z"
            fill="#ff7b61"
            stroke="#fff1c4"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
          <circle cx="12" cy="11.5" r="2.2" fill="#fff2ba" />
        </svg>
      );

    case 'shred-attack':
      return (
        <svg {...common}>
          <path
            d="M12 2.5L4.5 6V11.8C4.5 16.5 7.8 20.2 12 21.5C16.2 20.2 19.5 16.5 19.5 11.8V6Z"
            fill="rgba(72, 168, 210, 0.35)"
            stroke="#7ce7ff"
            stroke-width="1.3"
          />
          <path
            d="M14.2 3L8.8 11.4H13L9.4 21L16.8 11.2H12.4Z"
            fill="#ffe47a"
            stroke="#ff5e6c"
            stroke-width="1.1"
            stroke-linejoin="round"
          />
        </svg>
      );

    case 'defend':
      return (
        <svg {...common}>
          <path
            d="M12 2.5L4.5 5.8V11.6C4.5 16.4 7.7 20.1 12 21.5C16.3 20.1 19.5 16.4 19.5 11.6V5.8Z"
            fill="#2d89a8"
            stroke="#9ef2ff"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <path d="M12 5.2L7 7.4V11.5C7 14.8 9.1 17.5 12 18.6" fill="none" stroke="#e4fbff" stroke-width="1.3" stroke-linecap="round" />
        </svg>
      );

    case 'debuff':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="rgba(164, 72, 224, 0.28)" stroke="#d28cff" stroke-width="1.5" />
          <path
            d="M12 5.5C15.5 5.5 17.8 8.2 17.2 11.5C16.7 14.3 14.2 16 11.6 15.6C9.4 15.2 8.2 13.4 8.7 11.5C9.1 9.9 10.6 9.1 12 9.5C13 9.8 13.5 10.8 13.1 11.8"
            fill="none"
            stroke="#f0c8ff"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="#ff7db6" />
        </svg>
      );

    case 'steal':
      return (
        <svg {...common}>
          <path
            d="M6 17.5C6 12.5 8.5 8.5 12 5.5C13.5 8 15 10 17.5 11.5C15.5 15 13 18 9.5 19.5Z"
            fill="#d99a36"
            stroke="#fff0b3"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <path d="M5 9L9 6M8 4.5L12 3.5M14 4.5L18 7" stroke="#ffe599" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      );

    case 'bomb':
      return (
        <svg {...common}>
          <circle cx="11.2" cy="14" r="6.8" fill="#c93545" stroke="#ffd878" stroke-width="1.4" />
          <path d="M14.5 8.2L16.5 5.5L19.5 4.2" fill="none" stroke="#ffd878" stroke-width="1.6" stroke-linecap="round" />
          <path d="M18.8 2.5L20 5L22.2 4.5L20.3 6.2L21.5 8.2L19.2 7L17.4 8.5L17.8 6.1L15.8 4.8L18.2 4.4Z" fill="#fff2a8" />
          <circle cx="9.2" cy="12.2" r="1.8" fill="rgba(255, 240, 180, 0.7)" />
        </svg>
      );

    case 'buff':
    default:
      return (
        <svg {...common}>
          <path
            d="M12 3L14.4 9.2L21 10L15.8 14.3L17.4 20.8L12 17.2L6.6 20.8L8.2 14.3L3 10L9.6 9.2Z"
            fill="#e8b84b"
            stroke="#fff4c4"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
        </svg>
      );
  }
}
