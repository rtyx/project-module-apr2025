# Internationalization (i18n) Guide

This document explains how to use the internationalization system in the Kunsthaus application.

## Overview

The application supports four languages:
- **German (de)** - Default language
- **English (en)** - International audience

## Architecture

### File Structure
```
app/
├── [lang]/                    # Locale-based routing
│   ├── layout.tsx            # Locale-specific layout
│   ├── page.tsx              # Homepage with locale
│   └── test/                 # Test page for i18n
├── i18n/                     # Internationalization files
│   ├── locales/              # Translation files
│   │   ├── de.json           # German translations
│   │   └── en.json           # English translations
│   ├── hooks/                 # React hooks
│   │   └── use-translations.ts
│   ├── settings.ts            # Locale configuration
│   └── utils.ts               # Utility functions
├── ui/
│   └── language-switcher/     # Language switcher component
└── middleware.ts              # Locale routing middleware
```

### URL Structure
- `/de` - German version
- `/en` - English version
- `/` - Redirects to `/de` (default)

## Usage

### 1. Using Translations in Components

```tsx
import { useTranslations } from '@/app/i18n/hooks/use-translations';

export function MyComponent() {
  const { t, locale, changeLocale } = useTranslations();

  return (
    <div>
      <h1>{t('homepage.title', 'Fallback Text')}</h1>
      <p>Current language: {locale}</p>
      <button onClick={() => changeLocale('en')}>
        Switch to English
      </button>
    </div>
  );
}
```

### 2. Translation Function

The `t()` function takes two parameters:
- `key`: The translation key (e.g., 'navigation.home')
- `fallback`: Fallback text if translation is missing

```tsx
// Simple key
t('navigation.home') // Returns "Startseite" in German

// Nested key
t('homepage.hero.title') // Returns "Sammlung Online" in German

// With fallback
t('unknown.key', 'Default Text') // Returns "Default Text" if key doesn't exist
```

### 3. Available Hooks and Functions

#### `useTranslations()`
Returns an object with:
- `t`: Translation function
- `locale`: Current locale
- `otherLocales`: Array of other available locales
- `translations`: Raw translation object
- `isLoading`: Loading state
- `changeLocale`: Function to change locale

#### `useLocale()`
Returns the current locale from context.

### 4. Adding New Translations

1. **Add to all locale files** in `app/i18n/locales/`
2. **Use nested keys** for organization
3. **Provide fallbacks** in the `t()` function

Example:
```json
// de.json
{
  "newSection": {
    "title": "Neuer Titel",
    "description": "Neue Beschreibung"
  }
}

// en.json
{
  "newSection": {
    "title": "New Title",
    "description": "New Description"
  }
}
```

Usage:
```tsx
<h1>{t('newSection.title', 'New Title')}</h1>
<p>{t('newSection.description', 'New Description')}</p>
```

## Components

### Language Switcher

The language switcher is automatically included in the sidebar and allows users to change languages.

```tsx
import { LanguageSwitcher } from '@/app/ui/language-switcher';

// The component automatically handles:
// - Current locale display
// - Available language options
// - Locale switching
// - URL updates
```

## Configuration

### Adding New Locales

1. **Update `app/i18n/settings.ts`**:
```ts
export const locales = ['de', 'en'] as const;
export const localeNames: Record<Locale, string> = {
  // ... existing locales
  es: 'Español',
};
export const localeFlags: Record<Locale, string> = {
  // ... existing locales
  es: '🇪🇸',
};
```

2. **Create locale file** `app/i18n/locales/es.json`
3. **Add translations** for all keys
4. **Update middleware** if needed

### Changing Default Locale

Update `app/i18n/settings.ts`:
```ts
export const defaultLocale: Locale = 'en'; // Change from 'de' to 'en'
```

## Best Practices

1. **Always provide fallbacks** in the `t()` function
2. **Use nested keys** for better organization
3. **Keep translations consistent** across all locales
4. **Test all languages** when adding new features
5. **Use semantic keys** that describe the content, not the language

## Troubleshooting

### Common Issues

1. **Translation not found**: Check if the key exists in all locale files
2. **Hydration mismatch**: Ensure components using `useTranslations` are client-side
3. **Locale not changing**: Check if the middleware is properly configured
4. **Missing translations**: Verify all locale files have the same structure

### Debug Mode

Add logging to see what's happening:
```tsx
const { t, locale, translations } = useTranslations();
console.log('Current locale:', locale);
console.log('Available translations:', translations);
```

## Migration from Existing Code

1. **Replace hardcoded text** with `t()` function calls
2. **Update navigation links** to include locale prefix
3. **Test all languages** to ensure consistency
4. **Update any language-specific logic** to use the new system

## Performance Considerations

- Translations are loaded dynamically based on the current locale
- Fallback to default locale if a translation fails to load
- No unnecessary translation loading for unused locales
