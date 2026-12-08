/**
 * Aquanet TV - Controlador: dom-bindings.
 */
(function () {
    'use strict';

    const { CHANNEL_LOGO_ATTR } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            bindChannelLogoFallback() {
                if (this.logoFallbackBound) return;
                this.logoFallbackBound = true;
                document.addEventListener('error', (e) => {
                    const img = e.target;
                    if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-logo-fallback')) return;
                    img.removeAttribute('data-logo-fallback');
                    img.src = CHANNEL_LOGO_ATTR;
                }, true);
            },
    
            bindPlaylistModal() {
                if (!this.modalPlaylist) return;
    
                const cancel = document.getElementById('btn-cancel-playlist');
                if (cancel) cancel.addEventListener('click', () => this.closePlaylistModal());

                const close = document.getElementById('btn-close-playlist');
                if (close) close.addEventListener('click', () => this.closePlaylistModal());
    
                const confirm = document.getElementById('btn-confirm-playlist');
                if (confirm) confirm.addEventListener('click', () => this.confirmPlaylistSelection());
            },
    
            bindReminderPopup() {
                const watch = document.getElementById('reminder-watch');
                if (watch) watch.addEventListener('click', () => this.watchReminder());
    
                const dismiss = document.getElementById('reminder-dismiss');
                if (dismiss) dismiss.addEventListener('click', () => this.hideReminderPopup());
            }
    });
})();
