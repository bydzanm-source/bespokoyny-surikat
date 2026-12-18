// Каталог курсов (§15.4)
// 18 курсов, 7 уровней каждый

import { CourseDefinition, CourseLessonDefinition } from '@shared/types';

const courseThemes = [
  { id: 'alchemist', title: 'Алхимик' },
  { id: 'artist', title: 'Художник' },
  { id: 'astronaut', title: 'Космонавт' },
  { id: 'chef', title: 'Шеф-повар' },
  { id: 'detective', title: 'Детектив' },
  { id: 'explorer', title: 'Исследователь' },
  { id: 'gardener', title: 'Садовник' },
  { id: 'kind-habits', title: 'Добрые привычки' },
  { id: 'knight', title: 'Рыцарь' },
  { id: 'ninja', title: 'Ниндзя' },
  { id: 'professor', title: 'Профессор' },
  { id: 'samurai', title: 'Самурай' },
  { id: 'sleepy', title: 'Соня' },
  { id: 'small-pauses', title: 'Маленькие паузы' },
  { id: 'spot-the-good', title: 'Замечай хорошее' },
  { id: 'student', title: 'Студент' },
  { id: 'surfer', title: 'Сёрфер' },
  { id: 'zombie', title: 'Зомбик' },
];

export const COURSES: CourseDefinition[] = courseThemes.map((theme) => ({
  id: theme.id,
  title: theme.title,
  lessons: Array.from({ length: 7 }, (_, i) => {
    const lessonNum = i + 1;
    const lesson: CourseLessonDefinition = {
      id: `${theme.id}-lesson-${lessonNum}`,
      title: `Урок ${lessonNum}: ${theme.title}`,
      sections: [
        {
          id: `${theme.id}-lesson-${lessonNum}-section-1`,
          title: `Теория урока ${lessonNum}`,
          text: `Текст теории урока ${lessonNum} курса ${theme.title}.`,
        },
        {
          id: `${theme.id}-lesson-${lessonNum}-section-2`,
          title: `Практика урока ${lessonNum}`,
          text: `Практическое задание урока ${lessonNum}.`,
        },
      ],
      questions: [
        {
          id: `${theme.id}-lesson-${lessonNum}-q1`,
          prompt: `Вопрос урока ${lessonNum} курса ${theme.title}?`,
          choices: ['Вариант А', 'Вариант Б', 'Вариант В'],
          correct: 0,
          explanation: 'Объяснение правильного ответа.',
        },
      ],
    };
    return lesson;
  }),
}));

export const courseCatalog = new Map(COURSES.map((c) => [c.id, c]));

export function getCourse(id: string): CourseDefinition | undefined {
  return courseCatalog.get(id);
}
