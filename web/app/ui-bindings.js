/**
 * Aquanet TV - Controlador: ui-bindings.
 */
(function () {
    'use strict';

    const { escapeHtml, formatDateFull } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            togglePower() {
                this.isPowerOn = !this.isPowerOn;
    
                if (this.isPowerOn) {
                    this.tvCanvas.style.filter = 'none';
                    if (this.customVideo) this.customVideo.style.visibility = 'visible';
                    this.tuneChannelByIndex(this.currentChannelIndex, true);
                    this.showBanner(4000);
                } else {
                    this.hideLoadingSpinner();
                    if (this.channelLoadTimeout) {
                        clearTimeout(this.channelLoadTimeout);
                        this.channelLoadTimeout = null;
                    }
                    this.hideBanner();
                    this.closeGuide();
                    this.closeMiniGuide();
                    this.closeVod();
                    this.closeSettings();
                    this.closePlaylistModal();
                    this.stopVideoElement();
                    const ctx = this.tvCanvas.getContext('2d');
                    ctx.fillStyle = '#000000';
                    ctx.fillRect(0, 0, this.tvCanvas.width, this.tvCanvas.height);
                    this.tvCanvas.style.filter = 'brightness(0)';
                }
            },
    
            updateClock() {
                const now = new Date();
                const i18n = window.AquanetI18n;
                const rawDay = i18n ? i18n.formatDayShort(now) : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
                const dayStr = rawDay ? rawDay.charAt(0).toUpperCase() + rawDay.slice(1) : '';
                const month = now.getMonth() + 1;
                const date = now.getDate();
                const dateLabel = i18n ? i18n.formatDayMonth(now) : `${dayStr} ${String(date).padStart(2, '0')}/${String(month).padStart(2, '0')}`;

                let hours = now.getHours();
                const ampm = hours >= 12 ? 'p' : 'a';
                hours = hours % 12;
                hours = hours || 12;
                const minutes = String(now.getMinutes()).padStart(2, '0');

                // Tudo aqui muda no máximo a cada minuto. O intervalo é de 1s,
                // então sem esta checagem a interface era reescrita 60x mais.
                const bannerText = `${dayStr} ${String(date).padStart(2, '0')}/${String(month).padStart(2, '0')} ${hours}:${minutes}${ampm}`;
                const epgText = `${dayStr} ${hours}:${minutes}${ampm}`;
                const loginText = `${hours}:${minutes} ${ampm.toUpperCase()}`;
                const signature = `${bannerText}|${epgText}|${dateLabel}|${loginText}`;
                if (this._clockSignature === signature) return;
                this._clockSignature = signature;

                const bannerTimeEl = document.getElementById('banner-current-time');
                if (bannerTimeEl) bannerTimeEl.innerText = bannerText;

                const epgTimeEl = document.getElementById('epg-current-time');
                if (epgTimeEl) epgTimeEl.innerText = epgText;

                const epgDateEl = document.getElementById('epg-date-label');
                if (epgDateEl) epgDateEl.innerText = dateLabel;
    
                const loginClockEl = document.getElementById('modal-login-clock');
                if (loginClockEl) loginClockEl.innerText = loginText;
    
                const hourHand = document.getElementById('clock-hour-hand');
                const minHand = document.getElementById('clock-minute-hand');
                if (hourHand && minHand) {
                    const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
                    const mDeg = now.getMinutes() * 6;
                    const hRad = (hDeg - 90) * (Math.PI / 180);
                    const mRad = (mDeg - 90) * (Math.PI / 180);
                    hourHand.setAttribute('x2', (20 + 7 * Math.cos(hRad)).toFixed(1));
                    hourHand.setAttribute('y2', (20 + 7 * Math.sin(hRad)).toFixed(1));
                    minHand.setAttribute('x2', (20 + 10 * Math.cos(mRad)).toFixed(1));
                    minHand.setAttribute('y2', (20 + 10 * Math.sin(mRad)).toFixed(1));
                }
            },
    
            renderRemindersList() {
                const container = document.getElementById('settings-reminders-list');
                if (!container) return;
    
                const reminders = this.store.getReminders()
                    .slice()
                    .sort((a, b) => new Date(a.start) - new Date(b.start));
    
                if (!reminders.length) {
                    container.innerHTML = `<div class="settings-help">${escapeHtml(t('common.noScheduledPrograms'))}</div>`;
                    return;
                }
    
                container.innerHTML = reminders.map(reminder => `
                    <div class="reminder-row">
                        <span>${escapeHtml(reminder.title)}<br><small>${escapeHtml(reminder.channelNumber || '')} ${escapeHtml(reminder.channelName || '')} - ${escapeHtml(formatDateFull(reminder.start))}</small></span>
                        <button type="button" data-remove-reminder="${escapeHtml(reminder.id)}">${escapeHtml(t('common.cancel'))}</button>
                    </div>
                `).join('');
    
                container.querySelectorAll('[data-remove-reminder]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        this.store.removeReminder(btn.getAttribute('data-remove-reminder'));
                        this.renderRemindersList();
                        if (this.isGuideOpen) {
                            this.buildEPGGrid();
                            this.updateEPGSelection();
                        }
                    });
                });
            }
    });
})();
