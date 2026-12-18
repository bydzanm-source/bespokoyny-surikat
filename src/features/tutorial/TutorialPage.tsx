// TutorialPage — обучение (§15.1)

import React from 'react';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const TutorialPage: React.FC = () => {
  const slides = [
    {
      title: 'Беспокойный Сурикат',
      copy: 'Это ваша пещера. Заглядывай к сурикату, заботься о нём и понемногу обустраивай ваш дом.',
    },
    {
      title: 'Исполняй хотелки',
      copy: 'Открой «Хотелки» в пещере. Там каждый день есть маленькие дела для тебя и суриката.',
    },
    {
      title: 'Гуляйте вместе',
      copy: 'За 5000 шагов за день сурикат найдёт сундук.',
    },
    {
      title: 'Расти вместе с картами',
      copy: 'В сундуках лежат обрывки карт. Загляни в «Коллекцию» и повысь уровень любимой практики.',
    },
    {
      title: 'Обустраивай пещеру',
      copy: 'Трать звёзды в лавке. Открой «Коллекция → Вещи», чтобы примерить новый облик.',
    },
  ];

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Обучение</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <div className="space-y-4">
              {slides.map((slide, index) => (
                <div key={index} className="p-4 rounded-xl border border-purple-200 bg-purple-50">
                  <h4 className="font-semibold text-purple-800">{slide.title}</h4>
                  <p className="text-purple-600">{slide.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
