/**
 * Aquanet TV - Controlador: fim do gesto de toque (swipe, toque duplo, atalhos).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        handleTouchEnd(e, state) {
            if (state.longPressTimer) {
                clearTimeout(state.longPressTimer);
                state.longPressTimer = null;
            }

            if (state.isTwoFinger) {
                state.isTwoFinger = false;
                if (Date.now() - state.startTime < 450) this.toggleGuide();
                return;
            }

            if (state.isLongPress) {
                state.isLongPress = false;
                return;
            }

            if (!state.isSwiping) return;
            state.isSwiping = false;

            const touch = e.changedTouches[0];
            const diffX = touch.clientX - state.startX;
            const diffY = touch.clientY - state.startY;
            const absX = Math.abs(diffX);
            const absY = Math.abs(diffY);
            const duration = Date.now() - state.startTime;
            const screenW = window.innerWidth;
            const screenH = window.innerHeight;

            if (state.startX < 50 && diffX > 55 && absX > absY) {
                if (!this.isMiniGuideOpen && !this.isGuideOpen) this.openMiniGuide();
                return;
            }
            if (state.startX > (screenW - 60) && diffX < -45 && absX > absY) {
                if (this.isGuideOpen) this.closeGuide();
                else this.openGuide();
                return;
            }
            if (state.startY > (screenH - 75) && diffY < -40 && absY > absX) {
                if (!this.isGuideOpen) this.openGuide();
                return;
            }
            if (state.startY < 75 && diffY > 40 && absY > absX) {
                if (this.isGuideOpen) this.closeGuide();
                else this.openGuide();
                return;
            }

            if (absX > 50 && absX > absY) {
                if (diffX > 0) this.dispatchRemoteAction('right');
                else this.dispatchRemoteAction('left');
                return;
            }

            if (absY > 40 && absY > absX) {
                const isLeftSide = state.startX < (screenW * 0.45);
                if (isLeftSide && !this.isGuideOpen && !this.isMiniGuideOpen) {
                    if (diffY < 0) this.volumeUp();
                    else this.volumeDown();
                } else {
                    if (diffY < 0) this.dispatchRemoteAction('up');
                    else this.dispatchRemoteAction('down');
                }
                return;
            }

            if (absX < 20 && absY < 20 && duration < 350) {
                const now = Date.now();
                if (now - state.lastTapTime < 320) {
                    this.toggleCRT();
                    state.lastTapTime = 0;
                } else {
                    state.lastTapTime = now;
                    setTimeout(() => {
                        if (state.lastTapTime === now) {
                            if (this.isGuideOpen) this.guideSelectCurrent();
                            else if (this.isMiniGuideOpen) this.miniGuideSelectCurrent();
                            else this.toggleBanner();
                        }
                    }, 250);
                }
            }
        }
    });
})();
