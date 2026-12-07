/**
 * Aquanet TV - Layout do teclado virtual do sistema.
 * Camadas por tipo de caractere; as ações ficam no rodapé do teclado.
 */
(function () {
    'use strict';

    const LOWER_ROWS = [
        '1234567890',
        'qwertyuiop',
        'asdfghjklç',
        'zxcvbnm,.-',
        'áàâãéêíóôõúü'
    ];

    const UPPER_ROWS = [
        '1234567890',
        'QWERTYUIOP',
        'ASDFGHJKLÇ',
        'ZXCVBNM,.-',
        'ÁÀÂÃÉÊÍÓÔÕÚÜ'
    ];

    const SYMBOL_ROWS = [
        '!@#$%&*()_',
        "-+=[]{}:;\"'",
        '/\\|<>~^`°§',
        '¬ªºçÇ,.?'
    ];

    window.AquanetKeyboardLayout = {
        layers: {
            lower: LOWER_ROWS,
            upper: UPPER_ROWS,
            symbols: SYMBOL_ROWS
        },
        rows: LOWER_ROWS,
        // Rótulos só com caracteres que existem em qualquer fonte de TV:
        // glifos como ⌫ e ⇧ viram quadradinho vazio em algumas TVs.
        actions: [
            { id: 'shift', label: 'Aa', hint: 'Maiúsculas' },
            { id: 'symbols', label: '?123', hint: 'Símbolos' },
            { id: 'space', label: 'espaço' },
            { id: 'backspace', label: 'Apagar', hint: 'Apaga 1 caractere' },
            { id: 'clear', label: 'Limpar', hint: 'Limpa tudo' }
        ]
    };
})();
