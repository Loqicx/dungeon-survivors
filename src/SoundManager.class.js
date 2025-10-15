/**
 * Sound management system for audio playback and volume control
 */
class SoundManager {
    /**
     * Creates a sound manager instance
     */
    constructor() {
        this._initializeAudioConfig();
        this._initializeVolumeSettings();
        this._initializeUserInteractionState();
        this._loadAllSounds();
        this._setupUserInteractionDetection();
    }

    /**
     * Initializes audio file configuration
     * @private
     */
    _initializeAudioConfig() {
        this.toLoad = {
            bgm: './sounds/bgm_loop.ogg',
            enemyDie: './sounds/enemy_die.wav',
            shot: './sounds/shot.mp3',
        };
        this.sounds = {};
    }

    /**
     * Initializes volume and playback settings
     * @private
     */
    _initializeVolumeSettings() {
        this.isEnabled = true;
        this.masterVolume = 0.5;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.3;
    }

    /**
     * Initializes user interaction tracking state
     * @private
     */
    _initializeUserInteractionState() {
        this.userHasInteracted = false;
        this.bgmStartPending = false;
    }

    /**
     * Loads all sound files
     * @private
     */
    _loadAllSounds() {
        Object.keys(this.toLoad).forEach((key) => {
            this._loadSingleSound(key);
        });
    }

    /**
     * Loads a single sound file
     * @param {string} key - Sound identifier key
     * @private
     */
    _loadSingleSound(key) {
        const audio = this._createAudioElement(key);
        this._configureAudioProperties(audio, key);
        this._setupAudioEventListeners(audio, key);

        this.sounds[key] = {
            audio: audio,
            isLoaded: false,
            isPlaying: false,
        };
    }

    /**
     * Creates audio element for sound
     * @param {string} key - Sound identifier key
     * @returns {HTMLAudioElement} Audio element
     * @private
     */
    _createAudioElement(key) {
        const audio = new Audio();
        audio.src = this.toLoad[key];
        audio.preload = 'auto';
        return audio;
    }

    /**
     * Configures audio properties based on sound type
     * @param {HTMLAudioElement} audio - Audio element
     * @param {string} key - Sound identifier key
     * @private
     */
    _configureAudioProperties(audio, key) {
        if (key === 'bgm') {
            this._configureBGMProperties(audio);
        } else {
            this._configureSFXProperties(audio);
        }
    }

    /**
     * Configures background music properties
     * @param {HTMLAudioElement} audio - Audio element
     * @private
     */
    _configureBGMProperties(audio) {
        audio.loop = true;
        audio.volume = this.musicVolume * this.masterVolume;
        audio.load();

        audio.addEventListener('loadeddata', () => {
            audio.currentTime = 0;
        });
    }

    /**
     * Configures sound effect properties
     * @param {HTMLAudioElement} audio - Audio element
     * @private
     */
    _configureSFXProperties(audio) {
        audio.volume = this.sfxVolume * this.masterVolume;
    }

    /**
     * Sets up event listeners for audio element
     * @param {HTMLAudioElement} audio - Audio element
     * @param {string} key - Sound identifier key
     * @private
     */
    _setupAudioEventListeners(audio, key) {
        audio.addEventListener('canplaythrough', () => {
            this.sounds[key].isLoaded = true;
        });

        audio.addEventListener('error', (e) => {
            console.warn(`Failed to load sound: ${key}`, e);
        });
    }

    /**
     * Sets up user interaction detection for audio playback
     * @private
     */
    _setupUserInteractionDetection() {
        const enableAudio = () => {
            this._handleFirstUserInteraction();
        };

        document.addEventListener('click', enableAudio);
        document.addEventListener('keydown', enableAudio);
    }

    /**
     * Handles the first user interaction to enable audio
     * @private
     */
    _handleFirstUserInteraction() {
        this.userHasInteracted = true;

        if (this.bgmStartPending) {
            this.startBGM();
            this.bgmStartPending = false;
        }

        this._removeInteractionListeners();
    }

    /**
     * Removes interaction event listeners after first interaction
     * @private
     */
    _removeInteractionListeners() {
        const enableAudio = () => this._handleFirstUserInteraction();
        document.removeEventListener('click', enableAudio);
        document.removeEventListener('keydown', enableAudio);
    }

    /**
     * Plays a sound by key
     * @param {string} soundKey - Sound identifier
     * @param {number} [volume=1.0] - Volume multiplier (0.0 - 1.0)
     */
    play(soundKey, volume = 1.0) {
        if (!this._canPlaySound(soundKey)) {
            this._handlePlaybackFailure(soundKey);
            return;
        }

        const sound = this.sounds[soundKey];

        if (soundKey !== 'bgm') {
            this._playSoundEffect(sound, volume);
        } else {
            this._playBackgroundMusic(sound, volume);
        }
    }

    /**
     * Checks if sound can be played
     * @param {string} soundKey - Sound identifier
     * @returns {boolean} True if sound can be played
     * @private
     */
    _canPlaySound(soundKey) {
        return this.isEnabled && this.sounds[soundKey] && this.sounds[soundKey].isLoaded;
    }

    /**
     * Handles playback failure scenarios
     * @param {string} soundKey - Sound identifier
     * @private
     */
    _handlePlaybackFailure(soundKey) {
        if (soundKey === 'bgm' && !this.userHasInteracted) {
            this.bgmStartPending = true;
        }
    }

    /**
     * Plays a sound effect with cloning for overlap
     * @param {Object} sound - Sound object
     * @param {number} volume - Volume multiplier
     * @private
     */
    _playSoundEffect(sound, volume) {
        const audioClone = sound.audio.cloneNode();
        audioClone.volume = this.sfxVolume * this.masterVolume * volume;
        audioClone.play().catch((e) => console.warn('Sound play failed:', e));
    }

    /**
     * Plays background music
     * @param {Object} sound - Sound object
     * @param {number} volume - Volume multiplier
     * @private
     */
    _playBackgroundMusic(sound, volume) {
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

    /**
     * Stops a sound by key
     * @param {string} soundKey - Sound identifier
     */
    stop(soundKey) {
        if (!this.sounds[soundKey]) return;

        const sound = this.sounds[soundKey];
        sound.audio.pause();
        sound.audio.currentTime = 0;
        sound.isPlaying = false;
    }

    /**
     * Starts background music
     */
    startBGM() {
        if (!this.userHasInteracted) {
            this.bgmStartPending = true;
            return;
        }

        this.play('bgm');
    }

    /**
     * Stops background music
     */
    stopBGM() {
        this.stop('bgm');
    }

    /**
     * Toggles mute state for all sounds
     */
    toggleMute() {
        this.isEnabled = !this.isEnabled;

        if (!this.isEnabled) {
            this._pauseAllSounds();
        } else {
            this._resumeBackgroundMusic();
        }
    }

    /**
     * Pauses all currently playing sounds
     * @private
     */
    _pauseAllSounds() {
        Object.keys(this.sounds).forEach((key) => {
            this.sounds[key].audio.pause();
        });
    }

    /**
     * Resumes background music if it was playing
     * @private
     */
    _resumeBackgroundMusic() {
        if (this.sounds.bgm && this.sounds.bgm.isPlaying) {
            this.sounds.bgm.audio.play().catch((e) => console.warn('BGM resume failed:', e));
        }
    }

    /**
     * Sets master volume for all sounds
     * @param {number} volume - Volume level (0.0 - 1.0)
     */
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        this.updateAllVolumes();
    }

    /**
     * Sets music volume
     * @param {number} volume - Volume level (0.0 - 1.0)
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.sounds.bgm) {
            this.sounds.bgm.audio.volume = this.musicVolume * this.masterVolume;
        }
    }

    /**
     * Sets sound effects volume
     * @param {number} volume - Volume level (0.0 - 1.0)
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Updates all sound volumes based on current settings
     */
    updateAllVolumes() {
        Object.keys(this.sounds).forEach((key) => {
            this._updateSoundVolume(key);
        });
    }

    /**
     * Updates volume for a specific sound
     * @param {string} key - Sound identifier
     * @private
     */
    _updateSoundVolume(key) {
        const sound = this.sounds[key];
        if (key === 'bgm') {
            sound.audio.volume = this.musicVolume * this.masterVolume;
        } else {
            sound.audio.volume = this.sfxVolume * this.masterVolume;
        }
    }

    /**
     * Checks if all sounds are loaded
     * @returns {boolean} True if all sounds are loaded
     */
    isAllLoaded() {
        return Object.values(this.sounds).every((sound) => sound.isLoaded);
    }
}

export const soundManager = new SoundManager();
