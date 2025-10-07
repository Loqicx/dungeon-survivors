class SoundManager {
    constructor() {
        // Audio files to load - use relative paths for production compatibility
        this.toLoad = {
            bgm: './sounds/bgm_loop.ogg',
            enemyDie: './sounds/enemy_die.wav',
            shot: './sounds/shot.mp3',
        };

        // Keep all the audio objects
        this.sounds = {};
        this.isEnabled = true;
        this.masterVolume = 0.5;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.3;
        this.userHasInteracted = false;
        this.bgmStartPending = false;

        // Load all audio files
        this.loadSounds();

        // Setup user interaction detection
        this.setupUserInteractionDetection();
    }

    loadSounds() {
        Object.keys(this.toLoad).forEach((key) => {
            const audio = new Audio();
            audio.src = this.toLoad[key];
            audio.preload = 'auto';

            // Set default properties
            if (key === 'bgm') {
                // Use native loop for simplicity and better browser optimization
                audio.loop = true;
                audio.volume = this.musicVolume * this.masterVolume;
                // Better buffering for seamless loops
                audio.preload = 'auto';

                // Force loading and buffering
                audio.load();

                // Additional loop optimization
                audio.addEventListener('loadeddata', () => {
                    // Ensure the audio is properly buffered
                    audio.currentTime = 0;
                });
            } else {
                audio.volume = this.sfxVolume * this.masterVolume;
            }

            this.sounds[key] = {
                audio: audio,
                isLoaded: false,
                isPlaying: false,
            };

            // Mark as loaded when ready
            audio.addEventListener('canplaythrough', () => {
                this.sounds[key].isLoaded = true;
            });

            // Handle errors
            audio.addEventListener('error', (e) => {
                console.warn(`Failed to load sound: ${key}`, e);
            });
        });
    }

    setupUserInteractionDetection() {
        const enableAudio = () => {
            this.userHasInteracted = true;

            // Start BGM if it was requested before user interaction
            if (this.bgmStartPending) {
                this.startBGM();
                this.bgmStartPending = false;
            }

            // Remove event listeners after first interaction
            document.removeEventListener('click', enableAudio);
            document.removeEventListener('keydown', enableAudio);
        };

        document.addEventListener('click', enableAudio);
        document.addEventListener('keydown', enableAudio);
    }

    // Play a sound effect
    play(soundKey, volume = 1.0) {
        if (!this.isEnabled || !this.sounds[soundKey] || !this.sounds[soundKey].isLoaded) {
            if (soundKey === 'bgm' && !this.userHasInteracted) {
                this.bgmStartPending = true;
            }
            return;
        }

        const sound = this.sounds[soundKey];

        // For sound effects, create a clone to allow overlapping
        if (soundKey !== 'bgm') {
            const audioClone = sound.audio.cloneNode();
            audioClone.volume = this.sfxVolume * this.masterVolume * volume;
            audioClone.play().catch((e) => console.warn('Sound play failed:', e));
        } else {
            // For background music, use the original
            if (!sound.isPlaying) {
                sound.audio.volume = this.musicVolume * this.masterVolume * volume;
                sound.audio
                    .play()
                    .then(() => {
                        sound.isPlaying = true;
                    })
                    .catch((e) => {
                        if (!this.userHasInteracted) {
                            this.bgmStartPending = true;
                        }
                    });
            }
        }
    }

    // Stop a sound
    stop(soundKey) {
        if (!this.sounds[soundKey]) return;

        const sound = this.sounds[soundKey];
        sound.audio.pause();
        sound.audio.currentTime = 0;
        sound.isPlaying = false;
    }

    // Start background music
    startBGM() {
        if (!this.userHasInteracted) {
            this.bgmStartPending = true;
            return;
        }

        this.play('bgm');
    }

    // Stop background music
    stopBGM() {
        this.stop('bgm');
    }

    // Mute/unmute all sounds
    toggleMute() {
        this.isEnabled = !this.isEnabled;

        if (!this.isEnabled) {
            // Pause all currently playing sounds
            Object.keys(this.sounds).forEach((key) => {
                this.sounds[key].audio.pause();
            });
        } else {
            // Resume background music if it was playing
            if (this.sounds.bgm && this.sounds.bgm.isPlaying) {
                this.sounds.bgm.audio.play().catch((e) => console.warn('BGM resume failed:', e));
            }
        }
    }

    // Set master volume (0.0 - 1.0)
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        this.updateAllVolumes();
    }

    // Set music volume (0.0 - 1.0)
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.sounds.bgm) {
            this.sounds.bgm.audio.volume = this.musicVolume * this.masterVolume;
        }
    }

    // Set sound effects volume (0.0 - 1.0)
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        // Note: Individual SFX volume will be applied on next play
    }

    // Update all volumes
    updateAllVolumes() {
        Object.keys(this.sounds).forEach((key) => {
            const sound = this.sounds[key];
            if (key === 'bgm') {
                sound.audio.volume = this.musicVolume * this.masterVolume;
            } else {
                sound.audio.volume = this.sfxVolume * this.masterVolume;
            }
        });
    }

    // Get loading status
    isAllLoaded() {
        return Object.values(this.sounds).every((sound) => sound.isLoaded);
    }
}

export const soundManager = new SoundManager();
