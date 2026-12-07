/**
 * Aquanet TV - Controlador: assistente de tecla desconhecida.
 * Quando um controle manda um código fora do catálogo, o app pergunta uma
 * única vez o que a tecla faz e guarda a resposta por plataforma/código.
 */
(function () {
    'use strict';

    const ACTIONS = [
        { id: 'back', label: 'Voltar / Sair' },
        { id: 'settings', label: 'Menu / Configurações' },
        { id: 'ch_up', label: 'Canal +' },
        { id: 'ch_down', label: 'Canal -' },
        { id: 'info', label: 'INFO' },
        { id: 'guide', label: 'Guia de programação' },
        { id: 'play_pause', label: 'Play / Pause' },
        { id: 'vol_up', label: 'Volume +' },
        { id: 'vol_down', label: 'Volume -' },
        { id: 'mute', label: 'Mudo' },
        { id: 'red', label: 'Botão vermelho' },
        { id: 'green', label: 'Botão verde' },
        { id: 'yellow', label: 'Botão amarelo' },
        { id: 'blue', label: 'Botão azul' },
        { id: 'ok', label: 'Usar como OK' }
    ];

    function platformId() {
        return (window.AquanetRemotePlatform && window.AquanetRemotePlatform.id) || 'browser';
    }

    function learnKeyId(key, code) {
        const c = Number(code) || 0;
        const k = String(key || '').toLowerCase();
        if (c > 0) return `${platformId()}:c${c}`;
        return `${platformId()}:k${k}`;
    }

    Object.assign(window.RetroTVController.prototype, {
        getLearnedKeys() {
            const state = this.remoteProfileState;
            if (!state.learned || typeof state.learned !== 'object') state.learned = {};
            return state.learned;
        },

        learnedActionFor(key, code) {
            if (!key && !Number(code)) return null;
            const value = this.getLearnedKeys()[learnKeyId(key, code)];
            return value && value !== 'ignore' ? value : null;
        },

        canLearnRemoteKey() {
            const platform = window.AquanetRemotePlatform;
            if (!platform || !platform.learnsKeys) return false;
            if (this.systemKeyboardOpen || this.remapAction || this.remoteTestMode) return false;
            if (this.detectAwaitKey || this.isRemoteLearnOpen) return false;
            const active = document.activeElement;
            if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return false;
            return true;
        },

        // Retorna true quando a tecla foi tratada (assistente aberto ou ignorada).
        captureUnknownKey(key, code) {
            if (!key && !Number(code)) return false;
            if (!this.canLearnRemoteKey()) return false;
            const id = learnKeyId(key, code);
            const saved = this.getLearnedKeys()[id];
            if (saved === 'ignore') return true;
            if (saved) return false;

            this.isRemoteLearnOpen = true;
            this.remoteLearnKey = key || '';
            this.remoteLearnCode = Number(code) || 0;
            this.remoteLearnIndex = 0;
            this.remoteLearnId = id;
            this.renderRemoteLearn();
            return true;
        },

        renderRemoteLearn() {
            const box = document.getElementById('remote-learn');
            const list = document.getElementById('remote-learn-list');
            const info = document.getElementById('remote-learn-key');
            if (!box || !list) return;

            if (info) {
                const platform = window.AquanetRemotePlatform || {};
                const keyLabel = this.remoteLearnKey && this.remoteLearnKey !== 'Unidentified'
                    ? this.remoteLearnKey
                    : 'tecla física';
                info.innerText = `${platform.label || 'Controle'} • ${keyLabel} • código ${this.remoteLearnCode || 'sem número'}`;
            }

            list.innerHTML = ACTIONS.map((action, idx) => `
                <button type="button" data-learn-action="${action.id}" class="${idx === this.remoteLearnIndex ? 'focused' : ''}">${action.label}</button>
            `).join('');

            list.querySelectorAll('[data-learn-action]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.remoteLearnIndex = ACTIONS.findIndex(a => a.id === btn.getAttribute('data-learn-action'));
                    this.applyRemoteLearn();
                });
            });

            box.classList.remove('hidden');
            const current = list.querySelector('.focused');
            if (current) current.scrollIntoView({ block: 'nearest' });
        },

        moveRemoteLearn(delta) {
            if (!this.isRemoteLearnOpen) return;
            this.remoteLearnIndex = (this.remoteLearnIndex + delta + ACTIONS.length) % ACTIONS.length;
            const buttons = Array.from(document.querySelectorAll('#remote-learn-list [data-learn-action]'));
            buttons.forEach((btn, idx) => btn.classList.toggle('focused', idx === this.remoteLearnIndex));
            const current = buttons[this.remoteLearnIndex];
            if (current) current.scrollIntoView({ block: 'nearest' });
        },

        applyRemoteLearn(ignore) {
            if (!this.isRemoteLearnOpen) return;
            const action = ignore ? 'ignore' : ACTIONS[this.remoteLearnIndex];
            if (action && action !== 'ignore') this.getLearnedKeys()[this.remoteLearnId] = action.id;
            else this.getLearnedKeys()[this.remoteLearnId] = 'ignore';

            this.store.saveRemoteProfile(this.remoteProfileState);
            this.closeRemoteLearn();
        },

        closeRemoteLearn() {
            this.isRemoteLearnOpen = false;
            this.remoteLearnKey = '';
            this.remoteLearnCode = 0;
            const box = document.getElementById('remote-learn');
            if (box) box.classList.add('hidden');
        }
    });
})();
