// Каталог практик / тренажёров (§15.3)
// 9 тренажёров, 7 уровней каждый, реакции суриката

import { PracticeDefinition, PracticeLevelDefinition } from '@shared/types';

const levels: PracticeLevelDefinition[] = Array.from({ length: 7 }, (_, i) => {
  const level = i + 1;
  return {
    level,
    sections: [
      {
        id: `section-${level}-1`,
        title: `Уровень ${level} — начало`,
        text: `Первая часть упражнения уровня ${level}.`,
      },
      {
        id: `section-${level}-2`,
        title: `Уровень ${level} — продолжение`,
        text: `Вторая часть упражнения уровня ${level}.`,
      },
    ],
    questions: [
      {
        id: `q-${level}-1`,
        prompt: `Вопрос уровня ${level}?`,
        choices: ['Вариант А', 'Вариант Б', 'Вариант В'],
        correct: 0,
        explanation: 'Правильный ответ помогает сурикату.',
      },
    ],
  };
});

export const PRACTICES: PracticeDefinition[] = [
  {
    id: 'pause',
    title: 'Маленькая пауза перед ответом',
    levels,
  },
  {
    id: 'senses',
    title: 'Вернись в комнату',
    levels,
  },
  {
    id: 'kindness',
    title: 'Пара слов себе',
    levels,
  },
  {
    id: 'small',
    title: 'Дело на одну минуту',
    levels,
  },
  {
    id: 'breath',
    title: 'Дыхание',
    levels,
  },
  {
    id: 'hike',
    title: 'Прогулка',
    levels,
  },
  {
    id: 'kind',
    title: 'Доброта',
    levels,
  },
  {
    id: 'treat',
    title: 'Лакомство',
    levels,
  },
  {
    id: 'wash',
    title: 'Ванна',
    levels,
  },
];

export const practiceCatalog = new Map(PRACTICES.map((p) => [p.id, p]));

export function getPractice(id: string): PracticeDefinition | undefined {
  return practiceCatalog.get(id);
}
