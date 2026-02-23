import React from 'react';
import api from '../../services/api';
import { Palette, Calculator, Brain, BookOpen, Puzzle, Rocket, Clock, PenTool, Search, Zap } from 'lucide-react';
import GameCard from '../../components/child/GameCard';

const games = [
    {
        id: 'painting',
        title: 'Painting Studio',
        description: 'Draw anything you can imagine!',
        icon: Palette,
        color: 'from-pink-400 to-purple-500',
        to: '/child-dashboard/games/painting'
    },
    {
        id: 'math',
        title: 'Math Challenge',
        description: 'Solve fun numbers puzzles!',
        icon: Calculator,
        color: 'from-blue-400 to-cyan-500',
        to: '/child-dashboard/games/math'
    },
    {
        id: 'memory',
        title: 'Memory Match',
        description: 'Find the matching pairs!',
        icon: Brain,
        color: 'from-green-400 to-emerald-500',
        to: '/child-dashboard/games/memory'
    },
    {
        id: 'vocab',
        title: 'Word Wizard',
        description: 'Learn new magic words!',
        icon: BookOpen,
        color: 'from-yellow-400 to-orange-500',
        to: '/child-dashboard/games/vocab'
    },
    {
        id: 'puzzle',
        title: 'Logic Puzzles',
        description: 'Solve the patterns!',
        icon: Puzzle,
        color: 'from-red-400 to-pink-500',
        to: '/child-dashboard/games/puzzle'
    },
    {
        id: 'science',
        title: 'Science Explorer',
        description: 'Discover space & nature!',
        icon: Rocket,
        color: 'from-indigo-400 to-violet-500',
        to: '/child-dashboard/games/science'
    },
    {
        id: 'focus',
        title: 'Focus Timer',
        description: 'Stay focused and win!',
        icon: Clock,
        color: 'from-teal-400 to-green-500',
        to: '/child-dashboard/games/focus'
    },
    {
        id: 'story',
        title: 'Story Builder',
        description: 'Write your own adventure!',
        icon: PenTool,
        color: 'from-purple-400 to-indigo-500',
        to: '/child-dashboard/games/story'
    },
    {
        id: 'wordsearch',
        title: 'Word Search',
        description: 'Find hidden words!',
        icon: Search,
        color: 'from-orange-400 to-red-500',
        to: '/child-dashboard/games/word-search'
    },
    {
        id: 'quickbrain',
        title: 'Quick Brain',
        description: 'Think fast!',
        icon: Zap,
        color: 'from-yellow-400 to-lime-500',
        to: '/child-dashboard/games/quick-brain'
    }
];

const GamesArcade = () => {
    const [hiddenGames, setHiddenGames] = React.useState([]);

    React.useEffect(() => {
        const fetchChildProfile = async () => {
            const childId = localStorage.getItem('activeChildId');
            if (childId) {
                try {
                    // We can use the public list or if we have a way to get specific child.
                    // Since we are likely in a session with parent token or a public mode, let's try getting list.
                    const { data } = await api.get('/child');
                    const activeChild = data.find(c => c._id === childId);
                    if (activeChild && activeChild.hiddenGames) {
                        setHiddenGames(activeChild.hiddenGames);
                    }
                } catch (err) {
                    console.error("Failed to fetch child profile for game settings", err);
                }
            }
        };
        fetchChildProfile();
    }, []);

    const visibleGames = games.filter(g => !hiddenGames.includes(g.id));

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-comic font-black text-white drop-shadow-lg tracking-wide uppercase wave-text">
                    🎮 Game Arcade 🎮
                </h1>
                <p className="text-xl text-white/90 font-medium">Pick a game and start learning!</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4">
                {visibleGames.map(game => (
                    <GameCard
                        key={game.id}
                        {...game}
                    />
                ))}
            </div>
        </div>
    );
};

export default GamesArcade;
