import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('AUTH_TOKEN'));
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [error, setError] = useState(null);

    const fetchUserProfile = async () => {
        try {
            const response = await api.get('/users/me');
            const userData = response.data.data;
            setUser(userData);
            localStorage.setItem('userDetail', JSON.stringify(userData));
            return { success: true, data: userData };
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            return { success: false, error: error.message };
        }
    };

    const updateUserProfile = async (formData) => {
        try {
            const response = await api.post('/users/profile/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            await fetchUserProfile();
            return { success: true, data: response.data };
        } catch (error) {
            console.error("Failed to update profile", error);
            return { success: false, error: error.response?.data?.message || error.message };
        }
    };

    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('AUTH_TOKEN');
            const storedUser = localStorage.getItem('userDetail');

            if (storedToken) {
                setToken(storedToken);
                setIsAuthenticated(true);
                localStorage.setItem('isAuthenticated', 'true');

                if (storedUser) {
                    try {
                        setUser(JSON.parse(storedUser));
                    } catch (e) {
                        console.error("Failed to parse stored user", e);
                    }
                }

                try {
                    await fetchUserProfile();
                } catch (e) { }
            } else {
                setIsAuthenticated(false);
                localStorage.setItem('isAuthenticated', 'false');
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    const login = async (email, password) => {
        setError(null);
        try {
            const response = await api.post('/login', { username: email, password });
            const { accessToken } = response.data;

            if (accessToken) {
                localStorage.setItem('AUTH_TOKEN', accessToken);
                localStorage.setItem('isAuthenticated', 'true');
                setToken(accessToken);
                setIsAuthenticated(true);

                await fetchUserProfile();

                return { success: true };
            } else {
                throw new Error('No access token received');
            }
        } catch (err) {
            console.error("Login failed", err);
            let errorMessage = 'Login failed. Please check your credentials.';

            if (err.response && err.response.data) {
                if (err.response.data.message) {
                    errorMessage = err.response.data.message;
                } else if (err.response.data.errors) {
                    const errorValues = Object.values(err.response.data.errors).flat();
                    if (errorValues.length > 0) {
                        errorMessage = errorValues[0];
                    }
                }
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('AUTH_TOKEN');
        localStorage.removeItem('userDetail');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            logout,
            fetchUserProfile,
            updateUserProfile,
            loading,
            isAuthenticated,
            error
        }}>
            {children}
        </AuthContext.Provider>
    );
};
