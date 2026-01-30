import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// Keyboard language support
export const useKeyboardLanguage = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    const setKeyboardLanguage = (language: string) => {
      // Set document language
      document.documentElement.lang = language;
      
      // Set keyboard input method for different languages
      const inputs = document.querySelectorAll('input[type="text"], textarea');
      inputs.forEach((input) => {
        const element = input as HTMLInputElement | HTMLTextAreaElement;
        
        switch (language) {
          case 'hi':
            element.setAttribute('lang', 'hi');
            element.setAttribute('inputmode', 'text');
            // For Hindi: Enable Devanagari script
            element.style.fontFamily = 'system-ui, "Noto Sans Devanagari", sans-serif';
            break;
          case 'gu':
            element.setAttribute('lang', 'gu');
            element.setAttribute('inputmode', 'text');
            // For Gujarati: Enable Gujarati script
            element.style.fontFamily = 'system-ui, "Noto Sans Gujarati", sans-serif';
            break;
          default:
            element.setAttribute('lang', 'en');
            element.setAttribute('inputmode', 'text');
            element.style.fontFamily = 'system-ui, sans-serif';
        }
      });
    };

    setKeyboardLanguage(i18n.language);
    
    // Listen for language changes
    i18n.on('languageChanged', setKeyboardLanguage);
    
    return () => {
      i18n.off('languageChanged', setKeyboardLanguage);
    };
  }, [i18n]);

  return null;
};

// Direction support for RTL languages (if needed in future)
export const useLanguageDirection = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    const setDirection = (language: string) => {
      // Most Indian languages are LTR, but this can be extended for RTL languages
      const dir = ['ar', 'he', 'fa'].includes(language) ? 'rtl' : 'ltr';
      document.documentElement.dir = dir;
    };

    setDirection(i18n.language);
    i18n.on('languageChanged', setDirection);
    
    return () => {
      i18n.off('languageChanged', setDirection);
    };
  }, [i18n]);

  return null;
};

// Number and date formatting based on language
export const useLocalizedFormatting = () => {
  const { i18n } = useTranslation();

  const formatNumber = (number: number) => {
    const locale = i18n.language === 'hi' ? 'hi-IN' : 
                   i18n.language === 'gu' ? 'gu-IN' : 'en-IN';
    return new Intl.NumberFormat(locale).format(number);
  };

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const locale = i18n.language === 'hi' ? 'hi-IN' : 
                   i18n.language === 'gu' ? 'gu-IN' : 'en-IN';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(dateObj);
  };

  const formatCurrency = (amount: number) => {
    const locale = i18n.language === 'hi' ? 'hi-IN' : 
                   i18n.language === 'gu' ? 'gu-IN' : 'en-IN';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return { formatNumber, formatDate, formatCurrency };
};