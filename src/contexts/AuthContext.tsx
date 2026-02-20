import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '../types';
import { getUserByCredentials, initializeStorage } from '../lib/storage';

interface AuthContextType {
    user: User | null;
    login: (username: string, password: string) => boolean;
    logout: () => void;
    isManager: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SESSION_KEY = 'chr_session';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        initializeStorage();
        const saved = localStorage.getItem(SESSION_KEY);
        if (saved) {
            try {
                setUser(JSON.parse(saved));
            } catch {
                localStorage.removeItem(SESSION_KEY);
            }
        }
    }, []);

    const login = (username: string, password: string): boolean => {
        const found = getUserByCredentials(username, password);
        if (found) {
            setUser(found);
            localStorage.setItem(SESSION_KEY, JSON.stringify(found));
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(SESSION_KEY);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isManager: user?.role === 'manager' }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
