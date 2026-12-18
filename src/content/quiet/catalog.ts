// Каталог тишины и сказок на ночь (§15.4)
// Звуки и покой, затем сказки

export const QUIET_SCENES = [
  { id: 'dusk', title: 'Сумерки', fragments: 7 },
  { id: 'forest', title: 'Лес', fragments: 7 },
  { id: 'lake', title: 'Озеро', fragments: 7 },
  { id: 'moon', title: 'Луна', fragments: 7 },
  { id: 'peace', title: 'Мир', fragments: 7 },
  { id: 'serenity', title: 'Благоустройство', fragments: 7 },
  { id: 'stars', title: 'Звёзды', fragments: 7 },
];

export type QuietSceneId = (typeof QUIET_SCENES)[number]['id'];
