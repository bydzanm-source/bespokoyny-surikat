// CoursesPage — курсы, занятия, доступ (§15.4)

import React from 'react';
import { courseCatalog } from '@content/courses/catalog';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const CoursesPage: React.FC = () => {
  const courses = Array.from(courseCatalog.values());

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Курсы</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="space-y-3">
            {courses.map((course) => (
              <div key={course.id} className="p-4 rounded-xl border border-purple-200 bg-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-purple-800">{course.title}</h4>
                    <p className="text-sm text-purple-600">7 уроков</p>
                  </div>
                  <span className="text-xs font-medium text-purple-600">Уроки 1-7</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomNavigation activeId="collection" />
    </div>
  );
};
