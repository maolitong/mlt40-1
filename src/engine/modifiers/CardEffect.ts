import { Card, CardRarity, CardCategory } from '@/types';
import { CARDS, CARD_MAP } from '@/data';

export function getRandomCards(
  count: number,
  unlockedCardIds: string[],
  excludeIds: string[] = []
): Card[] {
  const pool = CARDS.filter(
    (c) => unlockedCardIds.includes(c.id) && !excludeIds.includes(c.id)
  );
  const result: Card[] = [];
  const used = new Set<string>();

  const actualPool = pool.length > 0 ? pool : CARDS.filter((c) => !excludeIds.includes(c.id));

  while (result.length < count && used.size < actualPool.length) {
    const weighted = weightedPick(actualPool, used);
    if (weighted) {
      result.push(weighted);
      used.add(weighted.id);
    } else {
      break;
    }
  }

  return result;
}

function weightedPick(pool: Card[], used: Set<string>): Card | null {
  const available = pool.filter((c) => !used.has(c.id));
  if (available.length === 0) return null;

  const weights: Record<CardRarity, number> = {
    common: 60,
    rare: 30,
    epic: 10,
  };

  const weightedPool = available.flatMap((card) =>
    Array(weights[card.rarity]).fill(card)
  );

  return weightedPool[Math.floor(Math.random() * weightedPool.length)];
}

export function getCardById(id: string): Card | undefined {
  return CARD_MAP[id];
}

export function getDefaultUnlockedCards(): string[] {
  return CARDS.filter((c) => c.rarity === 'common').map((c) => c.id);
}

export function filterCardsByCategory(
  cards: Card[],
  category: CardCategory
): Card[] {
  return cards.filter((c) => c.category === category);
}

export function getAllCardIds(): string[] {
  return CARDS.map((c) => c.id);
}
