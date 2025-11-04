// Aplicação Principal do Pomodoro
class PomodoroApp {
    constructor() {
        this.timerManager = timerManager;
        this.settingsManager = settingsManager;

        // Elementos DOM
        this.startStopBtn = document.getElementById('start-stop');
        this.resetBtn = document.getElementById('reset');
        this.settingsBtn = document.getElementById('settings');
        this.saveSettingsBtn = document.getElementById('save-settings');
        this.settingsPanel = document.getElementById('settings-panel');

        this.inicializarEventListeners();
        this.inicializarProgressRing();
    }

    inicializarEventListeners() {
        // Botão Iniciar/Pausar
        this.startStopBtn.addEventListener('click', () => {
            this.handleStartStop();
        });

        // Botão Resetar
        this.resetBtn.addEventListener('click', () => {
            this.handleReset();
        });

        // Botão Configurações
        this.settingsBtn.addEventListener('click', () => {
            this.toggleSettingsPanel();
        });

        // Botão Salvar Configurações
        this.saveSettingsBtn.addEventListener('click', () => {
            this.salvarConfiguracoes();
        });

        // Teclas de atalho
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    inicializarProgressRing() {
        // Inicializar o círculo de progresso com valor padrão
        const progressRing = document.querySelector('.progress-ring-circle');
        if (progressRing) {
            const raio = 150;
            const circunferencia = 2 * Math.PI * raio;
            progressRing.style.strokeDasharray = `${circunferencia}`;
            progressRing.style.strokeDashoffset = '0';
        }
    }

    handleStartStop() {
        const buttonText = this.timerManager.toggleTemporizador();
        this.startStopBtn.textContent = buttonText;

        // Efeito visual no botão
        this.startStopBtn.classList.add('pulse');
        setTimeout(() => {
            this.startStopBtn.classList.remove('pulse');
        }, 300);
    }

    handleReset() {
        this.timerManager.resetarTemporizador();
        this.startStopBtn.textContent = "Iniciar";

        // Efeito visual de reset
        this.resetBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.resetBtn.style.transform = 'scale(1)';
        }, 150);
    }

    toggleSettingsPanel() {
        const isVisible = this.settingsPanel.classList.toggle('visible');

        if (isVisible) {
            this.settingsManager.updateSettingsForm();
            this.settingsPanel.classList.add('active');
            setTimeout(() => this.settingsPanel.classList.add('show'), 10);
        } else {
            this.settingsPanel.classList.remove('show');
            setTimeout(() => this.settingsPanel.classList.remove('active'), 300);
        }

        // Efeito no botão de configurações (sem quebrar o layout)
        this.settingsBtn.classList.toggle('rotated', isVisible);
    }

    salvarConfiguracoes() {
        const newSettings = this.settingsManager.saveSettings();
        this.timerManager.atualizarSettings(newSettings);
        this.timerManager.resetarTemporizador();
        this.startStopBtn.textContent = "Iniciar";

        // Efeito visual de confirmação
        this.saveSettingsBtn.textContent = '✓ Salvo!';
        this.saveSettingsBtn.style.background = 'linear-gradient(135deg, #4caf50, #80e27e)';

        setTimeout(() => {
            this.saveSettingsBtn.textContent = 'Salvar Configurações';
            this.saveSettingsBtn.style.background = 'linear-gradient(135deg, var(--primary-color), var(--primary-light))';
            this.toggleSettingsPanel();
        }, 1000);
    }

    handleKeyboardShortcuts(e) {
        // Espaço: Iniciar/Pausar
        if (e.code === 'Space') {
            e.preventDefault();
            this.handleStartStop();
        }

        // R: Resetar
        if (e.code === 'KeyR' && !e.ctrlKey) {
            e.preventDefault();
            this.handleReset();
        }

        // S: Configurações
        if (e.code === 'KeyS' && !e.ctrlKey) {
            e.preventDefault();
            this.toggleSettingsPanel();
        }

        // Escape: Fechar configurações
        if (e.code === 'Escape' && this.settingsPanel.classList.contains('visible')) {
            this.toggleSettingsPanel();
        }
    }

    // Método para atualizar a interface baseada no estado
    atualizarInterface(estado) {
        const container = document.getElementById('pomodoro-container');

        switch (estado) {
            case 'foco':
                container.style.borderLeft = '5px solid var(--primary-color)';
                break;
            case 'pausa':
                container.style.borderLeft = '5px solid var(--secondary-color)';
                break;
            default:
                container.style.borderLeft = '5px solid transparent';
        }
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    const app = new PomodoroApp();

    // Adicionar informações de atalhos de teclado
    console.log('🎯 Atalhos de Teclado Disponíveis:');
    console.log('📍 Espaço: Iniciar/Pausar');
    console.log('📍 R: Resetar');
    console.log('📍 S: Configurações');
    console.log('📍 ESC: Fechar Configurações');

    // Efeito de inicialização
    const container = document.getElementById('pomodoro-container');
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';

    setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
        container.style.transition = 'all 0.8s ease';
    }, 100);
});

// Service Worker para funcionalidade offline (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
