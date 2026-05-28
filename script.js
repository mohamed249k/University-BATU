/* ==========================================================================
   FUTURISTIC AI UNIVERSITY PORTAL - LOGIC ENGINE (script.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. SYSTEM AUDIO SYNTHESIZER (Pure Web Audio API)
    // ==========================================
    const AudioEngine = {
        ctx: null,
        enabled: true,

        init() {
            // Context will be created on user interaction due to browser policies
            const startCtx = () => {
                if (!this.ctx) {
                    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
                }
                document.removeEventListener('click', startCtx);
            };
            document.addEventListener('click', startCtx);
        },

        playBeep(frequency = 800, duration = 0.08, type = 'sine', volume = 0.1) {
            if (!this.enabled || !this.ctx) return;
            try {
                if (this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                osc.type = type;
                osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
                
                gain.gain.setValueAtTime(volume, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.00001, this.ctx.currentTime + duration);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {
                console.warn("Audio Context error:", e);
            }
        },

        // Sound presets
        soundClick() { this.playBeep(900, 0.06, 'sine', 0.12); },
        soundSuccess() { 
            this.playBeep(523.25, 0.1, 'sine', 0.1); 
            setTimeout(() => this.playBeep(659.25, 0.15, 'sine', 0.1), 80);
            setTimeout(() => this.playBeep(783.99, 0.2, 'sine', 0.1), 160);
        },
        soundWarning() {
            this.playBeep(330, 0.15, 'triangle', 0.15);
            setTimeout(() => this.playBeep(290, 0.2, 'triangle', 0.15), 120);
        },
        soundTyping() {
            this.playBeep(1200 + Math.random() * 600, 0.02, 'sine', 0.02);
        }
    };
    AudioEngine.init();

    // Sound toggle control listener
    const soundToggle = document.getElementById('sound-toggle');
    soundToggle.addEventListener('click', () => {
        AudioEngine.enabled = !AudioEngine.enabled;
        soundToggle.classList.toggle('sound-muted', !AudioEngine.enabled);
        if (AudioEngine.enabled) {
            AudioEngine.soundClick();
        }
    });


    // ==========================================
    // 2. BACKGROUND CANVAS PARTICLES (Neural Network Grid)
    // ==========================================
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const maxParticles = 65;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 1.5 + 0.5;
            this.color = Math.random() > 0.5 ? '#00f3ff' : '#bd00ff';
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw lines first (so they are under particles)
        ctx.lineWidth = 0.4;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    
                    const isDark = document.body.classList.contains('dark-theme');
                    const alpha = (1 - dist / 100) * (isDark ? 0.12 : 0.08);
                    ctx.strokeStyle = `rgba(0, 243, 255, ${alpha})`;
                    ctx.stroke();
                }
            }
        }

        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    // ==========================================
    // 3. QUANTUM LOADER LOGIC
    // ==========================================
    const loader = document.getElementById('loader');
    const progressFill = loader.querySelector('.loader-progress-fill');
    const logLines = loader.querySelectorAll('.log-line');
    let loadProgress = 0;

    // Show logs sequentially
    logLines.forEach((line, index) => {
        setTimeout(() => {
            line.style.opacity = '1';
            line.style.transform = 'translateY(0)';
            AudioEngine.soundClick();
        }, index * 400);
    });

    const loadInterval = setInterval(() => {
        loadProgress += Math.random() * 12;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(loadInterval);
            
            // Wait shortly before fading out loader
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
                AudioEngine.soundSuccess();
                showToastNotification("تمت المزامنة", "تم ربط النواة العصبية بنجاح. مرحباً ريان الحربي.", "success");
            }, 600);
        }
        progressFill.style.width = loadProgress + '%';
    }, 180);


    // ==========================================
    // 4. THEME CONTROL SYSTEM
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    
    // Load cached theme
    const savedTheme = localStorage.getItem('portal-theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.className = 'light-theme';
    } else {
        document.body.className = 'dark-theme';
    }

    themeToggleBtn.addEventListener('click', () => {
        AudioEngine.soundClick();
        if (document.body.classList.contains('dark-theme')) {
            document.body.className = 'light-theme';
            localStorage.setItem('portal-theme', 'light');
            showToastNotification("الوضع المضيء", "تم تنشيط وضع الإضاءة المريح.", "info");
        } else {
            document.body.className = 'dark-theme';
            localStorage.setItem('portal-theme', 'dark');
            showToastNotification("الوضع الداكن", "تم تنشيط المظهر الداكن السيبراني.", "info");
        }
        // Redraw charts because canvas/SVG colors need to scale
        renderAllCharts();
    });


    // ==========================================
    // 5. TOAST NOTIFICATIONS & ACADEMIC BELL CENTER
    // ==========================================
    const toastPanel = document.getElementById('toast-panel');
    const notificationsToggle = document.getElementById('notifications-toggle');
    const notificationsDropdown = document.getElementById('notifications-dropdown');
    const notificationsList = document.getElementById('notifications-list');
    const notificationBadge = document.querySelector('.notification-badge-count');
    const markAllReadBtn = document.getElementById('mark-all-read');

    // Database of Notifications
    let notifications = [
        { id: 1, title: "اختبار قادم قريباً", desc: "امتحان معالجة اللغات الطبيعية (NLP) يبدأ خلال 18 ساعة.", type: "danger", time: "منذ 5 د", read: false },
        { id: 2, title: "واجب مدرسي معلق", desc: "تبقت 24 ساعة على موعد تسليم مشروع مادة التعلم العميق.", type: "warning", time: "منذ ساعتين", read: false },
        { id: 3, title: "تعديل في الجدول", desc: "تم نقل ندوة الذكاء الاصطناعي الأسبوعية إلى المسرح الكبير.", type: "info", time: "منذ يوم واحد", read: true }
    ];

    function showToastNotification(title, message, type = "info") {
        const toast = document.createElement('div');
        toast.className = `toast-item ${type}`;
        toast.innerHTML = `
            <div class="toast-msg">
                <h4>${title}</h4>
                <p>${message}</p>
            </div>
        `;
        toastPanel.appendChild(toast);
        
        // Remove toast after duration
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(15px)';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3500);
    }

    function renderNotifications() {
        notificationsList.innerHTML = '';
        let unreadCount = 0;
        
        notifications.forEach(n => {
            if (!n.read) unreadCount++;
            
            let colorCode = 'cyan';
            if (n.type === 'danger') colorCode = 'danger';
            if (n.type === 'warning') colorCode = 'amber';
            if (n.type === 'success') colorCode = 'green';

            const item = document.createElement('div');
            item.className = `noti-item ${n.read ? '' : 'unread'}`;
            item.innerHTML = `
                <div class="noti-icon-wrapper bg-${colorCode}-glow" style="color: var(--accent-${colorCode === 'cyan' ? 'cyan' : colorCode === 'amber' ? 'amber' : colorCode === 'green' ? 'green' : 'danger'})">
                    🔔
                </div>
                <div class="noti-details">
                    <h4>${n.title}</h4>
                    <p>${n.desc}</p>
                    <span class="noti-time">${n.time}</span>
                </div>
            `;
            
            // Mark individual as read when clicked
            item.addEventListener('click', () => {
                n.read = true;
                AudioEngine.soundClick();
                renderNotifications();
            });

            notificationsList.appendChild(item);
        });

        if (unreadCount > 0) {
            notificationBadge.textContent = unreadCount;
            notificationBadge.style.display = 'block';
        } else {
            notificationBadge.style.display = 'none';
        }
    }

    notificationsToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        AudioEngine.soundClick();
        notificationsDropdown.classList.toggle('active');
    });

    document.addEventListener('click', () => {
        notificationsDropdown.classList.remove('active');
    });

    markAllReadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        AudioEngine.soundSuccess();
        notifications.forEach(n => n.read = true);
        renderNotifications();
        showToastNotification("تحديث الإشعارات", "تم وضع علامة مقروء على كافة التنبيهات.", "success");
    });

    // Populate default list
    renderNotifications();


    // ==========================================
    // 6. COUNTDOWN TIMERS
    // ==========================================
    // NLP Exam Countdown
    const nlpCountdownEl = document.getElementById('nlp-exam-countdown');
    let nlpTimeLeft = 18 * 60 * 60; // 18 hours in seconds

    // Deep Learning Project Countdown
    const deepCountdownEl = document.getElementById('deep-project-countdown');
    let deepTimeLeft = 24 * 60 * 60; // 24 hours in seconds

    function formatTime(sec) {
        const hrs = Math.floor(sec / 3600);
        const mins = Math.floor((sec % 3600) / 60);
        const secs = sec % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    setInterval(() => {
        if (nlpTimeLeft > 0) {
            nlpTimeLeft--;
            nlpCountdownEl.textContent = formatTime(nlpTimeLeft);
        }
        if (deepTimeLeft > 0) {
            deepTimeLeft--;
            deepCountdownEl.textContent = formatTime(deepTimeLeft);
        }
    }, 1000);


    // ==========================================
    // 7. ROUTING NAVIGATION SYSTEM
    // ==========================================
    const menuItems = document.querySelectorAll('.menu-item');
    const sections = document.querySelectorAll('.viewport-section');

    window.navigateToSection = function(sectionId) {
        // Toggle view logic
        sections.forEach(sec => {
            sec.classList.toggle('active', sec.id === sectionId);
        });

        // Toggle sidebar active highlights
        menuItems.forEach(item => {
            const isTarget = item.getAttribute('data-target') === sectionId;
            item.classList.toggle('active', isTarget);
        });

        AudioEngine.soundClick();
        
        // Trigger scroll reset
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Trigger section specific initializers
        if (sectionId === 'section-courses') {
            triggerProgressAnimations();
        } else if (sectionId === 'section-analytics') {
            setTimeout(renderAllCharts, 100);
        }
    };

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            navigateToSection(target);
        });
    });

    // Hamburg menu support for mobile viewports
    const hamburgerTrigger = document.querySelector('.top-bar');
    hamburgerTrigger.addEventListener('click', (e) => {
        const sidebar = document.querySelector('.sidebar');
        // If clicking on the CSS pseudo element (hamburger icon)
        if (e.offsetX < 45 && window.innerWidth <= 1024) { 
            sidebar.classList.toggle('active');
            AudioEngine.soundClick();
        }
    });

    // Close mobile sidebar on menu-item click
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
                document.querySelector('.sidebar').classList.remove('active');
            }
        });
    });


    // ==========================================
    // 8. COURSE MANAGEMENT MODULE
    // ==========================================
    const coursesData = [
        { id: 1, title: "معالجة اللغات الطبيعية (NLP)", code: "CS-412", prof: "د. سارة المنصوري", grade: "A", attendance: "98%", nextLec: "الإثنين 10:00 ص", deadline: "امتحان نصفي غداً", progress: 85, category: "core" },
        { id: 2, title: "التعلم العميق وتحليل البيانات", code: "CS-415", prof: "د. منى العمري", grade: "-A", attendance: "94%", nextLec: "الأحد 08:00 ص", deadline: "مشروع تدريبي (الأربعاء)", progress: 91, category: "core" },
        { id: 3, title: "أمن الشبكات والأنظمة الذكية", code: "CS-480", prof: "د. خالد فيصل", grade: "+B", attendance: "91%", nextLec: "الأحد 12:00 م", deadline: "حل واجب التشفير (الجمعة)", progress: 74, category: "lab" },
        { id: 4, title: "هندسة البرمجيات المتقدمة", code: "CS-403", prof: "د. أحمد المطيري", grade: "A", attendance: "92%", nextLec: "الإثنين 02:00 م", deadline: "لا توجد واجبات معلقة", progress: 88, category: "core" },
        { id: 5, title: "مبادئ القانون وحقوق الملكية", code: "LAW-101", prof: "د. عبد الله الحربي", grade: "B", attendance: "100%", nextLec: "الثلاثاء 01:00 م", deadline: "لا يوجد واجب نشط", progress: 60, category: "elective" }
    ];

    const coursesGrid = document.getElementById('academic-courses-grid');
    const filterTabs = document.querySelectorAll('.filter-tab');

    function renderCourses(filter = 'all') {
        coursesGrid.innerHTML = '';
        const filtered = coursesData.filter(c => filter === 'all' || c.category === filter);
        
        filtered.forEach((c, idx) => {
            const card = document.createElement('div');
            card.className = 'interactive-glass-card course-card';
            card.style.animationDelay = `${idx * 0.1}s`;
            card.innerHTML = `
                <div class="card-body">
                    <div class="course-header-row">
                        <div class="course-title">
                            <span class="badge badge-accent font-tech">${c.code}</span>
                            <h3>${c.title}</h3>
                        </div>
                        <span class="course-grade-badge">${c.grade}</span>
                    </div>
                    <div class="course-prof">المحاضر: ${c.prof}</div>
                    
                    <div class="course-stats-inner">
                        <div class="course-stat-line">
                            <span class="text-muted">نسبة الحضور:</span>
                            <span class="text-cyan font-tech">${c.attendance}</span>
                        </div>
                        <div class="course-stat-line">
                            <span class="text-muted">المحاضرة القادمة:</span>
                            <span>${c.nextLec}</span>
                        </div>
                        <div class="course-stat-line">
                            <span class="text-muted">الاستحقاق القادم:</span>
                            <span class="text-amber">${c.deadline}</span>
                        </div>
                    </div>

                    <div class="course-progress-container">
                        <div class="course-progress-header">
                            <span>التقدم الأكاديمي الإجمالي</span>
                            <span class="font-tech">${c.progress}%</span>
                        </div>
                        <div class="course-progress-bar-track">
                            <div class="course-progress-bar-fill" data-width="${c.progress}%"></div>
                        </div>
                    </div>

                    <div class="course-actions-footer">
                        <button class="btn btn-sm btn-primary" onclick="simulateCourseEntry('${c.title}')">دخول لوحة المساق</button>
                        <button class="btn btn-sm btn-secondary" onclick="askAICourseAdvice('${c.title}')">نصيحة الذكاء الاصطناعي</button>
                    </div>
                </div>
            `;
            coursesGrid.appendChild(card);
        });
    }

    // Dynamic width triggers on screen enter
    function triggerProgressAnimations() {
        const fills = document.querySelectorAll('.course-progress-bar-fill');
        fills.forEach(fill => {
            const width = fill.getAttribute('data-width');
            setTimeout(() => {
                fill.style.width = width;
            }, 250);
        });
    }

    window.simulateCourseEntry = function(courseName) {
        AudioEngine.soundSuccess();
        showToastNotification("دخول المساق", `جاري فتح القاعة الافتراضية لمساق ${courseName}...`, "success");
    };

    window.askAICourseAdvice = function(courseName) {
        navigateToSection('section-ai-assistant');
        const customPrompt = `أعطني توصيات ذكاء اصطناعي تفصيلية لتحسين مستواي الأكاديمي والحصول على تقدير ممتاز في مساق ${courseName}.`;
        const chatInput = document.getElementById('ai-chat-input');
        chatInput.value = customPrompt;
        // Submit immediately
        document.getElementById('ai-chat-form').dispatchEvent(new Event('submit'));
    };

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const filter = tab.getAttribute('data-filter');
            renderCourses(filter);
            triggerProgressAnimations();
            AudioEngine.soundClick();
        });
    });

    // Init display
    renderCourses('all');


    // ==========================================
    // 9. HIGH-TECH HOLOGRAPHIC SVG CHARTS ENGINE
    // ==========================================
    function renderAllCharts() {
        renderDashboardGPAChart();
        renderAnalyticsGPAGrowthChart();
        renderCoursesGradesBars();
        renderWeeklyProductivityRadar();
    }

    // helper to fetch correct color style based on theme
    function getThemeColor(colorName) {
        const isDark = !document.body.classList.contains('light-theme');
        if (colorName === 'cyan') return isDark ? '#00f3ff' : '#0088cc';
        if (colorName === 'purple') return isDark ? '#bd00ff' : '#8a00cc';
        if (colorName === 'grid') return isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
        if (colorName === 'text') return isDark ? '#9ca3af' : '#4b5563';
    }

    // Chart A: Mini GPA line graph in Dashboard
    function renderDashboardGPAChart() {
        const container = document.getElementById('dashboard-gpa-chart-container');
        if (!container) return;
        
        const strokeCyan = getThemeColor('cyan');
        const gridColor = getThemeColor('grid');
        const textColor = getThemeColor('text');

        container.innerHTML = `
            <svg viewBox="0 0 400 200" width="100%" height="100%">
                <!-- Grid Lines -->
                <line x1="40" y1="30" x2="380" y2="30" stroke="${gridColor}" stroke-dasharray="4,4"/>
                <line x1="40" y1="80" x2="380" y2="80" stroke="${gridColor}" stroke-dasharray="4,4"/>
                <line x1="40" y1="130" x2="380" y2="130" stroke="${gridColor}" stroke-dasharray="4,4"/>
                <line x1="40" y1="170" x2="380" y2="170" stroke="${gridColor}"/>

                <!-- Axis Labels -->
                <text x="35" y="35" fill="${textColor}" font-size="9" text-anchor="end">4.0</text>
                <text x="35" y="85" fill="${textColor}" font-size="9" text-anchor="end">3.5</text>
                <text x="35" y="135" fill="${textColor}" font-size="9" text-anchor="end">3.0</text>
                <text x="35" y="175" fill="${textColor}" font-size="9" text-anchor="end">2.5</text>

                <text x="70" y="190" fill="${textColor}" font-size="9" text-anchor="middle">الفصل 1</text>
                <text x="145" y="190" fill="${textColor}" font-size="9" text-anchor="middle">الفصل 2</text>
                <text x="220" y="190" fill="${textColor}" font-size="9" text-anchor="middle">الفصل 3</text>
                <text x="295" y="190" fill="${textColor}" font-size="9" text-anchor="middle">الفصل 4</text>
                <text x="370" y="190" fill="${textColor}" font-size="9" text-anchor="middle">الحالي</text>

                <!-- Curved Line path -->
                <path d="M 70 140 Q 107.5 120 145 110 T 220 95 T 295 65 T 370 41.5" fill="none" stroke="${strokeCyan}" stroke-width="3.5" class="chart-stroke-anim" id="gpa-line-stroke"/>
                
                <!-- Shaded Area beneath the line -->
                <path d="M 70 170 L 70 140 Q 107.5 120 145 110 T 220 95 T 295 65 T 370 41.5 L 370 170 Z" fill="url(#gpa-grad-shading)" opacity="0.15"/>

                <!-- Glow Nodes -->
                <circle cx="70" cy="140" r="4.5" fill="${strokeCyan}" stroke="#030712" stroke-width="1.5" style="cursor: pointer;" onclick="AudioEngine.playBeep(400)"/>
                <circle cx="145" cy="110" r="4.5" fill="${strokeCyan}" stroke="#030712" stroke-width="1.5" style="cursor: pointer;" onclick="AudioEngine.playBeep(450)"/>
                <circle cx="220" cy="95" r="4.5" fill="${strokeCyan}" stroke="#030712" stroke-width="1.5" style="cursor: pointer;" onclick="AudioEngine.playBeep(500)"/>
                <circle cx="295" cy="65" r="4.5" fill="${strokeCyan}" stroke="#030712" stroke-width="1.5" style="cursor: pointer;" onclick="AudioEngine.playBeep(550)"/>
                <circle cx="370" cy="41.5" r="6" fill="#fff" stroke="${strokeCyan}" stroke-width="2.5" style="cursor: pointer; filter: drop-shadow(0 0 5px ${strokeCyan});" onclick="AudioEngine.playBeep(600)"/>

                <!-- Definitions -->
                <defs>
                    <linearGradient id="gpa-grad-shading" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="${strokeCyan}"/>
                        <stop offset="100%" stop-color="transparent"/>
                    </linearGradient>
                </defs>
            </svg>
        `;
        
        // Trigger SVG drawing animation
        const strokePath = document.getElementById('gpa-line-stroke');
        if (strokePath) {
            const length = strokePath.getTotalLength();
            strokePath.style.strokeDasharray = length;
            strokePath.style.strokeDashoffset = length;
            setTimeout(() => {
                strokePath.style.transition = 'stroke-dashoffset 2s cubic-bezier(0.19, 1, 0.22, 1)';
                strokePath.style.strokeDashoffset = '0';
            }, 100);
        }
    }

    // Chart B: Large GPA trajectory in Analytics View
    function renderAnalyticsGPAGrowthChart() {
        const container = document.getElementById('analytics-gpa-growth-container');
        if (!container) return;

        const strokeCyan = getThemeColor('cyan');
        const strokePurple = getThemeColor('purple');
        const gridColor = getThemeColor('grid');
        const textColor = getThemeColor('text');

        container.innerHTML = `
            <svg viewBox="0 0 600 240" width="100%" height="100%">
                <!-- Grid Lines -->
                <line x1="50" y1="30" x2="560" y2="30" stroke="${gridColor}"/>
                <line x1="50" y1="80" x2="560" y2="80" stroke="${gridColor}" stroke-dasharray="4,4"/>
                <line x1="50" y1="130" x2="560" y2="130" stroke="${gridColor}" stroke-dasharray="4,4"/>
                <line x1="50" y1="180" x2="560" y2="180" stroke="${gridColor}" stroke-dasharray="4,4"/>
                <line x1="50" y1="210" x2="560" y2="210" stroke="${gridColor}"/>

                <!-- Labels -->
                <text x="42" y="34" fill="${textColor}" font-size="9" text-anchor="end">4.00</text>
                <text x="42" y="84" fill="${textColor}" font-size="9" text-anchor="end">3.50</text>
                <text x="42" y="134" fill="${textColor}" font-size="9" text-anchor="end">3.00</text>
                <text x="42" y="184" fill="${textColor}" font-size="9" text-anchor="end">2.50</text>
                <text x="42" y="214" fill="${textColor}" font-size="9" text-anchor="end">2.00</text>

                <text x="90" y="230" fill="${textColor}" font-size="9" text-anchor="middle">م1 (تأسيسي)</text>
                <text x="200" y="230" fill="${textColor}" font-size="9" text-anchor="middle">م2 (سنة 2)</text>
                <text x="310" y="230" fill="${textColor}" font-size="9" text-anchor="middle">م3 (تخصصي)</text>
                <text x="420" y="230" fill="${textColor}" font-size="9" text-anchor="middle">م4 (تخصصي)</text>
                <text x="530" y="230" fill="${textColor}" font-size="9" text-anchor="middle">الفصل الحالي</text>

                <!-- Target line of honor -->
                <line x1="50" y1="55" x2="560" y2="55" stroke="rgba(255, 170, 0, 0.4)" stroke-width="1.5" stroke-dasharray="6,4"/>
                <text x="555" y="48" fill="var(--accent-amber)" font-size="8" text-anchor="end">حد التفوق والامتياز الأكاديمي (3.75)</text>

                <!-- Class Average Line (Purple) -->
                <path d="M 90 140 Q 145 130 200 120 T 310 115 T 420 100 T 530 92" fill="none" stroke="${strokePurple}" stroke-width="2.5" opacity="0.6" stroke-dasharray="5,3"/>

                <!-- Student Grade Line (Cyan) -->
                <path d="M 90 125 Q 145 110 200 95 T 310 88 T 420 54 T 530 41" fill="none" stroke="${strokeCyan}" stroke-width="4" id="analytics-gpa-line-stroke"/>
                
                <!-- Interactive Nodes -->
                <g class="nodes-group">
                    <circle cx="90" cy="125" r="5" fill="${strokeCyan}" stroke="#030712" stroke-width="2"/>
                    <circle cx="200" cy="95" r="5" fill="${strokeCyan}" stroke="#030712" stroke-width="2"/>
                    <circle cx="310" cy="88" r="5" fill="${strokeCyan}" stroke="#030712" stroke-width="2"/>
                    <circle cx="420" cy="54" r="5" fill="${strokeCyan}" stroke="#030712" stroke-width="2"/>
                    <circle cx="530" cy="41" r="7" fill="#fff" stroke="${strokeCyan}" stroke-width="3" style="filter: drop-shadow(0 0 6px ${strokeCyan});"/>
                </g>
            </svg>
        `;

        const strokePath = document.getElementById('analytics-gpa-line-stroke');
        if (strokePath) {
            const length = strokePath.getTotalLength();
            strokePath.style.strokeDasharray = length;
            strokePath.style.strokeDashoffset = length;
            setTimeout(() => {
                strokePath.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(0.19, 1, 0.22, 1)';
                strokePath.style.strokeDashoffset = '0';
            }, 100);
        }
    }

    // Chart C: Column chart comparing grades in Analytics
    function renderCoursesGradesBars() {
        const container = document.getElementById('courses-grades-bars-container');
        if (!container) return;

        const strokeCyan = getThemeColor('cyan');
        const strokePurple = getThemeColor('purple');
        const gridColor = getThemeColor('grid');
        const textColor = getThemeColor('text');

        container.innerHTML = `
            <svg viewBox="0 0 400 280" width="100%" height="100%">
                <!-- Grid Lines -->
                <line x1="40" y1="40" x2="370" y2="40" stroke="${gridColor}"/>
                <line x1="40" y1="90" x2="370" y2="90" stroke="${gridColor}"/>
                <line x1="40" y1="140" x2="370" y2="140" stroke="${gridColor}"/>
                <line x1="40" y1="190" x2="370" y2="190" stroke="${gridColor}"/>
                <line x1="40" y1="240" x2="370" y2="240" stroke="${gridColor}"/>

                <!-- Axis Labels -->
                <text x="35" y="44" fill="${textColor}" font-size="9" text-anchor="end">100</text>
                <text x="35" y="94" fill="${textColor}" font-size="9" text-anchor="end">85</text>
                <text x="35" y="144" fill="${textColor}" font-size="9" text-anchor="end">70</text>
                <text x="35" y="194" fill="${textColor}" font-size="9" text-anchor="end">55</text>
                <text x="35" y="244" fill="${textColor}" font-size="9" text-anchor="end">40</text>

                <!-- Subject Columns -->
                <!-- Column 1: NLP (95%) -->
                <rect x="70" y="240" width="24" height="0" rx="3" fill="${strokeCyan}" id="bar-1">
                    <animate attributeName="height" from="0" to="198" dur="1s" fill="freeze" cubic-bezier="0.19, 1, 0.22, 1)"/>
                    <animate attributeName="y" from="240" to="42" dur="1s" fill="freeze" cubic-bezier="0.19, 1, 0.22, 1)"/>
                </rect>
                <text x="82" y="255" fill="${textColor}" font-size="8" text-anchor="middle">NLP</text>

                <!-- Column 2: Deep Learning (91%) -->
                <rect x="135" y="240" width="24" height="0" rx="3" fill="${strokePurple}" id="bar-2">
                    <animate attributeName="height" from="0" to="185" dur="1.1s" fill="freeze"/>
                    <animate attributeName="y" from="240" to="55" dur="1.1s" fill="freeze"/>
                </rect>
                <text x="147" y="255" fill="${textColor}" font-size="8" text-anchor="middle">تعلم عميق</text>

                <!-- Column 3: Network Security (74%) -->
                <rect x="200" y="240" width="24" height="0" rx="3" fill="var(--accent-amber)" id="bar-3">
                    <animate attributeName="height" from="0" to="140" dur="1.2s" fill="freeze"/>
                    <animate attributeName="y" from="240" to="100" dur="1.2s" fill="freeze"/>
                </rect>
                <text x="212" y="255" fill="${textColor}" font-size="8" text-anchor="middle">أمن شبكات</text>

                <!-- Column 4: Software Eng (88%) -->
                <rect x="265" y="240" width="24" height="0" rx="3" fill="${strokeCyan}" id="bar-4">
                    <animate attributeName="height" from="0" to="173" dur="1.3s" fill="freeze"/>
                    <animate attributeName="y" from="240" to="67" dur="1.3s" fill="freeze"/>
                </rect>
                <text x="277" y="255" fill="${textColor}" font-size="8" text-anchor="middle">هندسة ب.</text>

                <!-- Column 5: Law (60%) -->
                <rect x="330" y="240" width="24" height="0" rx="3" fill="var(--accent-green)" id="bar-5">
                    <animate attributeName="height" from="0" to="100" dur="1.4s" fill="freeze"/>
                    <animate attributeName="y" from="240" to="140" dur="1.4s" fill="freeze"/>
                </rect>
                <text x="342" y="255" fill="${textColor}" font-size="8" text-anchor="middle">قانون</text>
            </svg>
        `;
    }

    // Chart D: Study Productivity Radar Chart
    function renderWeeklyProductivityRadar() {
        const container = document.getElementById('weekly-productivity-chart');
        if (!container) return;

        const strokeCyan = getThemeColor('cyan');
        const gridColor = getThemeColor('grid');
        const textColor = getThemeColor('text');

        // Draw a neat customized polygon representing values:
        // [المذاكرة الذاتية, حضور المحاضرات, إنجاز المشاريع, حل الواجبات, التفاعل]
        // Center: (150, 150), Radius: 100.
        // Angles: 0, 72, 144, 216, 288 deg.
        container.innerHTML = `
            <svg viewBox="0 0 300 300" width="100%" height="100%">
                <!-- Concentric Polygons for Grid -->
                <polygon points="150,50 245,119 209,231 91,231 55,119" fill="none" stroke="${gridColor}" stroke-width="1"/>
                <polygon points="150,80 226,135 197,225 103,225 74,135" fill="none" stroke="${gridColor}" stroke-width="1" stroke-dasharray="3,3"/>
                <polygon points="150,110 207,151 185,218 115,218 93,151" fill="none" stroke="${gridColor}" stroke-width="1"/>
                <polygon points="150,130 188,158 173,203 127,203 112,158" fill="none" stroke="${gridColor}" stroke-width="1" stroke-dasharray="2,2"/>

                <!-- Radar Axis Lines -->
                <line x1="150" y1="150" x2="150" y2="50" stroke="${gridColor}"/>
                <line x1="150" y1="150" x2="245" y2="119" stroke="${gridColor}"/>
                <line x1="150" y1="150" x2="209" y2="231" stroke="${gridColor}"/>
                <line x1="150" y1="150" x2="91" y2="231" stroke="${gridColor}"/>
                <line x1="150" y1="150" x2="55" y2="119" stroke="${gridColor}"/>

                <!-- Axis Labels -->
                <text x="150" y="42" fill="${textColor}" font-size="8.5" text-anchor="middle">المذاكرة الذاتية</text>
                <text x="252" y="117" fill="${textColor}" font-size="8.5" text-anchor="start">حضور المحاضرات</text>
                <text x="215" y="244" fill="${textColor}" font-size="8.5" text-anchor="start">حل الواجبات</text>
                <text x="85" y="244" fill="${textColor}" font-size="8.5" text-anchor="end">إنجاز المشاريع</text>
                <text x="48" y="117" fill="${textColor}" font-size="8.5" text-anchor="end">التفاعل العام</text>

                <!-- Student Value Polygon (Drawn with custom offsets) -->
                <!-- Values: SelfStudy=90, Attendance=95, HW=80, Projects=85, Interaction=75 -->
                <!-- Coordinates calculated relative to center (150, 150) -->
                <polygon points="150,60 240,121 197,215 100,219 79,127" fill="${strokeCyan}" fill-opacity="0.25" stroke="${strokeCyan}" stroke-width="3.5" id="radar-poly">
                    <animate attributeName="opacity" from="0" to="1" dur="1s"/>
                </polygon>

                <!-- Radar value markers -->
                <circle cx="150" cy="60" r="3.5" fill="${strokeCyan}"/>
                <circle cx="240" cy="121" r="3.5" fill="${strokeCyan}"/>
                <circle cx="197" cy="215" r="3.5" fill="${strokeCyan}"/>
                <circle cx="100" cy="219" r="3.5" fill="${strokeCyan}"/>
                <circle cx="79" cy="127" r="3.5" fill="${strokeCyan}"/>
            </svg>
        `;
    }

    // Initialize all charts on startup
    renderAllCharts();


    // ==========================================
    // 10. AI STUDY ASSISTANT SIMULATOR
    // ==========================================
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const chatMessages = document.getElementById('chat-messages');
    const consoleLogsContainer = document.getElementById('ai-console-logs');
    const clearChatBtn = document.getElementById('clear-chat-btn');
    const promptChips = document.querySelectorAll('.prompt-chip');

    // Contextual responses dictionary in Arabic
    const aiResponses = {
        "nlp": `لقد قمت بتحليل تفاصيل مساق **معالجة اللغات الطبيعية (NLP)**. إليك خطة الاستعداد المثالية لاختبارك النصفي القادم بعد 18 ساعة:

1. **التركيز على النماذج اللغوية الكبيرة (LLMs)**: تمثل معماري المحولات (Transformers) وآليات الانتباه (Attention Mechanisms) ما يقرب من 40% من أسئلة الاختبار التجريبي.
2. **الترشيح والترميز (Tokenization & Word Embeddings)**: راجع تقنيات Word2Vec وBERT وكيفية إدارة الكلمات خارج المعجم.
3. **التوصية الأكاديمية**: قم بتحميل وتصفح البحث الأكاديمي "Attention Is All You Need" المتوفر في المكتبة الرقمية للبوابة لتغطية الجوانب الرياضية العميقة.
4. **توقع النتيجة**: بناءً على مراجعاتك السابقة، يتوقع النظام إحرازك لعلامة تتجاوز **92%** في حال مراجعة خوارزميات فك الترميز الليلة لمدة ساعتين.`,
        
        "security": `تقرير الأداء الأمني الأكاديمي لمساق **أمن الشبكات والأنظمة الذكية**:
        
* **نقاط القوة**: نسبة الحضور 91%، ودرجة التفاعل وحل الواجبات البرمجية ممتازة (A).
* **نقاط الضعف**: أظهر اختبار المحاكاة الأخير ضعفاً طفيفاً في فهم **التشفير غير المتماثل (RSA)** ومعادلات تبادل المفاتيح Diffie-Hellman.
* **توجيه الذكاء الاصطناعي**:
  1. قم بمراجعة نظرية الأعداد ومقاييس الأعداد الأولية المستخدمة في توليد مفاتيح RSA.
  2. افتح ملخص مادة أمن الشبكات في المكتبة الرقمية وركز على الفصل الخامس (التشفير بالمفتاح العام).`,
        
        "schedule": `تمت جدولة خطة مذاكرة ذكية موزعة على الأيام الستة القادمة للاستعداد الكامل للامتحانات النهائية:

* **الأحد (التركيز: التعلم العميق - ساعتان)**: مراجعة الشبكات العصبية الالتفافية (CNNs) وتوابع التفعيل.
* **الإثنين (التركيز: معالجة اللغات الطبيعية - 3 ساعات)**: فهم تقنيات التوليف والتلخيص.
* **الثلاثاء (التركيز: أمن الشبكات - ساعتان)**: مراجعة أنظمة جدر الحماية وهجمات الحرمان من الخدمة (DDoS).
* **الأربعاء (التركيز: هندسة البرمجيات - ساعتان)**: دراسة أنماط التصميم (Design Patterns) وتوثيق البرمجيات.
* **الخميس (التركيز: مراجعة عامة ومحاكاة - 3 ساعات)**: حل نماذج اختبارات للسنوات السابقة.`,
        
        "deep": `لتحسين درجاتك وتطوير مشروعك الأكاديمي لمقرر **التعلم العميق وتحليل البيانات**:
        
1. **استخدام التعلم بالنقل (Transfer Learning)**: استعن بالنماذج المدربة مسبقاً مثل ResNet أو Vision Transformers لتحقيق دقة تصنيف أعلى.
2. **التحكم في فرط التخصيص (Overfitting)**: أضف طبقات Dropout وضبط معامل خفض الوزن L2 لحماية شبكتك من حفظ كود التدريب.
3. **توليد لوحة القياس (TensorBoard)**: تأكد من دمج أداة تتبع الخسائر والتحقق وتثبيتها بالتقرير النهائي لإبهار مقيم المشروع.`
    };

    function addConsoleLog(text) {
        const line = document.createElement('div');
        line.className = 'c-line';
        line.textContent = `> ${text}`;
        consoleLogsContainer.appendChild(line);
        consoleLogsContainer.scrollTop = consoleLogsContainer.scrollHeight;
    }

    function appendMessage(sender, text) {
        const isBot = sender === 'bot';
        const msg = document.createElement('div');
        msg.className = `msg ${isBot ? 'bot-msg' : 'user-msg'}`;
        
        // Build Avatar
        let avatarHTML = '';
        if (isBot) {
            avatarHTML = `
                <div class="msg-avatar">
                    <svg viewBox="0 0 24 24" class="avatar-icon"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.5h-2v-2h2zm0-3.5h-2V7h2z"/></svg>
                </div>
            `;
        } else {
            avatarHTML = `
                <div class="msg-avatar">
                    <svg viewBox="0 0 24 24" class="avatar-icon"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
                </div>
            `;
        }

        msg.innerHTML = `
            ${avatarHTML}
            <div class="msg-bubble"></div>
        `;

        chatMessages.appendChild(msg);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        const bubble = msg.querySelector('.msg-bubble');

        if (isBot) {
            // Simulate typing effect
            let i = 0;
            bubble.innerHTML = '<span class="typing-dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></span>';
            
            setTimeout(() => {
                bubble.innerHTML = '';
                const interval = setInterval(() => {
                    if (i < text.length) {
                        // Play quiet tick sound occasionally
                        if (i % 3 === 0) {
                            AudioEngine.soundTyping();
                        }
                        
                        // Handle basic markdown bold/list replacements on the fly
                        let char = text.charAt(i);
                        bubble.innerHTML += char;
                        i++;
                    } else {
                        clearInterval(interval);
                        bubble.innerHTML = formatAIResponseText(text);
                        addConsoleLog("أجوبة المعالج مستقرة.");
                    }
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                }, 18);
            }, 800);
        } else {
            bubble.textContent = text;
        }
    }

    // Tiny parser to render bold markdown and lists nicely in the chat bubble
    function formatAIResponseText(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\* (.*?)\n/g, '<li>$1</li>')
            .replace(/\n/g, '<br>');
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const question = chatInput.value.trim();
        if (!question) return;

        // Append User Message
        appendMessage('user', question);
        chatInput.value = '';
        AudioEngine.soundClick();

        // System Thinking Logs in console
        addConsoleLog(`معالجة السؤال: "${question.substring(0, 25)}..."`);
        addConsoleLog("البحث في المتجه المعرفي للطالب...");
        
        // Match question keyword for simulated context replies
        let answer = "عذراً يا ريان، لست متأكداً من هذا الاستفسار المحدد. يمكنك سؤالي عن استعدادات اختبار معالجة اللغات الطبيعية (NLP)، نقاط قوتك في أمن الشبكات، تفاصيل مشروع التعلم العميق، أو جدولك الدراسي الأسبوعي.";
        
        const normQ = question.toLowerCase();
        if (normQ.includes("لغات") || normQ.includes("nlp") || normQ.includes("طبيعية")) {
            answer = aiResponses.nlp;
            setTimeout(() => addConsoleLog("تم استخراج مصفوفة توصيات معالجة اللغات."), 300);
        } else if (normQ.includes("أمن") || normQ.includes("شبكات") || normQ.includes("حماية")) {
            answer = aiResponses.security;
            setTimeout(() => addConsoleLog("تم استدعاء تشخيص مقرر أمن الشبكات."), 300);
        } else if (normQ.includes("جدول") || normQ.includes("خطة") || normQ.includes("امتحانات")) {
            answer = aiResponses.schedule;
            setTimeout(() => addConsoleLog("تأليف جدول زمني للامتحانات."), 300);
        } else if (normQ.includes("تعلم") || normQ.includes("عميق") || normQ.includes("deep")) {
            answer = aiResponses.deep;
            setTimeout(() => addConsoleLog("استرجاع مقترحات تحسين مادة التعلم العميق."), 300);
        } else {
            setTimeout(() => addConsoleLog("لم يتم العثور على سياق محدد. محاذاة عامة للأجوبة."), 400);
        }

        // Reply from AI after small thinking delay
        setTimeout(() => {
            appendMessage('bot', answer);
        }, 1200);
    });

    // Preset chip triggers
    promptChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const prompt = chip.getAttribute('data-prompt');
            chatInput.value = prompt;
            chatForm.dispatchEvent(new Event('submit'));
        });
    });

    clearChatBtn.addEventListener('click', () => {
        AudioEngine.soundWarning();
        chatMessages.innerHTML = `
            <div class="msg bot-msg">
                <div class="msg-avatar">
                    <svg viewBox="0 0 24 24" class="avatar-icon"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.5h-2v-2h2zm0-3.5h-2V7h2z"/></svg>
                </div>
                <div class="msg-bubble">
                    تمت إعادة تعيين الواجهة الأكاديمية وتصفية السجل. كيف يمكنني إرشادك الآن؟
                </div>
            </div>
        `;
        addConsoleLog("تم تصفية سجل المحادثة بالكامل.");
    });


    // ==========================================
    // 11. TASK MANAGER MODULE (To-Do list)
    // ==========================================
    let tasks = [
        { id: 1, title: "مراجعة خوارزميات BERT وTransformers", course: "معالجة اللغات الطبيعية", date: "2026-05-28", priority: "عالية", completed: false },
        { id: 2, title: "تدريب نموذج الاستخلاص لشبكة ResNet", course: "التعلم العميق", date: "2026-05-30", priority: "متوسطة", completed: false },
        { id: 3, title: "قراءة المرجع الدراسي لتبادل مفاتيح RSA", course: "أمن الشبكات", date: "2026-06-02", priority: "منخفضة", completed: true }
    ];

    const tasksListContainer = document.getElementById('todo-tasks-list');
    const openAddTaskBtn = document.getElementById('open-add-task-btn');
    const addTaskModal = document.getElementById('add-task-modal');
    const closeTaskModalBtn = document.getElementById('close-task-modal-btn');
    const cancelTaskBtn = document.getElementById('cancel-task-btn');
    const addTaskForm = document.getElementById('add-task-form');

    function renderTasks() {
        tasksListContainer.innerHTML = '';
        
        if (tasks.length === 0) {
            tasksListContainer.innerHTML = '<p class="text-muted" style="text-align: center; padding: 20px;">لا توجد واجبات أو مهام معلقة في المصفوفة حالياً.</p>';
            return;
        }

        tasks.forEach(task => {
            let priorityClass = 'priority-low';
            if (task.priority === 'عالية') priorityClass = 'priority-high';
            if (task.priority === 'متوسطة') priorityClass = 'priority-medium';

            const item = document.createElement('div');
            item.className = `todo-task-item ${task.completed ? 'completed' : ''}`;
            item.innerHTML = `
                <div class="task-check-side">
                    <div class="custom-checkbox" onclick="toggleTaskStatus(${task.id})"></div>
                    <div class="task-label">
                        <h4>${task.title}</h4>
                        <p>${task.course} | استحقاق: ${task.date}</p>
                    </div>
                </div>
                <div class="task-meta-side">
                    <span class="task-priority-badge ${priorityClass}">${task.priority}</span>
                    <button class="task-delete-btn" onclick="deleteTask(${task.id})" title="حذف المهمة">&times;</button>
                </div>
            `;
            tasksListContainer.appendChild(item);
        });
    }

    window.toggleTaskStatus = function(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            if (task.completed) {
                AudioEngine.soundSuccess();
                showToastNotification("مهمة منجزة", `رائع! قمت بإتمام: "${task.title}"`, "success");
            } else {
                AudioEngine.soundClick();
            }
            renderTasks();
            updateDashboardTaskBadge();
        }
    };

    window.deleteTask = function(taskId) {
        tasks = tasks.filter(t => t.id !== taskId);
        AudioEngine.soundWarning();
        showToastNotification("حذف مهمة", "تم إقصاء المهمة المحددة من الجدول.", "info");
        renderTasks();
        updateDashboardTaskBadge();
    };

    function updateDashboardTaskBadge() {
        const activeCount = tasks.filter(t => !t.completed).length;
        const badgeText = activeCount === 0 ? "لا توجد واجبات" : `${activeCount} مهام معلقة`;
        
        // Update dashboard widget text
        const widgetCard = document.querySelectorAll('.stat-card')[3];
        if (widgetCard) {
            widgetCard.querySelector('.stat-value').textContent = `${activeCount} مهام`;
            widgetCard.querySelector('.stat-change').textContent = activeCount > 0 ? `${activeCount} معلقة بالفصل` : "مكتملة بالكامل";
            widgetCard.querySelector('.stat-progress-bar').style.width = activeCount > 0 ? '70%' : '100%';
        }
    }

    // Modal Control listeners
    openAddTaskBtn.addEventListener('click', () => {
        AudioEngine.soundClick();
        addTaskModal.classList.add('active');
    });

    const closeModal = () => {
        AudioEngine.soundClick();
        addTaskModal.classList.remove('active');
    };
    closeTaskModalBtn.addEventListener('click', closeModal);
    cancelTaskBtn.addEventListener('click', closeModal);

    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('task-title-input').value.trim();
        const course = document.getElementById('task-course-select').value;
        const priority = document.getElementById('task-priority-select').value;
        const date = document.getElementById('task-date-input').value;

        const newTask = {
            id: Date.now(),
            title,
            course,
            priority,
            date,
            completed: false
        };

        tasks.push(newTask);
        AudioEngine.soundSuccess();
        showToastNotification("مهمة جديدة", `تم تسجيل مهمة "${title}" في النظام.`, "success");
        
        // Reset and close
        addTaskForm.reset();
        addTaskModal.classList.remove('active');
        
        renderTasks();
        updateDashboardTaskBadge();
    });

    // Populate initial tasks
    renderTasks();
    updateDashboardTaskBadge();


    // ==========================================
    // 12. CAMPUS HONOR ROLL & LIBRARY MODULES
    // ==========================================
    const topStudents = [
        { name: "ريان الحربي", rank: 1, major: "ذكاء اصطناعي", gpa: "3.89", avatarColor: "#00f3ff" },
        { name: "سلطان العتيبي", rank: 2, major: "علوم حاسب", gpa: "3.86", avatarColor: "#bd00ff" },
        { name: "أريج الشمري", rank: 3, major: "هندسة برمجيات", gpa: "3.81", avatarColor: "#ffaa00" },
        { name: "لمى القحطاني", rank: 4, major: "نظم معلومات", gpa: "3.77", avatarColor: "#00ff66" }
    ];

    const honorRollContainer = document.getElementById('honor-roll-students');
    
    function renderHonorRoll() {
        honorRollContainer.innerHTML = '';
        topStudents.forEach((student) => {
            const item = document.createElement('div');
            item.className = 'honor-student-item';
            
            let rankClass = 'rank-other';
            if (student.rank === 1) rankClass = 'rank-1';
            if (student.rank === 2) rankClass = 'rank-2';
            if (student.rank === 3) rankClass = 'rank-3';

            item.innerHTML = `
                <div class="student-rank-side">
                    <span class="rank-badge ${rankClass}">${student.rank}</span>
                    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='35' r='20' fill='${encodeURIComponent(student.avatarColor)}'/><path d='M20 80c0-15 15-20 30-20s30 5 30 20z' fill='%23333'/></svg>" alt="" class="honor-avatar">
                    <div class="student-details">
                        <h4>${student.name}</h4>
                        <p>${student.major}</p>
                    </div>
                </div>
                <div class="student-gpa-side font-tech">
                    <h3>${student.gpa}</h3>
                </div>
            `;
            
            item.addEventListener('mouseenter', () => {
                AudioEngine.playBeep(student.rank === 1 ? 700 : 500, 0.05, 'sine', 0.05);
            });

            honorRollContainer.appendChild(item);
        });
    }
    renderHonorRoll();

    // Library and papers database
    const libraryBooks = [
        { id: 1, title: "التعلم العميق: المبادئ والتطبيقات", author: "د. إيان غودفيلو", category: "AI", icon: "🧠" },
        { id: 2, title: "معمارية المحولات ونماذج اللغات", author: "أبحاث Google الذكية", category: "NLP", icon: "💬" },
        { id: 3, title: "أمن الشبكات والتشفير المتقدم", author: "د. ويليام ستالينغز", category: "Security", icon: "🔒" },
        { id: 4, title: "هندسة البرمجيات كخدمة سحابية", author: "د. أرماندو فوكس", category: "Software", icon: "☁️" }
    ];

    const librarySearch = document.getElementById('library-search-input');
    const libraryGrid = document.getElementById('library-books-grid');

    function renderLibrary(query = '') {
        libraryGrid.innerHTML = '';
        const filtered = libraryBooks.filter(book => 
            book.title.toLowerCase().includes(query.toLowerCase()) || 
            book.author.toLowerCase().includes(query.toLowerCase())
        );

        if (filtered.length === 0) {
            libraryGrid.innerHTML = '<p class="text-muted" style="grid-column: 1/span 2; text-align:center; padding: 20px;">لم يتم العثور على كتب تطابق البحث.</p>';
            return;
        }

        filtered.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.innerHTML = `
                <div class="book-cover">${book.icon}</div>
                <div class="book-info">
                    <div>
                        <h4>${book.title}</h4>
                        <p>${book.author}</p>
                    </div>
                    <button class="book-action-btn" onclick="simulateBookDownload('${book.title}')">
                        📥 <span>تحميل المرجع الدراسي</span>
                    </button>
                </div>
            `;
            libraryGrid.appendChild(card);
        });
    }

    window.simulateBookDownload = function(title) {
        AudioEngine.soundSuccess();
        showToastNotification("جاري التحميل", `بدأ تحميل المرجع: "${title}"...`, "info");
        
        setTimeout(() => {
            showToastNotification("اكتمل التحميل", `تم حفظ كتاب "${title}" بنجاح في مجلد تنزيلات الطالب.`, "success");
        }, 2000);
    };

    librarySearch.addEventListener('input', () => {
        renderLibrary(librarySearch.value.trim());
    });

    renderLibrary();

    // Fast services action simulator
    window.simulateServiceAction = function(serviceName) {
        AudioEngine.soundSuccess();
        showToastNotification("طلب خدمة رقمية", `جاري توليد وثيقة: "${serviceName}" عبر بوابة المحاكاة الذكية...`, "info");
        
        setTimeout(() => {
            showToastNotification("نجاح طلب الخدمة", `تم تسليم خطاب ${serviceName} بنجاح ومصادقته برمز التشفير كمومي Q-ID.`, "success");
        }, 2200);
    };

});
