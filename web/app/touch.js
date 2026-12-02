/**
 * Aquanet TV - Controlador: gestos de toque na tela da TV.
 * O estado do gesto fica num objeto local passado aos handlers.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        bindTouchControls() {
            const target = this.tvCanvas ? this.tvCanvas.parentElement : null;
            if (!target) return;

            const state = {
                startX: 0,
                startY: 0,
                startTime: 0,
                isSwiping: false,
                lastTapTime: 0,
                longPressTimer: null,
                isLongPress: false,
                isTwoFinger: false
            };

            target.addEventListener('touchstart', (e) => this.handleTouchStart(e, state), { passive: true });
            target.addEventListener('touchmove', (e) => this.handleTouchMove(e, state), { passive: false });
            target.addEventListener('touchend', (e) => this.handleTouchEnd(e, state), { passive: true });
        },

        handleTouchStart(e, state) {
            if (e.target.closest('#modal-login') || e.target.closest('#modal-playlist') || e.target.closest('#modal-vod') || e.target.closest('#modal-settings') || e.target.closest('#reminder-popup')) {
                return;
            }

            if (e.touches.length === 2) {
                state.isTwoFinger = true;
                if (state.longPressTimer) clearTimeout(state.longPressTimer);
                return;
            }

            if (e.touches.length === 1) {
                state.startX = e.touches[0].clientX;
                state.startY = e.touches[0].clientY;
                state.startTime = Date.now();
                state.isSwiping = true;
                state.isLongPress = false;
                state.isTwoFinger = false;

                if (state.longPressTimer) clearTimeout(state.longPressTimer);
                state.longPressTimer = setTimeout(() => {
                    state.isLongPress = true;
                    if (this.isGuideOpen) this.closeGuide();
                    else this.openGuide();
                }, 500);
            }
        },

        handleTouchMove(e, state) {
            if (!state.isSwiping || e.touches.length !== 1) return;
            const deltaY = Math.abs(e.touches[0].clientY - state.startY);
            const deltaX = Math.abs(e.touches[0].clientX - state.startX);
            if (deltaY > 12 || deltaX > 12) {
                if (state.longPressTimer) {
                    clearTimeout(state.longPressTimer);
                    state.longPressTimer = null;
                }
            }
            if (deltaY > 10 || deltaX > 10) {
                if (e.cancelable) e.preventDefault();
            }
        }
    });
})();
