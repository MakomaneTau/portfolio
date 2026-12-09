# AIVA

AIVA is a local-first voice-assistant prototype. I’m building a desktop command-line experience for asking questions by voice and returning to saved conversations.

## Voice interaction

The Python CLI sends microphone input to Whisper for transcription, passes the resulting prompt to a FastAPI chat endpoint, and plays the reply using Piper. Users can start a new conversation, list saved conversations or resume one. The CLI restores the active conversation across restarts.

The voice workflow is under development on the `tts-update` branch. The code includes tests for conversation commands and reply playback.

[View the voice CLI](https://github.com/MakomaneTau/AIVA/blob/tts-update/backend/voice_assistant.py){ .md-button .md-button--primary }
[Browse the tests](https://github.com/MakomaneTau/AIVA/tree/tts-update/backend/tests){ .md-button }
