# Older changes
## 0.1.8 (2026-11-17)

- (@GermanBluefox) Fixed the findings of the repository checker: responsive sizes in the admin, missing translations, Dependabot auto-merge workflow and old news entries (#7)
- (@GermanBluefox) `common.webComponents` carries the short form of the wake word manifest (tag, name, icon, size), so that VIS-2, Aura and other hosts can list the widget before the adapter is installed; the build writes it with `iob-web-components sync-io-package`

## 0.1.7 (2026-11-16)

- (@GermanBluefox) **Renamed from ai-parakeet to voice.** A new instance takes over the settings, the downloaded model, the Piper files and the uploads of `ai-parakeet.<n>` with the same number, see [Moving from ai-parakeet](#moving-from-ai-parakeet)

## 0.1.6 (2026-11-16)

- (@GermanBluefox) The wake word widget can send recognized text to ioBroker.assistant (`ask`) as an alternative to smart-text2command
- (@GermanBluefox) Removed the npm workspace, so the release script works again

## 0.1.5 (2026-11-16)

- A "wakeword" widget has been added as a web component capable of communicating with "smart-text2command." It is designed to be extensible for communication with the assistant adapter or other adapters.
- An ioBroker "wakeword" function with improved detection performance has been integrated.
- A chat display has been added.
- Speech synthesis for audio output via the browser has been implemented.
- An option to select the voice used for speech synthesis has been added.
- "Piper TTS" has been integrated on the server side; audio data can be requested using the "sendTo" command.
- Speech synthesis options (browser/server) have been added for clients that do not support native speech synthesis.
- (GermanBluefox) Removed the prepublishOnly script and added CHANGELOG_OLD.md and the dependabot automerge workflow (#5)

## 0.1.4 (2026-11-09)

- (@GermanBluefox) Timers of the libraries are cleared when the adapter stops. Fixed the findings of the repository checker

## 0.1.3 (2026-11-05)

- (@GermanBluefox) Updated packages

## 0.1.2 (2026-11-05)

- (@GermanBluefox) Published via npm trusted publishing

## 0.1.1 (2026-11-05)

- (oweitman) Initial release: local speech recognition with NVIDIA Parakeet TDT 0.6B v3, OpenAI-compatible API, sendTo, live test of the microphone in the instance settings, test page with live streaming, correction dictionary, download of a static ffmpeg for MP3, OGG, M4A and WebM
