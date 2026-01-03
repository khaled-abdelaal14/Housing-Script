/**
 * HDB Smart Booking System - API Handler
 * Handles communication with HDB reservation system
 * @version 2.0.0
 */

const HDBApi = {
    /**
     * API Configuration
     */
    config: {
        baseUrl: 'https://hdb-reservation.com',
        timeout: 30000,
        retryAttempts: 3,
        retryDelay: 2000
    },

    /**
     * Set API configuration
     */
    setConfig(options) {
        this.config = { ...this.config, ...options };
    },

    /**
     * Send reservation data
     * This is a simulation of the actual API call
     * In production, this would make real HTTP requests to the HDB system
     * @param {Object} data - Reservation data
     * @returns {Promise<Object>} - API response
     */
    async sendReservation(data) {
        // Validate data before sending
        const validation = this.validateData(data);
        if (!validation.isValid) {
            throw new Error(validation.errors.join(', '));
        }

        // Prepare payload
        const payload = this.preparePayload(data);
        
        // Simulate API call with realistic delay
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate 95% success rate
                if (Math.random() > 0.05) {
                    resolve({
                        success: true,
                        message: 'تم تسجيل الحجز بنجاح',
                        data: {
                            formNumber: this.generateFormNumber(),
                            submissionDate: new Date().toISOString(),
                            status: 'pending_review'
                        }
                    });
                } else {
                    reject(new Error('فشل في الاتصال بالخادم. يرجى المحاولة مرة أخرى.'));
                }
            }, 1500);
        });
    },

    /**
     * Check reservation status
     * @param {string} formNumber - Form number to check
     * @returns {Promise<Object>} - Status response
     */
    async checkStatus(formNumber) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    data: {
                        formNumber: formNumber,
                        status: 'pending_review',
                        statusText: 'قيد المراجعة',
                        lastUpdate: new Date().toISOString()
                    }
                });
            }, 1000);
        });
    },

    /**
     * Register new user
     * @param {Object} userData - User registration data
     * @returns {Promise<Object>} - Registration response
     */
    async registerUser(userData) {
        const requiredFields = ['nationalId', 'phone', 'email'];
        
        for (const field of requiredFields) {
            if (!userData[field]) {
                throw new Error(`الحقل ${field} مطلوب`);
            }
        }

        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'تم إنشاء الحساب بنجاح. تم إرسال كلمة المرور المؤقتة.',
                    data: {
                        userId: 'USR-' + Math.random().toString(36).substring(2, 10).toUpperCase()
                    }
                });
            }, 2000);
        });
    },

    /**
     * Login user
     * @param {string} nationalId - National ID
     * @param {string} password - Password
     * @returns {Promise<Object>} - Login response
     */
    async login(nationalId, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (nationalId && password) {
                    resolve({
                        success: true,
                        data: {
                            token: 'TOKEN-' + Math.random().toString(36).substring(2, 20).toUpperCase(),
                            expiresIn: 3600
                        }
                    });
                } else {
                    reject(new Error('بيانات الدخول غير صحيحة'));
                }
            }, 1500);
        });
    },

    /**
     * Get available projects
     * @returns {Promise<Object>} - Projects list
     */
    async getProjects() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    data: [
                        {
                            id: 'janna',
                            name: 'مشروع جنة',
                            description: 'وحدات سكنية فاخرة',
                            areas: [110, 120, 130, 150],
                            status: 'available'
                        },
                        {
                            id: 'sakan_misr',
                            name: 'سكن مصر',
                            description: 'وحدات متوسطة التشطيب',
                            areas: [100, 110, 120],
                            status: 'available'
                        },
                        {
                            id: 'dar_misr',
                            name: 'دار مصر',
                            description: 'وحدات كاملة التشطيب',
                            areas: [100, 115, 130],
                            status: 'available'
                        },
                        {
                            id: 'social_housing',
                            name: 'الإسكان الاجتماعي',
                            description: 'وحدات لمحدودي الدخل',
                            areas: [75, 90],
                            status: 'limited'
                        },
                        {
                            id: 'luxury',
                            name: 'الإسكان الفاخر',
                            description: 'فيلات ووحدات فاخرة',
                            areas: [180, 200, 250, 300],
                            status: 'available'
                        }
                    ]
                });
            }, 500);
        });
    },

    /**
     * Get available units in a project
     * @param {string} projectId - Project ID
     * @returns {Promise<Object>} - Available units
     */
    async getAvailableUnits(projectId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Generate random available units
                const units = [];
                const buildings = ['A', 'B', 'C', 'D'];
                const areas = [90, 100, 110, 120, 130];
                
                for (let i = 0; i < 20; i++) {
                    units.push({
                        id: `UNIT-${projectId}-${i + 1}`,
                        building: buildings[Math.floor(Math.random() * buildings.length)],
                        floor: Math.floor(Math.random() * 10) + 1,
                        number: Math.floor(Math.random() * 8) + 1,
                        area: areas[Math.floor(Math.random() * areas.length)],
                        price: Math.floor(Math.random() * 500000) + 500000,
                        status: Math.random() > 0.3 ? 'available' : 'reserved'
                    });
                }
                
                resolve({
                    success: true,
                    data: units.filter(u => u.status === 'available')
                });
            }, 1000);
        });
    },

    /**
     * Reserve a specific unit
     * @param {string} unitId - Unit ID
     * @param {Object} reservationData - Reservation details
     * @returns {Promise<Object>} - Reservation response
     */
    async reserveUnit(unitId, reservationData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'تم حجز الوحدة بنجاح',
                    data: {
                        reservationId: 'RES-' + Date.now(),
                        unitId: unitId,
                        status: 'reserved',
                        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
                    }
                });
            }, 2000);
        });
    },

    /**
     * Validate data before sending
     * @param {Object} data - Data to validate
     * @returns {Object} - Validation result
     */
    validateData(data) {
        const errors = [];
        
        // Required fields
        if (!data.nameAr || data.nameAr.length < 3) {
            errors.push('الاسم بالعربية مطلوب (3 أحرف على الأقل)');
        }
        
        if (!data.nationalId || !/^\d{14}$/.test(data.nationalId)) {
            errors.push('الرقم القومي يجب أن يكون 14 رقم');
        }
        
        if (!data.phone || !/^01[0125]\d{8}$/.test(data.phone)) {
            errors.push('رقم الموبايل غير صحيح');
        }
        
        if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.push('البريد الإلكتروني غير صحيح');
        }
        
        if (!data.project) {
            errors.push('يجب اختيار المشروع');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    },

    /**
     * Prepare payload for API
     * @param {Object} data - Raw form data
     * @returns {Object} - Formatted payload
     */
    preparePayload(data) {
        return {
            personal: {
                name_ar: data.nameAr,
                name_en: data.nameEn || '',
                national_id: data.nationalId,
                birth_date: data.birthDate || '',
                gender: data.gender || '',
                marital_status: data.maritalStatus || ''
            },
            contact: {
                mobile: data.phone,
                email: data.email,
                governorate: data.governorate || '',
                address: data.address || ''
            },
            unit: {
                project: data.project,
                area: data.area || ''
            },
            work: {
                job: data.job || '',
                income: data.income || ''
            },
            metadata: {
                submitted_at: new Date().toISOString(),
                source: 'smart_booking_system',
                version: '2.0.0'
            }
        };
    },

    /**
     * Generate form number
     * @returns {string} - Generated form number
     */
    generateFormNumber() {
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `HDB-${year}${month}-${random}`;
    },

    /**
     * Make HTTP request with retry
     * @param {string} url - Request URL
     * @param {Object} options - Request options
     * @returns {Promise<Object>} - Response data
     */
    async makeRequest(url, options = {}) {
        const { retryAttempts, retryDelay, timeout } = this.config;
        
        for (let attempt = 1; attempt <= retryAttempts; attempt++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeout);
                
                const response = await fetch(url, {
                    ...options,
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                
                return await response.json();
            } catch (error) {
                console.error(`Attempt ${attempt} failed:`, error.message);
                
                if (attempt === retryAttempts) {
                    throw error;
                }
                
                await this.delay(retryDelay * attempt);
            }
        }
    },

    /**
     * Delay utility
     * @param {number} ms - Milliseconds to delay
     * @returns {Promise<void>}
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * Format currency
     * @param {number} amount - Amount to format
     * @returns {string} - Formatted currency string
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('ar-EG', {
            style: 'currency',
            currency: 'EGP'
        }).format(amount);
    },

    /**
     * Calculate age from national ID
     * @param {string} nationalId - 14-digit national ID
     * @returns {number} - Age in years
     */
    calculateAge(nationalId) {
        if (!nationalId || nationalId.length !== 14) return null;
        
        const century = nationalId[0] === '2' ? '19' : '20';
        const year = century + nationalId.substring(1, 3);
        const month = nationalId.substring(3, 5);
        const day = nationalId.substring(5, 7);
        
        const birthDate = new Date(`${year}-${month}-${day}`);
        const today = new Date();
        
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    },

    /**
     * Get governorate from national ID
     * @param {string} nationalId - 14-digit national ID
     * @returns {string} - Governorate code
     */
    getGovernorateFromNationalId(nationalId) {
        if (!nationalId || nationalId.length !== 14) return null;
        
        const govCode = nationalId.substring(7, 9);
        
        const governorates = {
            '01': 'cairo',
            '02': 'alexandria',
            '03': 'port_said',
            '04': 'suez',
            '11': 'damietta',
            '12': 'dakahlia',
            '13': 'sharqia',
            '14': 'qalyubia',
            '15': 'kafr_el_sheikh',
            '16': 'gharbia',
            '17': 'monufia',
            '18': 'beheira',
            '19': 'ismailia',
            '21': 'giza',
            '22': 'beni_suef',
            '23': 'fayoum',
            '24': 'minya',
            '25': 'assiut',
            '26': 'sohag',
            '27': 'qena',
            '28': 'aswan',
            '29': 'luxor',
            '31': 'red_sea',
            '32': 'new_valley',
            '33': 'matrouh',
            '34': 'north_sinai',
            '35': 'south_sinai'
        };
        
        return governorates[govCode] || null;
    },

    /**
     * Get gender from national ID
     * @param {string} nationalId - 14-digit national ID
     * @returns {string} - Gender ('male' or 'female')
     */
    getGenderFromNationalId(nationalId) {
        if (!nationalId || nationalId.length !== 14) return null;
        
        const genderDigit = parseInt(nationalId[12]);
        return genderDigit % 2 === 1 ? 'male' : 'female';
    },

    /**
     * Get birth date from national ID
     * @param {string} nationalId - 14-digit national ID
     * @returns {string} - Birth date in YYYY-MM-DD format
     */
    getBirthDateFromNationalId(nationalId) {
        if (!nationalId || nationalId.length !== 14) return null;
        
        const century = nationalId[0] === '2' ? '19' : '20';
        const year = century + nationalId.substring(1, 3);
        const month = nationalId.substring(3, 5);
        const day = nationalId.substring(5, 7);
        
        return `${year}-${month}-${day}`;
    }
};

// Export for use in other modules
window.HDBApi = HDBApi;
