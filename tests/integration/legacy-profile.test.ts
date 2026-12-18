import { describe, expect, it } from 'vitest';
import { defaultProfile } from '@game/state';
import { migrateLegacy } from '@infrastructure/storage/migrateLegacy';

describe('старое сохранение', () => {
  it('переносит баланс, инвентарь, экипировку, карты и историю', () => {
    const result = migrateLegacy(JSON.stringify({ petName:'Тест', stars:90, crystals:7, level:4,
      outfit:'plain', rug:'stars', inventory:{lamp:2}, cardLevels:{affirmation:3},
      cardPieces:{affirmation:4}, messages:[{role:'assistant',content:'Привет'}] }), defaultProfile)!;
    expect(result.wallet).toEqual({stars:90,crystals:7});
    expect(result.inventory).toEqual({lamp:2});
    expect(result.equipped.rug).toBe('stars');
    expect(result.playerCards).toEqual([{ cardId:'affirmation', level:3, copies:4, completed:false }]);
    expect(result.messages).toEqual([{role:'assistant',content:'Привет'}]);
  });
  it('не принимает повреждённое сохранение', () => {
    expect(migrateLegacy('{invalid', defaultProfile)).toBeNull();
    expect(migrateLegacy('{"unknown":"shape"}', defaultProfile)).toBeNull();
  });
});
