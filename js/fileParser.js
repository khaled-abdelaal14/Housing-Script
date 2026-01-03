/**
 * HDB Smart Booking System - File Parser
 * Handles Word document parsing and data extraction
 * @version 2.0.0
 */

const FileParser = {
    /**
     * Parse Word file and extract data
     * @param {File} file - The Word file to parse
     * @returns {Promise<Object>} - Parsed data object
     */
    async parseWordFile(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            
            // Use Mammoth.js to extract text from Word document
            const result = await mammoth.extractRawText({ arrayBuffer });
            const text = result.value;
            
            // Parse the text content
            const data = this.extractDataFromText(text);
            
            if (Object.keys(data).length === 0) {
                return {
                    success: false,
                    error: 'لم يتم العثور على بيانات صالحة في الملف'
                };
            }
            
            return {
                success: true,
                data: data
            };
        } catch (error) {
            console.error('Error parsing Word file:', error);
            return {
                success: false,
                error: 'فشل في قراءة محتوى الملف: ' + error.message
            };
        }
    },

    /**
     * Extract structured data from text
     * @param {string} text - Raw text from document
     * @returns {Object} - Extracted data
     */
    extractDataFromText(text) {
        const data = {};
        
        // Normalize text
        text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        
        // Define patterns for each field (Arabic labels)
        const patterns = {
            // Personal data
            nameAr: [
                /الاسم\s*(?:بالعربية|العربي|الكامل)?\s*[:\-]?\s*(.+)/i,
                /الاسم\s*[:\-]?\s*(.+)/i,
                /اسم المتقدم\s*[:\-]?\s*(.+)/i
            ],
            nameEn: [
                /الاسم\s*(?:بالانجليزية|الانجليزي|بالإنجليزية)\s*[:\-]?\s*(.+)/i,
                /Name\s*(?:in English)?\s*[:\-]?\s*(.+)/i,
                /English Name\s*[:\-]?\s*(.+)/i
            ],
            nationalId: [
                /الرقم\s*القومي\s*[:\-]?\s*(\d{14})/i,
                /رقم\s*قومي\s*[:\-]?\s*(\d{14})/i,
                /National\s*ID\s*[:\-]?\s*(\d{14})/i,
                /(\d{14})/
            ],
            birthDate: [
                /تاريخ\s*الميلاد\s*[:\-]?\s*(.+)/i,
                /Date\s*of\s*Birth\s*[:\-]?\s*(.+)/i,
                /الميلاد\s*[:\-]?\s*(.+)/i
            ],
            gender: [
                /النوع\s*[:\-]?\s*(ذكر|أنثى|male|female)/i,
                /الجنس\s*[:\-]?\s*(ذكر|أنثى|male|female)/i,
                /Gender\s*[:\-]?\s*(ذكر|أنثى|male|female)/i
            ],
            maritalStatus: [
                /الحالة\s*الاجتماعية\s*[:\-]?\s*(أعزب|متزوج|مطلق|أرمل|single|married|divorced|widowed)/i,
                /Marital\s*Status\s*[:\-]?\s*(أعزب|متزوج|مطلق|أرمل|single|married|divorced|widowed)/i
            ],
            
            // Contact data
            phone: [
                /رقم\s*(?:الموبايل|الهاتف|التليفون|الجوال)\s*[:\-]?\s*(01\d{9})/i,
                /الموبايل\s*[:\-]?\s*(01\d{9})/i,
                /Mobile\s*[:\-]?\s*(01\d{9})/i,
                /Phone\s*[:\-]?\s*(01\d{9})/i,
                /(01[0125]\d{8})/
            ],
            email: [
                /البريد\s*الإلكتروني\s*[:\-]?\s*([^\s]+@[^\s]+)/i,
                /الايميل\s*[:\-]?\s*([^\s]+@[^\s]+)/i,
                /Email\s*[:\-]?\s*([^\s]+@[^\s]+)/i,
                /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/
            ],
            governorate: [
                /المحافظة\s*[:\-]?\s*(.+)/i,
                /Governorate\s*[:\-]?\s*(.+)/i
            ],
            address: [
                /العنوان\s*(?:التفصيلي)?\s*[:\-]?\s*(.+)/i,
                /Address\s*[:\-]?\s*(.+)/i
            ],
            
            // Unit data
            project: [
                /المشروع\s*(?:المطلوب)?\s*[:\-]?\s*(.+)/i,
                /Project\s*[:\-]?\s*(.+)/i,
                /نوع\s*المشروع\s*[:\-]?\s*(.+)/i
            ],
            area: [
                /المساحة\s*(?:المطلوبة)?\s*[:\-]?\s*(\d+)/i,
                /Area\s*[:\-]?\s*(\d+)/i,
                /(\d+)\s*متر/i
            ],
            
            // Work data
            job: [
                /الوظيفة\s*[:\-]?\s*(.+)/i,
                /Job\s*[:\-]?\s*(.+)/i,
                /المهنة\s*[:\-]?\s*(.+)/i,
                /Occupation\s*[:\-]?\s*(.+)/i
            ],
            income: [
                /الدخل\s*(?:الشهري)?\s*[:\-]?\s*(\d+)/i,
                /Income\s*[:\-]?\s*(\d+)/i,
                /الراتب\s*[:\-]?\s*(\d+)/i
            ]
        };

        // Extract each field
        for (const [field, fieldPatterns] of Object.entries(patterns)) {
            for (const pattern of fieldPatterns) {
                const match = text.match(pattern);
                if (match && match[1]) {
                    let value = match[1].trim();
                    
                    // Clean up the value
                    value = this.cleanValue(value, field);
                    
                    if (value) {
                        data[field] = value;
                        break;
                    }
                }
            }
        }

        // Post-processing
        data.gender = this.normalizeGender(data.gender);
        data.maritalStatus = this.normalizeMaritalStatus(data.maritalStatus);
        data.project = this.normalizeProject(data.project);
        data.governorate = this.normalizeGovernorate(data.governorate);

        return data;
    },

    /**
     * Clean extracted value
     */
    cleanValue(value, field) {
        if (!value) return '';
        
        // Remove common noise
        value = value.replace(/[\u200B-\u200D\uFEFF]/g, ''); // Zero-width chars
        value = value.replace(/\s+/g, ' ').trim();
        
        // Field-specific cleaning
        switch (field) {
            case 'nationalId':
                value = value.replace(/\D/g, '');
                if (value.length !== 14) return '';
                break;
            case 'phone':
                value = value.replace(/\D/g, '');
                if (!/^01[0125]\d{8}$/.test(value)) return '';
                break;
            case 'email':
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '';
                break;
            case 'area':
            case 'income':
                value = value.replace(/\D/g, '');
                break;
        }
        
        return value;
    },

    /**
     * Normalize gender value
     */
    normalizeGender(value) {
        if (!value) return '';
        value = value.toLowerCase();
        
        if (value.includes('ذكر') || value.includes('male')) return 'male';
        if (value.includes('أنثى') || value.includes('انثى') || value.includes('female')) return 'female';
        
        return '';
    },

    /**
     * Normalize marital status
     */
    normalizeMaritalStatus(value) {
        if (!value) return '';
        value = value.toLowerCase();
        
        if (value.includes('أعزب') || value.includes('اعزب') || value.includes('single')) return 'single';
        if (value.includes('متزوج') || value.includes('married')) return 'married';
        if (value.includes('مطلق') || value.includes('divorced')) return 'divorced';
        if (value.includes('أرمل') || value.includes('ارمل') || value.includes('widowed')) return 'widowed';
        
        return '';
    },

    /**
     * Normalize project name
     */
    normalizeProject(value) {
        if (!value) return '';
        value = value.toLowerCase();
        
        if (value.includes('جنة') || value.includes('janna')) return 'janna';
        if (value.includes('سكن مصر') || value.includes('sakan')) return 'sakan_misr';
        if (value.includes('دار مصر') || value.includes('dar')) return 'dar_misr';
        if (value.includes('اجتماع') || value.includes('social')) return 'social_housing';
        if (value.includes('فاخر') || value.includes('luxury')) return 'luxury';
        
        return value;
    },

    /**
     * Normalize governorate name
     */
    normalizeGovernorate(value) {
        if (!value) return '';
        
        const governorates = {
            'القاهرة': 'cairo', 'cairo': 'cairo',
            'الجيزة': 'giza', 'giza': 'giza',
            'الإسكندرية': 'alexandria', 'الاسكندرية': 'alexandria', 'alexandria': 'alexandria',
            'القليوبية': 'qalyubia', 'qalyubia': 'qalyubia',
            'الدقهلية': 'dakahlia', 'dakahlia': 'dakahlia',
            'الشرقية': 'sharqia', 'sharqia': 'sharqia',
            'الغربية': 'gharbia', 'gharbia': 'gharbia',
            'المنوفية': 'monufia', 'monufia': 'monufia',
            'البحيرة': 'beheira', 'beheira': 'beheira',
            'كفر الشيخ': 'kafr_el_sheikh', 'kafr el sheikh': 'kafr_el_sheikh',
            'دمياط': 'damietta', 'damietta': 'damietta',
            'بورسعيد': 'port_said', 'port said': 'port_said',
            'الإسماعيلية': 'ismailia', 'الاسماعيلية': 'ismailia', 'ismailia': 'ismailia',
            'السويس': 'suez', 'suez': 'suez',
            'شمال سيناء': 'north_sinai', 'north sinai': 'north_sinai',
            'جنوب سيناء': 'south_sinai', 'south sinai': 'south_sinai',
            'البحر الأحمر': 'red_sea', 'red sea': 'red_sea',
            'الوادي الجديد': 'new_valley', 'new valley': 'new_valley',
            'مرسى مطروح': 'matrouh', 'matrouh': 'matrouh',
            'الفيوم': 'fayoum', 'fayoum': 'fayoum',
            'بني سويف': 'beni_suef', 'beni suef': 'beni_suef',
            'المنيا': 'minya', 'minya': 'minya',
            'أسيوط': 'assiut', 'اسيوط': 'assiut', 'assiut': 'assiut',
            'سوهاج': 'sohag', 'sohag': 'sohag',
            'قنا': 'qena', 'qena': 'qena',
            'الأقصر': 'luxor', 'الاقصر': 'luxor', 'luxor': 'luxor',
            'أسوان': 'aswan', 'اسوان': 'aswan', 'aswan': 'aswan'
        };
        
        const normalized = value.toLowerCase().trim();
        
        for (const [key, val] of Object.entries(governorates)) {
            if (normalized.includes(key.toLowerCase())) {
                return val;
            }
        }
        
        return value;
    },

    /**
     * Validate extracted data
     */
    validateData(data) {
        const errors = [];
        
        // Required fields
        const required = {
            nameAr: 'الاسم بالعربية',
            nationalId: 'الرقم القومي',
            phone: 'رقم الموبايل',
            email: 'البريد الإلكتروني'
        };
        
        for (const [field, label] of Object.entries(required)) {
            if (!data[field]) {
                errors.push(`${label} مطلوب`);
            }
        }
        
        // Specific validations
        if (data.nationalId && !/^\d{14}$/.test(data.nationalId)) {
            errors.push('الرقم القومي يجب أن يكون 14 رقم');
        }
        
        if (data.phone && !/^01[0125]\d{8}$/.test(data.phone)) {
            errors.push('رقم الموبايل غير صحيح');
        }
        
        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.push('البريد الإلكتروني غير صحيح');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    },

    /**
     * Parse CSV content
     */
    parseCSV(content) {
        const lines = content.split('\n').filter(line => line.trim());
        if (lines.length < 2) return null;
        
        const headers = lines[0].split(',').map(h => h.trim());
        const data = {};
        
        const values = lines[1].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
        
        headers.forEach((header, index) => {
            const fieldName = this.mapHeaderToField(header);
            if (fieldName && values[index]) {
                data[fieldName] = values[index];
            }
        });
        
        return data;
    },

    /**
     * Map header name to field name
     */
    mapHeaderToField(header) {
        const map = {
            'الاسم': 'nameAr',
            'الاسم بالعربية': 'nameAr',
            'الاسم بالانجليزية': 'nameEn',
            'الرقم القومي': 'nationalId',
            'رقم الموبايل': 'phone',
            'الموبايل': 'phone',
            'البريد الالكتروني': 'email',
            'الايميل': 'email',
            'المحافظة': 'governorate',
            'العنوان': 'address',
            'المشروع': 'project',
            'المساحة': 'area',
            'الوظيفة': 'job',
            'الدخل': 'income',
            'النوع': 'gender',
            'الحالة الاجتماعية': 'maritalStatus',
            'تاريخ الميلاد': 'birthDate'
        };
        
        return map[header] || null;
    },

    /**
     * Generate sample data for testing
     */
    generateSampleData() {
        return {
            nameAr: 'محمد أحمد محمود',
            nameEn: 'Mohamed Ahmed Mahmoud',
            nationalId: '29001011234567',
            birthDate: '1990-01-01',
            gender: 'male',
            maritalStatus: 'married',
            phone: '01012345678',
            email: 'mohamed@example.com',
            governorate: 'cairo',
            address: 'شارع التحرير، وسط البلد',
            project: 'janna',
            area: '120',
            job: 'مهندس',
            income: '15000'
        };
    }
};

// Export for use in other modules
window.FileParser = FileParser;
