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
        actions: [
            { id: 'shift', label: '⇧', hint: 'Maiúsculas' },
            { id: 'symbols', label: '?123', hint: 'Símbolos' },
            { id: 'space', label: 'espaço' },
            { id: 'backspace', label: '⌫', hint: 'Apaga 1 caractere' },
            { id: 'clear', label: 'AC', hint: 'Limpa tudo' }
        ]
    };
})();
