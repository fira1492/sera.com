'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import am from '../locales/am.json';
import om from '../locales/om.json';
import ti from '../locales/ti.json';

const SettingsContext = createContext();

const translations = { en, am, om, ti };

export function SettingsProvider({ children }) {
    const [language, setLanguage] = useState('en');
    const [theme, setTheme] = useState('dark');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const savedLanguage = localStorage.getItem('language') || 'en';
        const savedTheme = localStorage.getItem('theme') || 'dark';
        setLanguage(savedLanguage);
        setTheme(savedTheme);
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted) {
            localStorage.setItem('language', language);
            localStorage.setItem('theme', theme);

            // Apply theme to document body
            if (theme === 'light') {
                document.documentElement.classList.add('light');
                document.documentElement.classList.remove('dark');
                document.body.style.backgroundColor = '#f8fafc';
                document.body.style.color = '#0f172a';
            } else {
                document.documentElement.classList.add('dark');
                document.documentElement.classList.remove('light');
                document.body.style.backgroundColor = '#030712';
                document.body.style.color = '#ffffff';
            }
        }
    }, [language, theme, mounted]);

    const t = (key) => {
        return translations[language]?.[key] || translations['en']?.[key] || key;
    };

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const changeLanguage = (lang) => {
        if (translations[lang]) {
            setLanguage(lang);
        }
    };

    const value = {
        language,
        theme,
        t,
        toggleTheme,
        changeLanguage,
        mounted
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => useContext(SettingsContext);
