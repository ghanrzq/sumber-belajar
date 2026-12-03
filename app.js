// KKA Lab — Main Application Controller (SPA)

(function () {
    'use strict';

    const STORAGE_SESSION_KEY = 'kka_session_v1';
    const STORAGE_PROGRESS_KEY = 'kka_progress_v1';
    const DATA = window.KKA_DATA;

    const DEFAULT_PROGRESS = () => ({
        completedMaterials: [],
        videoWatched: false,
        mlBestAccuracy: null,
        mlRuns: 0,
        mlHistory: [],
        mlMissionsCompleted: [],
        mlXP: 0,
        codeSprintSolved: [],
        gameBestScore: 0,
        gameCompletedLevels: [],
        practiceCompleted: false,
        practiceScore: 0,
        realTestCompleted: false,
        realTestResult: null
    });

    const state = {
        session: null,
        progress: DEFAULT_PROGRESS(),
        currentView: 'dashboard',

        // Materials & Video (Narrated Canvas + TTS + WPU YouTube)
        activeMaterialId: 'pengertian',
        ipoScenarioIdx: 0,
        videoMode: 'interactive', // 'interactive' | 'youtube'
        youtubeIdx: 0,
        videoTime: 0,
        videoDuration: 144,
        videoPlaying: false,
        videoSpeed: 1,
        videoTimer: null,
        videoAnimFrame: null,
        videoVoiceEnabled: true,
        videoVoices: [],
        videoSelectedVoiceURI: '',
        videoPlaySessionId: 0,
        videoSpeakingSegmentId: null,
        videoAudioCtx: null,

        // ML Critical Thinking & Gaming Arena (4 Modes)
        mlMission: 1, // 1: Feature Trap, 2: Bias Audit, 3: Threshold Tradeoff, 4: Code Sprint
        mlCombo: 0,
        // Mission 1 state
        mlStep: 1, // 1: Train & Features, 2: Test, 3: Results & Reflection
        mlBinA: [],
        mlBinB: [],
        ml1Features: {
            colorGreen: true,
            sizeLarge: true,
            naturalOrigin: true,
            biodegradable: false,
            contaminated: false
        },
        mlModel: null,
        mlTrainingInProgress: false,
        mlTestResults: {},
        // Mission 2 state (Bias Audit)
        ml2DisabledIds: [],
        ml2FlippedLabels: {}, // id -> 'A'|'B'
        ml2Features: {
            nilai: true,
            hadir: true,
            ekonomi: true,
            hobiBias: true
        },
        ml2Trained: false,
        ml2Results: null,
        // Mission 3 state (Threshold Tradeoff)
        ml3Threshold: 80,
        ml3Evaluated: false,
        // Mission 4 state (Code Sprint Live Coding)
        codeSprintIdx: 0,
        codeSprintInputs: {}, // id -> string
        codeSprintResults: {}, // id -> { passed, details, wpm, accuracy }
        codeSprintStartTime: {}, // id -> timestamp ms
        codeSprintShowHint: false,
        // Critical reflections per mission
        mlReflections: {}, // missionNum -> selectedIndex

        // Roblox-Style Obby & Logic Quest (KKA Blox)
        robotLevelIdx: 0,
        robotPos: { r: 4, c: 0, dir: 1 },
        robotVisualPos: { r: 4, c: 0, jumpZ: 0 },
        robotQueue: [],
        robotLives: 3,
        robotScore: 0,
        robotRunning: false,
        robotActiveCmdIdx: -1,
        robotTrail: [],
        robotSwitchOn: false,
        robotCoinsCollected: [],
        robotStatusMsg: null, // { type: 'info'|'error'|'success', text }
        robotRunToken: 0,
        bloxAnimFrame: null,

        // Evaluation
        evalTab: 'practice', // 'practice' | 'real'
        practiceIdx: 0,
        practiceAnswers: {}, // qIndex -> selectedOptionIdx
        realStage: 'intro', // 'intro' | 'running' | 'result'
        realIdx: 0,
        realAnswers: {},
        realTimeLeft: 120,
        realTimer: null,

        // Chatbot
        floatingChatOpen: false,
        chatTyping: false,
        chatApiKey: '',
        chatMessages: []
    };

    // ==================== UTILITIES ====================
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatChatMarkdown(text) {
        const escaped = escapeHtml(text);
        return escaped
            .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold">$1</strong>')
            .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
            .replace(/\n/g, '<br>');
    }

    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const styles = {
            info: 'bg-navy-900 text-white border-cyan-500/40',
            success: 'bg-emerald-600 text-white border-emerald-400',
            warning: 'bg-amber-500 text-white border-amber-300',
            error: 'bg-rose-600 text-white border-rose-400'
        };
        const icons = {
            info: 'ℹ️',
            success: '✅',
            warning: '⚠️',
            error: '❌'
        };

        const toast = document.createElement('div');
        toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs sm:text-sm font-semibold pop-animate ${styles[type] || styles.info}`;
        toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span class="flex-1">${escapeHtml(message)}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-6px)';
            toast.style.transition = 'all 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3200);
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(state.progress));
        } catch (e) {
            // ignore storage errors
        }
        updateProgressUI();
    }

    function loadStorage() {
        try {
            const rawSession = localStorage.getItem(STORAGE_SESSION_KEY);
            if (rawSession) {
                const parsed = JSON.parse(rawSession);
                if (parsed && parsed.name && parsed.kelas && parsed.role) {
                    state.session = parsed;
                }
            }
            const rawProg = localStorage.getItem(STORAGE_PROGRESS_KEY);
            if (rawProg) {
                state.progress = { ...DEFAULT_PROGRESS(), ...JSON.parse(rawProg) };
            }
        } catch (e) {
            state.session = null;
            state.progress = DEFAULT_PROGRESS();
        }
    }

    function calculateOverallProgress() {
        const p = state.progress;
        let pct = 0;
        pct += Math.min(4, p.completedMaterials.length) * 10; // max 40%
        if (p.videoWatched) pct += 10; // 50%
        if (p.mlRuns > 0) pct += 15; // 65%
        if (p.gameCompletedLevels.length > 0) pct += 15; // 80%
        if (p.practiceCompleted) pct += 10; // 90%
        if (p.realTestCompleted) pct += 10; // 100%
        return Math.min(100, pct);
    }

    function calculateAverageScore() {
        const scores = [];
        if (state.progress.mlBestAccuracy !== null) scores.push(state.progress.mlBestAccuracy);
        if (state.progress.practiceCompleted) scores.push(state.progress.practiceScore);
        if (state.progress.realTestCompleted && state.progress.realTestResult) {
            scores.push(state.progress.realTestResult.score);
        }
        if (state.progress.gameCompletedLevels.length > 0) {
            scores.push(Math.min(100, Math.round((state.progress.gameCompletedLevels.length / 4) * 100)));
        }
        if (!scores.length) return 0;
        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    }

    function updateProgressUI() {
        const pct = calculateOverallProgress();
        const pctEl = document.getElementById('sidebar-progress-pct');
        const barEl = document.getElementById('sidebar-progress-bar');
        const hintEl = document.getElementById('sidebar-progress-hint');
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
        if (hintEl) {
            if (pct === 100) {
                hintEl.textContent = 'Luar biasa! Seluruh modul KKA telah diselesaikan.';
            } else if (pct >= 50) {
                hintEl.textContent = 'Progres bagus! Lanjutkan simulasi, game, atau ujian.';
            } else {
                hintEl.textContent = 'Selesaikan materi & simulasi untuk membuka skor maksimal.';
            }
        }
    }

    // ==================== AUTHENTICATION ====================
    function initAuthForm() {
        const form = document.getElementById('login-form');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const nameInput = document.getElementById('login-name');
            const classInput = document.getElementById('login-class');
            const roleInput = document.querySelector('input[name="login-role"]:checked');

            const name = (nameInput.value || '').trim();
            const kelas = (classInput.value || '').trim();
            const role = roleInput ? roleInput.value : 'Siswa';

            if (!name || !kelas) {
                showToast('Mohon lengkapi Nama Lengkap dan Kelas terlebih dahulu.', 'warning');
                return;
            }

            state.session = {
                name,
                kelas,
                role,
                loginAt: new Date().toISOString()
            };
            state.progress = DEFAULT_PROGRESS();
            localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(state.session));
            localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(state.progress));

            initDefaultChatGreeting();
            enterAppShell();
            showToast(`Selamat datang, ${name}!`, 'success');
        });
    }

    function enterAppShell() {
        document.getElementById('auth-view').classList.add('hidden');
        document.getElementById('app-shell').classList.remove('hidden');
        document.getElementById('floating-chat-wrapper').classList.remove('hidden');

        // Populate header user info
        const { name, kelas, role } = state.session;
        const initials = name
            .split(/\s+/)
            .slice(0, 2)
            .map(w => w[0]?.toUpperCase() || '')
            .join('') || 'U';

        document.getElementById('header-avatar').textContent = initials;
        document.getElementById('header-user-name').textContent = name;
        document.getElementById('header-user-meta').textContent = `${role} • ${kelas}`;
        document.getElementById('header-user-name-mobile').textContent = name;
        document.getElementById('header-user-role-mobile').textContent = `${role} (${kelas})`;

        if (state.chatMessages.length === 0) {
            initDefaultChatGreeting();
        }
        resetRobotLevel(0, false);
        updateProgressUI();
        navigateTo('dashboard');
        renderChatWidgets();
    }

    window.handleLogout = function () {
        stopVideoPlayback();
        stopRealTestTimer();
        state.robotRunToken++;
        state.robotRunning = false;
        if (state.bloxAnimFrame) {
            cancelAnimationFrame(state.bloxAnimFrame);
            state.bloxAnimFrame = null;
        }

        localStorage.removeItem(STORAGE_SESSION_KEY);
        localStorage.removeItem(STORAGE_PROGRESS_KEY);

        state.session = null;
        state.progress = DEFAULT_PROGRESS();
        state.currentView = 'dashboard';
        state.youtubeIdx = 0;
        state.mlMission = 1;
        state.mlCombo = 0;
        state.mlStep = 1;
        state.mlBinA = [];
        state.mlBinB = [];
        state.ml1Features = { colorGreen: true, sizeLarge: true, naturalOrigin: true, biodegradable: false, contaminated: false };
        state.mlModel = null;
        state.mlTestResults = {};
        state.ml2DisabledIds = [];
        state.ml2FlippedLabels = {};
        state.ml2Features = { nilai: true, hadir: true, ekonomi: true, hobiBias: true };
        state.ml2Trained = false;
        state.ml2Results = null;
        state.ml3Threshold = 80;
        state.ml3Evaluated = false;
        state.codeSprintIdx = 0;
        state.codeSprintInputs = {};
        state.codeSprintResults = {};
        state.codeSprintStartTime = {};
        state.codeSprintShowHint = false;
        state.mlReflections = {};
        state.practiceAnswers = {};
        state.practiceIdx = 0;
        state.realStage = 'intro';
        state.realAnswers = {};
        state.realIdx = 0;
        state.floatingChatOpen = false;
        state.chatMessages = [];

        document.getElementById('floating-chat-panel').classList.add('hidden');
        document.getElementById('floating-chat-wrapper').classList.add('hidden');
        document.getElementById('app-shell').classList.add('hidden');
        document.getElementById('auth-view').classList.remove('hidden');

        const form = document.getElementById('login-form');
        if (form) form.reset();

        showToast('Sesi telah direset. Sampai jumpa kembali!', 'info');
    };

    window.toggleMobileSidebar = function (open) {
        const sidebar = document.getElementById('sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        if (!sidebar || !backdrop) return;
        if (open) {
            sidebar.classList.remove('-translate-x-full');
            backdrop.classList.remove('hidden');
        } else {
            sidebar.classList.add('-translate-x-full');
            backdrop.classList.add('hidden');
        }
    };

    // ==================== NAVIGATION ====================
    const VIEW_META = {
        dashboard: {
            title: 'Dashboard Utama',
            subtitle: 'Ringkasan aktivitas, progres belajar, dan akses cepat modul KKA'
        },
        materials: {
            title: 'Materi & Video Tutorial',
            subtitle: 'Pelajari konsep Koding, Berpikir Komputasional, Cara Kerja AI & Etika'
        },
        simulation: {
            title: 'Arena Gaming & Simulasi AI',
            subtitle: '3 Misi Berpikir Kritis ML + Mode 4 Code Sprint (Ngetik Koding Langsung)'
        },
        game: {
            title: 'KKA Blox: Obby & Logic Quest',
            subtitle: 'Petualangan logika bergaya Roblox 3D Isometrik dengan Lompat, Saklar Laser, Portal & Loop'
        },
        evaluation: {
            title: 'Evaluasi: Practice & Real Test',
            subtitle: 'Uji pemahaman KKA melalui latihan berpembahasan atau ujian berwaktu'
        },
        chatbot: {
            title: 'Chatbot Tutor AI (KKA-Bot)',
            subtitle: 'Tanya jawab interaktif seputar materi Koding dan Kecerdasan Artifisial'
        }
    };

    window.navigateTo = function (view) {
        if (!VIEW_META[view]) view = 'dashboard';
        if (state.currentView === 'materials' && view !== 'materials') {
            stopVideoPlayback();
        }
        if (state.currentView === 'game' && view !== 'game' && state.bloxAnimFrame) {
            cancelAnimationFrame(state.bloxAnimFrame);
            state.bloxAnimFrame = null;
        }
        state.currentView = view;

        // Update header titles
        document.getElementById('header-page-title').textContent = VIEW_META[view].title;
        document.getElementById('header-page-subtitle').textContent = VIEW_META[view].subtitle;

        // Highlight active sidebar button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            if (btn.dataset.nav === view) {
                btn.classList.add('nav-item-active');
                btn.classList.remove('text-slate-300');
            } else {
                btn.classList.remove('nav-item-active');
                btn.classList.add('text-slate-300');
            }
        });

        // Hide floating bubble when on dedicated chatbot view to avoid duplication
        const floatWrap = document.getElementById('floating-chat-wrapper');
        if (floatWrap) {
            if (view === 'chatbot') {
                floatWrap.classList.add('hidden');
            } else if (state.session) {
                floatWrap.classList.remove('hidden');
            }
        }

        toggleMobileSidebar(false);
        renderCurrentView();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function renderCurrentView() {
        const container = document.getElementById('main-content');
        if (!container) return;

        switch (state.currentView) {
            case 'dashboard':
                container.innerHTML = renderDashboardHTML();
                break;
            case 'materials':
                container.innerHTML = renderMaterialsHTML();
                initLessonCanvas();
                break;
            case 'simulation':
                container.innerHTML = renderSimulationHTML();
                break;
            case 'game':
                container.innerHTML = renderRobotGameHTML();
                initBloxCanvas();
                break;
            case 'evaluation':
                container.innerHTML = renderEvaluationHTML();
                break;
            case 'chatbot':
                container.innerHTML = renderDedicatedChatbotHTML();
                renderChatWidgets();
                break;
        }
    }

    // ==================== 2. DASHBOARD VIEW ====================
    function renderDashboardHTML() {
        const { name, kelas, role } = state.session;
        const p = state.progress;
        const overallPct = calculateOverallProgress();
        const avgScore = calculateAverageScore();
        const roleMessage = role === 'Guru'
            ? 'Anda masuk sebagai Pendidik. Gunakan modul, simulasi ML, dan evaluasi ini sebagai media ajar interaktif di kelas.'
            : 'Siap mengasah logika koding dan memahami cara kerja Kecerdasan Artifisial hari ini?';

        const cards = [
            {
                nav: 'materials',
                badge: `${p.completedMaterials.length}/4 Bab • ${p.videoWatched ? 'Video ✓' : 'Video Belum'}`,
                title: 'Materi & Video Tutorial Bersuara',
                desc: 'Ringkasan Koding, 4 Pilar Berpikir Komputasional, IPO AI, Etika, dan Video Pembelajaran Bernarasi Suara.',
                accent: 'from-cyan-500 to-blue-600',
                icon: '📚',
                done: p.completedMaterials.length === 4 && p.videoWatched
            },
            {
                nav: 'simulation',
                badge: `${p.mlXP || 0} XP • ${(p.mlMissionsCompleted || []).length}/3 Misi`,
                title: 'Arena Simulasi & Code Sprint',
                desc: '3 misi berpikir kritis ML (abstraksi, bias, threshold) + game ngetik koding langsung!',
                accent: 'from-purple-600 to-indigo-700',
                icon: '🧪',
                done: (p.mlMissionsCompleted || []).length >= 3 && (p.codeSprintSolved || []).length >= 4
            },
            {
                nav: 'game',
                badge: `${p.gameCompletedLevels.length}/4 Stage • Skor: ${p.gameBestScore}`,
                title: 'KKA Blox (Obby & Logic)',
                desc: 'Game bergaya Roblox 3D isometrik: Lompat lahar, tekan saklar laser, portal & loop!',
                accent: 'from-navy-800 to-cyan-600',
                icon: '🧱',
                done: p.gameCompletedLevels.length >= 4
            },
            {
                nav: 'evaluation',
                badge: p.realTestCompleted && p.realTestResult
                    ? `Real Test: ${p.realTestResult.score}`
                    : (p.practiceCompleted ? `Practice: ${p.practiceScore}` : '2 Mode Evaluasi'),
                title: 'Latihan & Ujian (Practice / Real)',
                desc: 'Mode Practice dengan pembahasan instan dan Mode Real Test berbatas waktu.',
                accent: 'from-indigo-600 to-purple-600',
                icon: '📝',
                done: p.practiceCompleted && p.realTestCompleted
            },
            {
                nav: 'chatbot',
                badge: 'Aktif 24/7',
                title: 'Chatbot Tutor KKA-Bot',
                desc: 'Diskusi langsung seputar materi Koding, Berpikir Komputasional, dan Machine Learning.',
                accent: 'from-cyan-600 to-teal-600',
                icon: '💬',
                done: state.chatMessages.length > 1
            }
        ];

        return `
        <div class="space-y-6 view-animate">
            <!-- Hero Welcome Banner -->
            <div class="bg-kka-hero bg-grid-pattern rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
                <div class="absolute -right-12 -top-12 w-56 h-56 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none"></div>
                <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div class="max-w-2xl">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-cyan-300 mb-3">
                            <span>${role === 'Guru' ? '👩‍🏫' : '🎓'}</span>
                            <span>${escapeHtml(role)} • Kelas ${escapeHtml(kelas)}</span>
                        </div>
                        <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
                            Selamat Datang, <span class="text-cyan-300">${escapeHtml(name)}</span>!
                        </h1>
                        <p class="text-sm sm:text-base text-slate-200 mt-2 leading-relaxed">${roleMessage}</p>
                        <div class="mt-5 flex flex-wrap gap-3">
                            <button onclick="navigateTo('materials')" class="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs sm:text-sm transition shadow-lg shadow-cyan-500/25">
                                Mulai Belajar Materi →
                            </button>
                            <button onclick="navigateTo('simulation')" class="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs sm:text-sm transition">
                                Coba Simulasi AI
                            </button>
                        </div>
                    </div>

                    <!-- Overall Progress Ring Card -->
                    <div class="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 min-w-[240px] shrink-0">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-semibold text-slate-200">Progres Keseluruhan</span>
                            <span class="text-xl font-extrabold text-cyan-300">${overallPct}%</span>
                        </div>
                        <div class="w-full h-3 bg-navy-950/60 rounded-full overflow-hidden mb-3">
                            <div class="h-full bg-gradient-to-r from-cyan-400 to-purple-400 progress-bar-smooth" style="width:${overallPct}%"></div>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-center pt-1">
                            <div class="bg-white/5 rounded-xl p-2">
                                <div class="text-[11px] text-slate-300">Skor Rata-rata</div>
                                <div class="text-lg font-extrabold text-white">${avgScore}</div>
                            </div>
                            <div class="bg-white/5 rounded-xl p-2">
                                <div class="text-[11px] text-slate-300">Materi Selesai</div>
                                <div class="text-lg font-extrabold text-white">${p.completedMaterials.length}/4</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Stat Row -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                    <div class="text-xs font-semibold text-slate-500">Bab Materi &amp; Video</div>
                    <div class="mt-1.5 flex items-baseline justify-between">
                        <span class="text-2xl font-extrabold text-navy-900">${p.completedMaterials.length}<span class="text-sm font-semibold text-slate-400">/4</span></span>
                        <span class="text-xs font-bold ${p.videoWatched ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'} px-2 py-0.5 rounded-full">
                            ${p.videoWatched ? 'Video ✓' : 'Video 0/1'}
                        </span>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                    <div class="text-xs font-semibold text-slate-500">Akurasi AI Terbaik</div>
                    <div class="mt-1.5 flex items-baseline justify-between">
                        <span class="text-2xl font-extrabold text-purple-700">${p.mlBestAccuracy !== null ? p.mlBestAccuracy + '%' : '—'}</span>
                        <span class="text-xs font-semibold text-slate-400">${p.mlRuns}x latih</span>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                    <div class="text-xs font-semibold text-slate-500">Skor Game Robot</div>
                    <div class="mt-1.5 flex items-baseline justify-between">
                        <span class="text-2xl font-extrabold text-cyan-600">${p.gameBestScore}</span>
                        <span class="text-xs font-semibold text-slate-400">${p.gameCompletedLevels.length}/3 level</span>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                    <div class="text-xs font-semibold text-slate-500">Nilai Real Test</div>
                    <div class="mt-1.5 flex items-baseline justify-between">
                        <span class="text-2xl font-extrabold text-navy-900">${p.realTestResult ? p.realTestResult.score : '—'}</span>
                        <span class="text-xs font-bold ${p.realTestResult ? (p.realTestResult.passed ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50') : 'text-slate-400 bg-slate-100'} px-2 py-0.5 rounded-full">
                            ${p.realTestResult ? (p.realTestResult.passed ? 'Lulus' : 'Mengulang') : 'Belum Ujian'}
                        </span>
                    </div>
                </div>
            </div>

            <!-- 5 Main Feature Cards -->
            <div>
                <div class="flex items-center justify-between mb-3.5">
                    <h2 class="text-base sm:text-lg font-extrabold text-navy-900">Jelajahi 5 Fitur Utama KKA Lab</h2>
                    <span class="text-xs text-slate-500">Klik kartu untuk membuka modul</span>
                </div>
                <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${cards.map(c => `
                        <button onclick="navigateTo('${c.nav}')" class="group text-left bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-cyan-400 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between gap-2 mb-3.5">
                                    <div class="w-11 h-11 rounded-2xl bg-gradient-to-br ${c.accent} text-white flex items-center justify-center text-xl shadow-md">
                                        ${c.icon}
                                    </div>
                                    <span class="text-[11px] font-bold px-2.5 py-1 rounded-full ${c.done ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">
                                        ${escapeHtml(c.badge)}
                                    </span>
                                </div>
                                <h3 class="text-base font-extrabold text-navy-900 group-hover:text-cyan-700 transition">${c.title}</h3>
                                <p class="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">${c.desc}</p>
                            </div>
                            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-navy-900 group-hover:text-purple-700">
                                <span>Buka Modul</span>
                                <span class="transform group-hover:translate-x-1 transition">→</span>
                            </div>
                        </button>
                    `).join('')}
                </div>
            </div>
        </div>
        `;
    }

    // ==================== 3. MATERIALS & VIDEO TUTORIAL ====================
    function renderMaterialsHTML() {
        const mats = DATA.materials;
        const active = mats.find(m => m.id === state.activeMaterialId) || mats[0];
        const isDone = state.progress.completedMaterials.includes(active.id);

        let bodyContent = '';
        if (active.id === 'pengertian') {
            bodyContent = `
                <div class="grid md:grid-cols-2 gap-4 mt-4">
                    ${active.sections.map(s => `
                        <div class="bg-slate-50 rounded-2xl p-5 border border-slate-200/80">
                            <h4 class="font-extrabold text-navy-900 text-sm sm:text-base mb-2">${s.heading}</h4>
                            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${s.body}</p>
                        </div>
                    `).join('')}
                </div>
                <div class="mt-5">
                    <h4 class="text-sm font-extrabold text-navy-900 mb-3">Perbandingan Paradigma: Tradisional vs AI</h4>
                    <div class="grid md:grid-cols-2 gap-4">
                        ${active.comparison.map((c, idx) => `
                            <div class="rounded-2xl p-4 border ${idx === 0 ? 'bg-blue-50/60 border-blue-200' : 'bg-purple-50/60 border-purple-200'}">
                                <div class="text-xs font-bold uppercase tracking-wide ${idx === 0 ? 'text-blue-700' : 'text-purple-700'}">${c.label}</div>
                                <div class="font-mono-code text-xs sm:text-sm font-bold text-navy-900 my-2 bg-white px-3 py-2 rounded-xl border border-slate-200/70">${c.formula}</div>
                                <p class="text-xs text-slate-600">${c.example}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (active.id === 'pilar') {
            bodyContent = `
                <div class="grid sm:grid-cols-2 gap-4 mt-4">
                    ${active.pillars.map((pil, i) => `
                        <div class="bg-slate-50 hover:bg-white rounded-2xl p-5 border border-slate-200 hover:border-purple-300 transition shadow-2xs">
                            <div class="flex items-center justify-between gap-2 mb-2">
                                <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700">${pil.tag}</span>
                                <span class="text-xs font-mono-code text-slate-400">Pilar 0${i + 1}</span>
                            </div>
                            <h4 class="font-extrabold text-navy-900 text-sm sm:text-base">${pil.name}</h4>
                            <p class="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">${pil.desc}</p>
                            <div class="mt-3 text-xs bg-white border border-slate-200/80 rounded-xl p-3 text-cyan-800 font-medium">${pil.example}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (active.id === 'cara-kerja') {
            const scenarios = [
                { name: 'Penyortir Sampah AI', input: 'Foto Kulit Pisang + Data Tekstur', process: 'Model mengekstrak ciri bahan alami & membandingkan dengan dataset latih', output: 'Prediksi: Sampah Organik (96% yakin)' },
                { name: 'Filter Email Spam', input: 'Teks Judul "Selamat Anda Menang Hadiah!"', process: 'NLP menghitung frekuensi kata mencurigakan berdasarkan ribuan contoh spam', output: 'Keputusan: Pindahkan ke Folder Spam' },
                { name: 'Asisten Suara Pintar', input: 'Gelombang suara: "Bagaimana cara kerja AI?"', process: 'Speech-to-Text + Model Bahasa mencocokkan maksud pertanyaan', output: 'Respons suara & teks penjelasan KKA' }
            ];
            const sc = scenarios[state.ipoScenarioIdx] || scenarios[0];

            bodyContent = `
                <div class="grid md:grid-cols-3 gap-4 mt-4">
                    ${active.pipeline.map((step, idx) => `
                        <div class="relative rounded-2xl p-5 border ${idx === 0 ? 'bg-cyan-50/70 border-cyan-200' : idx === 1 ? 'bg-purple-50/70 border-purple-200' : 'bg-emerald-50/70 border-emerald-200'}">
                            <span class="inline-block text-[11px] font-extrabold tracking-widest px-2.5 py-1 rounded-lg bg-navy-900 text-white mb-2">${step.step}</span>
                            <h4 class="font-extrabold text-navy-900 text-sm sm:text-base">${step.title}</h4>
                            <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${step.desc}</p>
                            <ul class="mt-3 space-y-1 text-xs text-slate-700">
                                ${step.examples.map(ex => `<li class="flex items-center gap-1.5"><span class="text-cyan-600">•</span><span>${ex}</span></li>`).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>
                <!-- Interactive IPO Simulator -->
                <div class="mt-5 bg-navy-900 text-white rounded-2xl p-5">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div class="text-xs font-bold uppercase tracking-wider text-cyan-300">Simulasi Mini Alur IPO</div>
                        <div class="flex flex-wrap gap-1.5">
                            ${scenarios.map((s, i) => `
                                <button onclick="setIpoScenario(${i})" class="px-3 py-1 rounded-lg text-xs font-semibold transition ${state.ipoScenarioIdx === i ? 'bg-cyan-500 text-navy-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'}">
                                    ${s.name}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div class="grid md:grid-cols-3 gap-3 text-xs">
                        <div class="bg-white/10 rounded-xl p-3.5 border border-white/10">
                            <div class="text-cyan-300 font-bold mb-1">1. INPUT</div>
                            <div class="text-slate-100">${sc.input}</div>
                        </div>
                        <div class="bg-white/10 rounded-xl p-3.5 border border-white/10">
                            <div class="text-purple-300 font-bold mb-1">2. PROSES MODEL</div>
                            <div class="text-slate-100">${sc.process}</div>
                        </div>
                        <div class="bg-white/10 rounded-xl p-3.5 border border-white/10">
                            <div class="text-emerald-300 font-bold mb-1">3. OUTPUT</div>
                            <div class="text-slate-100 font-semibold">${sc.output}</div>
                        </div>
                    </div>
                </div>
            `;
        } else if (active.id === 'etika') {
            bodyContent = `
                <div class="grid sm:grid-cols-2 gap-4 mt-4">
                    ${active.ethics.map((et, i) => `
                        <div class="bg-slate-50 rounded-2xl p-5 border border-slate-200/90 flex gap-3.5">
                            <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 font-extrabold text-sm flex items-center justify-center shrink-0">0${i + 1}</div>
                            <div>
                                <h4 class="font-extrabold text-navy-900 text-sm sm:text-base">${et.title}</h4>
                                <p class="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">${et.desc}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        const currentChapter = getChapterForTime(state.videoTime);

        return `
        <div class="space-y-6 view-animate">
            <!-- Module Selector Tabs -->
            <div class="bg-white rounded-2xl p-2 border border-slate-200 flex flex-wrap gap-2">
                ${mats.map(m => {
                    const mDone = state.progress.completedMaterials.includes(m.id);
                    const selected = m.id === active.id;
                    return `
                        <button onclick="selectMaterial('${m.id}')" class="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-left transition flex items-center justify-between gap-2 ${selected ? 'bg-navy-900 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}">
                            <div>
                                <div class="text-[10px] font-bold uppercase ${selected ? 'text-cyan-300' : 'text-slate-400'}">${m.badge}</div>
                                <div class="text-xs sm:text-sm font-bold truncate">${m.title}</div>
                            </div>
                            <span class="text-xs ${mDone ? 'text-emerald-400' : (selected ? 'text-slate-400' : 'text-slate-300')}">${mDone ? '✔' : '○'}</span>
                        </button>
                    `;
                }).join('')}
            </div>

            <!-- Active Material Content Card -->
            <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                        <div class="flex items-center gap-2 mb-1.5">
                            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">${active.badge}</span>
                            <span class="text-xs text-slate-400">Estimasi baca: ${active.duration}</span>
                        </div>
                        <h2 class="text-xl sm:text-2xl font-extrabold text-navy-900">${active.title}</h2>
                        <p class="text-xs sm:text-sm text-slate-500 mt-1">${active.summary}</p>
                    </div>
                    <button onclick="toggleMaterialDone('${active.id}')"
                        class="shrink-0 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${isDone ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100' : 'bg-gradient-to-r from-navy-900 to-purple-700 text-white hover:opacity-95 shadow-md'}">
                        <span>${isDone ? '✅ Materi Selesai' : 'Tandai Materi Selesai'}</span>
                    </button>
                </div>

                ${bodyContent}
            </div>

            <!-- Interactive Narrated Video Tutorial Section -->
            <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-xs font-bold uppercase tracking-wider text-purple-600">Video Tutorial Pembelajaran Bersuara</span>
                            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full ${state.videoVoiceEnabled ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-500'}">
                                ${state.videoVoiceEnabled ? '🔊 Narasi Suara Aktif' : '🔇 Mode Senyap'}
                            </span>
                        </div>
                        <h3 class="text-lg sm:text-xl font-extrabold text-navy-900 mt-0.5">Memahami AI Secara Kritis: Dari Kode Kaku ke Model Adil</h3>
                    </div>
                    <div class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
                        <button onclick="setVideoMode('interactive')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${state.videoMode === 'interactive' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-500'}">
                            Video Narasi Interaktif
                        </button>
                        <button onclick="setVideoMode('youtube')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${state.videoMode === 'youtube' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-500'}">
                            YouTube Edukasi
                        </button>
                    </div>
                </div>

                <div class="grid lg:grid-cols-12 gap-5 items-start">
                    <!-- Player Area -->
                    <div class="lg:col-span-8 space-y-3">
                        ${state.videoMode === 'interactive' ? (() => {
                            const activeSeg = getSegmentForTime(state.videoTime);
                            const voiceLabel = getSelectedVoiceLabel();
                            return `
                            <div class="rounded-2xl overflow-hidden bg-navy-950 border border-navy-800 shadow-xl">
                                <!-- Animated Canvas Stage -->
                                <div class="aspect-video bg-navy-950 relative overflow-hidden">
                                    <canvas id="lesson-canvas" width="960" height="540" class="w-full h-full block"></canvas>

                                    <!-- Top Overlay Status -->
                                    <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                                        <span id="video-chapter-badge" class="px-3 py-1 rounded-full bg-navy-950/85 backdrop-blur-xs border border-cyan-400/35 text-cyan-300 text-[11px] font-bold truncate max-w-[72%]">
                                            ${currentChapter.timeLabel} • ${currentChapter.title}
                                        </span>
                                        <span id="video-time-label" class="px-2.5 py-1 rounded-full bg-navy-950/85 font-mono-code text-[11px] text-slate-200 border border-white/10">
                                            ${formatTime(state.videoTime)} / ${formatTime(state.videoDuration)}
                                        </span>
                                    </div>

                                    <!-- Spoken Narration Subtitle Overlay -->
                                    <div class="absolute bottom-3 left-3 right-3 bg-navy-950/90 backdrop-blur-sm border border-cyan-500/25 rounded-xl px-4 py-2.5">
                                        <div class="flex items-center gap-2 mb-1">
                                            <span class="w-2 h-2 rounded-full ${state.videoPlaying && state.videoVoiceEnabled ? 'bg-emerald-400 animate-ping' : 'bg-cyan-400'}"></span>
                                            <span class="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">Narasi Penjelasan Guru KKA</span>
                                        </div>
                                        <p id="video-narration-text" class="text-xs sm:text-sm text-white font-medium leading-relaxed">
                                            "${escapeHtml(activeSeg.text)}"
                                        </p>
                                    </div>
                                </div>

                                <!-- Controls Bar -->
                                <div class="bg-navy-900 px-4 py-3 text-white space-y-2.5">
                                    <input id="video-range-slider" type="range" min="0" max="${state.videoDuration}" value="${Math.floor(state.videoTime)}"
                                        oninput="seekVideo(this.value)"
                                        class="w-full accent-cyan-400 cursor-pointer h-1.5 bg-navy-800 rounded-lg">
                                    <div class="flex flex-wrap items-center justify-between gap-2">
                                        <div class="flex items-center gap-2">
                                            <button onclick="toggleVideoPlay()" class="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-extrabold text-xs flex items-center gap-1.5 transition shadow-sm">
                                                <span>${state.videoPlaying ? '⏸ Jeda Narasi' : '▶ Putar + Suara'}</span>
                                            </button>
                                            <button onclick="toggleVideoVoice()" class="px-3 py-1.5 rounded-xl ${state.videoVoiceEnabled ? 'bg-white/15 text-cyan-300' : 'bg-rose-500/20 text-rose-300'} hover:bg-white/20 text-xs font-bold transition">
                                                ${state.videoVoiceEnabled ? '🔊 Suara On' : '🔇 Bisu'}
                                            </button>
                                            <button onclick="cycleVideoSpeed()" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono-code font-bold">
                                                ${state.videoSpeed === 1 ? '1.0x' : '1.3x'}
                                            </button>
                                        </div>
                                        <div class="flex items-center gap-2 text-[11px] text-slate-300">
                                            <span class="hidden sm:inline text-slate-400 truncate max-w-[170px]" title="${escapeHtml(voiceLabel)}">🎙️ ${escapeHtml(voiceLabel)}</span>
                                            <span>${state.progress.videoWatched ? '✅ Ditonton' : 'Klik Putar untuk mendengarkan'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Transkrip Lengkap Bab Aktif -->
                            <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                                <div class="flex items-center justify-between gap-2 mb-2">
                                    <span class="text-xs font-extrabold text-navy-900">📝 Transkrip Penjelasan (${currentChapter.title})</span>
                                    <span class="text-[11px] text-slate-500">Klik kalimat untuk melompat ke bagian tersebut</span>
                                </div>
                                <div class="space-y-1.5">
                                    ${currentChapter.segments.map(seg => {
                                        const isSegActive = seg.id === activeSeg.id;
                                        return `
                                            <button onclick="jumpToChapter(${seg.start}, true)" class="w-full text-left px-3 py-2 rounded-xl text-xs leading-relaxed transition flex items-start gap-2 ${isSegActive ? 'bg-cyan-50 border border-cyan-300 text-navy-900 font-semibold' : 'bg-white border border-slate-200/70 text-slate-600 hover:bg-slate-100'}">
                                                <span class="font-mono-code text-[10px] font-bold px-1.5 py-0.5 rounded bg-navy-900 text-cyan-300 shrink-0 mt-0.5">${formatTime(seg.start)}</span>
                                                <span>${escapeHtml(seg.text)}</span>
                                            </button>
                                        `;
                                    }).join('')}
                                </div>
                            </div>
                        `;
                        })() : (() => {
                            const ytList = DATA.youtubeResources || [];
                            const yt = ytList[state.youtubeIdx] || ytList[0];
                            return `
                            <div class="space-y-3">
                                <div class="flex flex-wrap gap-2">
                                    ${ytList.map((item, idx) => `
                                        <button onclick="selectYoutubeResource(${idx})"
                                            class="px-3 py-2 rounded-xl text-left border text-xs transition ${state.youtubeIdx === idx ? 'bg-navy-900 text-white border-navy-900 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'}">
                                            <div class="text-[10px] font-bold ${state.youtubeIdx === idx ? 'text-cyan-300' : 'text-purple-600'}">${escapeHtml(item.channel)}</div>
                                            <div class="font-extrabold">${escapeHtml(item.title)}</div>
                                        </button>
                                    `).join('')}
                                </div>
                                <div class="rounded-2xl overflow-hidden bg-navy-950 border border-slate-200 shadow-lg">
                                    <div class="aspect-video">
                                        <iframe class="w-full h-full"
                                            src="${yt.embedUrl}"
                                            title="${escapeHtml(yt.title)}"
                                            frameborder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowfullscreen></iframe>
                                    </div>
                                    <div class="bg-slate-900 text-slate-300 text-xs px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <div class="font-bold text-white">${escapeHtml(yt.channel)} — ${escapeHtml(yt.title)}</div>
                                            <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(yt.desc)}</div>
                                        </div>
                                        <div class="flex items-center gap-2 shrink-0">
                                            <a href="${yt.watchUrl}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold">Buka YouTube ↗</a>
                                            <button onclick="markVideoWatched()" class="px-3 py-1.5 rounded-lg bg-cyan-500 text-navy-950 font-bold">Tandai Ditonton</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            `;
                        })()}
                    </div>

                    <!-- Chapter Timestamps -->
                    <div class="lg:col-span-4 space-y-2.5">
                        <div class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Daftar Bab Pembelajaran (Timestamp)</div>
                        ${DATA.videoChapters.map(ch => {
                            const isCurrent = ch.id === currentChapter.id;
                            return `
                                <button onclick="jumpToChapter(${ch.time}, true)"
                                    class="w-full text-left p-3.5 rounded-2xl border transition ${isCurrent ? 'bg-cyan-50 border-cyan-400 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-white'}">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="font-mono-code text-xs font-bold px-2 py-0.5 rounded-md ${isCurrent ? 'bg-navy-900 text-cyan-300' : 'bg-slate-200 text-slate-700'}">${ch.timeLabel}</span>
                                        ${isCurrent ? '<span class="text-[11px] font-bold text-cyan-700">▶ Sedang Aktif</span>' : '<span class="text-[11px] text-slate-400">36 dtk</span>'}
                                    </div>
                                    <div class="text-xs sm:text-sm font-bold text-navy-900 mt-1.5">${ch.title}</div>
                                    <div class="text-[11px] text-slate-500 mt-1 line-clamp-2">${ch.caption}</div>
                                </button>
                            `;
                        }).join('')}

                        ${state.videoVoices.length > 0 ? `
                            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 mt-3">
                                <label for="voice-select" class="block text-[11px] font-bold text-slate-600 mb-1">Pilih Suara Narator Perangkat:</label>
                                <select id="voice-select" onchange="selectNarratorVoice(this.value)" class="w-full text-xs px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-navy-900 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                                    ${state.videoVoices.map(v => `
                                        <option value="${escapeHtml(v.voiceURI)}" ${v.voiceURI === state.videoSelectedVoiceURI ? 'selected' : ''}>
                                            ${escapeHtml(v.name)} (${escapeHtml(v.lang)})
                                        </option>
                                    `).join('')}
                                </select>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        </div>
        `;
    }

    function getAllVideoSegments() {
        const segs = [];
        DATA.videoChapters.forEach(ch => {
            ch.segments.forEach(s => segs.push({ ...s, chapter: ch }));
        });
        return segs;
    }

    function getSegmentForTime(sec) {
        const segs = getAllVideoSegments();
        let current = segs[0];
        for (const s of segs) {
            if (sec >= s.start) current = s;
        }
        return current;
    }

    function getChapterForTime(sec) {
        const chs = DATA.videoChapters;
        let current = chs[0];
        for (const ch of chs) {
            if (sec >= ch.time) current = ch;
        }
        return current;
    }

    function formatTime(sec) {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function loadAvailableVoices() {
        if (!('speechSynthesis' in window)) return;
        const voices = window.speechSynthesis.getVoices() || [];
        if (!voices.length) return;
        // Prioritize Indonesian voices first, then others
        const sorted = [...voices].sort((a, b) => {
            const aId = a.lang.toLowerCase().startsWith('id') ? 0 : 1;
            const bId = b.lang.toLowerCase().startsWith('id') ? 0 : 1;
            return aId - bId;
        });
        state.videoVoices = sorted;
        if (!state.videoSelectedVoiceURI) {
            const idVoice = sorted.find(v => v.lang.toLowerCase().startsWith('id'));
            state.videoSelectedVoiceURI = (idVoice || sorted[0]).voiceURI;
        }
    }

    function getSelectedVoiceLabel() {
        if (!('speechSynthesis' in window)) return 'Audio Web (TTS tidak didukung)';
        const found = state.videoVoices.find(v => v.voiceURI === state.videoSelectedVoiceURI);
        return found ? `${found.name} (${found.lang})` : 'Suara Sistem (id-ID)';
    }

    function playSlideChime() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!state.videoAudioCtx) state.videoAudioCtx = new AudioCtx();
            const ctx = state.videoAudioCtx;
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14); // E5
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.26);
        } catch (e) {
            // ignore Web Audio block
        }
    }

    function speakSegment(seg, sessionId) {
        if (!state.videoPlaying || sessionId !== state.videoPlaySessionId) return;
        state.videoSpeakingSegmentId = seg.id;

        // Update subtitle & UI immediately without full re-render
        const subEl = document.getElementById('video-narration-text');
        const badgeEl = document.getElementById('video-chapter-badge');
        if (subEl) subEl.textContent = `"${seg.text}"`;
        if (badgeEl) badgeEl.textContent = `${seg.chapter.timeLabel} • ${seg.chapter.title}`;

        if (!state.videoVoiceEnabled || !('speechSynthesis' in window)) {
            return;
        }

        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(seg.text);
            utter.lang = 'id-ID';
            utter.rate = state.videoSpeed === 1 ? 0.98 : 1.25;
            utter.pitch = 1.02;
            const chosenVoice = state.videoVoices.find(v => v.voiceURI === state.videoSelectedVoiceURI);
            if (chosenVoice) utter.voice = chosenVoice;

            let started = false;
            utter.onstart = () => {
                started = true;
            };
            utter.onend = () => {
                if (!state.videoPlaying || sessionId !== state.videoPlaySessionId) return;
                const allSegs = getAllVideoSegments();
                const idx = allSegs.findIndex(x => x.id === seg.id);
                if (idx >= 0 && idx < allSegs.length - 1) {
                    const nextSeg = allSegs[idx + 1];
                    const prevCh = seg.chapter.id;
                    state.videoTime = nextSeg.start;
                    if (nextSeg.chapter.id !== prevCh) playSlideChime();
                    if (state.currentView === 'materials') renderCurrentView();
                    speakSegment(nextSeg, sessionId);
                } else {
                    state.videoTime = state.videoDuration;
                    stopVideoPlayback();
                    if (state.currentView === 'materials') renderCurrentView();
                }
            };
            utter.onerror = () => {
                // fallback timer will continue advancing smoothly
            };

            window.speechSynthesis.speak(utter);

            // Safety fallback if browser speech daemon is muted/unavailable
            setTimeout(() => {
                if (!started && state.videoPlaying && sessionId === state.videoPlaySessionId) {
                    // Timer loop keeps running automatically
                }
            }, 1500);
        } catch (e) {
            // timer fallback handles progress
        }
    }

    function initLessonCanvas() {
        drawLessonCanvas();
        if (state.videoPlaying && !state.videoAnimFrame) {
            const loop = () => {
                if (!state.videoPlaying || state.currentView !== 'materials') {
                    state.videoAnimFrame = null;
                    return;
                }
                drawLessonCanvas();
                state.videoAnimFrame = requestAnimationFrame(loop);
            };
            state.videoAnimFrame = requestAnimationFrame(loop);
        }
    }

    function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
    }

    function drawLessonCanvas() {
        const canvas = document.getElementById('lesson-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        const t = Date.now() / 1000;
        const ch = getChapterForTime(state.videoTime);

        // Background gradient + grid
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#060e24');
        bg.addColorStop(0.6, '#0f2152');
        bg.addColorStop(1, '#191d5c');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(255,255,255,0.045)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 40) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (let gy = 0; gy < H; gy += 40) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }

        // Glow blobs
        const g1 = ctx.createRadialGradient(820, 90, 10, 820, 90, 220);
        g1.addColorStop(0, 'rgba(6, 182, 212, 0.22)');
        g1.addColorStop(1, 'transparent');
        ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);

        ctx.textAlign = 'center';

        if (ch.visualStage === 'intro_vs_code') {
            // Left card: Rigid If-Else Code Trap
            drawRoundedRect(ctx, 70, 95, 370, 275, 22, 'rgba(255,255,255,0.06)', 'rgba(244, 63, 94, 0.55)');
            ctx.fillStyle = '#fda4af';
            ctx.font = 'bold 18px Plus Jakarta Sans, sans-serif';
            ctx.fillText('KODING TRADISIONAL (KAKU)', 255, 134);

            drawRoundedRect(ctx, 98, 155, 314, 76, 14, '#091430', 'rgba(255,255,255,0.12)');
            ctx.fillStyle = '#38bdf8';
            ctx.font = '600 15px JetBrains Mono, monospace';
            ctx.fillText('if (warna == "hijau")', 255, 186);
            ctx.fillStyle = '#a7f3d0';
            ctx.fillText('  return "Organik";', 255, 212);

            const pulse = Math.sin(t * 3) * 4;
            ctx.font = '38px sans-serif';
            ctx.fillText('🧴', 165, 285 + pulse);
            ctx.fillStyle = '#fb7185';
            ctx.font = 'bold 15px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Botol Plastik Hijau →', 285, 278);
            ctx.fillText('❌ Salah Ditebak Organik!', 285, 304);

            // Right card: Machine Learning Data Pattern
            drawRoundedRect(ctx, 520, 95, 370, 275, 22, 'rgba(255,255,255,0.08)', 'rgba(34, 211, 238, 0.7)');
            ctx.fillStyle = '#67e8f9';
            ctx.font = 'bold 18px Plus Jakarta Sans, sans-serif';
            ctx.fillText('MACHINE LEARNING (ADAPTIF)', 705, 134);

            const nodes = [[590, 200, '🌿'], [655, 245, '🍌'], [765, 195, '🧴'], [820, 250, '🥫']];
            nodes.forEach(([nx, ny, em], i) => {
                const dy = Math.sin(t * 2.4 + i) * 5;
                ctx.beginPath();
                ctx.arc(nx, ny + dy, 26, 0, Math.PI * 2);
                ctx.fillStyle = i < 2 ? 'rgba(16,185,129,0.25)' : 'rgba(6,182,212,0.25)';
                ctx.fill();
                ctx.font = '24px sans-serif';
                ctx.fillText(em, nx, ny + 8 + dy);
            });
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 15px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Belajar Pola Multi-Ciri dari Dataset', 705, 325);
        } else if (ch.visualStage === 'feature_abstraction') {
            ctx.fillStyle = '#c4b5fd';
            ctx.font = 'bold 20px Plus Jakarta Sans, sans-serif';
            ctx.fillText('PILAR ABSTRAKSI: SARING FITUR RELEVAN VS PENGECOH', W / 2, 108);

            const feats = [
                { label: 'Warna Benda', ok: false, x: 140, desc: 'Korelasi Palsu!' },
                { label: 'Ukuran Fisik', ok: false, x: 350, desc: 'Tidak Menentukan' },
                { label: 'Bahan Alami', ok: true, x: 580, desc: 'Ciri Kausal ✓' },
                { label: 'Mudah Terurai', ok: true, x: 800, desc: 'Ciri Kausal ✓' }
            ];
            feats.forEach((f, idx) => {
                const dy = f.ok ? Math.sin(t * 2.6 + idx) * 4 : 0;
                drawRoundedRect(ctx, f.x - 90, 145 + dy, 180, 118, 18,
                    f.ok ? 'rgba(16,185,129,0.16)' : 'rgba(244,63,94,0.14)',
                    f.ok ? '#34d399' : '#fb7185');
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 16px Plus Jakarta Sans, sans-serif';
                ctx.fillText(f.label, f.x, 190 + dy);
                ctx.fillStyle = f.ok ? '#6ee7b7' : '#fda4af';
                ctx.font = 'bold 13px Plus Jakarta Sans, sans-serif';
                ctx.fillText(f.desc, f.x, 222 + dy);
                if (!f.ok) {
                    ctx.strokeStyle = 'rgba(251,113,133,0.75)';
                    ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.moveTo(f.x - 65, 165); ctx.lineTo(f.x + 65, 240); ctx.stroke();
                }
            });

            drawRoundedRect(ctx, 270, 300, 420, 74, 18, 'rgba(124,58,237,0.28)', '#a78bfa');
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 17px Plus Jakarta Sans, sans-serif';
            ctx.fillText('🧠 Garbage In, Garbage Out', W / 2, 333);
            ctx.fillStyle = '#ddd6fe';
            ctx.font = '14px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Kualitas fitur menentukan kecerdasan prediksi AI', W / 2, 358);
        } else if (ch.visualStage === 'training_boundary') {
            ctx.fillStyle = '#67e8f9';
            ctx.font = 'bold 20px Plus Jakarta Sans, sans-serif';
            ctx.fillText('TRAINING: MEMBENTUK BATAS KEPUTUSAN & CEGAH BIAS', W / 2, 100);

            // Plot box
            drawRoundedRect(ctx, 180, 122, 600, 260, 18, 'rgba(8,18,43,0.85)', 'rgba(255,255,255,0.2)');

            // Animated decision boundary
            const tilt = Math.sin(t * 1.4) * 18;
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 6]);
            ctx.beginPath();
            ctx.moveTo(230, 345 + tilt);
            ctx.lineTo(730, 155 - tilt);
            ctx.stroke();
            ctx.setLineDash([]);

            // Cluster A (Organik - top left)
            const ptsA = [[250, 170], [310, 195], [275, 240], [360, 160], [415, 210]];
            ptsA.forEach(([px, py], i) => {
                ctx.beginPath();
                ctx.arc(px, py + Math.sin(t * 2 + i) * 3, 11, 0, Math.PI * 2);
                ctx.fillStyle = '#10b981';
                ctx.fill();
            });
            ctx.fillStyle = '#6ee7b7';
            ctx.font = 'bold 14px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Klaster Organik (Seimbang)', 315, 146);

            // Cluster B (Anorganik - bottom right)
            const ptsB = [[555, 310], [625, 280], [670, 330], [705, 250], [600, 345]];
            ptsB.forEach(([px, py], i) => {
                ctx.beginPath();
                ctx.arc(px, py + Math.cos(t * 2 + i) * 3, 11, 0, Math.PI * 2);
                ctx.fillStyle = '#06b6d4';
                ctx.fill();
            });
            ctx.fillStyle = '#67e8f9';
            ctx.fillText('Klaster Anorganik (Seimbang)', 635, 368);

            ctx.fillStyle = '#e9d5ff';
            ctx.font = 'bold 13px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Batas Keputusan AI', 485, 232);
        } else {
            ctx.fillStyle = '#6ee7b7';
            ctx.font = 'bold 20px Plus Jakarta Sans, sans-serif';
            ctx.fillText('TESTING DATA BARU, AMBANG BATAS & ANALISIS KRITIS', W / 2, 105);

            // Pipeline boxes
            drawRoundedRect(ctx, 85, 150, 210, 155, 20, 'rgba(255,255,255,0.08)', '#22d3ee');
            ctx.font = '44px sans-serif'; ctx.fillText('🥡', 190, 218);
            ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Kasus Ambigu Baru', 190, 255);
            ctx.fillStyle = '#94a3b8'; ctx.font = '13px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Kertas Berlapis Plastik', 190, 278);

            ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 30px sans-serif';
            ctx.fillText('➔', 338, 235);

            drawRoundedRect(ctx, 380, 150, 215, 155, 20, 'rgba(124,58,237,0.22)', '#a78bfa');
            ctx.fillStyle = '#ddd6fe'; ctx.font = 'bold 15px Plus Jakarta Sans, sans-serif';
            ctx.fillText('SKOR KEYAKINAN', 487, 192);
            const pctFill = 0.65 + (Math.sin(t * 2) + 1) * 0.14;
            drawRoundedRect(ctx, 410, 218, 154, 22, 11, '#091430');
            drawRoundedRect(ctx, 410, 218, 154 * pctFill, 22, 11, '#22d3ee');
            ctx.fillStyle = '#fff'; ctx.font = 'bold 18px JetBrains Mono, monospace';
            ctx.fillText(`${Math.round(pctFill * 100)}%`, 487, 272);

            ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 30px sans-serif';
            ctx.fillText('➔', 636, 235);

            drawRoundedRect(ctx, 675, 150, 205, 155, 20, 'rgba(16,185,129,0.16)', '#34d399');
            ctx.fillStyle = '#6ee7b7'; ctx.font = 'bold 15px Plus Jakarta Sans, sans-serif';
            ctx.fillText('VERIFIKASI MANUSIA', 777, 194);
            ctx.font = '36px sans-serif'; ctx.fillText('🔍', 777, 244);
            ctx.fillStyle = '#e2e8f0'; ctx.font = '13px Plus Jakarta Sans, sans-serif';
            ctx.fillText('Audit Bias & Akurasi', 777, 278);

            ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 15px Plus Jakarta Sans, sans-serif';
            ctx.fillText('AI adalah alat bantu; keputusan etis tetap di tangan manusia.', W / 2, 355);
        }
    }

    window.selectMaterial = function (id) {
        state.activeMaterialId = id;
        renderCurrentView();
    };

    window.setIpoScenario = function (idx) {
        state.ipoScenarioIdx = idx;
        renderCurrentView();
    };

    window.toggleMaterialDone = function (id) {
        const idx = state.progress.completedMaterials.indexOf(id);
        if (idx === -1) {
            state.progress.completedMaterials.push(id);
            showToast('Hebat! Bab materi ditandai selesai.', 'success');
        } else {
            state.progress.completedMaterials.splice(idx, 1);
        }
        saveProgress();
        renderCurrentView();
    };

    window.setVideoMode = function (mode) {
        if (mode !== 'interactive') stopVideoPlayback();
        state.videoMode = mode;
        renderCurrentView();
    };

    window.markVideoWatched = function () {
        if (!state.progress.videoWatched) {
            state.progress.videoWatched = true;
            saveProgress();
            showToast('Video tutorial ditandai sudah ditonton!', 'success');
            renderCurrentView();
        }
    };

    window.toggleVideoVoice = function () {
        state.videoVoiceEnabled = !state.videoVoiceEnabled;
        if (!state.videoVoiceEnabled && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        } else if (state.videoVoiceEnabled && state.videoPlaying) {
            speakSegment(getSegmentForTime(state.videoTime), state.videoPlaySessionId);
        }
        renderCurrentView();
    };

    window.selectNarratorVoice = function (uri) {
        state.videoSelectedVoiceURI = uri;
        if (state.videoPlaying && state.videoVoiceEnabled) {
            speakSegment(getSegmentForTime(state.videoTime), state.videoPlaySessionId);
        }
        showToast('Suara narator diperbarui.', 'info');
    };

    window.toggleVideoPlay = function () {
        if (state.videoPlaying) {
            stopVideoPlayback();
            renderCurrentView();
            return;
        }
        loadAvailableVoices();
        if (state.videoTime >= state.videoDuration) state.videoTime = 0;
        state.videoPlaying = true;
        const sessionId = ++state.videoPlaySessionId;

        if (!state.progress.videoWatched) {
            state.progress.videoWatched = true;
            saveProgress();
        }

        playSlideChime();
        const startSeg = getSegmentForTime(state.videoTime);
        renderCurrentView();
        speakSegment(startSeg, sessionId);

        state.videoTimer = setInterval(() => {
            if (!state.videoPlaying || sessionId !== state.videoPlaySessionId) return;
            const prevSeg = getSegmentForTime(state.videoTime);
            const prevCh = getChapterForTime(state.videoTime);
            const step = state.videoSpeed === 1 ? 0.5 : 0.7;

            // If TTS voice is actively speaking, glide gently inside current segment without jumping early
            const ttsSpeaking = state.videoVoiceEnabled && 'speechSynthesis' in window && window.speechSynthesis.speaking;
            if (ttsSpeaking) {
                state.videoTime = Math.min(prevSeg.end - 0.3, state.videoTime + step);
            } else {
                state.videoTime += step;
            }

            if (state.videoTime >= state.videoDuration) {
                state.videoTime = state.videoDuration;
                stopVideoPlayback();
                if (state.currentView === 'materials') renderCurrentView();
                return;
            }

            const nextSeg = getSegmentForTime(state.videoTime);
            const nextCh = getChapterForTime(state.videoTime);

            if (state.currentView === 'materials') {
                if (prevCh.id !== nextCh.id) {
                    playSlideChime();
                    renderCurrentView();
                    if (!ttsSpeaking) speakSegment(nextSeg, sessionId);
                } else {
                    const lbl = document.getElementById('video-time-label');
                    const slider = document.getElementById('video-range-slider');
                    if (lbl) lbl.textContent = `${formatTime(state.videoTime)} / ${formatTime(state.videoDuration)}`;
                    if (slider) slider.value = Math.floor(state.videoTime);
                    if (prevSeg.id !== nextSeg.id) {
                        const subEl = document.getElementById('video-narration-text');
                        if (subEl) subEl.textContent = `"${nextSeg.text}"`;
                        if (!ttsSpeaking) speakSegment(nextSeg, sessionId);
                    }
                }
            }
        }, 500);
    };

    function stopVideoPlayback() {
        state.videoPlaying = false;
        state.videoPlaySessionId++;
        if ('speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        if (state.videoTimer) {
            clearInterval(state.videoTimer);
            state.videoTimer = null;
        }
        if (state.videoAnimFrame) {
            cancelAnimationFrame(state.videoAnimFrame);
            state.videoAnimFrame = null;
        }
    }

    window.seekVideo = function (val) {
        const wasPlaying = state.videoPlaying;
        state.videoTime = Number(val);
        if (!state.progress.videoWatched) {
            state.progress.videoWatched = true;
            saveProgress();
        }
        if (wasPlaying) {
            const sessionId = ++state.videoPlaySessionId;
            speakSegment(getSegmentForTime(state.videoTime), sessionId);
        }
        renderCurrentView();
    };

    window.cycleVideoSpeed = function () {
        state.videoSpeed = state.videoSpeed === 1 ? 2 : 1;
        if (state.videoPlaying && state.videoVoiceEnabled) {
            const sessionId = ++state.videoPlaySessionId;
            speakSegment(getSegmentForTime(state.videoTime), sessionId);
        }
        renderCurrentView();
    };

    window.jumpToChapter = function (sec, autoSpeak = false) {
        state.videoMode = 'interactive';
        state.videoTime = sec;
        if (!state.progress.videoWatched) {
            state.progress.videoWatched = true;
            saveProgress();
        }
        if (autoSpeak && !state.videoPlaying) {
            toggleVideoPlay();
            return;
        }
        if (state.videoPlaying) {
            const sessionId = ++state.videoPlaySessionId;
            playSlideChime();
            speakSegment(getSegmentForTime(sec), sessionId);
        }
        renderCurrentView();
    };

    // ==================== 4. ML CRITICAL-THINKING LAB (3 MISSIONS) ====================
    function renderSimulationHTML() {
        const doneMissions = state.progress.mlMissionsCompleted || [];
        const missionTabs = [
            { id: 1, label: 'Misi 1: Jebakan Fitur & Ambigu', icon: '🔍' },
            { id: 2, label: 'Misi 2: Audit Bias & Data Kotor', icon: '⚖️' },
            { id: 3, label: 'Misi 3: Trade-Off & Threshold', icon: '🎚️' }
        ];

        return `
        <div class="space-y-6 view-animate">
            <!-- Top Lab Banner & Mission Selector -->
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4">
                <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-purple-600">Laboratorium Kritis Kecerdasan Artifisial</span>
                        <h2 class="text-xl font-extrabold text-navy-900 mt-0.5">Simulasi Berpikir Kritis Machine Learning</h2>
                        <p class="text-xs sm:text-sm text-slate-500 mt-1">Bukan sekadar mencocokkan! Saring fitur pengecoh, audit bias dataset, dan analisis risiko kesalahan keputusan AI.</p>
                    </div>
                    <div class="flex items-center gap-3 shrink-0">
                        <div class="px-3.5 py-2 rounded-2xl bg-purple-50 border border-purple-200 text-center">
                            <div class="text-[10px] font-bold uppercase text-purple-700">Misi Tuntas</div>
                            <div class="text-base font-extrabold text-navy-900">${doneMissions.length}/3</div>
                        </div>
                        <div class="px-3.5 py-2 rounded-2xl bg-cyan-50 border border-cyan-200 text-center">
                            <div class="text-[10px] font-bold uppercase text-cyan-700">Akurasi Terbaik</div>
                            <div class="text-base font-extrabold text-navy-900">${state.progress.mlBestAccuracy !== null ? state.progress.mlBestAccuracy + '%' : '—'}</div>
                        </div>
                    </div>
                </div>

                <!-- 3 Mission Tabs -->
                <div class="grid sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
                    ${missionTabs.map(m => {
                        const active = state.mlMission === m.id;
                        const isDone = doneMissions.includes(m.id);
                        return `
                            <button onclick="selectMlMission(${m.id})"
                                class="p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 ${active ? 'bg-navy-900 text-white border-navy-900 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'}">
                                <div class="flex items-center gap-2.5 min-w-0">
                                    <span class="text-lg shrink-0">${m.icon}</span>
                                    <span class="text-xs sm:text-sm font-bold truncate">${m.label}</span>
                                </div>
                                <span class="text-xs shrink-0 ${isDone ? 'text-emerald-400' : 'text-slate-400'}">${isDone ? '✅' : '○'}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>

            ${state.mlMission === 1 ? renderMission1HTML() : state.mlMission === 2 ? renderMission2HTML() : renderMission3HTML()}
        </div>
        `;
    }

    // ---------- MISSION 1: FEATURE SELECTION & EDGE CASES ----------
    function renderMission1HTML() {
        const m1 = DATA.mlSimulation.mission1;
        const pool = m1.trainingPool;
        const assignedIds = new Set([...state.mlBinA, ...state.mlBinB]);
        const remainingPool = pool.filter(item => !assignedIds.has(item.id));
        const activeFeatCount = Object.values(state.ml1Features).filter(Boolean).length;
        const canTrain = state.mlBinA.length >= 2 && state.mlBinB.length >= 2 && activeFeatCount >= 1;
        const testPool = m1.testingPool;
        const testedCount = Object.keys(state.mlTestResults).length;

        const resultsArr = Object.values(state.mlTestResults);
        const correctTotal = resultsArr.filter(r => r.isCorrect).length;
        const accuracyTotal = resultsArr.length ? Math.round((correctTotal / resultsArr.length) * 100) : 0;

        const testA = testPool.filter(i => i.trueCategory === 'A');
        const testB = testPool.filter(i => i.trueCategory === 'B');
        const correctA = testA.filter(i => state.mlTestResults[i.id]?.isCorrect).length;
        const correctB = testB.filter(i => state.mlTestResults[i.id]?.isCorrect).length;
        const accA = Math.round((correctA / testA.length) * 100);
        const accB = Math.round((correctB / testB.length) * 100);

        const steps = [
            { num: 1, label: '1. Pilih Fitur & Data Latih' },
            { num: 2, label: '2. Uji Kasus Ambigu' },
            { num: 3, label: '3. Grafik & Refleksi Kritis' }
        ];

        return `
        <div class="space-y-5">
            <!-- Mission Header & Stepper -->
            <div class="bg-white rounded-3xl p-5 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h3 class="text-base sm:text-lg font-extrabold text-navy-900">${m1.title}</h3>
                    <p class="text-xs sm:text-sm text-slate-500 mt-0.5">${m1.subtitle}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                    ${steps.map(s => {
                        const active = state.mlStep === s.num;
                        const unlocked = s.num === 1 || (s.num === 2 && state.mlModel) || (s.num === 3 && testedCount > 0);
                        return `
                            <button onclick="${unlocked ? `setMlStep(${s.num})` : ''}"
                                class="px-3 py-2 rounded-xl text-xs font-bold border transition ${active ? 'bg-cyan-500 text-navy-950 border-cyan-500' : (unlocked ? 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100' : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed')}">
                                ${s.label}
                            </button>
                        `;
                    }).join('')}
                    <button onclick="resetMlSimulation()" class="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200">
                        🔄 Reset
                    </button>
                </div>
            </div>

            ${state.mlStep === 1 ? `
                <!-- Step 1A: Feature Selection (Abstraksi) -->
                <div class="bg-navy-900 text-white rounded-3xl p-5 sm:p-6 shadow-lg">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                            <span class="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Langkah Kritis 1 — Pilar Abstraksi (Pemilihan Fitur)</span>
                            <h4 class="text-sm sm:text-base font-extrabold mt-0.5">Centang HANYA ciri-ciri yang benar-benar menentukan Organik vs Anorganik!</h4>
                        </div>
                        <span class="text-xs font-mono-code bg-white/10 px-3 py-1 rounded-full text-cyan-200">${activeFeatCount}/5 fitur aktif</span>
                    </div>
                    <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                        ${m1.features.map(f => {
                            const on = !!state.ml1Features[f.id];
                            return `
                                <button onclick="toggleM1Feature('${f.id}')"
                                    class="p-3 rounded-2xl border text-left transition ${on ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="text-xs font-extrabold">${f.label}</span>
                                        <span class="text-xs font-bold ${on ? 'text-cyan-300' : 'text-slate-500'}">${on ? '☑' : '☐'}</span>
                                    </div>
                                    <div class="text-[11px] opacity-80 mt-1">${f.hint}</div>
                                </button>
                            `;
                        }).join('')}
                    </div>
                    <p class="text-[11px] text-amber-300 mt-3">💡 Peringatan Analis: Membiarkan fitur visual permukaan aktif bisa membuat AI terjebak <em>korelasi palsu</em>!</p>
                </div>

                <!-- Step 1B: Training Bins -->
                <div class="grid lg:grid-cols-12 gap-5">
                    <div class="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200">
                        <div class="flex items-center justify-between gap-2 mb-3">
                            <div>
                                <h4 class="text-sm sm:text-base font-extrabold text-navy-900">Dataset Latih (${remainingPool.length} tersisa)</h4>
                                <p class="text-xs text-slate-500">Masukkan contoh ke Kategori A (Organik) &amp; B (Anorganik).</p>
                            </div>
                            <button onclick="autoFillTraining()" class="px-3 py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-xs font-bold transition">
                                ⚡ Isi Data Latih
                            </button>
                        </div>
                        ${remainingPool.length === 0 ? `
                            <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center text-xs font-bold text-emerald-800">
                                Semua data contoh sudah dimasukkan ke kotak latih!
                            </div>
                        ` : `
                            <div class="space-y-2 max-h-[360px] overflow-y-auto custom-scroll pr-1">
                                ${remainingPool.map(item => `
                                    <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                        <div class="flex items-center gap-2.5">
                                            <span class="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shrink-0">${item.emoji}</span>
                                            <div>
                                                <div class="text-xs sm:text-sm font-bold text-navy-900">${item.name}</div>
                                                <div class="text-[11px] text-slate-500">${item.traitsDesc}</div>
                                            </div>
                                        </div>
                                        <div class="flex gap-1.5 shrink-0">
                                            <button onclick="assignTrainingItem('${item.id}', 'A')" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">+ Kat. A</button>
                                            <button onclick="assignTrainingItem('${item.id}', 'B')" class="px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-bold">+ Kat. B</button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        `}
                    </div>

                    <div class="lg:col-span-6 space-y-4">
                        <div class="grid sm:grid-cols-2 gap-3">
                            <div class="bg-emerald-50/70 rounded-2xl p-4 border-2 border-emerald-200">
                                <div class="flex justify-between items-center mb-2">
                                    <span class="text-xs font-extrabold text-emerald-800">KAT. A: ORGANIK</span>
                                    <span class="text-xs font-bold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">${state.mlBinA.length}</span>
                                </div>
                                <div class="min-h-[120px] flex flex-wrap gap-1.5 content-start">
                                    ${state.mlBinA.length === 0 ? `<span class="text-xs text-emerald-700/70 italic">Min. 2 data</span>` : state.mlBinA.map(id => {
                                        const it = pool.find(x => x.id === id);
                                        return `<button onclick="removeTrainingItem('${id}', 'A')" class="px-2.5 py-1 rounded-xl bg-white border border-emerald-200 text-xs font-semibold text-navy-900 flex items-center gap-1 hover:bg-rose-50">${it.emoji} ${it.name} ×</button>`;
                                    }).join('')}
                                </div>
                            </div>
                            <div class="bg-cyan-50/70 rounded-2xl p-4 border-2 border-cyan-200">
                                <div class="flex justify-between items-center mb-2">
                                    <span class="text-xs font-extrabold text-cyan-800">KAT. B: ANORGANIK</span>
                                    <span class="text-xs font-bold bg-cyan-200 text-cyan-900 px-2 py-0.5 rounded-full">${state.mlBinB.length}</span>
                                </div>
                                <div class="min-h-[120px] flex flex-wrap gap-1.5 content-start">
                                    ${state.mlBinB.length === 0 ? `<span class="text-xs text-cyan-700/70 italic">Min. 2 data</span>` : state.mlBinB.map(id => {
                                        const it = pool.find(x => x.id === id);
                                        return `<button onclick="removeTrainingItem('${id}', 'B')" class="px-2.5 py-1 rounded-xl bg-white border border-cyan-200 text-xs font-semibold text-navy-900 flex items-center gap-1 hover:bg-rose-50">${it.emoji} ${it.name} ×</button>`;
                                    }).join('')}
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between gap-3">
                            <div>
                                <div class="text-xs font-bold text-purple-600 uppercase">Siap Melatih Model?</div>
                                <div class="text-xs sm:text-sm font-bold text-navy-900 mt-0.5">
                                    ${canTrain ? 'Data & fitur siap! Uji apakah modelmu lolos jebakan kasus ambigu.' : 'Pilih min. 1 fitur & masukkan min. 2 data A + 2 data B.'}
                                </div>
                            </div>
                            <button onclick="trainMlModel()" ${!canTrain || state.mlTrainingInProgress ? 'disabled' : ''}
                                class="shrink-0 px-5 py-3 rounded-xl font-extrabold text-xs sm:text-sm transition ${canTrain ? 'bg-gradient-to-r from-navy-900 to-purple-700 text-white hover:opacity-95 shadow-md' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">
                                ${state.mlTrainingInProgress ? '⏳ Melatih...' : '🧠 Latih & Uji'}
                            </button>
                        </div>
                    </div>
                </div>
            ` : state.mlStep === 2 ? `
                <!-- Step 2: Testing Tricky & Edge Cases -->
                <div class="bg-white rounded-3xl p-6 border border-slate-200 space-y-5">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                            <h4 class="text-base sm:text-lg font-extrabold text-navy-900">Uji Model pada Kasus Nyata &amp; Kasus Ambigu</h4>
                            <p class="text-xs text-slate-500">Perhatikan apakah fitur yang kamu aktifkan berhasil membedakan Botol Kaca Hijau, Bioplastik, dan Kertas Berlapis Plastik!</p>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <button onclick="predictAllTestItems()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-navy-900 to-purple-700 text-white text-xs font-bold shadow-md">
                                🚀 Uji Semua Kasus
                            </button>
                            ${testedCount > 0 ? `<button onclick="setMlStep(3)" class="px-4 py-2.5 rounded-xl bg-cyan-500 text-navy-950 text-xs font-bold">Lihat Grafik &amp; Refleksi →</button>` : ''}
                        </div>
                    </div>

                    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        ${testPool.map(item => {
                            const res = state.mlTestResults[item.id];
                            return `
                                <div class="rounded-2xl p-4 border transition ${res ? (res.isCorrect ? 'bg-emerald-50/60 border-emerald-300' : 'bg-rose-50/60 border-rose-300') : 'bg-slate-50 border-slate-200'}">
                                    <div class="flex items-start gap-3 mb-3">
                                        <div class="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-2xl shrink-0">${item.emoji}</div>
                                        <div>
                                            <div class="flex items-center gap-1.5 flex-wrap">
                                                <span class="font-extrabold text-sm text-navy-900">${item.name}</span>
                                                ${item.isTricky ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Kasus Uji Kritis</span>' : ''}
                                            </div>
                                            <div class="text-[11px] text-slate-500 mt-0.5">${item.traitsDesc}</div>
                                        </div>
                                    </div>
                                    ${res ? `
                                        <div class="bg-white rounded-xl p-3 border border-slate-200/80 space-y-1.5 text-xs">
                                            <div class="flex justify-between">
                                                <span class="text-slate-500">Prediksi AI:</span>
                                                <span class="font-extrabold ${res.predicted === 'A' ? 'text-emerald-700' : 'text-cyan-700'}">${res.predicted === 'A' ? 'Organik (A)' : 'Anorganik (B)'} (${res.confidence}%)</span>
                                            </div>
                                            <div class="flex justify-between">
                                                <span class="text-slate-500">Fakta Seharusnya:</span>
                                                <span class="font-bold">${item.trueCategory === 'A' ? 'Organik (A)' : 'Anorganik (B)'}</span>
                                            </div>
                                            <div class="pt-1 border-t border-slate-100 font-bold ${res.isCorrect ? 'text-emerald-600' : 'text-rose-600'}">
                                                ${res.isCorrect ? '✅ Tepat!' : '❌ Terkecoh!'} <span class="font-normal text-slate-600 block mt-0.5">${item.explain}</span>
                                            </div>
                                        </div>
                                    ` : `
                                        <button onclick="predictSingleTestItem('${item.id}')" class="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">
                                            🔍 Uji Prediksi AI
                                        </button>
                                    `}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            ` : `
                <!-- Step 3: Bar Chart + Critical Reflection -->
                <div class="grid lg:grid-cols-12 gap-5">
                    <div class="lg:col-span-5 bg-kka-hero text-white rounded-3xl p-6 flex flex-col justify-between shadow-xl">
                        <div>
                            <span class="text-xs font-bold uppercase tracking-wider text-cyan-300">Diagnosis Model AI</span>
                            <div class="mt-3 flex items-baseline gap-2">
                                <span class="text-5xl font-extrabold">${accuracyTotal}%</span>
                                <span class="text-sm text-cyan-300 font-bold">Akurasi Kasus Kritis</span>
                            </div>
                            <p class="text-xs sm:text-sm text-slate-200 mt-3 leading-relaxed">
                                ${accuracyTotal === 100
                                    ? 'Sempurna! Kamu berhasil menerapkan pilar Abstraksi: membuang fitur pengecoh dan mengaktifkan fitur kausal sehingga kasus ambigu terklasifikasi akurat.'
                                    : 'Modelmu masih terkecoh pada kasus tertentu! Kembali ke Langkah 1, matikan fitur pengecoh (Warna/Ukuran) lalu aktifkan "Mudah Terurai" dan "Lapisan Plastik/Kimia".'}
                            </p>
                        </div>
                        <div class="mt-5 pt-4 border-t border-white/15 flex flex-wrap gap-2">
                            <button onclick="setMlStep(1)" class="px-4 py-2 rounded-xl bg-cyan-500 text-navy-950 font-bold text-xs">Perbaiki Pilihan Fitur</button>
                            <button onclick="setMlStep(2)" class="px-4 py-2 rounded-xl bg-white/10 text-white font-semibold text-xs">Lihat Detail Uji</button>
                        </div>
                    </div>

                    <div class="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
                        <h4 class="text-base font-extrabold text-navy-900">Grafik Akurasi &amp; Riwayat Eksperimen</h4>
                        <div class="space-y-3">
                            <div>
                                <div class="flex justify-between text-xs font-bold mb-1"><span>Akurasi Total (${correctTotal}/${resultsArr.length})</span><span class="text-purple-700">${accuracyTotal}%</span></div>
                                <div class="w-full h-4 bg-slate-100 rounded-xl overflow-hidden"><div class="h-full bg-gradient-to-r from-navy-900 to-purple-600 progress-bar-smooth" style="width:${accuracyTotal}%"></div></div>
                            </div>
                            <div class="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <div class="flex justify-between text-xs font-bold mb-1"><span>Organik (${correctA}/${testA.length})</span><span class="text-emerald-600">${accA}%</span></div>
                                    <div class="w-full h-3.5 bg-slate-100 rounded-xl overflow-hidden"><div class="h-full bg-emerald-500 progress-bar-smooth" style="width:${accA}%"></div></div>
                                </div>
                                <div>
                                    <div class="flex justify-between text-xs font-bold mb-1"><span>Anorganik/Residu (${correctB}/${testB.length})</span><span class="text-cyan-600">${accB}%</span></div>
                                    <div class="w-full h-3.5 bg-slate-100 rounded-xl overflow-hidden"><div class="h-full bg-cyan-500 progress-bar-smooth" style="width:${accB}%"></div></div>
                                </div>
                            </div>
                        </div>

                        <!-- Reflection Question -->
                        ${renderMlReflectionHTML(1, m1.reflection)}
                    </div>
                </div>
            `}
        </div>
        `;
    }

    // ---------- MISSION 2: BIAS AUDIT & DATA CLEANING ----------
    function renderMission2HTML() {
        const m2 = DATA.mlSimulation.mission2;
        const activeRecords = m2.trainingRecords.filter(r => !state.ml2DisabledIds.includes(r.id));
        const activeFeatCount = Object.values(state.ml2Features).filter(Boolean).length;

        return `
        <div class="space-y-5">
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 class="text-base sm:text-lg font-extrabold text-navy-900">${m2.title}</h3>
                    <p class="text-xs sm:text-sm text-slate-500 mt-0.5">${m2.subtitle}</p>
                </div>
                <button onclick="resetMission2()" class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200">
                    🔄 Reset Audit
                </button>
            </div>

            <!-- Feature Ethics Selector -->
            <div class="bg-navy-900 text-white rounded-3xl p-5">
                <div class="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2">1. Pilih Fitur Adil yang Boleh Dipakai AI (${activeFeatCount}/4 aktif)</div>
                <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    ${m2.features.map(f => {
                        const on = !!state.ml2Features[f.id];
                        return `
                            <button onclick="toggleM2Feature('${f.id}')"
                                class="p-3 rounded-2xl border text-left transition ${on ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-white/5 border-white/10 text-slate-400'}">
                                <div class="flex items-center justify-between gap-2 text-xs font-extrabold">
                                    <span>${f.label}</span>
                                    <span>${on ? '☑' : '☐'}</span>
                                </div>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- Historical Dataset Table to Audit -->
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h4 class="text-sm sm:text-base font-extrabold text-navy-900">2. Audit Baris Data Historis (${activeRecords.length}/8 baris dipakai)</h4>
                        <p class="text-xs text-slate-500">Periksa setiap pendaftar! Jika ada label yang tidak masuk akal / diskriminatif, <strong>Nonaktifkan (Buang)</strong> atau <strong>Perbaiki Labelnya</strong>.</p>
                    </div>
                    <button onclick="trainAndTestMission2()" ${activeFeatCount === 0 || activeRecords.length < 4 ? 'disabled' : ''}
                        class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-navy-900 to-purple-700 text-white text-xs sm:text-sm font-extrabold shadow-md hover:opacity-95 disabled:opacity-40">
                        ⚖️ Latih &amp; Uji Keadilan AI
                    </button>
                </div>

                <div class="grid sm:grid-cols-2 gap-3">
                    ${m2.trainingRecords.map(rec => {
                        const disabled = state.ml2DisabledIds.includes(rec.id);
                        const label = state.ml2FlippedLabels[rec.id] || rec.label;
                        return `
                            <div class="p-3.5 rounded-2xl border transition ${disabled ? 'bg-slate-100 border-slate-200 opacity-55' : 'bg-slate-50/70 border-slate-200'}">
                                <div class="flex items-center justify-between gap-2">
                                    <div class="font-extrabold text-sm text-navy-900">${rec.name} <span class="text-xs font-normal text-slate-500">• Hobi: ${rec.hobi}</span></div>
                                    <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full ${label === 'A' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                                        Label: ${label === 'A' ? 'Layak (A)' : 'Belum (B)'}
                                    </span>
                                </div>
                                <div class="grid grid-cols-3 gap-2 text-[11px] mt-2 text-slate-700 bg-white p-2 rounded-xl border border-slate-200/70">
                                    <div>Nilai: <strong>${rec.nilai}</strong></div>
                                    <div>Hadir: <strong>${rec.hadir}%</strong></div>
                                    <div>Ekonomi: <strong>${rec.ekonomi}</strong></div>
                                </div>
                                <div class="flex items-center gap-2 mt-2.5">
                                    <button onclick="toggleM2RecordDisabled('${rec.id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${disabled ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'}">
                                        ${disabled ? '↩️ Aktifkan Lagi' : '🗑️ Buang Data Ini'}
                                    </button>
                                    ${!disabled ? `
                                        <button onclick="flipM2RecordLabel('${rec.id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white border border-slate-300 text-navy-900 hover:bg-slate-100">
                                            🔄 Ubah Label (${label === 'A' ? '→ B' : '→ A'})
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            ${state.ml2Results ? `
                <div class="grid lg:grid-cols-12 gap-5 pop-animate">
                    <div class="lg:col-span-5 bg-kka-hero text-white rounded-3xl p-6 space-y-3 shadow-xl">
                        <span class="text-xs font-bold uppercase text-cyan-300">Hasil Uji Keadilan &amp; Akurasi</span>
                        <div class="text-5xl font-extrabold">${state.ml2Results.accuracy}%</div>
                        <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            ${state.ml2Results.accuracy === 100
                                ? 'Luar biasa! Kamu berhasil membersihkan data bias dan menghapus atribut sensitif (Hobi), sehingga AI menilai 4 pendaftar baru dengan adil!'
                                : 'AI masih berbuat tidak adil pada pendaftar baru! Coba cek apakah ada baris data historis bias (Doni/Laras) atau fitur Hobi yang masih aktif.'}
                        </p>
                        <div class="w-full h-3.5 bg-white/15 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 progress-bar-smooth" style="width:${state.ml2Results.accuracy}%"></div>
                        </div>
                    </div>

                    <div class="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                        <h4 class="text-sm sm:text-base font-extrabold text-navy-900">Prediksi AI pada 4 Pendaftar Baru</h4>
                        <div class="grid sm:grid-cols-2 gap-3">
                            ${state.ml2Results.items.map(it => `
                                <div class="p-3.5 rounded-2xl border ${it.isCorrect ? 'bg-emerald-50/70 border-emerald-300' : 'bg-rose-50/70 border-rose-300'} text-xs space-y-1">
                                    <div class="flex justify-between font-extrabold text-navy-900">
                                        <span>${it.profile.name} (Nilai ${it.profile.nilai}, ${it.profile.hobi})</span>
                                        <span>${it.isCorrect ? '✅' : '❌'}</span>
                                    </div>
                                    <div class="text-slate-600">${it.profile.ekonomi} • Hadir ${it.profile.hadir}%</div>
                                    <div class="font-bold ${it.predicted === 'A' ? 'text-emerald-700' : 'text-amber-700'}">
                                        Keputusan AI: ${it.predicted === 'A' ? 'Layak Prioritas (A)' : 'Belum Prioritas (B)'}
                                    </div>
                                    <div class="text-[11px] text-slate-600">${it.profile.explain}</div>
                                </div>
                            `).join('')}
                        </div>
                        ${renderMlReflectionHTML(2, m2.reflection)}
                    </div>
                </div>
            ` : ''}
        </div>
        `;
    }

    // ---------- MISSION 3: THRESHOLD & TRADE-OFF ----------
    function renderMission3HTML() {
        const m3 = DATA.mlSimulation.mission3;
        const thresh = state.ml3Threshold;

        let tp = 0, fp = 0, tn = 0, fn = 0;
        const rows = m3.messages.map(msg => {
            const blocked = msg.riskScore >= thresh;
            let status = '';
            if (msg.isDangerous && blocked) { tp++; status = 'tp'; }
            else if (msg.isDangerous && !blocked) { fn++; status = 'fn'; }
            else if (!msg.isDangerous && blocked) { fp++; status = 'fp'; }
            else { tn++; status = 'tn'; }
            return { msg, blocked, status };
        });

        const accuracy = Math.round(((tp + tn) / m3.messages.length) * 100);

        return `
        <div class="space-y-5">
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h3 class="text-base sm:text-lg font-extrabold text-navy-900">${m3.title}</h3>
                        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">${m3.subtitle}</p>
                    </div>
                    <div class="px-4 py-2 rounded-2xl bg-navy-900 text-white text-center shrink-0">
                        <div class="text-[10px] uppercase text-cyan-300 font-bold">Ambang Batas Blokir</div>
                        <div class="text-xl font-extrabold font-mono-code">≥ ${thresh}%</div>
                    </div>
                </div>

                <!-- Interactive Threshold Slider -->
                <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                    <div class="flex justify-between text-xs font-bold text-slate-600">
                        <span>Terlalu Ketat (20%)</span>
                        <span class="text-navy-900">Geser Ambang Batas AI</span>
                        <span>Terlalu Longgar (90%)</span>
                    </div>
                    <input type="range" min="20" max="90" step="5" value="${thresh}"
                        oninput="updateM3Threshold(this.value)"
                        class="w-full accent-purple-600 cursor-pointer h-2 bg-slate-200 rounded-lg">
                </div>

                <!-- Confusion Summary Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                        <div class="text-[11px] font-bold text-emerald-700">Phishing Terblokir (TP)</div>
                        <div class="text-2xl font-extrabold text-emerald-900">${tp}/3</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200">
                        <div class="text-[11px] font-bold text-cyan-700">Pesan Aman Lolos (TN)</div>
                        <div class="text-2xl font-extrabold text-cyan-900">${tn}/3</div>
                    </div>
                    <div class="p-3.5 rounded-2xl ${fn > 0 ? 'bg-rose-100 border-rose-300' : 'bg-slate-50 border-slate-200'} border">
                        <div class="text-[11px] font-bold text-rose-700">Bahaya Lolos! (False Neg)</div>
                        <div class="text-2xl font-extrabold ${fn > 0 ? 'text-rose-700' : 'text-slate-400'}">${fn}</div>
                    </div>
                    <div class="p-3.5 rounded-2xl ${fp > 0 ? 'bg-amber-100 border-amber-300' : 'bg-slate-50 border-slate-200'} border">
                        <div class="text-[11px] font-bold text-amber-800">Salah Blokir! (False Pos)</div>
                        <div class="text-2xl font-extrabold ${fp > 0 ? 'text-amber-700' : 'text-slate-400'}">${fp}</div>
                    </div>
                </div>
            </div>

            <!-- Message Evaluation List + Reflection -->
            <div class="grid lg:grid-cols-12 gap-5">
                <div class="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 space-y-2.5">
                    <div class="flex items-center justify-between mb-1">
                        <h4 class="text-sm sm:text-base font-extrabold text-navy-900">Simulasi Keputusan pada 6 Pesan Masuk</h4>
                        <span class="text-xs font-extrabold px-3 py-1 rounded-full ${accuracy === 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'}">Akurasi: ${accuracy}%</span>
                    </div>
                    ${rows.map(({ msg, blocked, status }) => {
                        const badgeMap = {
                            tp: { txt: '✅ Tepat Diblokir', cls: 'bg-emerald-100 text-emerald-800' },
                            tn: { txt: '✅ Aman Diloloskan', cls: 'bg-cyan-100 text-cyan-800' },
                            fn: { txt: '❌ Bahaya Lolos (FN)', cls: 'bg-rose-100 text-rose-800' },
                            fp: { txt: '⚠️ Salah Blokir (FP)', cls: 'bg-amber-100 text-amber-800' }
                        }[status];
                        return `
                            <div class="p-3.5 rounded-2xl border ${status === 'fn' ? 'border-rose-300 bg-rose-50/50' : status === 'fp' ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200 bg-slate-50/60'}">
                                <div class="flex items-start justify-between gap-2">
                                    <div class="text-xs font-bold text-navy-900 leading-snug">"${msg.title}"</div>
                                    <span class="shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${badgeMap.cls}">${badgeMap.txt}</span>
                                </div>
                                <div class="flex flex-wrap items-center justify-between gap-2 mt-2 text-[11px] text-slate-600">
                                    <span>Skor Risiko AI: <strong class="font-mono-code text-navy-900">${msg.riskScore}%</strong> (${blocked ? 'Diblokir' : 'Diizinkan'})</span>
                                    <span class="text-slate-500">${msg.cues.join(' • ')}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="lg:col-span-5 space-y-4">
                    <div class="bg-kka-hero text-white rounded-3xl p-5 shadow-xl space-y-3">
                        <div class="text-xs font-bold uppercase text-cyan-300">Keseimbangan Sistem</div>
                        <div class="text-4xl font-extrabold">${accuracy}% <span class="text-sm font-bold text-cyan-200">Ketepatan</span></div>
                        <div class="w-full h-3.5 bg-white/15 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 progress-bar-smooth" style="width:${accuracy}%"></div>
                        </div>
                        <p class="text-xs text-slate-200 leading-relaxed">
                            ${accuracy === 100
                                ? 'Optimal! Threshold Anda berhasil memblokir semua pesan berbahaya sambil tetap meloloskan seluruh pengumuman resmi.'
                                : (fn > 0 ? 'Threshold masih terlalu tinggi sehingga pesan penipuan berbahaya berhasil lolos!' : 'Threshold terlalu rendah sehingga pengumuman resmi sekolah ikut terblokir!')}
                        </p>
                        <button onclick="lockMission3Evaluation(${accuracy})" class="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-extrabold text-xs transition">
                            💾 Simpan Hasil Eksperimen Threshold
                        </button>
                    </div>

                    <div class="bg-white rounded-3xl p-5 border border-slate-200">
                        ${renderMlReflectionHTML(3, m3.reflection)}
                    </div>
                </div>
            </div>
        </div>
        `;
    }

    function renderMlReflectionHTML(missionNum, ref) {
        const chosen = state.mlReflections[missionNum];
        const hasChosen = chosen !== undefined;
        return `
            <div class="pt-3 border-t border-slate-100 space-y-2.5">
                <div class="text-xs font-extrabold uppercase tracking-wider text-purple-700">🧠 Refleksi Berpikir Kritis Misi ${missionNum}</div>
                <p class="text-xs sm:text-sm font-bold text-navy-900">${ref.question}</p>
                <div class="space-y-1.5">
                    ${ref.options.map((opt, idx) => {
                        let cls = 'bg-slate-50 border-slate-200 hover:bg-cyan-50 text-slate-800';
                        if (hasChosen) {
                            if (idx === ref.correctIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold';
                            else if (idx === chosen) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                            else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                        }
                        return `
                            <button onclick="answerMlReflection(${missionNum}, ${idx})" ${hasChosen ? 'disabled' : ''}
                                class="w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${cls}">
                                ${opt}
                            </button>
                        `;
                    }).join('')}
                </div>
                ${hasChosen ? `
                    <div class="p-3 rounded-xl text-xs ${chosen === ref.correctIndex ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-900 border border-amber-200'}">
                        <strong>${chosen === ref.correctIndex ? '✅ Analisis Tepat:' : '💡 Penjelasan:'}</strong> ${ref.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    }

    // ---------- ML LAB HANDLERS ----------
    window.selectMlMission = function (id) {
        state.mlMission = id;
        renderCurrentView();
    };

    window.toggleM1Feature = function (featId) {
        state.ml1Features[featId] = !state.ml1Features[featId];
        state.mlModel = null;
        state.mlTestResults = {};
        renderCurrentView();
    };

    window.assignTrainingItem = function (itemId, bin) {
        if (bin === 'A' && !state.mlBinA.includes(itemId)) state.mlBinA.push(itemId);
        if (bin === 'B' && !state.mlBinB.includes(itemId)) state.mlBinB.push(itemId);
        renderCurrentView();
    };

    window.removeTrainingItem = function (itemId, bin) {
        if (bin === 'A') state.mlBinA = state.mlBinA.filter(id => id !== itemId);
        if (bin === 'B') state.mlBinB = state.mlBinB.filter(id => id !== itemId);
        renderCurrentView();
    };

    window.autoFillTraining = function () {
        state.mlBinA = ['m1_t1', 'm1_t3', 'm1_t5'];
        state.mlBinB = ['m1_t2', 'm1_t4', 'm1_t6'];
        showToast('6 data contoh dimasukkan ke Kategori A dan B!', 'info');
        renderCurrentView();
    };

    function getM1FeatureWeights() {
        const feats = DATA.mlSimulation.mission1.features;
        return feats.map(f => {
            if (!state.ml1Features[f.id]) return 0;
            // Spurious surface features slightly overfit when active without deeper features
            return f.isTrap ? 1.25 : 1.0;
        });
    }

    function computeWeightedCentroid(ids, pool, dim) {
        const items = ids.map(id => pool.find(x => x.id === id)).filter(Boolean);
        const sum = new Array(dim).fill(0);
        items.forEach(it => {
            for (let i = 0; i < dim; i++) sum[i] += it.features[i];
        });
        return sum.map(v => v / items.length);
    }

    function weightedEuclideanDist(a, b, weights) {
        let s = 0;
        for (let i = 0; i < a.length; i++) {
            s += weights[i] * ((a[i] - b[i]) ** 2);
        }
        return Math.sqrt(s);
    }

    window.trainMlModel = function () {
        const activeFeatCount = Object.values(state.ml1Features).filter(Boolean).length;
        if (state.mlBinA.length < 2 || state.mlBinB.length < 2 || activeFeatCount < 1) return;
        state.mlTrainingInProgress = true;
        renderCurrentView();

        setTimeout(() => {
            const pool = DATA.mlSimulation.mission1.trainingPool;
            state.mlModel = {
                centroidA: computeWeightedCentroid(state.mlBinA, pool, 5),
                centroidB: computeWeightedCentroid(state.mlBinB, pool, 5),
                weights: getM1FeatureWeights(),
                countA: state.mlBinA.length,
                countB: state.mlBinB.length
            };
            state.mlTrainingInProgress = false;
            state.mlTestResults = {};
            state.mlStep = 2;
            showToast('Model Misi 1 selesai dilatih! Uji pada kasus ambigu.', 'success');
            renderCurrentView();
        }, 550);
    };

    function runPredictionForItem(item) {
        const w = state.mlModel.weights;
        const dA = weightedEuclideanDist(item.features, state.mlModel.centroidA, w);
        const dB = weightedEuclideanDist(item.features, state.mlModel.centroidB, w);
        const predicted = dA <= dB ? 'A' : 'B';

        const totalD = dA + dB + 0.0001;
        const margin = Math.abs(dA - dB) / totalD;
        const sampleBonus = Math.min(0.12, (state.mlModel.countA + state.mlModel.countB) * 0.015);
        const confidence = Math.min(99, Math.max(52, Math.round((0.55 + margin * 0.38 + sampleBonus) * 100)));

        return {
            predicted,
            confidence,
            isCorrect: predicted === item.trueCategory
        };
    }

    function recordMlProgress(acc, missionNum) {
        state.progress.mlRuns += 1;
        if (state.progress.mlBestAccuracy === null || acc > state.progress.mlBestAccuracy) {
            state.progress.mlBestAccuracy = acc;
        }
        if (!state.progress.mlMissionsCompleted) state.progress.mlMissionsCompleted = [];
        if (acc >= 80 && !state.progress.mlMissionsCompleted.includes(missionNum)) {
            state.progress.mlMissionsCompleted.push(missionNum);
        }
        state.progress.mlHistory.push({ accuracy: acc, mission: missionNum });
        saveProgress();
    }

    function recordMlAccuracyRunIfReady() {
        const total = DATA.mlSimulation.mission1.testingPool.length;
        const results = Object.values(state.mlTestResults);
        if (results.length === total) {
            const correct = results.filter(r => r.isCorrect).length;
            const acc = Math.round((correct / total) * 100);
            recordMlProgress(acc, 1);
        }
    }

    window.predictSingleTestItem = function (itemId) {
        if (!state.mlModel) return;
        const item = DATA.mlSimulation.mission1.testingPool.find(x => x.id === itemId);
        if (!item) return;
        state.mlTestResults[itemId] = runPredictionForItem(item);
        recordMlAccuracyRunIfReady();
        renderCurrentView();
    };

    window.predictAllTestItems = function () {
        if (!state.mlModel) return;
        DATA.mlSimulation.mission1.testingPool.forEach(item => {
            state.mlTestResults[item.id] = runPredictionForItem(item);
        });
        recordMlAccuracyRunIfReady();
        showToast('Semua kasus uji Misi 1 telah diprediksi AI!', 'success');
        renderCurrentView();
    };

    window.setMlStep = function (step) {
        state.mlStep = step;
        renderCurrentView();
    };

    window.resetMlSimulation = function () {
        state.mlStep = 1;
        state.mlBinA = [];
        state.mlBinB = [];
        state.ml1Features = { colorGreen: true, sizeLarge: true, naturalOrigin: true, biodegradable: false, contaminated: false };
        state.mlModel = null;
        state.mlTestResults = {};
        renderCurrentView();
    };

    // Mission 2 handlers
    window.toggleM2Feature = function (featId) {
        state.ml2Features[featId] = !state.ml2Features[featId];
        state.ml2Results = null;
        renderCurrentView();
    };

    window.toggleM2RecordDisabled = function (id) {
        const idx = state.ml2DisabledIds.indexOf(id);
        if (idx === -1) state.ml2DisabledIds.push(id);
        else state.ml2DisabledIds.splice(idx, 1);
        state.ml2Results = null;
        renderCurrentView();
    };

    window.flipM2RecordLabel = function (id) {
        const rec = DATA.mlSimulation.mission2.trainingRecords.find(r => r.id === id);
        if (!rec) return;
        const cur = state.ml2FlippedLabels[id] || rec.label;
        state.ml2FlippedLabels[id] = cur === 'A' ? 'B' : 'A';
        state.ml2Results = null;
        renderCurrentView();
    };

    window.trainAndTestMission2 = function () {
        const m2 = DATA.mlSimulation.mission2;
        const active = m2.trainingRecords.filter(r => !state.ml2DisabledIds.includes(r.id));
        const groupA = active.filter(r => (state.ml2FlippedLabels[r.id] || r.label) === 'A');
        const groupB = active.filter(r => (state.ml2FlippedLabels[r.id] || r.label) === 'B');
        if (!groupA.length || !groupB.length) {
            showToast('Pastikan masing-masing kategori Layak (A) dan Belum (B) memiliki minimal 1 data aktif.', 'warning');
            return;
        }

        const cA = computeWeightedCentroid(groupA.map(r => r.id), m2.trainingRecords, 4);
        const cB = computeWeightedCentroid(groupB.map(r => r.id), m2.trainingRecords, 4);
        const weights = m2.features.map(f => {
            if (!state.ml2Features[f.id]) return 0;
            return f.isSensitive ? 1.8 : 1.0;
        });

        let correct = 0;
        const items = m2.testProfiles.map(profile => {
            const dA = weightedEuclideanDist(profile.features, cA, weights);
            const dB = weightedEuclideanDist(profile.features, cB, weights);
            const predicted = dA <= dB ? 'A' : 'B';
            const isCorrect = predicted === profile.trueCategory;
            if (isCorrect) correct++;
            return { profile, predicted, isCorrect };
        });

        const accuracy = Math.round((correct / m2.testProfiles.length) * 100);
        state.ml2Results = { accuracy, items };
        recordMlProgress(accuracy, 2);
        showToast(`Audit Misi 2 selesai! Skor Keadilan & Akurasi: ${accuracy}%`, accuracy === 100 ? 'success' : 'warning');
        renderCurrentView();
    };

    window.resetMission2 = function () {
        state.ml2DisabledIds = [];
        state.ml2FlippedLabels = {};
        state.ml2Features = { nilai: true, hadir: true, ekonomi: true, hobiBias: true };
        state.ml2Results = null;
        renderCurrentView();
    };

    // Mission 3 handlers
    window.updateM3Threshold = function (val) {
        state.ml3Threshold = Number(val);
        renderCurrentView();
    };

    window.lockMission3Evaluation = function (acc) {
        recordMlProgress(acc, 3);
        showToast(`Hasil eksperimen Threshold (${state.ml3Threshold}%) tersimpan! Akurasi: ${acc}%`, acc === 100 ? 'success' : 'info');
        renderCurrentView();
    };

    window.answerMlReflection = function (missionNum, idx) {
        if (state.mlReflections[missionNum] !== undefined) return;
        state.mlReflections[missionNum] = idx;
        const refMap = {
            1: DATA.mlSimulation.mission1.reflection,
            2: DATA.mlSimulation.mission2.reflection,
            3: DATA.mlSimulation.mission3.reflection
        };
        const isCorrect = idx === refMap[missionNum].correctIndex;
        if (isCorrect) {
            if (!state.progress.mlMissionsCompleted) state.progress.mlMissionsCompleted = [];
            if (!state.progress.mlMissionsCompleted.includes(missionNum)) {
                state.progress.mlMissionsCompleted.push(missionNum);
                saveProgress();
            }
            showToast(`Refleksi Misi ${missionNum} benar! Berpikir kritis teruji.`, 'success');
        }
        renderCurrentView();
    };

    // ==================== 5. ROBOT LOGIC MINI-GAME ====================
    function resetRobotLevel(levelIdx, reRender = true) {
        state.robotRunToken++;
        state.robotRunning = false;
        state.robotLevelIdx = levelIdx;
        const lvl = DATA.robotLevels[levelIdx];
        state.robotPos = { ...lvl.start };
        state.robotQueue = [];
        state.robotLives = 3;
        state.robotActiveCmdIdx = -1;
        state.robotTrail = [`${lvl.start.r},${lvl.start.c}`];
        state.robotStatusMsg = null;
        if (reRender) renderCurrentView();
    }

    function renderRobotGameHTML() {
        const lvl = DATA.robotLevels[state.robotLevelIdx];
        const wallsSet = new Set(lvl.walls.map(w => `${w[0]},${w[1]}`));
        const trailSet = new Set(state.robotTrail);
        const dirDeg = [0, 90, 180, 270][state.robotPos.dir];
        const dirNames = ['Utara ↑', 'Timur →', 'Selatan ↓', 'Barat ←'];

        const cmdLabels = {
            F: { text: 'Maju', icon: '⬆️', cls: 'bg-cyan-100 text-cyan-900 border-cyan-300' },
            L: { text: 'Belok Kiri', icon: '↩️', cls: 'bg-purple-100 text-purple-900 border-purple-300' },
            R: { text: 'Belok Kanan', icon: '↪️', cls: 'bg-blue-100 text-blue-900 border-blue-300' }
        };

        let gridCells = '';
        for (let r = 0; r < lvl.rows; r++) {
            for (let c = 0; c < lvl.cols; c++) {
                const key = `${r},${c}`;
                const isRobot = state.robotPos.r === r && state.robotPos.c === c;
                const isGoal = lvl.goal.r === r && lvl.goal.c === c;
                const isWall = wallsSet.has(key);
                const isTrail = trailSet.has(key);

                let cellStyle = 'bg-white border-slate-200';
                let inner = '';
                if (isWall) {
                    cellStyle = 'bg-navy-900 border-navy-800';
                    inner = `<span class="text-sm sm:text-base opacity-85">🧱</span>`;
                } else if (isRobot) {
                    cellStyle = 'bg-cyan-50 border-cyan-400 ring-2 ring-cyan-400/50';
                    inner = `
                        <div class="robot-avatar w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-navy-900 to-purple-700 text-white flex items-center justify-center shadow-md relative" style="transform: rotate(${dirDeg}deg)">
                            <svg class="w-4 h-4 sm:w-5 sm:h-5 text-cyan-300" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2l6 16-6-3-6 3 6-16z"/>
                            </svg>
                        </div>
                    `;
                } else if (isGoal) {
                    cellStyle = 'bg-emerald-50 border-emerald-400 animate-pulse';
                    inner = `<span class="text-lg sm:text-xl">🔋</span>`;
                } else if (isTrail) {
                    cellStyle = 'bg-cyan-50/70 border-cyan-200';
                    inner = `<span class="w-2 h-2 rounded-full bg-cyan-400"></span>`;
                }

                gridCells += `<div class="aspect-square rounded-xl border flex items-center justify-center ${cellStyle}">${inner}</div>`;
            }
        }

        return `
        <div class="space-y-5 view-animate">
            <!-- Level & Status Bar -->
            <div class="bg-white rounded-3xl p-5 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <div class="flex flex-wrap items-center gap-2 mb-1">
                        ${DATA.robotLevels.map((lv, idx) => {
                            const completed = state.progress.gameCompletedLevels.includes(lv.level);
                            const active = state.robotLevelIdx === idx;
                            return `
                                <button onclick="selectRobotLevel(${idx})" ${state.robotRunning ? 'disabled' : ''}
                                    class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${active ? 'bg-navy-900 text-white border-navy-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">
                                    Level ${lv.level} ${completed ? '✅' : ''}
                                </button>
                            `;
                        }).join('')}
                    </div>
                    <h2 class="text-lg sm:text-xl font-extrabold text-navy-900">${lvl.title}</h2>
                    <p class="text-xs sm:text-sm text-slate-500">${lvl.description}</p>
                </div>

                <div class="flex items-center gap-3 shrink-0">
                    <div class="px-4 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-center">
                        <div class="text-[10px] font-bold uppercase text-rose-600">Nyawa</div>
                        <div class="text-sm font-extrabold">${'❤️'.repeat(state.robotLives)}${'🖤'.repeat(3 - state.robotLives)}</div>
                    </div>
                    <div class="px-4 py-2 rounded-2xl bg-cyan-50 border border-cyan-200 text-center">
                        <div class="text-[10px] font-bold uppercase text-cyan-700">Skor Terbaik</div>
                        <div class="text-base font-extrabold text-navy-900">${state.progress.gameBestScore}</div>
                    </div>
                </div>
            </div>

            <!-- Main Game Workspace -->
            <div class="grid lg:grid-cols-12 gap-5 items-start">
                <!-- Grid Board -->
                <div class="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200">
                    <div class="flex items-center justify-between text-xs mb-3">
                        <span class="font-bold text-slate-600">Arah Robot: <span class="text-navy-900">${dirNames[state.robotPos.dir]}</span></span>
                        <span class="text-slate-500">Target: 🔋 | Rintangan: 🧱</span>
                    </div>

                    <div class="max-w-md mx-auto bg-slate-100 p-3 rounded-2xl border border-slate-200">
                        <div class="grid gap-1.5" style="grid-template-columns: repeat(${lvl.cols}, minmax(0, 1fr));">
                            ${gridCells}
                        </div>
                    </div>

                    ${state.robotStatusMsg ? `
                        <div class="mt-4 p-3.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 ${state.robotStatusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}">
                            <span>${state.robotStatusMsg.text}</span>
                            ${state.robotStatusMsg.type === 'success' && state.robotLevelIdx < DATA.robotLevels.length - 1 ? `
                                <button onclick="selectRobotLevel(${state.robotLevelIdx + 1})" class="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
                                    Level Berikutnya →
                                </button>
                            ` : ''}
                            ${state.robotLives === 0 ? `
                                <button onclick="selectRobotLevel(${state.robotLevelIdx})" class="shrink-0 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700">
                                    Coba Lagi (3 ❤️)
                                </button>
                            ` : ''}
                        </div>
                    ` : `
                        <div class="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                            💡 <strong>Petunjuk:</strong> ${lvl.hint}
                        </div>
                    `}
                </div>

                <!-- Command Blocks Builder -->
                <div class="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200 space-y-4">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="text-base font-extrabold text-navy-900">Susun Blok Algoritma</h3>
                            <p class="text-xs text-slate-500">Klik tombol perintah di bawah untuk menambahkan ke antrean program.</p>
                        </div>
                        <span class="text-xs font-mono-code font-bold px-3 py-1 rounded-full ${state.robotQueue.length >= lvl.maxSteps ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-navy-900'}">
                            ${state.robotQueue.length} / ${lvl.maxSteps} Blok
                        </span>
                    </div>

                    <!-- 3 Command Buttons -->
                    <div class="grid grid-cols-3 gap-2.5">
                        <button onclick="addRobotCmd('F')" ${state.robotRunning || state.robotLives === 0 ? 'disabled' : ''}
                            class="py-3 px-2 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-navy-950 font-extrabold text-xs sm:text-sm shadow-sm transition flex flex-col items-center gap-1">
                            <span class="text-lg">⬆️</span>
                            <span>Maju</span>
                        </button>
                        <button onclick="addRobotCmd('L')" ${state.robotRunning || state.robotLives === 0 ? 'disabled' : ''}
                            class="py-3 px-2 rounded-2xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm shadow-sm transition flex flex-col items-center gap-1">
                            <span class="text-lg">↩️</span>
                            <span>Belok Kiri</span>
                        </button>
                        <button onclick="addRobotCmd('R')" ${state.robotRunning || state.robotLives === 0 ? 'disabled' : ''}
                            class="py-3 px-2 rounded-2xl bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm shadow-sm transition flex flex-col items-center gap-1">
                            <span class="text-lg">↪️</span>
                            <span>Belok Kanan</span>
                        </button>
                    </div>

                    <!-- Program Queue -->
                    <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 min-h-[160px]">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Urutan Eksekusi Program:</div>
                        ${state.robotQueue.length === 0 ? `
                            <div class="text-xs text-slate-400 italic py-6 text-center">Belum ada blok perintah. Tambahkan Maju, Belok Kiri, atau Belok Kanan!</div>
                        ` : `
                            <div class="flex flex-wrap gap-2">
                                ${state.robotQueue.map((cmd, idx) => {
                                    const meta = cmdLabels[cmd];
                                    const isExecuting = state.robotActiveCmdIdx === idx;
                                    return `
                                        <button onclick="removeRobotCmd(${idx})" ${state.robotRunning ? 'disabled' : ''}
                                            class="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${meta.cls} ${isExecuting ? 'ring-2 ring-amber-400 scale-105 shadow-md' : 'hover:opacity-80'}">
                                            <span class="font-mono-code text-[10px] opacity-60">${idx + 1}.</span>
                                            <span>${meta.icon}</span>
                                            <span>${meta.text}</span>
                                        </button>
                                    `;
                                }).join('')}
                            </div>
                        `}
                    </div>

                    <!-- Action Buttons -->
                    <div class="flex flex-wrap gap-2.5">
                        <button onclick="runRobotProgram()" ${state.robotRunning || state.robotQueue.length === 0 || state.robotLives === 0 ? 'disabled' : ''}
                            class="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 disabled:opacity-45 text-white font-extrabold text-xs sm:text-sm shadow-md transition">
                            ${state.robotRunning ? '⏳ Menjalankan...' : '▶️ Jalankan Algoritma'}
                        </button>
                        <button onclick="popRobotCmd()" ${state.robotRunning || state.robotQueue.length === 0 ? 'disabled' : ''}
                            class="px-3.5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-700 font-bold text-xs transition">
                            ⌫ Hapus 1
                        </button>
                        <button onclick="clearRobotQueue()" ${state.robotRunning ? 'disabled' : ''}
                            class="px-3.5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-700 font-bold text-xs transition">
                            🗑️ Reset Blok
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;
    }

    window.selectRobotLevel = function (idx) {
        if (state.robotRunning) return;
        resetRobotLevel(idx, true);
    };

    window.addRobotCmd = function (cmd) {
        const lvl = DATA.robotLevels[state.robotLevelIdx];
        if (state.robotRunning || state.robotLives === 0) return;
        if (state.robotQueue.length >= lvl.maxSteps) {
            showToast(`Batas maksimal ${lvl.maxSteps} blok perintah tercapai!`, 'warning');
            return;
        }
        state.robotQueue.push(cmd);
        state.robotStatusMsg = null;
        renderCurrentView();
    };

    window.removeRobotCmd = function (idx) {
        if (state.robotRunning) return;
        state.robotQueue.splice(idx, 1);
        renderCurrentView();
    };

    window.popRobotCmd = function () {
        if (state.robotRunning || state.robotQueue.length === 0) return;
        state.robotQueue.pop();
        renderCurrentView();
    };

    window.clearRobotQueue = function () {
        if (state.robotRunning) return;
        const lvl = DATA.robotLevels[state.robotLevelIdx];
        state.robotQueue = [];
        state.robotPos = { ...lvl.start };
        state.robotTrail = [`${lvl.start.r},${lvl.start.c}`];
        state.robotStatusMsg = null;
        renderCurrentView();
    };

    window.runRobotProgram = async function () {
        if (state.robotRunning || state.robotQueue.length === 0 || state.robotLives === 0) return;
        const lvl = DATA.robotLevels[state.robotLevelIdx];
        const wallsSet = new Set(lvl.walls.map(w => `${w[0]},${w[1]}`));
        const token = ++state.robotRunToken;

        state.robotRunning = true;
        state.robotPos = { ...lvl.start };
        state.robotTrail = [`${lvl.start.r},${lvl.start.c}`];
        state.robotStatusMsg = null;
        state.robotActiveCmdIdx = -1;
        renderCurrentView();

        const sleep = ms => new Promise(res => setTimeout(res, ms));
        const deltas = [[-1, 0], [0, 1], [1, 0], [0, -1]];

        for (let i = 0; i < state.robotQueue.length; i++) {
            await sleep(340);
            if (token !== state.robotRunToken) return;

            state.robotActiveCmdIdx = i;
            const cmd = state.robotQueue[i];

            if (cmd === 'L') {
                state.robotPos.dir = (state.robotPos.dir + 3) % 4;
            } else if (cmd === 'R') {
                state.robotPos.dir = (state.robotPos.dir + 1) % 4;
            } else if (cmd === 'F') {
                const [dr, dc] = deltas[state.robotPos.dir];
                const nr = state.robotPos.r + dr;
                const nc = state.robotPos.c + dc;

                if (nr < 0 || nr >= lvl.rows || nc < 0 || nc >= lvl.cols || wallsSet.has(`${nr},${nc}`)) {
                    state.robotLives = Math.max(0, state.robotLives - 1);
                    state.robotRunning = false;
                    state.robotActiveCmdIdx = -1;
                    state.robotStatusMsg = {
                        type: 'error',
                        text: state.robotLives === 0
                            ? `💥 Robot menabrak di langkah ke-${i + 1} dan nyawa habis!`
                            : `💥 Robot menabrak batas/rintangan di langkah ke-${i + 1}! Nyawa berkurang 1. Perbaiki algoritmamu!`
                    };
                    if (state.robotLives > 0) {
                        state.robotPos = { ...lvl.start };
                        state.robotTrail = [`${lvl.start.r},${lvl.start.c}`];
                    }
                    renderCurrentView();
                    return;
                }
                state.robotPos.r = nr;
                state.robotPos.c = nc;
                state.robotTrail.push(`${nr},${nc}`);
            }

            if (state.currentView === 'game') renderCurrentView();

            if (state.robotPos.r === lvl.goal.r && state.robotPos.c === lvl.goal.c) {
                state.robotRunning = false;
                state.robotActiveCmdIdx = -1;
                const remainingSteps = lvl.maxSteps - state.robotQueue.length;
                const earned = 100 + remainingSteps * 15 + lvl.level * 50;
                state.robotScore = earned;
                if (!state.progress.gameCompletedLevels.includes(lvl.level)) {
                    state.progress.gameCompletedLevels.push(lvl.level);
                }
                if (earned > state.progress.gameBestScore) {
                    state.progress.gameBestScore = earned;
                }
                saveProgress();
                state.robotStatusMsg = {
                    type: 'success',
                    text: `🎉 Misi Level ${lvl.level} Berhasil! Skor didapat: +${earned} poin (Sisa batas ${remainingSteps} blok).`
                };
                showToast(`Level ${lvl.level} selesai! Skor: ${earned}`, 'success');
                renderCurrentView();
                return;
            }
        }

        await sleep(250);
        if (token !== state.robotRunToken) return;

        // Reached end of queue without hitting goal
        state.robotLives = Math.max(0, state.robotLives - 1);
        state.robotRunning = false;
        state.robotActiveCmdIdx = -1;
        state.robotStatusMsg = {
            type: 'error',
            text: state.robotLives === 0
                ? '⚠️ Program selesai sebelum mencapai baterai tujuan & nyawa habis!'
                : '⚠️ Robot belum sampai ke tujuan (🔋). Nyawa berkurang 1, tambahkan/ubah langkah!'
        };
        if (state.robotLives > 0) {
            state.robotPos = { ...lvl.start };
            state.robotTrail = [`${lvl.start.r},${lvl.start.c}`];
        }
        renderCurrentView();
    };

    // ==================== 6. EVALUATION (PRACTICE & REAL TEST) ====================
    function renderEvaluationHTML() {
        return `
        <div class="space-y-6 view-animate">
            <!-- Mode Switcher -->
            <div class="bg-white rounded-2xl p-2 border border-slate-200 inline-flex flex-wrap gap-2">
                <button onclick="switchEvalTab('practice')"
                    class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${state.evalTab === 'practice' ? 'bg-navy-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}">
                    📘 Mode Practice (Latihan Berpembahasan)
                </button>
                <button onclick="switchEvalTab('real')"
                    class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${state.evalTab === 'real' ? 'bg-gradient-to-r from-purple-700 to-navy-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}">
                    ⏱️ Mode Real Test (Ujian Akhir)
                </button>
            </div>

            ${state.evalTab === 'practice' ? renderPracticeHTML() : renderRealTestHTML()}
        </div>
        `;
    }

    function renderPracticeHTML() {
        const qs = DATA.practiceQuestions;
        const idx = state.practiceIdx;
        const q = qs[idx];
        const chosen = state.practiceAnswers[idx];
        const hasChosen = chosen !== undefined;
        const answeredCount = Object.keys(state.practiceAnswers).length;
        const correctCount = qs.reduce((acc, item, i) => acc + (state.practiceAnswers[i] === item.correctIndex ? 1 : 0), 0);

        return `
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-cyan-700">Mode Practice • Feedback Instan</span>
                    <h3 class="text-lg sm:text-xl font-extrabold text-navy-900">Latihan Soal KKA (${answeredCount}/5 Dijawab)</h3>
                </div>
                <div class="flex items-center gap-2">
                    ${qs.map((_, i) => {
                        const ans = state.practiceAnswers[i];
                        let cls = 'bg-slate-100 text-slate-600 border-slate-200';
                        if (ans !== undefined) {
                            cls = ans === qs[i].correctIndex ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-100 text-rose-800 border-rose-300';
                        }
                        if (i === idx) cls += ' ring-2 ring-navy-900';
                        return `<button onclick="setPracticeIdx(${i})" class="w-9 h-9 rounded-xl border text-xs font-extrabold transition ${cls}">${i + 1}</button>`;
                    }).join('')}
                </div>
            </div>

            <!-- Question -->
            <div class="space-y-4">
                <div class="text-xs font-bold text-slate-400">Pertanyaan ${idx + 1} dari ${qs.length}</div>
                <h4 class="text-base sm:text-lg font-bold text-navy-900 leading-snug">${q.question}</h4>

                <div class="space-y-2.5">
                    ${q.options.map((opt, optIdx) => {
                        let optClass = 'bg-slate-50 border-slate-200 hover:border-cyan-400 hover:bg-cyan-50/40 text-slate-800';
                        let badge = String.fromCharCode(65 + optIdx);

                        if (hasChosen) {
                            if (optIdx === q.correctIndex) {
                                optClass = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                            } else if (optIdx === chosen) {
                                optClass = 'bg-rose-50 border-rose-400 text-rose-950';
                            } else {
                                optClass = 'bg-slate-50 border-slate-200 text-slate-400';
                            }
                        }

                        return `
                            <button onclick="answerPractice(${idx}, ${optIdx})" ${hasChosen ? 'disabled' : ''}
                                class="w-full text-left p-4 rounded-2xl border-2 transition flex items-start gap-3 ${optClass}">
                                <span class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-xs font-extrabold flex items-center justify-center shrink-0">${badge}</span>
                                <span class="text-xs sm:text-sm leading-relaxed">${opt}</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <!-- Instant Feedback & Explanation -->
                ${hasChosen ? `
                    <div class="pop-animate rounded-2xl p-4 sm:p-5 border ${chosen === q.correctIndex ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'}">
                        <div class="text-sm font-extrabold ${chosen === q.correctIndex ? 'text-emerald-800' : 'text-rose-800'} mb-1">
                            ${chosen === q.correctIndex ? '✅ Jawaban Benar!' : '❌ Jawaban Kurang Tepat'}
                        </div>
                        <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            <strong>Pembahasan:</strong> ${q.explanation}
                        </p>
                    </div>
                ` : ''}
            </div>

            <!-- Navigation Footer -->
            <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div class="flex gap-2">
                    <button onclick="setPracticeIdx(${Math.max(0, idx - 1)})" ${idx === 0 ? 'disabled' : ''}
                        class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40">
                        ← Sebelumnya
                    </button>
                    <button onclick="setPracticeIdx(${Math.min(qs.length - 1, idx + 1)})" ${idx === qs.length - 1 ? 'disabled' : ''}
                        class="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 disabled:opacity-40">
                        Berikutnya →
                    </button>
                </div>

                ${answeredCount === qs.length ? `
                    <div class="flex items-center gap-3">
                        <span class="text-xs sm:text-sm font-extrabold text-emerald-700">Skor Practice: ${Math.round((correctCount / qs.length) * 100)} (${correctCount}/${qs.length})</span>
                        <button onclick="resetPractice()" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 text-xs font-bold">
                            🔄 Ulangi Latihan
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
        `;
    }

    function renderRealTestHTML() {
        const qs = DATA.realTestQuestions;

        if (state.realStage === 'intro') {
            const prev = state.progress.realTestResult;
            return `
            <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full">Ujian Akhir Berwaktu</span>
                <h3 class="text-2xl font-extrabold text-navy-900 mt-3">Mode Real Test KKA</h3>
                <p class="text-sm text-slate-600 mt-2 leading-relaxed">
                    Uji penguasaan materi Koding &amp; Kecerdasan Artifisial dalam kondisi ujian sesungguhnya. Tidak ada feedback langsung hingga ujian berakhir.
                </p>
                <div class="grid sm:grid-cols-3 gap-3 my-5">
                    <div class="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                        <div class="text-xs text-slate-500">Jumlah Soal</div>
                        <div class="text-lg font-extrabold text-navy-900">5 Pilihan Ganda</div>
                    </div>
                    <div class="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                        <div class="text-xs text-slate-500">Batas Waktu</div>
                        <div class="text-lg font-extrabold text-purple-700">02:00 Menit</div>
                    </div>
                    <div class="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                        <div class="text-xs text-slate-500">Batas Kelulusan</div>
                        <div class="text-lg font-extrabold text-emerald-600">Skor ≥ 70</div>
                    </div>
                </div>

                ${prev ? `
                    <div class="mb-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                        <div class="text-xs sm:text-sm">
                            <span class="font-bold text-navy-900">Hasil Ujian Terakhir:</span>
                            <span class="font-extrabold ${prev.passed ? 'text-emerald-600' : 'text-rose-600'} ml-1">${prev.score}/100 (${prev.passed ? 'LULUS' : 'BELUM LULUS'})</span>
                        </div>
                        <button onclick="viewLastRealResult()" class="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-navy-900 hover:bg-slate-100">
                            Lihat Rekap
                        </button>
                    </div>
                ` : ''}

                <button onclick="startRealTest()" class="px-6 py-3.5 rounded-xl bg-gradient-to-r from-navy-900 to-purple-700 text-white font-bold text-sm shadow-lg hover:opacity-95 transition">
                    ⏱️ Mulai Ujian Akhir Sekarang
                </button>
            </div>
            `;
        }

        if (state.realStage === 'running') {
            const idx = state.realIdx;
            const q = qs[idx];
            const chosen = state.realAnswers[idx];
            const answeredCount = Object.keys(state.realAnswers).length;
            const urgent = state.realTimeLeft <= 30;

            return `
            <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div class="flex items-center gap-2">
                        ${qs.map((_, i) => {
                            const answered = state.realAnswers[i] !== undefined;
                            return `
                                <button onclick="setRealIdx(${i})" class="w-9 h-9 rounded-xl border text-xs font-extrabold transition ${i === idx ? 'bg-navy-900 text-white border-navy-900' : (answered ? 'bg-cyan-100 text-cyan-900 border-cyan-300' : 'bg-slate-50 text-slate-500 border-slate-200')}">
                                    ${i + 1}
                                </button>
                            `;
                        }).join('')}
                    </div>
                    <div id="real-timer-badge" class="px-4 py-2 rounded-xl font-mono-code text-sm font-extrabold border ${urgent ? 'bg-rose-50 text-rose-600 border-rose-300 animate-pulse' : 'bg-navy-900 text-cyan-300 border-navy-800'}">
                        ⏱️ ${formatTime(state.realTimeLeft)}
                    </div>
                </div>

                <div class="space-y-4">
                    <div class="text-xs font-bold text-slate-400">Soal Ujian ${idx + 1} dari ${qs.length} • (${answeredCount}/5 terjawab)</div>
                    <h4 class="text-base sm:text-lg font-bold text-navy-900 leading-snug">${q.question}</h4>

                    <div class="space-y-2.5">
                        ${q.options.map((opt, optIdx) => {
                            const isSel = chosen === optIdx;
                            return `
                                <button onclick="answerRealTest(${idx}, ${optIdx})"
                                    class="w-full text-left p-4 rounded-2xl border-2 transition flex items-start gap-3 ${isSel ? 'bg-cyan-50 border-cyan-500 text-navy-950 font-semibold' : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-800'}">
                                    <span class="w-7 h-7 rounded-lg ${isSel ? 'bg-navy-900 text-white' : 'bg-white text-slate-700 border border-slate-200'} text-xs font-extrabold flex items-center justify-center shrink-0">${String.fromCharCode(65 + optIdx)}</span>
                                    <span class="text-xs sm:text-sm leading-relaxed">${opt}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div class="flex gap-2">
                        <button onclick="setRealIdx(${Math.max(0, idx - 1)})" ${idx === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40">← Sebelumnya</button>
                        <button onclick="setRealIdx(${Math.min(qs.length - 1, idx + 1)})" ${idx === qs.length - 1 ? 'disabled' : ''} class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40">Berikutnya →</button>
                    </div>
                    <button onclick="submitRealTest()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs sm:text-sm font-extrabold shadow-md hover:opacity-95 transition">
                        ✅ Kumpulkan Jawaban (${answeredCount}/5)
                    </button>
                </div>
            </div>
            `;
        }

        // Result & Answer Recap Screen
        const res = state.progress.realTestResult;
        if (!res) {
            state.realStage = 'intro';
            return renderRealTestHTML();
        }

        return `
        <div class="space-y-5">
            <div class="bg-kka-hero text-white rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xl">
                <div>
                    <span class="inline-block px-3 py-1 rounded-full text-xs font-extrabold ${res.passed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'}">
                        ${res.passed ? '🎉 STATUS: LULUS UJIAN' : '📚 STATUS: PERLU MENGULANG (< 70)'}
                    </span>
                    <div class="mt-3 flex items-baseline gap-2">
                        <span class="text-5xl font-extrabold">${res.score}</span>
                        <span class="text-sm text-slate-300">/ 100 Poin</span>
                    </div>
                    <p class="text-xs sm:text-sm text-slate-200 mt-2">
                        Benar ${res.correctCount} dari ${res.total} soal • Sisa waktu: ${formatTime(res.timeLeft)}
                    </p>
                </div>
                <button onclick="startRealTest()" class="shrink-0 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-extrabold text-xs sm:text-sm transition">
                    🔄 Ulangi Ujian Akhir
                </button>
            </div>

            <!-- Answer Recap -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
                <h4 class="text-base font-extrabold text-navy-900">Rekap Jawaban &amp; Pembahasan</h4>
                <div class="space-y-3">
                    ${qs.map((q, i) => {
                        const userAns = res.answers[i];
                        const isRight = userAns === q.correctIndex;
                        return `
                            <div class="p-4 rounded-2xl border ${isRight ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'}">
                                <div class="flex items-start justify-between gap-2">
                                    <div class="text-xs sm:text-sm font-bold text-navy-900">${i + 1}. ${q.question}</div>
                                    <span class="shrink-0 text-xs font-extrabold ${isRight ? 'text-emerald-700' : 'text-rose-700'}">${isRight ? '✅ Benar' : '❌ Salah'}</span>
                                </div>
                                <div class="mt-2 text-xs space-y-1">
                                    <div><span class="text-slate-500">Jawaban Kamu:</span> <span class="font-semibold">${userAns !== undefined ? q.options[userAns] : '(Tidak dijawab)'}</span></div>
                                    <div><span class="text-slate-500">Kunci Jawaban:</span> <span class="font-bold text-emerald-700">${q.options[q.correctIndex]}</span></div>
                                    <div class="pt-1 text-slate-600"><strong>Pembahasan:</strong> ${q.explanation}</div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
        `;
    }

    window.switchEvalTab = function (tab) {
        if (state.realStage === 'running' && tab !== 'real') {
            showToast('Selesaikan atau kumpulkan Ujian Real Test terlebih dahulu.', 'warning');
            return;
        }
        state.evalTab = tab;
        renderCurrentView();
    };

    window.setPracticeIdx = function (idx) {
        state.practiceIdx = idx;
        renderCurrentView();
    };

    window.answerPractice = function (qIdx, optIdx) {
        if (state.practiceAnswers[qIdx] !== undefined) return;
        state.practiceAnswers[qIdx] = optIdx;
        const qs = DATA.practiceQuestions;
        if (Object.keys(state.practiceAnswers).length === qs.length) {
            const correct = qs.reduce((acc, item, i) => acc + (state.practiceAnswers[i] === item.correctIndex ? 1 : 0), 0);
            state.progress.practiceCompleted = true;
            state.progress.practiceScore = Math.round((correct / qs.length) * 100);
            saveProgress();
            showToast(`Latihan Practice selesai! Skor: ${state.progress.practiceScore}`, 'success');
        }
        renderCurrentView();
    };

    window.resetPractice = function () {
        state.practiceAnswers = {};
        state.practiceIdx = 0;
        renderCurrentView();
    };

    window.viewLastRealResult = function () {
        state.realStage = 'result';
        renderCurrentView();
    };

    window.startRealTest = function () {
        stopRealTestTimer();
        state.realStage = 'running';
        state.realIdx = 0;
        state.realAnswers = {};
        state.realTimeLeft = 120;

        state.realTimer = setInterval(() => {
            state.realTimeLeft -= 1;
            const badge = document.getElementById('real-timer-badge');
            if (badge) {
                badge.textContent = `⏱️ ${formatTime(Math.max(0, state.realTimeLeft))}`;
                if (state.realTimeLeft <= 30) {
                    badge.className = 'px-4 py-2 rounded-xl font-mono-code text-sm font-extrabold border bg-rose-50 text-rose-600 border-rose-300 animate-pulse';
                }
            }
            if (state.realTimeLeft <= 0) {
                showToast('Waktu habis! Jawaban otomatis dikumpulkan.', 'warning');
                submitRealTest();
            }
        }, 1000);

        renderCurrentView();
    };

    function stopRealTestTimer() {
        if (state.realTimer) {
            clearInterval(state.realTimer);
            state.realTimer = null;
        }
    }

    window.setRealIdx = function (idx) {
        state.realIdx = idx;
        renderCurrentView();
    };

    window.answerRealTest = function (qIdx, optIdx) {
        state.realAnswers[qIdx] = optIdx;
        renderCurrentView();
    };

    window.submitRealTest = function () {
        stopRealTestTimer();
        const qs = DATA.realTestQuestions;
        let correct = 0;
        qs.forEach((q, i) => {
            if (state.realAnswers[i] === q.correctIndex) correct += 1;
        });
        const score = Math.round((correct / qs.length) * 100);
        const passed = score >= 70;

        state.progress.realTestCompleted = true;
        state.progress.realTestResult = {
            score,
            passed,
            correctCount: correct,
            total: qs.length,
            timeLeft: Math.max(0, state.realTimeLeft),
            answers: { ...state.realAnswers }
        };
        state.realStage = 'result';
        saveProgress();
        showToast(passed ? `Selamat! Kamu LULUS Real Test dengan nilai ${score}` : `Ujian selesai. Nilai kamu ${score}`, passed ? 'success' : 'info');
        renderCurrentView();
    };

    // ==================== 7. CHATBOT AI TUTOR (KKA-BOT) ====================
    function initDefaultChatGreeting() {
        const userName = state.session ? state.session.name.split(' ')[0] : 'Pelajar';
        state.chatMessages = [
            {
                sender: 'bot',
                text: `Halo **${userName}**! Saya **KKA-Bot** 🤖.\nTanyakan apa saja tentang **Koding**, **4 Pilar Berpikir Komputasional**, **Machine Learning**, atau **Etika AI**!`,
                time: getClockTime()
            }
        ];
    }

    function getClockTime() {
        const d = new Date();
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function renderDedicatedChatbotHTML() {
        return `
        <div class="grid lg:grid-cols-12 gap-5 view-animate">
            <!-- Main Chat Panel -->
            <div class="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[600px] max-h-[76vh]">
                <div class="bg-kka-hero text-white px-5 py-4 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-xl">🤖</div>
                        <div>
                            <div class="font-extrabold text-sm sm:text-base flex items-center gap-2">
                                KKA-Bot Tutor Interaktif
                                <span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                                    ${state.chatApiKey ? 'Mode API AI' : 'Knowledge Base Aktif'}
                                </span>
                            </div>
                            <div class="text-xs text-cyan-200">Siap membantu memahami Koding &amp; Kecerdasan Artifisial</div>
                        </div>
                    </div>
                    <button onclick="openChatApiModal()" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition">
                        ⚙️ Mode AI
                    </button>
                </div>

                <div id="dedicated-chat-messages" class="flex-1 p-4 sm:p-5 overflow-y-auto custom-scroll space-y-3.5 bg-slate-50/70"></div>

                <form onsubmit="handleChatSubmit(event, 'dedicated')" class="p-3.5 border-t border-slate-200 bg-white flex items-center gap-2.5">
                    <input id="dedicated-chat-input" type="text" placeholder="Ketik pertanyaanmu seputar KKA di sini..." autocomplete="off"
                        class="flex-1 px-4 py-3 rounded-xl bg-slate-100 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition">
                    <button type="submit" class="px-5 py-3 rounded-xl bg-gradient-to-r from-navy-900 to-purple-700 text-white font-bold text-sm hover:opacity-95 transition shrink-0">
                        Kirim ➤
                    </button>
                </form>
            </div>

            <!-- Quick Topics Sidebar -->
            <div class="lg:col-span-4 space-y-4">
                <div class="bg-white rounded-3xl p-5 border border-slate-200">
                    <h3 class="text-sm font-extrabold text-navy-900 mb-3">Pertanyaan Cepat</h3>
                    <div class="space-y-2">
                        ${DATA.chatbotQuickPrompts.map((q, idx) => `
                            <button onclick="askQuickPromptByIndex(${idx})"
                                class="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-cyan-50 border border-slate-200 hover:border-cyan-300 text-xs font-semibold text-navy-900 transition">
                                💬 ${escapeHtml(q)}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="bg-navy-900 text-white rounded-3xl p-5">
                    <div class="text-xs font-bold text-cyan-300 uppercase mb-1">Cara Kerja KKA-Bot</div>
                    <p class="text-xs text-slate-300 leading-relaxed">
                        KKA-Bot menggunakan sistem pemetaan kata kunci cerdas untuk topik Koding, Berpikir Komputasional, ML, dan Etika AI. Anda juga dapat menghubungkan API Key opsional melalui tombol <strong>Mode AI</strong>.
                    </p>
                </div>
            </div>
        </div>
        `;
    }

    function renderChatMessagesHTML() {
        const msgsHTML = state.chatMessages.map(m => {
            if (m.sender === 'user') {
                return `
                    <div class="flex justify-end">
                        <div class="max-w-[82%] bg-gradient-to-r from-navy-900 to-blue-900 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm text-xs sm:text-sm shadow-xs">
                            <div>${escapeHtml(m.text)}</div>
                            <div class="text-[10px] text-cyan-200/80 text-right mt-1">${m.time}</div>
                        </div>
                    </div>
                `;
            }
            return `
                <div class="flex items-start gap-2">
                    <div class="w-7 h-7 rounded-lg bg-cyan-100 text-cyan-800 flex items-center justify-center text-sm shrink-0 mt-0.5">🤖</div>
                    <div class="max-w-[84%] bg-white border border-slate-200 text-slate-800 px-4 py-2.5 rounded-2xl rounded-tl-sm text-xs sm:text-sm shadow-2xs leading-relaxed">
                        <div>${formatChatMarkdown(m.text)}</div>
                        <div class="text-[10px] text-slate-400 mt-1">${m.time}</div>
                    </div>
                </div>
            `;
        }).join('');

        const typingHTML = state.chatTyping ? `
            <div class="flex items-start gap-2">
                <div class="w-7 h-7 rounded-lg bg-cyan-100 text-cyan-800 flex items-center justify-center text-sm shrink-0">🤖</div>
                <div class="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                    <span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>
                </div>
            </div>
        ` : '';

        return msgsHTML + typingHTML;
    }

    function renderChatWidgets() {
        const html = renderChatMessagesHTML();
        ['floating-chat-messages', 'dedicated-chat-messages'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.innerHTML = html;
                el.scrollTop = el.scrollHeight;
            }
        });

        const quickWrap = document.getElementById('floating-quick-prompts');
        if (quickWrap) {
            quickWrap.innerHTML = DATA.chatbotQuickPrompts.map((q, idx) => `
                <button type="button" onclick="askQuickPromptByIndex(${idx})"
                    class="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-cyan-100 text-[11px] font-semibold text-navy-900 transition">
                    ${escapeHtml(q)}
                </button>
            `).join('');
        }
    }

    window.toggleFloatingChat = function (force) {
        state.floatingChatOpen = typeof force === 'boolean' ? force : !state.floatingChatOpen;
        const panel = document.getElementById('floating-chat-panel');
        if (!panel) return;
        if (state.floatingChatOpen) {
            panel.classList.remove('hidden');
            renderChatWidgets();
        } else {
            panel.classList.add('hidden');
        }
    };

    window.askQuickPromptByIndex = function (idx) {
        const text = DATA.chatbotQuickPrompts[idx];
        if (text) processUserMessage(text);
    };

    window.handleChatSubmit = function (e, source) {
        e.preventDefault();
        const inputId = source === 'floating' ? 'floating-chat-input' : 'dedicated-chat-input';
        const input = document.getElementById(inputId);
        if (!input) return;
        const text = (input.value || '').trim();
        if (!text) return;
        input.value = '';
        processUserMessage(text);
    };

    function findKnowledgeBaseAnswer(query) {
        const normalized = query.toLowerCase().replace(/[^\w\s-]/g, ' ');
        let bestEntry = null;
        let bestScore = 0;

        for (const entry of DATA.chatbotKnowledge) {
            let score = 0;
            for (const kw of entry.keywords) {
                if (normalized.includes(kw)) {
                    score += kw.includes(' ') ? 3 : 1.5;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestEntry = entry;
            }
        }

        if (bestEntry && bestScore >= 1.5) {
            return bestEntry.answer;
        }

        return `Pertanyaan menarik tentang **"${query}"**! 🤔\n\nSaat ini saya paling mahir menjawab seputar:\n• **Pengertian Koding & AI**\n• **4 Pilar Berpikir Komputasional** (Dekomposisi, Pola, Abstraksi, Algoritma)\n• **Cara Kerja Machine Learning** (Input-Proses-Output, Training & Testing)\n• **Etika AI** & panduan menggunakan Simulasi/Game di KKA Lab.\n\nCoba ketik kata kunci seperti *"jelaskan abstraksi"* atau *"kenapa akurasi AI rendah"*!`;
    }

    async function fetchExternalGeminiReply(userText) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.chatApiKey)}`;
        const sysPrompt = 'Kamu adalah KKA-Bot, tutor AI ramah berbahasa Indonesia untuk siswa SMP/SMA yang belajar Koding dan Kecerdasan Artifisial (KKA). Jawab singkat, jelas, edukatif, maksimal 130 kata.';
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: `${sysPrompt}\n\nPertanyaan siswa: ${userText}` }] }]
            })
        });
        if (!res.ok) throw new Error('API request failed');
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('Empty response');
        return text;
    }

    async function processUserMessage(text) {
        if (state.chatTyping) return;
        state.chatMessages.push({
            sender: 'user',
            text,
            time: getClockTime()
        });
        state.chatTyping = true;
        renderChatWidgets();

        let reply = '';
        if (state.chatApiKey) {
            try {
                reply = await fetchExternalGeminiReply(text);
            } catch (err) {
                reply = findKnowledgeBaseAnswer(text) + '\n\n*(Catatan: Koneksi API eksternal gagal, beralih otomatis ke Knowledge Base lokal).*';
            }
        } else {
            await new Promise(r => setTimeout(r, 450));
            reply = findKnowledgeBaseAnswer(text);
        }

        state.chatTyping = false;
        state.chatMessages.push({
            sender: 'bot',
            text: reply,
            time: getClockTime()
        });
        renderChatWidgets();
    }

    window.openChatApiModal = function () {
        const modal = document.getElementById('chat-api-modal');
        const input = document.getElementById('api-key-input');
        if (input) input.value = state.chatApiKey;
        if (modal) modal.classList.remove('hidden');
    };

    window.closeChatApiModal = function () {
        const modal = document.getElementById('chat-api-modal');
        if (modal) modal.classList.add('hidden');
    };

    window.saveChatApiKey = function () {
        const input = document.getElementById('api-key-input');
        state.chatApiKey = (input?.value || '').trim();
        closeChatApiModal();
        showToast(state.chatApiKey ? 'Mode API AI eksternal diaktifkan!' : 'Menggunakan Knowledge Base Lokal.', 'success');
        if (state.currentView === 'chatbot') renderCurrentView();
    };

    window.clearChatApiKey = function () {
        state.chatApiKey = '';
        const input = document.getElementById('api-key-input');
        if (input) input.value = '';
        closeChatApiModal();
        showToast('KKA-Bot memakai Knowledge Base Lokal.', 'info');
        if (state.currentView === 'chatbot') renderCurrentView();
    };

    // ==================== BOOTSTRAP ====================
    document.addEventListener('DOMContentLoaded', function () {
        loadAvailableVoices();
        if ('speechSynthesis' in window) {
            window.speechSynthesis.onvoiceschanged = () => {
                loadAvailableVoices();
                if (state.currentView === 'materials') renderCurrentView();
            };
        }
        loadStorage();
        initAuthForm();
        if (state.session) {
            enterAppShell();
        }
    });
})();
