/**
 * HDB Smart Booking System - Main Application
 * Professional Housing Reservation Automation
 * @version 2.0.0
 * @author HDB Dev Team
 */

class HDBBookingApp {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.formData = {};
        this.settings = this.loadSettings();
        this.isProcessing = false;
        
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.initParticles();
        this.bindEvents();
        this.initTheme();
        this.loadSavedData();
        
        // Hide loading screen after initialization
        setTimeout(() => {
            this.hideLoading();
        }, 2500);
    }

    /**
     * Initialize particle background
     */
    initParticles() {
        if (typeof particlesJS !== 'undefined') {
            particlesJS('particles-js', {
                particles: {
                    number: {
                        value: 80,
                        density: { enable: true, value_area: 800 }
                    },
                    color: { value: '#ffffff' },
                    shape: { type: 'circle' },
                    opacity: {
                        value: 0.3,
                        random: true,
                        anim: { enable: true, speed: 1, opacity_min: 0.1 }
                    },
                    size: {
                        value: 3,
                        random: true,
                        anim: { enable: true, speed: 2, size_min: 0.1 }
                    },
                    line_linked: {
                        enable: true,
                        distance: 150,
                        color: '#ffffff',
                        opacity: 0.2,
                        width: 1
                    },
                    move: {
                        enable: true,
                        speed: 2,
                        direction: 'none',
                        random: false,
                        straight: false,
                        out_mode: 'out',
                        bounce: false
                    }
                },
                interactivity: {
                    detect_on: 'canvas',
                    events: {
                        onhover: { enable: true, mode: 'repulse' },
                        onclick: { enable: true, mode: 'push' },
                        resize: true
                    },
                    modes: {
                        repulse: { distance: 100, duration: 0.4 },
                        push: { particles_nb: 4 }
                    }
                },
                retina_detect: true
            });
        }
    }

    /**
     * Hide loading screen
     */
    hideLoading() {
        const loadingScreen = document.getElementById('loading-screen');
        const app = document.getElementById('app');
        
        loadingScreen.classList.add('hidden');
        app.classList.remove('hidden');
        app.classList.add('fade-in');
    }

    /**
     * Initialize theme
     */
    initTheme() {
        const savedTheme = localStorage.getItem('hdb-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('hdb-theme', newTheme);
        this.updateThemeIcon(newTheme);
        
        this.showToast('success', 'تم التغيير', `تم التبديل إلى الوضع ${newTheme === 'dark' ? 'الليلي' : 'النهاري'}`);
    }

    /**
     * Update theme icon
     */
    updateThemeIcon(theme) {
        const icon = document.querySelector('#theme-toggle i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    /**
     * Load settings from localStorage
     */
    loadSettings() {
        const defaultSettings = {
            reservationUrl: 'https://hdb-reservation.com',
            soundNotifications: true,
            autoSave: true,
            timeoutSeconds: 30
        };

        const saved = localStorage.getItem('hdb-settings');
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }

    /**
     * Save settings to localStorage
     */
    saveSettings() {
        const settings = {
            reservationUrl: document.getElementById('reservation-url').value,
            soundNotifications: document.getElementById('sound-notifications').checked,
            autoSave: document.getElementById('auto-save').checked,
            timeoutSeconds: parseInt(document.getElementById('timeout-seconds').value)
        };

        localStorage.setItem('hdb-settings', JSON.stringify(settings));
        this.settings = settings;
        this.showToast('success', 'تم الحفظ', 'تم حفظ الإعدادات بنجاح');
        this.closeModal('settings-modal');
    }

    /**
     * Load saved form data
     */
    loadSavedData() {
        const saved = localStorage.getItem('hdb-form-data');
        if (saved) {
            this.formData = JSON.parse(saved);
        }
    }

    /**
     * Save form data
     */
    saveFormData() {
        if (this.settings.autoSave) {
            localStorage.setItem('hdb-form-data', JSON.stringify(this.formData));
        }
    }

    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());

        // Settings modal
        document.getElementById('settings-btn').addEventListener('click', () => this.openModal('settings-modal'));
        document.getElementById('close-settings').addEventListener('click', () => this.closeModal('settings-modal'));
        document.getElementById('save-settings').addEventListener('click', () => this.saveSettings());

        // File upload
        this.bindFileUpload();

        // Quick input toggle
        this.bindQuickInput();

        // Manual form
        document.getElementById('manual-form').addEventListener('submit', (e) => this.handleManualSubmit(e));

        // Download template
        document.getElementById('download-template').addEventListener('click', () => this.downloadTemplate());

        // Navigation
        this.bindNavigation();

        // Step actions
        this.bindStepActions();

        // Edit modals
        this.bindEditModals();

        // Modal overlays
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', () => {
                const modal = overlay.closest('.modal');
                if (modal) modal.classList.add('hidden');
            });
        });
    }

    /**
     * Bind file upload events
     */
    bindFileUpload() {
        const dropZone = document.getElementById('drop-zone');
        const fileInput = document.getElementById('file-input');

        // Click to upload
        dropZone.addEventListener('click', () => fileInput.click());

        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileUpload(e.target.files[0]);
            }
        });

        // Drag and drop
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            if (e.dataTransfer.files.length > 0) {
                this.handleFileUpload(e.dataTransfer.files[0]);
            }
        });
    }

    /**
     * Handle file upload
     */
    async handleFileUpload(file) {
        // Validate file type
        const validTypes = [
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/msword'
        ];

        if (!validTypes.includes(file.type) && !file.name.match(/\.(doc|docx)$/i)) {
            this.showToast('error', 'خطأ', 'يرجى رفع ملف Word (.doc أو .docx) فقط');
            return;
        }

        // Show progress
        const uploadContent = document.querySelector('.upload-content');
        const uploadProgress = document.getElementById('upload-progress');
        
        uploadContent.classList.add('hidden');
        uploadProgress.classList.remove('hidden');

        document.getElementById('file-name').textContent = file.name;
        document.getElementById('file-size').textContent = this.formatFileSize(file.size);

        // Simulate upload progress
        const progressBar = document.getElementById('upload-bar');
        const progressPercent = document.getElementById('progress-percent');
        
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress >= 100) {
                progress = 100;
                clearInterval(progressInterval);
                
                // Parse the file
                this.parseWordFile(file);
            }
            progressBar.style.width = progress + '%';
            progressPercent.textContent = Math.round(progress) + '%';
        }, 200);
    }

    /**
     * Parse Word file
     */
    async parseWordFile(file) {
        try {
            const result = await window.FileParser.parseWordFile(file);
            
            if (result.success) {
                this.formData = result.data;
                this.saveFormData();
                
                this.showToast('success', 'تم بنجاح', 'تم استخراج البيانات من الملف');
                this.playSound('success');
                
                // Move to preview step
                setTimeout(() => {
                    this.goToStep(2);
                }, 1000);
            } else {
                this.showToast('error', 'خطأ', result.error || 'فشل في قراءة الملف');
                this.resetUpload();
            }
        } catch (error) {
            console.error('Error parsing file:', error);
            this.showToast('error', 'خطأ', 'حدث خطأ أثناء قراءة الملف');
            this.resetUpload();
        }
    }

    /**
     * Reset upload area
     */
    resetUpload() {
        const uploadContent = document.querySelector('.upload-content');
        const uploadProgress = document.getElementById('upload-progress');
        
        uploadContent.classList.remove('hidden');
        uploadProgress.classList.add('hidden');
        
        document.getElementById('upload-bar').style.width = '0%';
        document.getElementById('progress-percent').textContent = '0%';
        document.getElementById('file-input').value = '';
    }

    /**
     * Bind quick input toggle
     */
    bindQuickInput() {
        const toggle = document.getElementById('toggle-quick-input');
        const content = document.getElementById('quick-input-content');

        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            content.classList.toggle('hidden');
        });
    }

    /**
     * Handle manual form submission
     */
    handleManualSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        // Build data object
        this.formData = {};
        formData.forEach((value, key) => {
            this.formData[key] = value;
        });

        this.saveFormData();
        this.showToast('success', 'تم بنجاح', 'تم حفظ البيانات');
        this.playSound('success');
        
        // Move to preview step
        this.goToStep(2);
    }

    /**
     * Bind navigation events
     */
    bindNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const step = parseInt(link.dataset.step);
                if (this.canGoToStep(step)) {
                    this.goToStep(step);
                }
            });
        });

        document.querySelectorAll('.step-indicator').forEach(indicator => {
            indicator.addEventListener('click', () => {
                const step = parseInt(indicator.dataset.step);
                if (this.canGoToStep(step)) {
                    this.goToStep(step);
                }
            });
        });
    }

    /**
     * Check if can navigate to step
     */
    canGoToStep(step) {
        if (step === 1) return true;
        if (step === 2) return Object.keys(this.formData).length > 0;
        if (step === 3) return Object.keys(this.formData).length > 0 && this.validateData();
        if (step === 4) return this.isProcessing || false;
        return false;
    }

    /**
     * Bind step action buttons
     */
    bindStepActions() {
        // Step 2 actions
        document.getElementById('back-to-step1').addEventListener('click', () => this.goToStep(1));
        document.getElementById('proceed-to-step3').addEventListener('click', () => {
            if (this.validateData()) {
                this.goToStep(3);
                this.startSending();
            }
        });

        // Step 3 actions
        document.getElementById('cancel-sending').addEventListener('click', () => {
            this.cancelSending();
        });

        // Step 4 actions
        document.getElementById('download-confirmation').addEventListener('click', () => this.downloadConfirmation());
        document.getElementById('new-reservation').addEventListener('click', () => this.startNewReservation());
        document.getElementById('retry-sending').addEventListener('click', () => {
            this.goToStep(3);
            this.startSending();
        });
        document.getElementById('back-to-preview').addEventListener('click', () => this.goToStep(2));
    }

    /**
     * Bind edit modals
     */
    bindEditModals() {
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.dataset.section;
                this.openEditModal(section);
            });
        });

        document.getElementById('close-edit').addEventListener('click', () => this.closeModal('edit-modal'));
        document.getElementById('cancel-edit').addEventListener('click', () => this.closeModal('edit-modal'));
        document.getElementById('save-edit').addEventListener('click', () => this.saveEdit());
    }

    /**
     * Go to specific step
     */
    goToStep(step) {
        // Update current step
        this.currentStep = step;

        // Update progress
        this.updateProgress();

        // Update navigation
        this.updateNavigation();

        // Show/hide sections
        document.querySelectorAll('.step-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`step-${step}`).classList.add('active');

        // Step-specific actions
        if (step === 2) {
            this.updatePreview();
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /**
     * Update progress bar
     */
    updateProgress() {
        const fill = document.getElementById('progress-fill');
        const percentage = (this.currentStep / this.totalSteps) * 100;
        fill.style.width = percentage + '%';

        // Update step indicators
        document.querySelectorAll('.step-indicator').forEach(indicator => {
            const step = parseInt(indicator.dataset.step);
            indicator.classList.remove('active', 'completed');
            
            if (step === this.currentStep) {
                indicator.classList.add('active');
            } else if (step < this.currentStep) {
                indicator.classList.add('completed');
            }
        });
    }

    /**
     * Update navigation links
     */
    updateNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            const step = parseInt(link.dataset.step);
            link.classList.remove('active');
            
            if (step === this.currentStep) {
                link.classList.add('active');
            }
        });
    }

    /**
     * Update preview section with form data
     */
    updatePreview() {
        const data = this.formData;
        
        // Personal data
        document.getElementById('preview-nameAr').textContent = data.nameAr || '-';
        document.getElementById('preview-nameEn').textContent = data.nameEn || '-';
        document.getElementById('preview-nationalId').textContent = data.nationalId || '-';
        document.getElementById('preview-birthDate').textContent = data.birthDate || '-';
        document.getElementById('preview-gender').textContent = this.getGenderText(data.gender);
        document.getElementById('preview-maritalStatus').textContent = this.getMaritalStatusText(data.maritalStatus);

        // Contact data
        document.getElementById('preview-phone').textContent = data.phone || '-';
        document.getElementById('preview-email').textContent = data.email || '-';
        document.getElementById('preview-governorate').textContent = this.getGovernorateText(data.governorate);
        document.getElementById('preview-address').textContent = data.address || '-';

        // Unit data
        document.getElementById('preview-project').textContent = this.getProjectText(data.project);
        document.getElementById('preview-area').textContent = data.area ? data.area + ' متر' : '-';

        // Work data
        document.getElementById('preview-job').textContent = data.job || '-';
        document.getElementById('preview-income').textContent = data.income ? data.income + ' جنيه' : '-';

        // Update validation
        this.updateValidation();
    }

    /**
     * Update validation summary
     */
    updateValidation() {
        const container = document.getElementById('validation-items');
        container.innerHTML = '';

        const validations = [
            { field: 'nameAr', label: 'الاسم بالعربية', validator: (v) => v && v.length >= 3 },
            { field: 'nameEn', label: 'الاسم بالانجليزية', validator: (v) => v && v.length >= 3 },
            { field: 'nationalId', label: 'الرقم القومي', validator: (v) => v && /^\d{14}$/.test(v) },
            { field: 'phone', label: 'رقم الموبايل', validator: (v) => v && /^01[0125]\d{8}$/.test(v) },
            { field: 'email', label: 'البريد الإلكتروني', validator: (v) => v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
            { field: 'project', label: 'المشروع', validator: (v) => v && v.length > 0 },
            { field: 'area', label: 'المساحة', validator: (v) => v && parseInt(v) > 0 }
        ];

        validations.forEach(({ field, label, validator }) => {
            const isValid = validator(this.formData[field]);
            const item = document.createElement('div');
            item.className = `validation-item ${isValid ? 'valid' : 'invalid'}`;
            item.innerHTML = `
                <i class="fas ${isValid ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                <span>${label}</span>
            `;
            container.appendChild(item);
        });
    }

    /**
     * Validate all required data
     */
    validateData() {
        const required = ['nameAr', 'nationalId', 'phone', 'email', 'project'];
        const missing = required.filter(field => !this.formData[field]);
        
        if (missing.length > 0) {
            this.showToast('warning', 'بيانات ناقصة', 'يرجى استكمال جميع البيانات المطلوبة');
            return false;
        }

        // Validate national ID
        if (!/^\d{14}$/.test(this.formData.nationalId)) {
            this.showToast('error', 'خطأ', 'الرقم القومي يجب أن يكون 14 رقم');
            return false;
        }

        // Validate phone
        if (!/^01[0125]\d{8}$/.test(this.formData.phone)) {
            this.showToast('error', 'خطأ', 'رقم الموبايل غير صحيح');
            return false;
        }

        // Validate email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.formData.email)) {
            this.showToast('error', 'خطأ', 'البريد الإلكتروني غير صحيح');
            return false;
        }

        return true;
    }

    /**
     * Start sending process
     */
    async startSending() {
        this.isProcessing = true;
        document.getElementById('cancel-sending').disabled = false;

        const steps = [
            { id: 'send-step-1', message: 'جاري الاتصال بخادم بنك التعمير والإسكان...', delay: 1500 },
            { id: 'send-step-2', message: 'جاري التحقق من صلاحية الجلسة...', delay: 2000 },
            { id: 'send-step-3', message: 'جاري إرسال البيانات الشخصية...', delay: 2500 },
            { id: 'send-step-4', message: 'جاري تأكيد استلام الطلب...', delay: 1500 }
        ];

        this.clearLog();

        try {
            for (let i = 0; i < steps.length; i++) {
                if (!this.isProcessing) {
                    throw new Error('تم إلغاء العملية');
                }

                const step = steps[i];
                const element = document.getElementById(step.id);
                
                // Mark as active
                element.classList.add('active');
                element.querySelector('.step-status').innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                
                this.addLog(step.message, 'info');
                
                // Simulate API call
                await this.delay(step.delay);
                
                // Simulate sending data to API
                if (i === 2) {
                    await window.HDBApi.sendReservation(this.formData);
                }
                
                // Mark as completed
                element.classList.remove('active');
                element.classList.add('completed');
                element.querySelector('.step-status').innerHTML = '<i class="fas fa-check"></i>';
                
                this.addLog(`✓ تمت الخطوة ${i + 1} بنجاح`, 'success');
            }

            // Success
            this.addLog('🎉 تم إرسال الحجز بنجاح!', 'success');
            this.playSound('success');
            
            // Generate form number
            const formNumber = this.generateFormNumber();
            document.getElementById('form-number').textContent = formNumber;
            document.getElementById('registration-date').textContent = new Date().toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            // Save to history
            this.saveToHistory(formNumber);

            // Show success
            setTimeout(() => {
                this.goToStep(4);
                document.getElementById('success-container').classList.remove('hidden');
                document.getElementById('error-container').classList.add('hidden');
                this.createConfetti();
            }, 1000);

        } catch (error) {
            console.error('Sending error:', error);
            this.addLog(`✗ خطأ: ${error.message}`, 'error');
            this.playSound('error');

            // Show error
            setTimeout(() => {
                this.goToStep(4);
                document.getElementById('success-container').classList.add('hidden');
                document.getElementById('error-container').classList.remove('hidden');
                document.getElementById('error-message').textContent = error.message;
            }, 1000);
        }

        this.isProcessing = false;
        document.getElementById('cancel-sending').disabled = true;
    }

    /**
     * Cancel sending process
     */
    cancelSending() {
        this.isProcessing = false;
        this.showToast('warning', 'تم الإلغاء', 'تم إلغاء عملية الإرسال');
        this.goToStep(2);
    }

    /**
     * Add log entry
     */
    addLog(message, type = 'info') {
        const container = document.getElementById('log-content');
        const time = new Date().toLocaleTimeString('ar-EG');
        
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `
            <span class="log-time">[${time}]</span>
            <span class="log-message">${message}</span>
        `;
        
        container.appendChild(entry);
        container.scrollTop = container.scrollHeight;
    }

    /**
     * Clear log
     */
    clearLog() {
        document.getElementById('log-content').innerHTML = '';
    }

    /**
     * Generate form number
     */
    generateFormNumber() {
        const year = new Date().getFullYear();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `HDB-${year}-${random}`;
    }

    /**
     * Save to history
     */
    saveToHistory(formNumber) {
        const history = JSON.parse(localStorage.getItem('hdb-history') || '[]');
        history.push({
            formNumber,
            data: this.formData,
            date: new Date().toISOString(),
            status: 'submitted'
        });
        localStorage.setItem('hdb-history', JSON.stringify(history));
    }

    /**
     * Create confetti celebration
     */
    createConfetti() {
        const container = document.getElementById('confetti-container');
        container.innerHTML = '';
        
        const colors = ['#1a5276', '#2980b9', '#27ae60', '#f39c12', '#e74c3c', '#9b59b6'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            container.appendChild(confetti);
        }

        // Clean up after animation
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    }

    /**
     * Download confirmation PDF
     */
    downloadConfirmation() {
        const formNumber = document.getElementById('form-number').textContent;
        const date = document.getElementById('registration-date').textContent;
        
        // Create confirmation text
        const content = `
تأكيد حجز وحدة سكنية
=====================

رقم الاستمارة: ${formNumber}
تاريخ التسجيل: ${date}

بيانات المتقدم:
- الاسم: ${this.formData.nameAr}
- الرقم القومي: ${this.formData.nationalId}
- الموبايل: ${this.formData.phone}
- البريد الإلكتروني: ${this.formData.email}

بيانات الوحدة:
- المشروع: ${this.getProjectText(this.formData.project)}
- المساحة: ${this.formData.area} متر

=====================
بنك التعمير والإسكان
الخط الساخن: 19995
www.hdb-egy.com
        `;

        // Download as text file
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `HDB_Confirmation_${formNumber}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('success', 'تم التحميل', 'تم تحميل ملف التأكيد');
    }

    /**
     * Start new reservation
     */
    startNewReservation() {
        this.formData = {};
        localStorage.removeItem('hdb-form-data');
        this.resetUpload();
        this.goToStep(1);
        
        // Reset sending steps
        document.querySelectorAll('.sending-step').forEach(step => {
            step.classList.remove('active', 'completed', 'error');
            step.querySelector('.step-status').innerHTML = '<i class="fas fa-hourglass-half"></i>';
        });

        this.showToast('info', 'جاهز', 'يمكنك البدء في حجز جديد');
    }

    /**
     * Download template
     */
    downloadTemplate() {
        const template = `
بيانات حجز الوحدة السكنية - بنك التعمير والإسكان
================================================

البيانات الشخصية:
-----------------
الاسم بالعربية: 
الاسم بالانجليزية: 
الرقم القومي: 
تاريخ الميلاد: 
النوع: (ذكر / أنثى)
الحالة الاجتماعية: (أعزب / متزوج / مطلق / أرمل)

بيانات التواصل:
---------------
رقم الموبايل: 
البريد الإلكتروني: 
المحافظة: 
العنوان التفصيلي: 

بيانات الوحدة:
--------------
المشروع المطلوب: (جنة / سكن مصر / دار مصر / الإسكان الاجتماعي / الإسكان الفاخر)
المساحة المطلوبة: (90 / 100 / 110 / 120 / 130 / 150 / 180 / 200) متر

بيانات العمل:
-------------
الوظيفة: 
الدخل الشهري: 

================================================
ملاحظات:
- يرجى ملء جميع البيانات بدقة
- الرقم القومي يجب أن يكون 14 رقم
- رقم الموبايل يجب أن يبدأ بـ 01
        `;

        const blob = new Blob([template], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'HDB_Booking_Template.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('success', 'تم التحميل', 'تم تحميل نموذج البيانات');
    }

    /**
     * Open edit modal
     */
    openEditModal(section) {
        const container = document.getElementById('edit-form-container');
        container.dataset.section = section;
        
        let fields = [];
        
        switch (section) {
            case 'personal':
                fields = [
                    { name: 'nameAr', label: 'الاسم (عربي)', type: 'text' },
                    { name: 'nameEn', label: 'الاسم (انجليزي)', type: 'text' },
                    { name: 'nationalId', label: 'الرقم القومي', type: 'text' },
                    { name: 'birthDate', label: 'تاريخ الميلاد', type: 'date' },
                    { name: 'gender', label: 'النوع', type: 'select', options: [
                        { value: 'male', text: 'ذكر' },
                        { value: 'female', text: 'أنثى' }
                    ]},
                    { name: 'maritalStatus', label: 'الحالة الاجتماعية', type: 'select', options: [
                        { value: 'single', text: 'أعزب' },
                        { value: 'married', text: 'متزوج' },
                        { value: 'divorced', text: 'مطلق' },
                        { value: 'widowed', text: 'أرمل' }
                    ]}
                ];
                break;
            case 'contact':
                fields = [
                    { name: 'phone', label: 'رقم الموبايل', type: 'tel' },
                    { name: 'email', label: 'البريد الإلكتروني', type: 'email' },
                    { name: 'governorate', label: 'المحافظة', type: 'text' },
                    { name: 'address', label: 'العنوان', type: 'text' }
                ];
                break;
            case 'unit':
                fields = [
                    { name: 'project', label: 'المشروع', type: 'select', options: [
                        { value: 'janna', text: 'مشروع جنة' },
                        { value: 'sakan_misr', text: 'سكن مصر' },
                        { value: 'dar_misr', text: 'دار مصر' },
                        { value: 'social_housing', text: 'الإسكان الاجتماعي' },
                        { value: 'luxury', text: 'الإسكان الفاخر' }
                    ]},
                    { name: 'area', label: 'المساحة (متر)', type: 'number' }
                ];
                break;
            case 'work':
                fields = [
                    { name: 'job', label: 'الوظيفة', type: 'text' },
                    { name: 'income', label: 'الدخل الشهري', type: 'number' }
                ];
                break;
        }

        container.innerHTML = fields.map(field => {
            const value = this.formData[field.name] || '';
            
            if (field.type === 'select') {
                return `
                    <div class="form-group">
                        <label>${field.label}</label>
                        <select name="${field.name}">
                            ${field.options.map(opt => 
                                `<option value="${opt.value}" ${value === opt.value ? 'selected' : ''}>${opt.text}</option>`
                            ).join('')}
                        </select>
                    </div>
                `;
            }
            
            return `
                <div class="form-group">
                    <label>${field.label}</label>
                    <input type="${field.type}" name="${field.name}" value="${value}" ${field.type === 'email' ? 'dir="ltr"' : ''}>
                </div>
            `;
        }).join('');

        this.openModal('edit-modal');
    }

    /**
     * Save edit
     */
    saveEdit() {
        const container = document.getElementById('edit-form-container');
        const inputs = container.querySelectorAll('input, select');
        
        inputs.forEach(input => {
            this.formData[input.name] = input.value;
        });

        this.saveFormData();
        this.updatePreview();
        this.closeModal('edit-modal');
        this.showToast('success', 'تم الحفظ', 'تم تحديث البيانات بنجاح');
    }

    /**
     * Open modal
     */
    openModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
        
        // Populate settings if opening settings modal
        if (modalId === 'settings-modal') {
            document.getElementById('reservation-url').value = this.settings.reservationUrl;
            document.getElementById('sound-notifications').checked = this.settings.soundNotifications;
            document.getElementById('auto-save').checked = this.settings.autoSave;
            document.getElementById('timeout-seconds').value = this.settings.timeoutSeconds;
        }
    }

    /**
     * Close modal
     */
    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    /**
     * Show toast notification
     */
    showToast(type, title, message) {
        const container = document.getElementById('toast-container');
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fa-check',
            error: 'fa-times',
            warning: 'fa-exclamation',
            info: 'fa-info'
        };
        
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas ${icons[type]}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(toast);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toast);
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            this.removeToast(toast);
        }, 5000);
    }

    /**
     * Remove toast
     */
    removeToast(toast) {
        toast.classList.add('hiding');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }

    /**
     * Play sound effect
     */
    playSound(type) {
        if (!this.settings.soundNotifications) return;
        
        // Using Web Audio API for simple sounds
        const context = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
        
        if (type === 'success') {
            oscillator.frequency.setValueAtTime(523.25, context.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, context.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, context.currentTime + 0.2); // G5
        } else if (type === 'error') {
            oscillator.frequency.setValueAtTime(311.13, context.currentTime); // Eb4
            oscillator.frequency.setValueAtTime(293.66, context.currentTime + 0.15); // D4
        }
        
        gainNode.gain.setValueAtTime(0.3, context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
        
        oscillator.start(context.currentTime);
        oscillator.stop(context.currentTime + 0.3);
    }

    /**
     * Helper: Format file size
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Helper: Delay promise
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Helper: Get gender text
     */
    getGenderText(value) {
        const map = { male: 'ذكر', female: 'أنثى' };
        return map[value] || '-';
    }

    /**
     * Helper: Get marital status text
     */
    getMaritalStatusText(value) {
        const map = { single: 'أعزب', married: 'متزوج', divorced: 'مطلق', widowed: 'أرمل' };
        return map[value] || '-';
    }

    /**
     * Helper: Get governorate text
     */
    getGovernorateText(value) {
        const map = {
            cairo: 'القاهرة', giza: 'الجيزة', alexandria: 'الإسكندرية',
            qalyubia: 'القليوبية', dakahlia: 'الدقهلية', sharqia: 'الشرقية',
            gharbia: 'الغربية', monufia: 'المنوفية', beheira: 'البحيرة',
            kafr_el_sheikh: 'كفر الشيخ', damietta: 'دمياط', port_said: 'بورسعيد',
            ismailia: 'الإسماعيلية', suez: 'السويس', north_sinai: 'شمال سيناء',
            south_sinai: 'جنوب سيناء', red_sea: 'البحر الأحمر', new_valley: 'الوادي الجديد',
            matrouh: 'مرسى مطروح', fayoum: 'الفيوم', beni_suef: 'بني سويف',
            minya: 'المنيا', assiut: 'أسيوط', sohag: 'سوهاج', qena: 'قنا',
            luxor: 'الأقصر', aswan: 'أسوان'
        };
        return map[value] || value || '-';
    }

    /**
     * Helper: Get project text
     */
    getProjectText(value) {
        const map = {
            janna: 'مشروع جنة',
            sakan_misr: 'سكن مصر',
            dar_misr: 'دار مصر',
            social_housing: 'الإسكان الاجتماعي',
            luxury: 'الإسكان الفاخر'
        };
        return map[value] || value || '-';
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new HDBBookingApp();
});
