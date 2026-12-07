/**
 * Aquanet TV - Atalho 5x OK: abre direto a aba de controle remoto.
 * Serve para quem ficou com um botão sem função conseguir configurar tudo
 * pelo próprio controle, sem depender de nenhuma tecla especial.
 */
(function () {
    'use strict';

    const REPEATS = 5;
    const WINDOW_MS = 1600;

    Object.assign(window.RetroTVController.prototype, {
        bindSettingsShortcut() {
            if (this.settingsShortcutBound) return;
            this.settingsShortcutBound = true;
            this.okPressTimes = [];

            window.addEventListener('keydown', (event) => {
                if (event.ctrlKey || event.altKey || event.metaKey) return;
                if (this.systemKeyboardOpen || this.isRemoteLearnOpen) return;
                if (this.remapAction || this.remoteTestMode || this.detectAwaitKey) return;

                const target = event.target;
                if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

                // Só o OK de verdade conta; teclas desconhecidas não entram.
                const action = this.resolveRemoteAction(event.key, event.keyCode || event.which || 0);
                if (action !== 'ok') return;

                const now = Date.now();
                this.okPressTimes = this.okPressTimes.filter(t => now - t <= WINDOW_MS);
                this.okPressTimes.push(now);
                if (this.okPressTimes.length < REPEATS) return;

                this.okPressTimes = [];
                event.preventDefault();
                event.stopImmediatePropagation();
                this.openSettings('remote');
                const status = document.getElementById('remote-test-status');
                if (status) {
                    status.classList.add('active');
                    status.innerText = 'Atalho 5x OK: escolha um perfil ou use "Testar Botões" para mapear as teclas do seu controle.';
                }
            }, true);
        }
    });
})();
