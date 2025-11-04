// Gerenciador do Temporizador
class TimerManager {
    constructor() {
        this.temporizador = null;
        this.tempoTotalEmSegundos = 0;
        this.tempoTotalDoCiclo = 0;
        this.estaRodando = false;
        this.emPausa = false;
        this.cicloAtual = 0;
        
        // Elementos DOM
        this.minutosEl = document.getElementById('minutos');
        this.segundosEl = document.getElementById('segundos');
        this.statusEl = document.getElementById('status');
        this.cycleCountEl = document.getElementById('cycle-count');
        this.nextSessionEl = document.getElementById('next-session');
        this.progressRing = document.querySelector('.progress-ring-circle');
        
        this.settings = settingsManager.getSettings();
        this.inicializarProgressRing();
    }

    inicializarProgressRing() {
        if (this.progressRing) {
            const raio = 150;
            const circunferencia = 2 * Math.PI * raio;
            this.progressRing.style.strokeDasharray = `${circunferencia}`;
            this.progressRing.style.strokeDashoffset = '0';
        }
    }

    atualizarSettings(settings) {
        this.settings = settings;
    }

    atualizarRelogio() {
        if (this.tempoTotalEmSegundos <= 0) {
            this.pararTemporizador();
            this.tocarAlarme();
            
            if (this.emPausa) {
                this.iniciarFoco();
            } else {
                this.iniciarPausa();
            }
            return;
        }
        
        this.tempoTotalEmSegundos--;
        this.atualizarDisplay();
        this.atualizarProgressRing();
        
        // Efeito visual no timer a cada segundo
        if (this.tempoTotalEmSegundos % 60 === 0) {
            this.pulsarTimer();
        }
    }

    atualizarDisplay() {
        const min = Math.floor(this.tempoTotalEmSegundos / 60);
        const seg = this.tempoTotalEmSegundos % 60;
        
        this.minutosEl.textContent = String(min).padStart(2, '0');
        this.segundosEl.textContent = String(seg).padStart(2, '0');
    }

    atualizarProgressRing() {
        if (!this.progressRing) return;
        
        const raio = 150;
        const circunferencia = 2 * Math.PI * raio;
        const progresso = 1 - (this.tempoTotalEmSegundos / this.tempoTotalDoCiclo);
        const offset = circunferencia - (progresso * circunferencia);
        
        this.progressRing.style.strokeDashoffset = offset;
        
        // Atualizar cor baseada no modo
        const ringContainer = document.querySelector('.progress-ring-container');
        if (this.emPausa) {
            this.progressRing.style.stroke = 'var(--secondary-color)';
            ringContainer.classList.add('progress-ring-break');
        } else {
            this.progressRing.style.stroke = 'var(--primary-color)';
            ringContainer.classList.remove('progress-ring-break');
        }
    }

    pulsarTimer() {
        const timer = document.getElementById('timer');
        timer.style.transform = 'scale(1.05)';
        timer.style.transition = 'transform 0.2s ease';
        
        setTimeout(() => {
            timer.style.transform = 'scale(1)';
        }, 200);
    }

    iniciarTemporizador() {
        if (this.estaRodando) return;
        
        this.temporizador = setInterval(() => this.atualizarRelogio(), 1000);
        this.estaRodando = true;
        
        const status = this.emPausa ? "Hora da Pausa! 🎉" : "Hora de Focar! 💪";
        this.statusEl.textContent = status;
        this.statusEl.style.color = this.emPausa ? 'var(--secondary-color)' : 'var(--primary-color)';
        
        // Notificação do navegador (se permitido)
        this.notificarUsuario(status);
    }

    pararTemporizador() {
        if (!this.estaRodando) return;
        
        clearInterval(this.temporizador);
        this.estaRodando = false;
        
        const status = this.emPausa ? "Pausa Interrompida ⏸️" : "Foco Interrompido ⏸️";
        this.statusEl.textContent = status;
        this.statusEl.style.color = 'var(--text-light)';
    }

    toggleTemporizador() {
        if (this.estaRodando) {
            this.pararTemporizador();
            return "Continuar";
        } else {
            this.iniciarTemporizador();
            return "Pausar";
        }
    }

    resetarTemporizador() {
        this.pararTemporizador();
        this.emPausa = false;
        this.cicloAtual = 0;
        this.tempoTotalEmSegundos = this.settings.focusTime * 60;
        this.tempoTotalDoCiclo = this.tempoTotalEmSegundos;
        
        this.atualizarDisplay();
        this.statusEl.textContent = "Pressione 'Iniciar' para começar seu foco! 🚀";
        this.statusEl.style.color = 'var(--text-light)';
        this.cycleCountEl.textContent = `Ciclo: ${this.cicloAtual}/${this.settings.cycles}`;
        this.nextSessionEl.textContent = "Próximo: Pausa Curta";
        
        document.body.className = "";
        this.atualizarProgressRing();
        
        // Resetar efeitos visuais
        const timer = document.getElementById('timer');
        timer.style.transform = 'scale(1)';
    }

    iniciarFoco() {
        this.emPausa = false;
        this.tempoTotalEmSegundos = this.settings.focusTime * 60;
        this.tempoTotalDoCiclo = this.tempoTotalEmSegundos;
        this.statusEl.textContent = "Hora de Focar! 💪";
        this.statusEl.style.color = 'var(--primary-color)';
        document.body.className = "focus-mode";
        
        this.iniciarTemporizador();
    }

    iniciarPausa() {
        this.emPausa = true;
        this.cicloAtual++;
        
        const isLongBreak = this.cicloAtual % this.settings.cycles === 0;
        
        if (isLongBreak) {
            this.tempoTotalEmSegundos = this.settings.longBreak * 60;
            this.statusEl.textContent = "Hora da Pausa Longa! 🌴";
            this.nextSessionEl.textContent = "Próximo: Foco";
        } else {
            this.tempoTotalEmSegundos = this.settings.shortBreak * 60;
            this.statusEl.textContent = "Hora da Pausa Curta! ☕";
            this.nextSessionEl.textContent = `Próximo: Foco (${this.cicloAtual + 1}/${this.settings.cycles})`;
        }
        
        this.tempoTotalDoCiclo = this.tempoTotalEmSegundos;
        document.body.className = "break-mode";
        this.cycleCountEl.textContent = `Ciclo: ${this.cicloAtual}/${this.settings.cycles}`;
        
        this.iniciarTemporizador();
    }

    tocarAlarme() {
        // Usando Web Audio API para som de alarme
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Som mais agradável
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
            gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.5);
            
            // Efeito visual
            this.pulsarTimer();
        } catch (error) {
            console.log('🔔 Alarme sonoro:', 'Tempo acabou!');
        }
    }

    notificarUsuario(mensagem) {
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Pomodoro Pro", {
                body: mensagem,
                icon: "/favicon.ico"
            });
        }
    }

    isRunning() {
        return this.estaRodando;
    }

    isBreak() {
        return this.emPausa;
    }

    getCurrentCycle() {
        return this.cicloAtual;
    }

    getTimeRemaining() {
        return {
            minutes: Math.floor(this.tempoTotalEmSegundos / 60),
            seconds: this.tempoTotalEmSegundos % 60
        };
    }
}

// Inicializar gerenciador do temporizador
const timerManager = new TimerManager();