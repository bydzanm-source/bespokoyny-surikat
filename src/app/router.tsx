// Router — навигация по пяти основным разделам (§15.1)
// React Router в режиме, совместимом со статическим хостингом (§5)

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WelcomePage } from '@pages/WelcomePage';
import { CavePage } from '@pages/CavePage';
import { CollectionPage } from '@pages/CollectionPage';
import { ShopPage } from '@pages/ShopPage';
import { ProfilePage } from '@pages/ProfilePage';
import { StoryPage } from '@pages/StoryPage';
import { MissionsPage } from '@features/missions/MissionsPage';
import { AlbumPage } from '@features/album/AlbumPage';
import { MailPage } from '@features/mail/MailPage';
import { CraftingPage } from '@features/crafting/CraftingPage';
import { QuietPage } from '@features/quiet/QuietPage';
import { JokersPage } from '@features/jokers/JokersPage';
import { CoursesPage } from '@features/courses/CoursesPage';
import { ExpeditionsPage } from '@features/expeditions/ExpeditionsPage';
import { WardrobePage } from '@features/wardrobe/WardrobePage';
import { ChatPage } from '@features/chat/ChatPage';
import { TutorialPage } from '@features/tutorial/TutorialPage';
import { LevelsPage } from '@features/levels/LevelsPage';
import { PostcardStudioPage } from '@features/postcard/PostcardStudioPage';
import { MomentDiaryPage } from '@features/moment-diary/MomentDiaryPage';
import { ReadPage } from '@features/read/ReadPage';

export const Router: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/cave" element={<CavePage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/story" element={<StoryPage />} />
        {/* Вложенные экраны (§15.1) */}
        <Route path="/missions" element={<MissionsPage />} />
        <Route path="/album" element={<AlbumPage />} />
        <Route path="/mail" element={<MailPage />} />
        <Route path="/crafting" element={<CraftingPage />} />
        <Route path="/quiet" element={<QuietPage />} />
        <Route path="/jokers" element={<JokersPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/expeditions" element={<ExpeditionsPage />} />
        <Route path="/wardrobe" element={<WardrobePage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="/levels" element={<LevelsPage />} />
        <Route path="/postcard-studio" element={<PostcardStudioPage />} />
        <Route path="/moment-diary" element={<MomentDiaryPage />} />
        <Route path="/read" element={<ReadPage />} />
      </Routes>
    </BrowserRouter>
  );
};
