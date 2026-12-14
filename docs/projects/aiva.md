---
title: AIVA
kind: Local AI assistant
stack: Python, FastAPI, Ollama, SQLite
description: A voice assistant that runs on my laptop, remembers conversations and asks before it changes files.
---

I wanted to pick up a conversation the next day without starting over. I also wanted to know exactly when the assistant was about to do something on my computer. Those two requirements shaped AIVA’s first Windows beta.

[Get v0.1.0-beta.1](https://github.com/MakomaneTau/AIVA/releases/tag/v0.1.0-beta.1){ .primary }
[Setup guide](https://makomanetau.github.io/AIVA/setup.html)
[Source code](https://github.com/MakomaneTau/AIVA)

## Getting a voice turn right

In an early version I had five seconds to say what I wanted. If I finished early, I had to wait. When I tried listening during playback, the microphone picked up AIVA’s own reply.

With push-to-talk, I press Enter and speak. The recorder keeps a short buffer so it catches the start of a sentence, then stops after about 800 milliseconds of silence. It closes the microphone before playback. On Windows I can press Esc to stop the reply.

## From microphone to reply

1. **Faster Whisper** transcribes my recording locally.
2. **FastAPI** receives the transcript at `/api/chat/stream` and streams events from the conversation service as Ollama generates the reply.
3. **SQLite** stores the conversation and saved memories. I can start a new chat or return to an earlier one.
4. **Piper** reads the finished response aloud. For actions such as changing a workspace file, the CLI asks for approval first.

## One bug I kept coming back to

I asked AIVA for my last two prompts. It gave me one of my questions and one of its own answers. For this kind of request, AIVA can query the stored messages by role and order. I can test exactly which messages should come back.

[Recall tests](https://github.com/MakomaneTau/AIVA/blob/main/backend/tests/test_recall.py) · [Approval tests](https://github.com/MakomaneTau/AIVA/blob/main/backend/tests/conversation_tools_e2e/test_approval_workflows.py)

## What I’ve tested

On 13 December 2026, a Windows development build passed 253 tests with live Ollama enabled. That run exercised the local model and chat endpoints. Microphone and speaker behaviour, console interruption and spoken approvals still need hands-on testing on Windows.

[Testing notes and environments](https://github.com/MakomaneTau/AIVA/blob/main/documentation/content/testing.md)
