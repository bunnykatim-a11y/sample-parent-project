
import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkLoggedIn();
    }, []);

    const checkLoggedIn = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const { data } = await api.get('/auth/me');
                setUser(data);
            } else {
                // Auto-login to Family Mode if no token
                await accessFamilyMode();
            }
        } catch (error) {
            console.error("Auth check failed:", error);
            localStorage.removeItem('token');
            // Retry family access
            await accessFamilyMode();
        } finally {
            setLoading(false);
        }
    };

    const accessFamilyMode = async () => {
        try {
            const { data } = await api.post('/auth/family-access');
            localStorage.setItem('token', data.token);
            setUser({ _id: data._id, email: data.email });
        } catch (err) {
            console.error("Failed to access family mode", err);
        }
    };

    const login = async () => {
        // Just re-trigger family mode if needed
        await accessFamilyMode();
    };

    const logout = () => {
        // In family mode, logout might just lock parent view?
        // For now, clear token
        localStorage.removeItem('token');
        setUser(null);
    };

    const value = {
        user,
        loading,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
