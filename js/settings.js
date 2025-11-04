// Configurações do Pomodoro
class SettingsManager {
    constructor() {
        this.settings = {
            focusTime: 25,
            shortBreak: 5,
            longBreak: 15,
            cycles: 4
        };
        this.loadSettings();
    }

    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('pomodoroSettings');
            if (savedSettings) {
                this.settings = JSON.parse(savedSettings);
                this.updateSettingsForm();
            }
        } catch (error) {
            console.warn('Erro ao carregar configurações:', error);
        }
    }

    saveSettings() {
        try {
            this.settings.focusTime = Math.max(1, Math.min(60, parseInt(document.getElementById('focus-time').value) || 25));
            this.settings.shortBreak = Math.max(1, Math.min(30, parseInt(document.getElementById('short-break').value) || 5));
            this.settings.longBreak = Math.max(1, Math.min(60, parseInt(document.getElementById('long-break').value) || 15));
            this.settings.cycles = Math.max(1, Math.min(10, parseInt(document.getElementById('cycles').value) || 4));
            
            localStorage.setItem('pomodoroSettings', JSON.stringify(this.settings));
            return this.settings;
        } catch (error) {
            console.warn('Erro ao salvar configurações:', error);
            return this.settings;
        }
    }

    updateSettingsForm() {
        document.getElementById('focus-time').value = this.settings.focusTime;
        document.getElementById('short-break').value = this.settings.shortBreak;
        document.getElementById('long-break').value = this.settings.longBreak;
        document.getElementById('cycles').value = this.settings.cycles;
    }

    getSettings() {
        return this.settings;
    }

    // Método para resetar para configurações padrão
    resetToDefaults() {
        this.settings = {
            focusTime: 25,
            shortBreak: 5,
            longBreak: 15,
            cycles: 4
        };
        this.updateSettingsForm();
        localStorage.setItem('pomodoroSettings', JSON.stringify(this.settings));
        return this.settings;
    }
}

// Inicializar gerenciador de configurações
const settingsManager = new SettingsManager();