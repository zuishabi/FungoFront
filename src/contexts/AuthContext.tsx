/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { getCurrentUser, type JwtPayload } from '../utils/token';

interface AuthContextType {
    user: JwtPayload | null;
    login: (token: string,remember:boolean) => void;
    logout: () => void;
    avatarTime: number;
    freshAvatar:()=>void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
};

interface AuthProviderProps {
    children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<JwtPayload | null>(getCurrentUser())
    const [avatarTime,setTime] = useState(0)

    const login = (token: string,remember:boolean) => {
        if (remember){
            localStorage.setItem("token", token)
        }else{
            sessionStorage.setItem("token",token)
        }
        
        setUser(getCurrentUser())
    };

    const logout = () => {
        localStorage.removeItem('token')
        sessionStorage.removeItem('token')
        setUser(null)
    };

    const freshAvatar = () => {
        setTime(Date.now())
    }

    return (
        <AuthContext.Provider value={{ user, login, logout,avatarTime,freshAvatar}}>
            {children}
        </AuthContext.Provider>
    );
};