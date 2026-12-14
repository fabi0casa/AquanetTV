/**
 * Aquanet TV - Preview ao vivo do guia.
 * Em várias TVs (LG webOS, por exemplo) o canvas não copia o vídeo em
 * reprodução. Nesses casos o próprio elemento de vídeo é movido para a caixa
 * do preview enquanto o guia está aberto e volta ao lugar ao fechar.
 */
(function () {
    'use strict';

    const STYLE_PROPS = [
        'position', 'top', 'left', 'right', 'bottom', 'width', 'height',
        'maxWidth', 'maxHeight', 'margin', 'objectFit', 'zIndex', 'borderRadius'
    ];
    // display fica de fora: quem manda nele é o player (onplaying / stop).

    Object.assign(window.RetroTVController.prototype, {
        guidePreviewBox() {
            return this.pipCanvas ? this.pipCanvas.parentNode : null;
        },

        canShowGuidePreview() {
            const video = this.customVideo;
            if (!video) return false;
            const ch = this.channels[this.currentChannelIndex];
            if (!ch || ch.type !== 'iptv') return false;
            if (this.isChannelInNoSignalState) return false;
            if (video.style.display === 'none') return false;
            return video.readyState >= 1;
        },

        attachGuidePreview() {
            const video = this.customVideo;
            const box = this.guidePreviewBox();
            if (!video || !box) return;
            if (!this.canShowGuidePreview()) {
                this.detachGuidePreview();
                return;
            }

            if (!this.guidePreviewHome) {
                this.guidePreviewHome = { parent: video.parentNode, next: video.nextSibling };
            }
            if (!video._guidePreviewStyle) video._guidePreviewStyle = {};
            const saved = video._guidePreviewStyle;

            STYLE_PROPS.forEach(prop => {
                if (!(prop in saved)) saved[prop] = video.style[prop];
            });

            video.style.position = 'absolute';
            video.style.top = '0';
            video.style.left = '0';
            video.style.right = 'auto';
            video.style.bottom = 'auto';
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.maxWidth = 'none';
            video.style.maxHeight = 'none';
            video.style.margin = '0';
            video.style.objectFit = 'cover';
            video.style.zIndex = '6';
            video.style.display = 'block';

            if (video.parentNode !== box) box.appendChild(video);
            box.classList.add('is-live');
        },

        detachGuidePreview() {
            const video = this.customVideo;
            if (!video || !video._guidePreviewStyle) {
                if (this.pipCanvas && this.pipCanvas.parentNode) {
                    this.pipCanvas.parentNode.classList.remove('is-live');
                }
                return;
            }

            const saved = video._guidePreviewStyle;
            STYLE_PROPS.forEach(prop => {
                video.style[prop] = saved[prop] || '';
            });
            video._guidePreviewStyle = null;

            const home = this.guidePreviewHome;
            if (home && home.parent) {
                if (home.next && home.next.parentNode === home.parent) {
                    home.parent.insertBefore(video, home.next);
                } else {
                    home.parent.appendChild(video);
                }
            }
            this.guidePreviewHome = null;

            const box = this.guidePreviewBox();
            if (box) box.classList.remove('is-live');
        }
    });
})();
