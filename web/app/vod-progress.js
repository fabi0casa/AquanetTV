/**
 * Aquanet TV - Barra de progresso do player de VOD (filme/série).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        bindVodProgress() {
            const track = document.getElementById('vod-progress-track');
            if (!track || this.vodProgressBound) return;
            this.vodProgressBound = true;

            this.vodProgressTrack = track;
            this.vodProgressFill = document.getElementById('vod-progress-fill');
            this.vodProgressBuffer = document.getElementById('vod-progress-buffer');
            this.vodProgressThumb = document.getElementById('vod-progress-thumb');
            this.vodProgressCurrent = document.getElementById('vod-progress-current');
            this.vodProgressTotal = document.getElementById('vod-progress-total');

            const video = this.vodVideo;
            if (video) {
                ['timeupdate', 'durationchange', 'loadedmetadata', 'progress', 'emptied'].forEach(evt => {
                    video.addEventListener(evt, () => this.updateVodProgress());
                });
            }

            const seekFromEvent = (event) => {
                const rect = track.getBoundingClientRect();
                if (!rect.width) return;
                const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
                this.seekVodToRatio(ratio);
                this.updateVodProgress();
            };

            track.addEventListener('pointerdown', (event) => {
                this.vodProgressDragging = true;
                if (track.setPointerCapture) track.setPointerCapture(event.pointerId);
                seekFromEvent(event);
            });
            track.addEventListener('pointermove', (event) => {
                if (this.vodProgressDragging) seekFromEvent(event);
            });
            track.addEventListener('pointerup', () => { this.vodProgressDragging = false; });
            track.addEventListener('pointercancel', () => { this.vodProgressDragging = false; });
        },

        formatVodTime(value) {
            const total = Math.max(0, Math.floor(Number(value) || 0));
            const hours = Math.floor(total / 3600);
            const minutes = Math.floor((total % 3600) / 60);
            const seconds = String(total % 60).padStart(2, '0');
            if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`;
            return `${String(minutes).padStart(2, '0')}:${seconds}`;
        },

        seekVodToRatio(ratio) {
            const video = this.vodVideo;
            if (!video || !isFinite(video.duration) || video.duration <= 0) return;
            const target = Math.max(0, Math.min(video.duration, ratio * video.duration));
            try { video.currentTime = target; } catch (e) {}
        },

        updateVodProgress() {
            if (!this.vodProgressTrack) return;

            const video = this.vodVideo;
            const duration = video && isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
            const current = video && isFinite(video.currentTime) ? video.currentTime : 0;
            const ratio = duration ? Math.min(1, current / duration) : 0;
            const percent = (ratio * 100).toFixed(2) + '%';

            if (this.vodProgressFill && this.vodProgressFill.style.width !== percent) {
                this.vodProgressFill.style.width = percent;
            }
            if (this.vodProgressThumb && this.vodProgressThumb.style.left !== percent) {
                this.vodProgressThumb.style.left = percent;
            }
            if (this.vodProgressCurrent) this.vodProgressCurrent.textContent = this.formatVodTime(current);
            if (this.vodProgressTotal) this.vodProgressTotal.textContent = this.formatVodTime(duration);

            if (this.vodProgressBuffer) {
                let buffered = 0;
                if (video && video.buffered && video.buffered.length && duration) {
                    buffered = video.buffered.end(video.buffered.length - 1) / duration;
                }
                const bufferedPercent = (Math.min(1, buffered) * 100).toFixed(2) + '%';
                if (this.vodProgressBuffer.style.width !== bufferedPercent) {
                    this.vodProgressBuffer.style.width = bufferedPercent;
                }
            }

            this.vodProgressTrack.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
            this.vodProgressTrack.setAttribute('aria-valuetext',
                `${this.formatVodTime(current)} ${window.AquanetI18n.t('common.of')} ${this.formatVodTime(duration)}`);

            this.trackVodWatchProgress();
        },

        resetVodProgress() {
            if (this.vodProgressFill) this.vodProgressFill.style.width = '0%';
            if (this.vodProgressBuffer) this.vodProgressBuffer.style.width = '0%';
            if (this.vodProgressThumb) this.vodProgressThumb.style.left = '0%';
            if (this.vodProgressCurrent) this.vodProgressCurrent.textContent = '00:00';
            if (this.vodProgressTotal) this.vodProgressTotal.textContent = '00:00';
            if (this.vodProgressTrack) {
                this.vodProgressTrack.setAttribute('aria-valuenow', '0');
                this.vodProgressTrack.setAttribute('aria-valuetext', '00:00 ' + window.AquanetI18n.t('common.of') + ' 00:00');
            }
        }
    });
})();
