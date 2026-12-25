// Test of the speech synthesis of ioBroker.voice as a web component (@iobroker/web-components), e.g. in the instance
// settings. The text goes with sendTo through the connection of the host (admin) and the browser plays the answer. The
// voice and the steps come from the settings of the element: admin gives the values of the form, also unsaved ones.
// Plain JS without a build, like voice-live.js.

const ADAPTER = 'voice';
/** Longest text of one message, see MAX_TEXT_LENGTH of the adapter */
const MAX_TEXT = 1000;
/** A long text on a slow host, with loading the model first */
const CALL_TIMEOUT = 180000;

const TEXTS = {
    en: {
        text: 'Text',
        language: 'Language',
        speak: 'Speak',
        stop: 'Stop',
        voice: 'Voice: {voice}',
        steps: '{steps} steps',
        defaultVoice: 'default voice',
        unsaved: 'the values above, also if not saved yet',
        computing: 'Computing the speech… {seconds} s',
        measured:
            'Computed in {ms} s for {audio} s of speech · factor {rtf} (below 1 = faster than speaking) · {rate} kHz',
        blocked: 'The browser did not start the playback. Press play.',
        error: 'Error: {message}',
        noAnswer: 'The instance does not answer.',
        noConnection: 'No connection to ioBroker.',
        editMode: 'The test works outside of the editor.',
        noAudio: 'The answer contains no audio.',
    },
    de: {
        text: 'Text',
        language: 'Sprache',
        speak: 'Vorlesen',
        stop: 'Stopp',
        voice: 'Stimme: {voice}',
        steps: '{steps} Schritte',
        defaultVoice: 'Standardstimme',
        unsaved: 'die Werte von oben, auch ungespeichert',
        computing: 'Sprache wird berechnet… {seconds} s',
        measured:
            'Berechnet in {ms} s für {audio} s Sprache · Faktor {rtf} (unter 1 = schneller als gesprochen) · {rate} kHz',
        blocked: 'Der Browser hat die Wiedergabe nicht gestartet. Bitte auf Abspielen klicken.',
        error: 'Fehler: {message}',
        noAnswer: 'Die Instanz antwortet nicht.',
        noConnection: 'Keine Verbindung zu ioBroker.',
        editMode: 'Der Test funktioniert außerhalb des Editors.',
        noAudio: 'Die Antwort enthält kein Audio.',
    },
    ru: {
        text: 'Текст',
        language: 'Язык',
        speak: 'Озвучить',
        stop: 'Стоп',
        voice: 'Голос: {voice}',
        steps: 'шагов: {steps}',
        defaultVoice: 'голос по умолчанию',
        unsaved: 'значения сверху, в том числе несохранённые',
        computing: 'Речь вычисляется… {seconds} с',
        measured:
            'Вычислено за {ms} с, длина речи {audio} с · коэффициент {rtf} (меньше 1 = быстрее, чем речь) · {rate} кГц',
        blocked: 'Браузер не начал воспроизведение. Нажмите кнопку воспроизведения.',
        error: 'Ошибка: {message}',
        noAnswer: 'Экземпляр не отвечает.',
        noConnection: 'Нет соединения с ioBroker.',
        editMode: 'Тест работает вне редактора.',
        noAudio: 'В ответе нет звука.',
    },
};

/** Languages of Supertonic 3, see SUPERTONIC_LANGUAGES of the adapter */
const LANGUAGES = 'en ko ja ar bg cs da de el es et fi fr hi hr hu id it lt lv nl pl pt ro ru sk sl sv tr uk vi'.split(
    ' ',
);

/** An example per language; in the other languages the user writes the text */
const EXAMPLES = {
    en: 'The light in the kitchen is on. It is seven degrees outside, and it will rain until half past two.',
    de: 'Das Licht in der Küche ist an. Draußen sind es sieben Grad, und es regnet bis halb drei.',
    ru: 'Свет на кухне включён. На улице плюс семь градусов, дождь до половины третьего.',
    uk: 'Світло на кухні увімкнено. Надворі сім градусів тепла, дощ до пів на третю.',
    fr: 'La lumière de la cuisine est allumée. Il fait sept degrés dehors.',
    it: 'La luce in cucina è accesa. Fuori ci sono sette gradi.',
    es: 'La luz de la cocina está encendida. Fuera hace siete grados.',
    pt: 'A luz da cozinha está acesa. Lá fora estão sete graus.',
    nl: 'Het licht in de keuken is aan. Buiten is het zeven graden.',
    pl: 'Światło w kuchni jest włączone. Na zewnątrz jest siedem stopni.',
};

/** The fields of the theme of the host and their CSS variables */
const THEME_VARIABLES = {
    primary: '--iob-primary',
    primaryContrast: '--iob-primary-contrast',
    secondary: '--iob-secondary',
    paper: '--iob-paper',
    text: '--iob-text',
    textSecondary: '--iob-text-secondary',
    divider: '--iob-divider',
    error: '--iob-error',
    warning: '--iob-warning',
    fontFamily: '--iob-font-family',
    fontSize: '--iob-font-size',
    borderRadius: '--iob-border-radius',
};

const STYLE = `
:host { display: block; width: 100%; height: 100%; color: var(--iob-text, inherit); font-family: var(--iob-font-family, inherit); font-size: var(--iob-font-size, inherit); }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
.wrap { display: flex; flex-direction: column; gap: 8px; height: 100%; min-height: 0; }
.bar { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
button { font: inherit; font-weight: 500; padding: 6px 16px; border: 1px solid var(--iob-primary, #3399cc); border-radius: var(--iob-border-radius, 4px); background: var(--iob-primary, #3399cc); color: var(--iob-primary-contrast, #fff); cursor: pointer; }
button.secondary { background: transparent; color: var(--iob-primary, #3399cc); }
button:disabled { opacity: .45; cursor: default; }
button:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid var(--iob-secondary, #164477); outline-offset: 2px; }
label { font-size: .85em; color: var(--iob-text-secondary, inherit); }
select, textarea { font: inherit; color: inherit; border: 1px solid var(--iob-divider, rgba(128, 128, 128, .4)); border-radius: var(--iob-border-radius, 4px); background: var(--iob-paper, transparent); }
select { padding: 5px 8px; }
option { color: var(--iob-text, inherit); background: var(--iob-paper, inherit); }
textarea { width: 100%; flex: 1 1 0; min-height: 60px; resize: none; padding: 8px 10px; line-height: 1.5; }
audio { height: 36px; flex: 1 1 220px; max-width: 420px; }
.note { font-size: .85em; min-height: 1.4em; color: var(--iob-text-secondary, inherit); }
.note.error { color: var(--iob-error, #d32f2f); }
.note.warning { color: var(--iob-warning, #ed6c02); }
`;

const TEMPLATE = `
<div class="wrap">
  <div id="voice" class="note"></div>
  <textarea id="text" maxlength="${MAX_TEXT}"></textarea>
  <div class="bar">
    <span id="language-box"><label id="language-label" for="language"></label> <select id="language"></select></span>
    <button id="speak"></button>
    <button id="stop" class="secondary" disabled></button>
    <audio id="audio" controls hidden></audio>
  </div>
  <div id="status" class="note" role="status"></div>
</div>
`;

class VoiceTts extends HTMLElement {
    #socket = null;
    #settings = {};
    #theme = null;
    #editMode = false;
    /** The user wrote a text of their own: no example replaces it */
    #edited = false;
    /** The language chosen by the user, '' = the one of the system */
    #language = '';
    /** Number of the running request, 0 = none; an answer to an older one is dropped */
    #running = 0;
    #requests = 0;
    #timer = null;
    #url = '';

    constructor() {
        super();
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${STYLE}</style>${TEMPLATE}`;
        this.$ = id => root.getElementById(id);
        this.$('speak').onclick = () => void this.#speak();
        this.$('stop').onclick = () => this.#stop();
        this.$('text').oninput = () => {
            this.#edited = true;
            this.#update();
        };
        this.$('language').onchange = () => {
            this.#language = this.$('language').value;
            this.#update();
        };
        const audio = this.$('audio');
        audio.onplay = audio.onpause = audio.onended = () => this.#update();
        // properties the host set before this class was defined
        for (const name of ['socket', 'settings', 'theme', 'editMode', 'dialogs', 'value']) {
            if (Object.prototype.hasOwnProperty.call(this, name)) {
                const value = this[name];
                delete this[name];
                this[name] = value;
            }
        }
    }

    get socket() {
        return this.#socket;
    }
    set socket(socket) {
        this.#socket = socket || null;
        this.#applyTexts();
    }

    get settings() {
        return this.#settings;
    }
    set settings(settings) {
        this.#settings = settings && typeof settings === 'object' ? settings : {};
        this.#update();
    }

    get theme() {
        return this.#theme;
    }
    set theme(theme) {
        this.#theme = theme;
        if (theme && typeof theme === 'object') {
            for (const [field, name] of Object.entries(THEME_VARIABLES)) {
                const value = theme[field];
                if (value === undefined || value === null || value === '') {
                    this.style.removeProperty(name);
                } else {
                    this.style.setProperty(name, typeof value === 'number' ? `${value}px` : String(value));
                }
            }
        }
        const type = typeof theme === 'string' ? theme : theme?.type;
        this.style.colorScheme = type === 'dark' ? 'dark' : type === 'light' ? 'light' : '';
    }

    get editMode() {
        return this.#editMode;
    }
    set editMode(editMode) {
        this.#editMode = !!editMode;
        this.#update();
    }

    // `dialogs` and `value` of the contract are not used

    connectedCallback() {
        this.#applyTexts();
    }

    disconnectedCallback() {
        // no speech from a tab that is not shown any more
        this.#stop();
    }

    get #systemLanguage() {
        const lang = this.#socket?.systemLang || document.documentElement.lang || navigator.language || 'en';
        return lang.slice(0, 2).toLowerCase();
    }

    #t(id, values = {}) {
        const texts = TEXTS[this.#systemLanguage] || TEXTS.en;
        return texts[id].replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
    }

    /** A setting; a pattern that the host did not fill counts as empty */
    #setting(name) {
        const value = String(this.#settings?.[name] ?? '').trim();
        return value === 'undefined' || value === 'null' || value.includes('${') ? '' : value;
    }

    get #voice() {
        return this.#setting('voice');
    }

    /** Only a Piper voice has a language of its own, e.g. `de_DE-thorsten-low`; '' for Supertonic and uploads */
    get #voiceLanguage() {
        return /^([a-z]{2})_[A-Z]{2}-/.exec(this.#voice)?.[1] || '';
    }

    get #spokenLanguage() {
        const system = LANGUAGES.includes(this.#systemLanguage) ? this.#systemLanguage : 'en';
        return this.#voiceLanguage || this.#language || system;
    }

    #applyTexts() {
        for (const id of ['speak', 'stop']) {
            this.$(id).textContent = this.#t(id);
        }
        this.$('language-label').textContent = this.#t('language');
        this.$('text').setAttribute('aria-label', this.#t('text'));
        this.$('text').placeholder = `${this.#t('text')}…`;
        let names;
        try {
            names = new Intl.DisplayNames([this.#systemLanguage], { type: 'language' });
        } catch {
            // the codes only
        }
        const options = LANGUAGES.map(code => ({ code, name: names?.of(code) || code }));
        options.sort((a, b) => a.name.localeCompare(b.name));
        this.$('language').replaceChildren(...options.map(({ code, name }) => new Option(name, code)));
        this.#update();
    }

    #update() {
        const language = this.#spokenLanguage;
        const supertonic = !this.#voice || this.#voice.startsWith('supertonic:');
        const steps = supertonic ? this.#setting('steps') : '';
        this.$('voice').textContent =
            `${this.#t('voice', { voice: this.#voice || this.#t('defaultVoice') })}` +
            `${steps ? `, ${this.#t('steps', { steps })}` : ''} (${this.#t('unsaved')})`;
        this.$('language').value = language;
        this.$('language-box').hidden = !supertonic;
        const text = this.$('text');
        const example = EXAMPLES[language] || '';
        if (!this.#edited && text.value !== example) {
            text.value = example;
        }
        const audio = this.$('audio');
        this.$('speak').disabled = !!this.#running || this.#editMode || !this.#socket || !text.value.trim();
        this.$('stop').disabled = !this.#running && (!this.#url || audio.paused);
        if (this.#editMode) {
            this.#say(this.#t('editMode'), 'warning');
        }
    }

    #say(text, type = '') {
        this.$('status').textContent = text;
        this.$('status').className = `note ${type}`;
    }

    /** The instance of the settings, else the one whose settings are open */
    get #instance() {
        const setting = this.#setting('instance').replace(/^system\.adapter\./, '');
        if (new RegExp(`^${ADAPTER}\\.\\d+$`).test(setting)) {
            return setting;
        }
        const match = new RegExp(`system\\.adapter\\.${ADAPTER}\\.(\\d+)`).exec(decodeURIComponent(location.href));
        return `${ADAPTER}.${match ? match[1] : 0}`;
    }

    /** sendTo to the instance, with a timeout: the connection of the host has none */
    #call(message) {
        if (!this.#socket) {
            return Promise.reject(new Error(this.#t('noConnection')));
        }
        let timer;
        return Promise.race([
            this.#socket.sendTo(this.#instance, 'synthesize', message),
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error(this.#t('noAnswer'))), CALL_TIMEOUT);
            }),
        ]).finally(() => clearTimeout(timer));
    }

    async #speak() {
        const text = this.$('text').value.trim();
        if (!text || this.#running) {
            return;
        }
        this.#release();
        const request = ++this.#requests;
        this.#running = request;
        const started = performance.now();
        const seconds = () => (performance.now() - started) / 1000;
        const tick = () => this.#say(this.#t('computing', { seconds: seconds().toFixed(0) }));
        tick();
        this.#timer = setInterval(tick, 500);
        this.#update();
        const voice = this.#voice;
        const steps = Number(this.#setting('steps'));
        let failure;
        let answer;
        try {
            answer = await this.#call({
                text,
                language: this.#spokenLanguage,
                ...(voice ? { voice } : {}),
                ...(steps && (!voice || voice.startsWith('supertonic:')) ? { steps } : {}),
            });
            if (answer?.error) {
                throw new Error(typeof answer.error === 'string' ? answer.error : JSON.stringify(answer.error));
            }
            if (typeof answer?.audio !== 'string' || !answer.audio) {
                throw new Error(this.#t('noAudio'));
            }
        } catch (error) {
            failure = error;
        }
        if (this.#running !== request) {
            // stopped meanwhile
            return;
        }
        const took = seconds();
        this.#idle();
        if (failure) {
            this.#say(this.#t('error', { message: failure?.message || String(failure) }), 'error');
            this.#update();
            return;
        }
        const audio = this.$('audio');
        const bytes = Uint8Array.from(atob(answer.audio), char => char.charCodeAt(0));
        this.#url = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
        audio.src = this.#url;
        audio.hidden = false;
        const length = Number(answer.durationMs) / 1000;
        const measured = this.#t('measured', {
            ms: took.toFixed(1),
            audio: length.toFixed(1),
            rtf: (took / length).toFixed(2),
            rate: Number(answer.sampleRate) / 1000,
        });
        this.#say(measured);
        try {
            await audio.play();
        } catch (error) {
            // pausing it at once ends play() with an AbortError: that was the user
            if (error?.name !== 'AbortError' && this.#requests === request) {
                this.#say(`${measured} · ${this.#t('blocked')}`, 'warning');
            }
        }
        this.#update();
    }

    #idle() {
        clearInterval(this.#timer);
        this.#running = 0;
    }

    /** Stops the playback, or drops the answer that is still being computed */
    #stop() {
        if (this.#running) {
            this.#idle();
            this.#say('');
        }
        this.$('audio').pause();
        this.#update();
    }

    /** Forgets the audio of the last text */
    #release() {
        const audio = this.$('audio');
        audio.pause();
        audio.removeAttribute('src');
        audio.hidden = true;
        if (this.#url) {
            URL.revokeObjectURL(this.#url);
            this.#url = '';
        }
    }
}

if (!customElements.get('voice-tts')) {
    customElements.define('voice-tts', VoiceTts);
}
