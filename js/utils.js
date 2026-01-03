/**
 * HDB Smart Booking System - Utilities
 * Common utility functions
 * @version 2.0.0
 */

const Utils = {
    /**
     * Format date to Arabic locale
     * @param {string|Date} date - Date to format
     * @param {Object} options - Intl options
     * @returns {string} - Formatted date
     */
    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        return new Date(date).toLocaleDateString('ar-EG', { ...defaultOptions, ...options });
    },

    /**
     * Format time to Arabic locale
     * @param {string|Date} date - Date to format
     * @returns {string} - Formatted time
     */
    formatTime(date) {
        return new Date(date).toLocaleTimeString('ar-EG', {
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Format currency in EGP
     * @param {number} amount - Amount to format
     * @returns {string} - Formatted currency
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('ar-EG', {
            style: 'currency',
            currency: 'EGP',
            minimumFractionDigits: 0
        }).format(amount);
    },

    /**
     * Format number with Arabic numerals
     * @param {number} num - Number to format
     * @returns {string} - Formatted number
     */
    formatNumber(num) {
        return new Intl.NumberFormat('ar-EG').format(num);
    },

    /**
     * Format file size
     * @param {number} bytes - Size in bytes
     * @returns {string} - Formatted size
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 بايت';
        
        const units = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
        const k = 1024;
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i];
    },

    /**
     * Format phone number
     * @param {string} phone - Phone number
     * @returns {string} - Formatted phone
     */
    formatPhone(phone) {
        if (!phone) return '';
        
        phone = phone.replace(/\D/g, '');
        
        if (phone.length === 11) {
            return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`;
        }
        
        return phone;
    },

    /**
     * Mask national ID for privacy
     * @param {string} nationalId - National ID
     * @returns {string} - Masked ID
     */
    maskNationalId(nationalId) {
        if (!nationalId || nationalId.length !== 14) return nationalId;
        return nationalId.slice(0, 4) + '******' + nationalId.slice(-4);
    },

    /**
     * Mask email for privacy
     * @param {string} email - Email address
     * @returns {string} - Masked email
     */
    maskEmail(email) {
        if (!email) return '';
        
        const [local, domain] = email.split('@');
        if (!domain) return email;
        
        const maskedLocal = local.charAt(0) + '***' + local.charAt(local.length - 1);
        return `${maskedLocal}@${domain}`;
    },

    /**
     * Validate Egyptian national ID
     * @param {string} nationalId - National ID to validate
     * @returns {Object} - Validation result with details
     */
    validateNationalId(nationalId) {
        if (!nationalId) {
            return { isValid: false, error: 'الرقم القومي مطلوب' };
        }
        
        if (!/^\d{14}$/.test(nationalId)) {
            return { isValid: false, error: 'الرقم القومي يجب أن يكون 14 رقم' };
        }
        
        // Validate century indicator
        const century = nationalId[0];
        if (!['2', '3'].includes(century)) {
            return { isValid: false, error: 'رمز القرن غير صحيح' };
        }
        
        // Validate birth date
        const year = (century === '2' ? '19' : '20') + nationalId.substring(1, 3);
        const month = parseInt(nationalId.substring(3, 5));
        const day = parseInt(nationalId.substring(5, 7));
        
        if (month < 1 || month > 12) {
            return { isValid: false, error: 'الشهر غير صحيح' };
        }
        
        if (day < 1 || day > 31) {
            return { isValid: false, error: 'اليوم غير صحيح' };
        }
        
        const birthDate = new Date(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
        if (isNaN(birthDate.getTime()) || birthDate > new Date()) {
            return { isValid: false, error: 'تاريخ الميلاد غير صحيح' };
        }
        
        // Validate governorate code
        const govCode = nationalId.substring(7, 9);
        const validGovCodes = ['01', '02', '03', '04', '11', '12', '13', '14', '15', '16', '17', '18', '19', 
                               '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35'];
        
        if (!validGovCodes.includes(govCode)) {
            return { isValid: false, error: 'كود المحافظة غير صحيح' };
        }
        
        return {
            isValid: true,
            details: {
                birthDate: birthDate.toISOString().split('T')[0],
                gender: parseInt(nationalId[12]) % 2 === 1 ? 'male' : 'female',
                governorate: govCode
            }
        };
    },

    /**
     * Validate Egyptian phone number
     * @param {string} phone - Phone number
     * @returns {Object} - Validation result
     */
    validatePhone(phone) {
        if (!phone) {
            return { isValid: false, error: 'رقم الموبايل مطلوب' };
        }
        
        phone = phone.replace(/\D/g, '');
        
        if (phone.length !== 11) {
            return { isValid: false, error: 'رقم الموبايل يجب أن يكون 11 رقم' };
        }
        
        if (!phone.startsWith('01')) {
            return { isValid: false, error: 'رقم الموبايل يجب أن يبدأ بـ 01' };
        }
        
        const validPrefixes = ['010', '011', '012', '015'];
        const prefix = phone.substring(0, 3);
        
        if (!validPrefixes.includes(prefix)) {
            return { isValid: false, error: 'كود الشبكة غير صحيح' };
        }
        
        const operators = {
            '010': 'فودافون',
            '011': 'اتصالات',
            '012': 'أورانج',
            '015': 'وي'
        };
        
        return {
            isValid: true,
            details: {
                operator: operators[prefix]
            }
        };
    },

    /**
     * Validate email address
     * @param {string} email - Email address
     * @returns {Object} - Validation result
     */
    validateEmail(email) {
        if (!email) {
            return { isValid: false, error: 'البريد الإلكتروني مطلوب' };
        }
        
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        
        if (!emailRegex.test(email)) {
            return { isValid: false, error: 'البريد الإلكتروني غير صحيح' };
        }
        
        // Check for common typos
        const commonMistakes = {
            'gmial.com': 'gmail.com',
            'gmai.com': 'gmail.com',
            'gamil.com': 'gmail.com',
            'hotmai.com': 'hotmail.com',
            'hotmal.com': 'hotmail.com',
            'yaho.com': 'yahoo.com',
            'yahooo.com': 'yahoo.com'
        };
        
        const domain = email.split('@')[1].toLowerCase();
        const suggestion = commonMistakes[domain];
        
        if (suggestion) {
            return {
                isValid: true,
                warning: `هل تقصد ${suggestion}?`
            };
        }
        
        return { isValid: true };
    },

    /**
     * Debounce function
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function} - Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function
     * @param {Function} func - Function to throttle
     * @param {number} limit - Time limit in ms
     * @returns {Function} - Throttled function
     */
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Deep clone object
     * @param {Object} obj - Object to clone
     * @returns {Object} - Cloned object
     */
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    /**
     * Generate unique ID
     * @param {string} prefix - Optional prefix
     * @returns {string} - Unique ID
     */
    generateId(prefix = 'id') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    },

    /**
     * Check if object is empty
     * @param {Object} obj - Object to check
     * @returns {boolean} - Is empty
     */
    isEmpty(obj) {
        return Object.keys(obj).length === 0;
    },

    /**
     * Get object diff
     * @param {Object} obj1 - First object
     * @param {Object} obj2 - Second object
     * @returns {Object} - Difference
     */
    getObjectDiff(obj1, obj2) {
        const diff = {};
        
        for (const key of Object.keys(obj2)) {
            if (obj1[key] !== obj2[key]) {
                diff[key] = {
                    old: obj1[key],
                    new: obj2[key]
                };
            }
        }
        
        return diff;
    },

    /**
     * Copy text to clipboard
     * @param {string} text - Text to copy
     * @returns {Promise<boolean>} - Success status
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            const success = document.execCommand('copy');
            document.body.removeChild(textarea);
            return success;
        }
    },

    /**
     * Download as file
     * @param {string} content - File content
     * @param {string} filename - File name
     * @param {string} type - MIME type
     */
    downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type: type + ';charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    },

    /**
     * Download as JSON
     * @param {Object} data - Data to download
     * @param {string} filename - File name
     */
    downloadAsJson(data, filename) {
        this.downloadFile(
            JSON.stringify(data, null, 2),
            filename,
            'application/json'
        );
    },

    /**
     * Convert Arabic numerals to English
     * @param {string} str - String with Arabic numerals
     * @returns {string} - String with English numerals
     */
    arabicToEnglishNumerals(str) {
        const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        
        for (let i = 0; i < 10; i++) {
            str = str.replace(new RegExp(arabicNumerals[i], 'g'), i.toString());
        }
        
        return str;
    },

    /**
     * Convert English numerals to Arabic
     * @param {string} str - String with English numerals
     * @returns {string} - String with Arabic numerals
     */
    englishToArabicNumerals(str) {
        const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        
        return str.replace(/[0-9]/g, (d) => arabicNumerals[parseInt(d)]);
    },

    /**
     * Sanitize HTML
     * @param {string} html - HTML string
     * @returns {string} - Sanitized string
     */
    sanitizeHtml(html) {
        const temp = document.createElement('div');
        temp.textContent = html;
        return temp.innerHTML;
    },

    /**
     * Check browser support for features
     * @returns {Object} - Support status for features
     */
    checkBrowserSupport() {
        return {
            webStorage: typeof Storage !== 'undefined',
            fetch: typeof fetch !== 'undefined',
            promises: typeof Promise !== 'undefined',
            clipboard: navigator.clipboard !== undefined,
            webAudio: typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined',
            fileApi: typeof FileReader !== 'undefined',
            dragDrop: 'draggable' in document.createElement('div'),
            touchEvents: 'ontouchstart' in window
        };
    },

    /**
     * Get device type
     * @returns {string} - Device type
     */
    getDeviceType() {
        const ua = navigator.userAgent;
        
        if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
            return 'tablet';
        }
        
        if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
            return 'mobile';
        }
        
        return 'desktop';
    },

    /**
     * Check if online
     * @returns {boolean} - Online status
     */
    isOnline() {
        return navigator.onLine;
    },

    /**
     * Add online/offline listeners
     * @param {Function} onOnline - Online callback
     * @param {Function} onOffline - Offline callback
     */
    addConnectionListeners(onOnline, onOffline) {
        window.addEventListener('online', onOnline);
        window.addEventListener('offline', onOffline);
    },

    /**
     * Local storage with expiry
     */
    storage: {
        set(key, value, expiryMs = null) {
            const item = {
                value: value,
                timestamp: Date.now(),
                expiry: expiryMs
            };
            localStorage.setItem(key, JSON.stringify(item));
        },

        get(key) {
            const itemStr = localStorage.getItem(key);
            if (!itemStr) return null;

            const item = JSON.parse(itemStr);
            
            if (item.expiry && Date.now() - item.timestamp > item.expiry) {
                localStorage.removeItem(key);
                return null;
            }

            return item.value;
        },

        remove(key) {
            localStorage.removeItem(key);
        },

        clear() {
            localStorage.clear();
        }
    },

    /**
     * Print element
     * @param {string} elementId - Element ID to print
     * @param {string} title - Print title
     */
    printElement(elementId, title = 'طباعة') {
        const element = document.getElementById(elementId);
        if (!element) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html dir="rtl">
            <head>
                <title>${title}</title>
                <style>
                    body { font-family: 'Cairo', Arial, sans-serif; padding: 20px; }
                    @media print { body { print-color-adjust: exact; } }
                </style>
            </head>
            <body>
                ${element.innerHTML}
            </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.print();
    }
};

// Export for use in other modules
window.Utils = Utils;
