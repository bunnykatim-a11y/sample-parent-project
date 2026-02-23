
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ActivityProvider } from './context/ActivityContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ChildProfile from './pages/ChildProfile';
import Activities from './pages/Activities';
import Insights from './pages/Insights';

// Child Mode Imports
import ChildLayout from './layouts/ChildLayout';
// Child Games Imports
import PaintingGame from './pages/child/games/PaintingGame';
import MathGame from './pages/child/games/MathGame';
import MemoryGame from './pages/child/games/MemoryGame';
import VocabularyGame from './pages/child/games/VocabularyGame';
import PuzzleGame from './pages/child/games/PuzzleGame';
import ScienceGame from './pages/child/games/ScienceGame';
import FocusGame from './pages/child/games/FocusGame';
import StoryGame from './pages/child/games/StoryGame';
import WordSearchGame from './pages/child/games/WordSearchGame';
import BrainChallengeGame from './pages/child/games/BrainChallengeGame';
import ChildDashboard from './pages/child/ChildDashboard';
import ChildHome from './pages/child/ChildHome';

// Talent Games Imports
import SingAndShine from './pages/child/talent/SingAndShine';
import RhythmTap from './pages/child/talent/RhythmTap';
import StoryAdventure from './pages/child/talent/StoryAdventure';
import EmotionGame from './pages/child/talent/EmotionGame';
import TalentRoulette from './pages/child/talent/TalentRoulette';
import DrawingJam from './pages/child/talent/DrawingJam';
import VoiceActor from './pages/child/talent/VoiceActor';
import TalentShowcase from './pages/child/talent/TalentShowcase';
import BeatMaker from './pages/child/talent/BeatMaker';
import ConfidenceChallenge from './pages/child/talent/ConfidenceChallenge';

import ErrorBoundary from './components/common/ErrorBoundary';

// ... other imports

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <ActivityProvider>
                    <ErrorBoundary>
                        <Routes>
                            {/* ... Landing ... */}
                            <Route path="/" element={<Landing />} />

                            {/* Child Mode Routes */}
                            <Route path="/child-dashboard" element={<ChildLayout />}>
                                <Route index element={<Navigate to="guest" replace />} />
                                <Route path=":childId" element={<ChildDashboard />} />
                                <Route path=":childId/game/painting" element={<PaintingGame />} />
                                <Route path=":childId/game/math" element={<MathGame />} />
                                <Route path=":childId/game/memory" element={<MemoryGame />} />
                                <Route path=":childId/game/vocab" element={<VocabularyGame />} />
                                <Route path=":childId/game/puzzle" element={<PuzzleGame />} />
                                <Route path=":childId/game/science" element={<ScienceGame />} />
                                <Route path=":childId/game/focus" element={<FocusGame />} />
                                <Route path=":childId/game/story" element={<StoryGame />} />
                                <Route path=":childId/game/word-search" element={<WordSearchGame />} />
                                <Route path=":childId/game/brain-challenge" element={<BrainChallengeGame />} />

                                {/* Talent Games Routes */}
                                <Route path=":childId/game/talent/sing" element={<SingAndShine />} />
                                <Route path=":childId/game/talent/rhythm" element={<RhythmTap />} />
                                <Route path=":childId/game/talent/story-adventure" element={<StoryAdventure />} />
                                <Route path=":childId/game/talent/emotion" element={<EmotionGame />} />
                                <Route path=":childId/game/talent/roulette" element={<TalentRoulette />} />
                                <Route path=":childId/game/talent/drawing-jam" element={<DrawingJam />} />
                                <Route path=":childId/game/talent/voice-actor" element={<VoiceActor />} />
                                <Route path=":childId/game/talent/showcase" element={<TalentShowcase />} />
                                <Route path=":childId/game/talent/beat-maker" element={<BeatMaker />} />
                                <Route path=":childId/game/talent/confidence" element={<ConfidenceChallenge />} />

                                {/* Legacy routes if needed or redirect */}
                            </Route>

                            {/* Parent Mode Routes (Protected by simple PIN logic in AuthContext) */}
                            <Route element={<ProtectedRoute />}>
                                <Route element={<DashboardLayout />}>
                                    <Route path="/dashboard" element={<Dashboard />} />
                                    <Route path="/dashboard/activities" element={<Activities />} />
                                    <Route path="/dashboard/insights" element={<Insights />} />
                                    <Route path="/dashboard/child-profile" element={<ChildProfile />} />
                                </Route>
                            </Route>

                            {/* Catch all */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </ErrorBoundary>
                </ActivityProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
