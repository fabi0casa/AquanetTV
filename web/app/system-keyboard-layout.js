/**
 * Aquanet TV - Layout do teclado virtual do sistema.
 * Camadas por tipo de caractere; as ações ficam no rodapé do teclado.
 * As linhas extras mudam com o idioma (acentos e teclas próprias).
 */
(function () {
    'use strict';

    const BASE_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm,.-'];

    const LANGUAGE_ROWS = {
        'pt-BR': { base: ['1234567890', 'qwertyuiop', 'asdfghjklç', 'zxcvbnm,.-'], extra: 'áàâãéêíóôõúü' },
        en: { base: BASE_ROWS, extra: '' },
        es: { base: ['1234567890', 'qwertyuiop', 'asdfghjklñ', 'zxcvbnm,.-'], extra: 'áéíóúü' },
        fr: { base: ['1234567890', 'azertyuiop', 'qsdfghjklm', 'wxcvbn,.-'], extra: 'éèêàçùîïôûœ' },
        de: { base: ['1234567890', 'qwertzuiop', 'asdfghjklöä', 'yxcvbnm,.-'], extra: 'üß' }
    };

    const SYMBOL_ROWS = [
        '!@#$%&*()_',
        "-+=[]{}:;\"'",
        '/\\|<>~^`°§',
        '¬ªºçÇ,.?'
    ];

    const ACTION_DEFS = [
        { id: 'shift', label: 'Aa', hintKey: 'keyboard.shift' },
        { id: 'symbols', label: '?123', hintKey: 'keyboard.symbols' },
        { id: 'space', labelKey: 'keyboard.space' },
        { id: 'backspace', labelKey: 'keyboard.backspace', hintKey: 'keyboard.backspaceHint' },
        { id: 'clear', labelKey: 'keyboard.clear', hintKey: 'keyboard.clearHint' }
    ];

    function t(key) {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.t(key) : key;
    }

    function currentLanguage() {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.getLanguage() : 'pt-BR';
    }

    function rowsFor(language, upper) {
        const config = LANGUAGE_ROWS[language] || LANGUAGE_ROWS['pt-BR'];
        const rows = config.base.slice();
        if (config.extra) rows.push(config.extra);
        if (!upper) return rows;
        return rows.map(row => row.replace(/[a-zà-öø-ÿ]/g, ch => ch.toUpperCase()));
    }

    function actions() {
        return ACTION_DEFS.map(def => ({
            id: def.id,
            label: def.labelKey ? t(def.labelKey) : def.label,
            hint: def.hintKey ? t(def.hintKey) : ''
        }));
    }

    window.AquanetKeyboardLayout = {
        get layers() {
            const language = currentLanguage();
            return {
                lower: rowsFor(language, false),
                upper: rowsFor(language, true),
                symbols: SYMBOL_ROWS
            };
        },
        get rows() {
            return rowsFor(currentLanguage(), false);
        },
        get actions() {
            return actions();
        }
    };
})();
