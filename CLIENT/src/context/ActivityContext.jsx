import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';
import { logActivity } from '../services/activityLogger';

const ActivityContext = createContext();

export const useActivity = () => useContext(ActivityContext);

export const ActivityProvider = ({ children }) => {
    const [activities, setActivities] = useState([]);

    // Load from API on mount
    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const { data } = await api.get('/activity/all');
                if (data && Array.isArray(data)) {
                    // Normalize data structure if needed
                    const formatted = data.map(log => ({
                        ...log,
                        id: log._id || log.id, // Handle _id from Mongo
                        gameName: log.title || log.gameName || 'Activity',
                        createdAt: log.createdAt || log.timestamp || new Date().toISOString()
                    }));
                    console.log("ActivityContext: Fetched " + formatted.length + " activities");
                    setActivities(formatted);
                } else {
                    console.warn("ActivityContext: API returned non-array", data);
                    setActivities([]);
                }
            } catch (err) {
                console.error("Failed to fetch activities:", err);
                // Fallback to local storage if offline
                const saved = localStorage.getItem('parentpal_activities');
                if (saved) {
                    try {
                        const parsed = JSON.parse(saved);
                        if (Array.isArray(parsed)) setActivities(parsed);
                    } catch (e) {
                        setActivities([]);
                    }
                }
            }
        };

        fetchActivities();

        // Cross-tab synchronization
        const handleStorageChange = (e) => {
            if (e.key === 'parentpal_activities' && e.newValue) {
                try {
                    const newActivities = JSON.parse(e.newValue);
                    if (Array.isArray(newActivities)) {
                        setActivities(newActivities);
                    }
                } catch (err) {
                    console.error("Failed to sync activities across tabs", err);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Save to localStorage as backup/cache
    useEffect(() => {
        localStorage.setItem('parentpal_activities', JSON.stringify(activities));
    }, [activities]);

    const addActivity = async (activity) => {
        // Optimistic UI Update
        const newActivity = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString(),
            // Defaults
            xpEarned: 0,
            duration: 0,
            completed: false,
            score: 0,
            category: 'Education',
            gameType: 'Generic',
            ...activity
        };
        setActivities(prev => [newActivity, ...prev]);

        // Send to Backend via Central Logger
        try {
            await logActivity({
                childId: activity.childId,
                childName: activity.childName || 'Child',
                gameName: activity.gameName,
                gameType: activity.gameType,
                category: activity.category,
                duration: activity.duration,
                score: activity.score,
                xpEarned: activity.xpEarned, // Ensure XP is passed if pre-calculated
                level: activity.level,
                metadata: activity.metadata,
                completed: activity.completed
            });
        } catch (err) {
            console.error("ActivityContext: Logger failed silently", err);
        }
    };

    const getActivitiesByChild = (childId) => {
        return activities.filter(a => a.childId === childId);
    };

    const getRecentActivities = (limit = 10) => {
        return activities.slice(0, limit);
    };

    const getTotalXPByChild = (childId) => {
        return activities
            .filter(a => a.childId === childId)
            .reduce((sum, curr) => sum + (curr.xpEarned || 0), 0);
    };

    const getWeeklyStats = () => {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const weeklyActivities = activities.filter(a => new Date(a.createdAt) >= oneWeekAgo);
        const previousWeekActivities = activities.filter(a => {
            const date = new Date(a.createdAt);
            const twoWeeksAgo = new Date();
            twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
            return date >= twoWeeksAgo && date < oneWeekAgo;
        });

        const currentCount = weeklyActivities.length;
        const prevCount = previousWeekActivities.length;

        // Calculate percentage change
        let progress = 0;
        if (prevCount === 0) {
            progress = currentCount > 0 ? 100 : 0;
        } else {
            progress = Math.round(((currentCount - prevCount) / prevCount) * 100);
        }

        return {
            count: currentCount,
            progress: progress,
            xp: weeklyActivities.reduce((sum, a) => sum + (a.xpEarned || 0), 0),
            duration: weeklyActivities.reduce((sum, a) => sum + (a.duration || 0), 0)
        };
    };

    const getMostPlayedGame = (childId) => {
        const childActivities = childId ? getActivitiesByChild(childId) : activities;
        if (childActivities.length === 0) return { name: 'None', count: 0 };

        const counts = {};
        childActivities.forEach(a => {
            const name = a.gameName || a.gameType || 'Unknown';
            counts[name] = (counts[name] || 0) + 1;
        });

        let maxName = '';
        let maxCount = 0;
        Object.entries(counts).forEach(([name, count]) => {
            if (count > maxCount) {
                maxCount = count;
                maxName = name;
            }
        });

        return { name: maxName, count: maxCount };
    };

    const exportActivities = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activities, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "parentpal_activities_export.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const value = {
        activities,
        addActivity,
        getActivitiesByChild,
        getRecentActivities,
        getTotalXPByChild,
        getWeeklyStats,
        getMostPlayedGame,
        exportActivities
    };

    return (
        <ActivityContext.Provider value={value}>
            {children}
        </ActivityContext.Provider>
    );
};
