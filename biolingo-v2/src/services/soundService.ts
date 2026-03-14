class SoundService {
  private successSound: HTMLAudioElement;
  private clickSound: HTMLAudioElement;
  private errorSound: HTMLAudioElement;
  private enabled: boolean = true;

  constructor() {
    this.successSound = new Audio("https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3");
    this.clickSound = new Audio("https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3");
    this.errorSound = new Audio("https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3");
    
    // Preload
    this.successSound.load();
    this.clickSound.load();
    this.errorSound.load();
  }

  playSuccess() {
    if (!this.enabled) return;
    this.successSound.currentTime = 0;
    this.successSound.play().catch(() => {});
  }

  playClick() {
    if (!this.enabled) return;
    this.clickSound.currentTime = 0;
    this.clickSound.play().catch(() => {});
  }

  playError() {
    if (!this.enabled) return;
    this.errorSound.currentTime = 0;
    this.errorSound.play().catch(() => {});
  }

  toggle(enabled: boolean) {
    this.enabled = enabled;
  }
}

export const soundService = new SoundService();
