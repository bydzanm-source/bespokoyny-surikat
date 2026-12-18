import { describe, it, expect, vi } from 'vitest';
import { performAdventure } from '@game/legacyAdventure';
import { defaultProfile } from '@game/state';
const day = 20000;

describe('совместимость сундуков и раскопок', () => {
  it('покупает походный сундук за 2 кристалла и открывает без двойного списания', () => {
    const initial = { ...defaultProfile, wallet: { stars: 0, crystals: 5 } };
    const bought = performAdventure(initial, {kind:'buyChest',key:'common'}, day)!.next;
    expect(bought.wallet.crystals).toBe(3);
    expect(bought.chestCounts.common).toBe(1);
    const opened = performAdventure(bought, {kind:'openChest',key:'common'}, day)!.next;
    expect(opened.wallet).toEqual({stars:25,crystals:3});
    expect(opened.chestCounts.common).toBe(0);
    expect(Object.values(opened.inventory).reduce((total, n) => total + n, 0)).toBe(1);
    expect(performAdventure(opened, {kind:'openChest',key:'common'}, day)).toBeNull();
    expect(initial.wallet.crystals).toBe(5);
  });
  it('не открывает раскопки без пяти задач, сохраняет результат и не выдаёт его повторно', () => {
    expect(performAdventure(defaultProfile,{kind:'startDig'},day)).toBeNull();
    const eligible = { ...defaultProfile, days:{[day]:15}, activityDays:{[day]:{steps:5000}} };
    const random = vi.spyOn(Math,'random').mockReturnValue(0);
    try {
      const started = performAdventure(eligible,{kind:'startDig'},day)!.next;
      expect(started.vitality).toBe(90);
      expect(started.expedition?.swings).toBe(8);
      const found = performAdventure(started,{kind:'digCell',index:0},day)!.next;
      expect(found.expedition?.marks[0]).toBe('found');
      expect(performAdventure(found,{kind:'digCell',index:0},day)).toBeNull();
      const deeper = performAdventure(found,{kind:'descendDig'},day)!.next;
      expect(deeper.expedition?.depth).toBe(1);
      expect(deeper.expedition?.swings).toBe(7);
      const target = performAdventure(deeper,{kind:'digCell',index:0},day)!.next;
      const finished = performAdventure(target,{kind:'finishDig'},day)!.next;
      expect(finished.wallet.stars).toBe(10);
      expect(finished.expedition).toBeNull();
      expect(performAdventure(finished,{kind:'finishDig'},day)).toBeNull();
    } finally { random.mockRestore(); }
  });
});
