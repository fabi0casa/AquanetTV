/**
 * Aquanet TV - Controlador: guide-timeline.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            renderTimelineHeader() {
                const now = new Date();
                const baseMin = now.getMinutes() < 30 ? 0 : 30;
                const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), baseMin, 0, 0);
                this.guideWindowStartMs = windowStart.getTime();
                this.guideWindowEndMs = this.guideWindowStartMs + 3 * 60 * 60 * 1000;
    
                const dateHeader = document.getElementById('epg-date-label');
                if (dateHeader) {
                    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
                    dateHeader.innerText = `${days[now.getDay()]} ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;
                }
    
                const headerContainer = document.getElementById('epg-timeline-header-track');
                if (!headerContainer) return;
                headerContainer.innerHTML = '';
                for (let i = 0; i < 6; i++) {
                    const slotTime = new Date(this.guideWindowStartMs + i * 30 * 60 * 1000);
                    const slotDiv = document.createElement('div');
                    slotDiv.className = 'epg-time-slot-header';
                    slotDiv.id = `epg-time-slot-${i}`;
                    slotDiv.innerText = window.formatTime12 ? window.formatTime12(slotTime) : '';
                    headerContainer.appendChild(slotDiv);
                }
            }
    });
})();
