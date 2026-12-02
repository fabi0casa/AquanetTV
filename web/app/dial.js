/**
 * Aquanet TV - Controlador: dial.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            dialDigit(digit) {
                if (!this.isPowerOn) return;
                if (this.dialDigits.length >= 4) this.dialDigits = '';
                this.dialDigits += String(digit);
    
                if (this.osdDialDigits) this.osdDialDigits.innerText = this.dialDigits;
                if (this.osdDial) this.osdDial.classList.remove('hidden');
    
                if (this.dialTimeout) clearTimeout(this.dialTimeout);
                this.dialTimeout = setTimeout(() => this.confirmDial(), 1800);
            },
    
            confirmDial() {
                if (this.dialTimeout) clearTimeout(this.dialTimeout);
                this.dialTimeout = null;
    
                if (this.dialDigits.length > 0) {
                    const num = parseInt(this.dialDigits, 10);
                    this.dialDigits = '';
                    this.tuneByNumber(num);
                }
                if (this.osdDial) this.osdDial.classList.add('hidden');
            }
    });
})();
