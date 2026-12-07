/**
 * Aquanet TV - Núcleo de internacionalização.
 * Os textos vivem em web/locales/*.json e chegam aqui por locales/locales.js.
 */
(function () {
    'use strict';

    const DEFAULT_LANGUAGE = 'pt-BR';
    const FALLBACK_LANGUAGE = 'pt-BR';

    const LANGUAGES = [
        { code: 'pt-BR', file: 'pt-br', name: 'Português (Brasil)', short: 'PT' },
        { code: 'en', file: 'en', name: 'English', short: 'EN' },
        { code: 'es', file: 'es', name: 'Español', short: 'ES' },
        { code: 'fr', file: 'fr', name: 'Français', short: 'FR' },
        { code: 'de', file: 'de', name: 'Deutsch', short: 'DE' }
    ];

    const listeners = [];
    let currentLanguage = DEFAULT_LANGUAGE;
    let data = (window.AquanetLocales && typeof window.AquanetLocales === 'object') ? window.AquanetLocales : {};

    function normalizeLanguage(value) {
        const code = String(value || '').trim().toLowerCase();
        if (!code) return null;
        if (code === 'pt' || code.indexOf('pt-') === 0 || code.indexOf('pt_') === 0) return 'pt-BR';
        if (code === 'en' || code.indexOf('en-') === 0 || code.indexOf('en_') === 0) return 'en';
        if (code === 'es' || code.indexOf('es-') === 0 || code.indexOf('es_') === 0) return 'es';
        if (code === 'fr' || code.indexOf('fr-') === 0 || code.indexOf('fr_') === 0) return 'fr';
        if (code === 'de' || code.indexOf('de-') === 0 || code.indexOf('de_') === 0) return 'de';
        return null;
    }

    function detectSystemLanguage() {
        const candidates = [];
        try {
            if (navigator.languages && navigator.languages.length) candidates.push.apply(candidates, navigator.languages);
            if (navigator.language) candidates.push(navigator.language);
        } catch (e) {}
        for (let i = 0; i < candidates.length; i++) {
            const normalized = normalizeLanguage(candidates[i]);
            if (normalized) return normalized;
        }
        return DEFAULT_LANGUAGE;
    }

    function getStoredLanguage() {
        try {
            const store = window.AquanetStore;
            const settings = store && typeof store.getSettings === 'function' ? store.getSettings() : null;
            return settings && settings.language ? normalizeLanguage(settings.language) : null;
        } catch (e) {
            return null;
        }
    }

    function hasChosenLanguage() {
        return Boolean(getStoredLanguage());
    }

    function dictionaryFor(code) {
        const normalized = normalizeLanguage(code) || DEFAULT_LANGUAGE;
        return (data && data[normalized]) || {};
    }

    function localeFor(code) {
        return normalizeLanguage(code) || DEFAULT_LANGUAGE;
    }

    function lookup(key, code) {
        if (!key) return '';
        const dict = dictionaryFor(code);
        if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
        return null;
    }

    function resolvePluralKey(key, vars, code) {
        if (!vars || typeof vars.count !== 'number') return key;
        const dict = dictionaryFor(code);
        let category = 'other';
        try {
            category = new Intl.PluralRules(localeFor(code)).select(vars.count);
        } catch (e) {}
        const candidates = [key + '.' + category, key + '.other', key + '.one', key];
        for (let i = 0; i < candidates.length; i++) {
            if (Object.prototype.hasOwnProperty.call(dict, candidates[i])) return candidates[i];
        }
        return key;
    }

    function interpolate(text, vars) {
        if (!vars || typeof text !== 'string') return text;
        return text.replace(/\{(\w+)\}/g, function (match, name) {
            return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match;
        });
    }

    function t(key, vars) {
        const pluralKey = resolvePluralKey(key, vars, currentLanguage);
        let value = lookup(pluralKey, currentLanguage);
        if (value === null) value = lookup(pluralKey, FALLBACK_LANGUAGE);
        if (value === null) value = lookup(key, currentLanguage);
        if (value === null) value = lookup(key, FALLBACK_LANGUAGE);
        if (value === null) value = key;
        return interpolate(value, vars);
    }

    function apply(root) {
        const scope = root || document;
        if (!scope || !scope.querySelectorAll) return;

        scope.querySelectorAll('[data-i18n]').forEach(function (el) {
            el.textContent = t(el.getAttribute('data-i18n'));
        });
        scope.querySelectorAll('[data-i18n-html]').forEach(function (el) {
            el.innerHTML = t(el.getAttribute('data-i18n-html'));
        });
        scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
            el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
        });
        scope.querySelectorAll('[data-i18n-title]').forEach(function (el) {
            el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
        });
        scope.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
            el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
        });
        scope.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
            el.setAttribute('alt', t(el.getAttribute('data-i18n-alt')));
        });
    }

    function updateDocumentLanguage(code) {
        try {
            document.documentElement.setAttribute('lang', code);
            document.title = t('app.title');
        } catch (e) {}
    }

    function setLanguage(code, options) {
        const normalized = normalizeLanguage(code) || DEFAULT_LANGUAGE;
        currentLanguage = normalized;
        updateDocumentLanguage(normalized);
        apply(document);
        const opts = options && typeof options === 'object' ? options : {};
        if (opts.persist !== false) {
            try {
                const store = window.AquanetStore;
                if (store && typeof store.saveSettings === 'function') {
                    store.saveSettings({ language: normalized });
                }
            } catch (e) {}
        }
        if (opts.notify !== false) {
            listeners.slice().forEach(function (fn) {
                try { fn(normalized); } catch (e) { console.warn('[i18n] listener', e); }
            });
        }
        return normalized;
    }

    function onChange(fn) {
        if (typeof fn === 'function') listeners.push(fn);
        return function () {
            const idx = listeners.indexOf(fn);
            if (idx !== -1) listeners.splice(idx, 1);
        };
    }

    function init() {
        const stored = getStoredLanguage();
        currentLanguage = stored || detectSystemLanguage();
        updateDocumentLanguage(currentLanguage);
        apply(document);
        return currentLanguage;
    }

    function getLanguage() {
        return currentLanguage;
    }

    function getLanguageName(code) {
        const normalized = normalizeLanguage(code) || currentLanguage;
        const found = LANGUAGES.find(function (item) { return item.code === normalized; });
        return found ? found.name : normalized;
    }

    function capitalize(text) {
        if (!text) return '';
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function dayNames() {
        return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    }

    function formatDayMonth(value) {
        const date = value instanceof Date ? value : new Date(value);
        if (isNaN(date.getTime())) return '--/--';
        const weekday = capitalize(formatDayShort(date));
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return weekday + ' ' + day + '/' + month;
    }

    function formatDateTime(value) {
        const date = value instanceof Date ? value : new Date(value);
        if (isNaN(date.getTime())) return '--/--';
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return capitalize(formatDayShort(date)) + ' ' + day + '/' + month + ' ' + hours + ':' + minutes;
    }

    function formatUnixDate(value) {
        const n = Number(value);
        if (!Number.isFinite(n) || n <= 0) return t('common.unlimited');
        return formatDate(new Date(n * 1000), { year: 'numeric', month: '2-digit', day: '2-digit' });
    }

    function formatDayShort(value) {
        const date = value instanceof Date ? value : new Date(value);
        if (isNaN(date.getTime())) return '';
        try {
            return new Intl.DateTimeFormat(localeFor(currentLanguage), { weekday: 'short' }).format(date);
        } catch (e) {
            return dayNames()[date.getDay()] || '';
        }
    }

    function formatDate(value, options) {
        const date = value instanceof Date ? value : new Date(value);
        if (isNaN(date.getTime())) return '';
        try {
            return new Intl.DateTimeFormat(localeFor(currentLanguage), options || {}).format(date);
        } catch (e) {
            return date.toLocaleDateString();
        }
    }

    window.AquanetI18n = {
        LANGUAGES: LANGUAGES,
        DEFAULT_LANGUAGE: DEFAULT_LANGUAGE,
        FALLBACK_LANGUAGE: FALLBACK_LANGUAGE,
        normalizeLanguage: normalizeLanguage,
        detectSystemLanguage: detectSystemLanguage,
        hasChosenLanguage: hasChosenLanguage,
        getLanguage: getLanguage,
        getLanguageName: getLanguageName,
        setLanguage: setLanguage,
        init: init,
        apply: apply,
        t: t,
        onChange: onChange,
        formatDayShort: formatDayShort,
        formatDayMonth: formatDayMonth,
        formatDateTime: formatDateTime,
        formatUnixDate: formatUnixDate,
        formatDate: formatDate
    };

    init();
})();
