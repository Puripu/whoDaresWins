document.addEventListener('DOMContentLoaded', () => {
    // State management
    const state = {
        totalPlayers: 0,
        votesReceived: 0,
        mode: 'yesno', // 'yesno' or 'custom'
        question: '',
        options: [], // ["YES", "NO"] or custom answers
        tallies: {}, // { "OptionName": count }
    };

    // DOM Elements
    const screens = {
        welcome: document.getElementById('screen-welcome'),
        players: document.getElementById('screen-players'),
        mode: document.getElementById('screen-mode'),
        host: document.getElementById('screen-host'),
        voting: document.getElementById('screen-voting'),
        reveal: document.getElementById('screen-reveal')
    };

    const elements = {
        btnBegin: document.getElementById('btn-begin'),
        btnPlayerSelectors: document.querySelectorAll('.btn-player'),
        inputCustomPlayers: document.getElementById('input-custom-players'),
        btnCustomPlayers: document.getElementById('btn-custom-players'),
        btnModeCards: document.querySelectorAll('.btn-mode-card'),
        questionInput: document.getElementById('question-input'),
        customAnswersContainer: document.getElementById('custom-answers-container'),
        customAnswerInputs: document.querySelectorAll('.custom-option-input'),
        btnStart: document.getElementById('btn-start'),
        votingQuestionHead: document.getElementById('voting-question-head'),
        displayQuestion: document.getElementById('display-question'),
        votingControls: document.getElementById('voting-controls'),
        passControls: document.getElementById('pass-controls'),
        btnNext: document.getElementById('btn-next'),
        btnSeeResult: document.getElementById('btn-see-result'),
        btnFinishEarly: document.getElementById('btn-finish-early'),
        revealBarsContainer: document.getElementById('reveal-bars-container'),
        btnNewQuestion: document.getElementById('btn-new-question'),
        btnRestart: document.getElementById('btn-restart')
    };

    // Helper: Screen Switcher
    function showScreen(screenKey) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[screenKey].classList.add('active');
        if (navigator.vibrate) navigator.vibrate(10);
    }

    // --- Welcome Screen ---
    elements.btnBegin.addEventListener('click', () => {
        showScreen('players');
    });

    // --- Player Selection ---
    elements.btnPlayerSelectors.forEach(btn => {
        btn.addEventListener('click', () => {
            state.totalPlayers = parseInt(btn.dataset.count);
            showScreen('mode');
        });
    });

    elements.btnCustomPlayers.addEventListener('click', () => {
        const val = parseInt(elements.inputCustomPlayers.value);
        if (val > 0) {
            state.totalPlayers = val;
            showScreen('mode');
        }
    });

    // --- Mode Selection ---
    elements.btnModeCards.forEach(btn => {
        btn.addEventListener('click', () => {
            state.mode = btn.dataset.mode;
            if (state.mode === 'custom') {
                elements.customAnswersContainer.classList.remove('hidden');
            } else {
                elements.customAnswersContainer.classList.add('hidden');
            }
            showScreen('host');
        });
    });

    // --- Host Screen Logic ---
    elements.btnStart.addEventListener('click', () => {
        const q = elements.questionInput.value.trim();
        if (!q) return;

        state.question = q;
        state.votesReceived = 0;
        state.tallies = {};

        if (state.mode === 'yesno') {
            state.options = ["YES", "NO"];
        } else {
            // Collect custom options
            state.options = Array.from(elements.customAnswerInputs)
                .map(i => i.value.trim())
                .filter(val => val !== "");

            if (state.options.length < 2) {
                alert("Please enter at least 2 options!");
                return;
            }
        }

        // Initialize tallies
        state.options.forEach(opt => state.tallies[opt] = 0);

        // Prep UI
        elements.votingQuestionHead.textContent = state.question;
        elements.displayQuestion.textContent = state.question;
        elements.questionInput.value = '';

        generateVotingButtons();
        resetVotingView();
        showScreen('voting');
    });

    function generateVotingButtons() {
        elements.votingControls.innerHTML = '';
        const isCustom = state.mode === 'custom';

        if (isCustom) {
            elements.votingControls.classList.add('custom-mode-layout');
        } else {
            elements.votingControls.classList.remove('custom-mode-layout');
        }

        state.options.forEach(option => {
            const btn = document.createElement('button');
            btn.className = 'btn-vote';
            if (!isCustom) {
                btn.classList.add(option === 'YES' ? 'btn-yes' : 'btn-no');
            } else {
                btn.style.background = 'var(--secondary)';
            }
            btn.textContent = option;
            btn.addEventListener('click', () => handleVote(option));
            elements.votingControls.appendChild(btn);
        });
    }

    function resetVotingView() {
        elements.votingControls.classList.remove('hidden');
        elements.displayQuestion.classList.remove('hidden');
        elements.passControls.classList.add('hidden');
        elements.btnNext.classList.remove('hidden');
        elements.btnSeeResult.classList.add('hidden');
    }

    // --- Voting Screen Logic ---
    function handleVote(choice) {
        state.tallies[choice]++;
        state.votesReceived++;

        if (navigator.vibrate) navigator.vibrate(50);

        setTimeout(() => {
            elements.votingControls.classList.add('hidden');
            elements.displayQuestion.classList.add('hidden');
            elements.passControls.classList.remove('hidden');

            if (state.votesReceived >= state.totalPlayers) {
                elements.btnNext.classList.add('hidden');
                elements.btnSeeResult.classList.remove('hidden');
            } else {
                elements.btnNext.classList.remove('hidden');
                elements.btnSeeResult.classList.add('hidden');
            }
        }, 400);
    }

    elements.btnNext.addEventListener('click', () => {
        elements.passControls.classList.add('hidden');
        elements.votingControls.classList.remove('hidden');
        elements.displayQuestion.classList.remove('hidden');
        if (navigator.vibrate) navigator.vibrate(20);
    });

    elements.btnSeeResult.addEventListener('click', () => {
        showScreen('reveal');
        prepareRevealUI();
        startRevealAnimation();
    });

    // --- Audio Controller (Synthesized) ---
    const audio = {
        ctx: null,
        init() {
            if (this.ctx) return;
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        },
        playDrumroll() {
            this.init();
            const duration = 3.0;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            // Simulating a drumroll with noise or low frequency oscillation
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(60, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + duration);

            // Rapid gain oscillation for "roll" effect
            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = 15; // 15Hz roll
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 0.5;
            lfo.connect(lfoGain);
            lfoGain.connect(gain.gain);

            gain.gain.setValueAtTime(0, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.1);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            lfo.start();
            osc.stop(this.ctx.currentTime + duration);
            lfo.stop(this.ctx.currentTime + duration);
        },
        playReveal() {
            this.init();
            const now = this.ctx.currentTime;

            // Major resonant hit
            [110, 220, 330, 440].forEach(freq => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 2);

                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 2);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 2);
            });
        }
    };

    // --- Reveal Screen Logic ---
    function prepareRevealUI() {
        elements.revealBarsContainer.innerHTML = '';
        state.options.forEach((opt, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'bar-wrapper';

            const bar = document.createElement('div');
            bar.className = 'reveal-bar';
            bar.id = `bar-${index}`;
            // Color logic
            if (state.mode === 'yesno') {
                bar.classList.add(opt === 'YES' ? 'bar-yes' : 'bar-no');
            } else {
                const colors = ['#00f2ff', '#0072ff', '#00ffa3', '#ff2b56', '#ffcc00', '#9d00ff'];
                bar.style.background = colors[index % colors.length];
            }
            bar.style.height = '10%'; // Initial

            const label = document.createElement('span');
            label.className = 'bar-label';
            label.textContent = opt;

            const count = document.createElement('span');
            count.className = 'bar-count';
            count.id = `count-${index}`;
            count.textContent = '0';

            wrapper.appendChild(bar);
            wrapper.appendChild(label);
            wrapper.appendChild(count);
            elements.revealBarsContainer.appendChild(wrapper);
        });
    }

    function startRevealAnimation() {
        audio.playDrumroll();
        let duration = 3000;
        let startTime = Date.now();

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;

            if (elapsed < duration) {
                // MULTI-BAR OSCILLATION
                state.options.forEach((_, index) => {
                    const bar = document.getElementById(`bar-${index}`);
                    const count = document.getElementById(`count-${index}`);

                    // Offset each bar significantly for visual chaos
                    const phase = (elapsed / 150) + (index * 1.5);
                    const amplitude = 30;
                    const offset = Math.sin(phase) * amplitude;

                    bar.style.height = (40 + offset) + '%';
                    count.textContent = Math.floor(Math.random() * 10);
                });

                if (progress > 0.8 && navigator.vibrate) {
                    navigator.vibrate([20, 50]);
                }
            } else {
                clearInterval(interval);
                audio.playReveal();
                finalizeReveal();
            }
        }, 50);
    }

    function finalizeReveal() {
        const total = state.votesReceived || 1;

        state.options.forEach((opt, index) => {
            const bar = document.getElementById(`bar-${index}`);
            const count = document.getElementById(`count-${index}`);
            const talliesCount = state.tallies[opt];

            const percent = (talliesCount / total) * 85 + 5;
            bar.style.height = percent + '%';
            count.textContent = talliesCount;

            // Glow for winner(s)
            const maxVal = Math.max(...Object.values(state.tallies));
            if (talliesCount === maxVal && maxVal > 0) {
                bar.style.boxShadow = `0 0 30px ${bar.style.backgroundColor || 'var(--primary)'}`;
                if (navigator.vibrate) navigator.vibrate(50);
            }
        });

        if (navigator.vibrate) navigator.vibrate([100, 50, 200]);
    }

    elements.btnNewQuestion.addEventListener('click', () => {
        showScreen('host');
    });

    elements.btnRestart.addEventListener('click', () => {
        showScreen('players');
    });
});
