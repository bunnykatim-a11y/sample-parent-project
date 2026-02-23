import { useRef, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { useActivity } from '../context/ActivityContext';

const useGameSession = (gameName, category = 'Education') => {
    const { childId } = useParams();
    const { addActivity } = useActivity();
    const startTime = useRef(Date.now());
    const [xp, setXp] = useState(0);
    const [completedChallenges, setCompletedChallenges] = useState([]);

    // Load progress from localStorage on mount
    useEffect(() => {
        const savedProgress = localStorage.getItem(`parentpal_progress_${childId}_${gameName}`);
        if (savedProgress) {
            const { xp: savedXp, challenges } = JSON.parse(savedProgress);
            setXp(savedXp || 0);
            setCompletedChallenges(challenges || []);
        }
    }, [childId, gameName]);

    // Save progress to localStorage whenever it changes
    useEffect(() => {
        if (childId) {
            localStorage.setItem(`parentpal_progress_${childId}_${gameName}`, JSON.stringify({
                xp,
                challenges: completedChallenges
            }));
        }
    }, [xp, completedChallenges, childId, gameName]);

    const startSession = () => {
        startTime.current = Date.now();
        // Backend logging for non-guest
        if (childId && childId !== 'guest') {
            api.post('/activity/start', {
                childId,
                gameName,
                timestamp: startTime.current
            }).catch(err => console.error("Failed to start session", err));
        }
    };

    const completeChallenge = (earnedXp, challengeId) => {
        setXp(prev => prev + earnedXp);
        if (challengeId && !completedChallenges.includes(challengeId)) {
            setCompletedChallenges(prev => [...prev, challengeId]);
        }
    };

    const completeSession = async (score, level, metadata = {}) => {
        const duration = (Date.now() - startTime.current) / 1000;

        // Update local stats
        setXp(prev => prev + (score || 0));

        // Add to Global Activity Context
        try {
            addActivity({
                childId,
                gameName,
                activityType: 'game',
                category,
                gameType: category === 'Talent' ? 'Creativity' : 'Learning',
                duration,
                score,
                level,
                metadata,
                completed: true,
                timestamp: new Date().toISOString()
            });
        } catch (e) {
            console.error("Failed to add activity to context", e);
        }


    };

    const resetSession = () => {
        setXp(0);
        setCompletedChallenges([]);
        localStorage.removeItem(`parentpal_progress_${childId}_${gameName}`);
    };

    // Auto-start session on mount
    useEffect(() => {
        startSession();
    }, []);

    return {
        childId,
        xp,
        completedChallenges,
        startSession,
        completeChallenge,
        completeSession,
        resetSession
    };
};

export default useGameSession;
