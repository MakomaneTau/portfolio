---
title: GlobeTalk
kind: Final-year team project
stack: React, Express, Firebase, Jest
description: An anonymous pen-pal app where a letter takes time to arrive. I worked on reporting, API documentation and server tests.
---

For our final-year project at Wits, we built a way to meet a pen pal and exchange letters online. We deliberately added a wait between sending a letter and receiving it.

[Team repository](https://github.com/usmiso/GlobeTalk){ .primary }

## My part of the project

I worked on the reporting interface, updated server tests and added Swagger documentation. These are three examples of my work in the team repository.

- [Building the reports interface](https://github.com/usmiso/GlobeTalk/commit/e345fbf5b3d243ba4eb0bbcee7afe90f49591a8a)
- [Testing the server and updating reporting](https://github.com/usmiso/GlobeTalk/commit/cc72198ffeca928ef7d639f01fb378ca5ffc9e9b)
- [Documenting the API with OpenAPI and Swagger](https://github.com/usmiso/GlobeTalk/commit/7e1b8f5e3a18e4da76798ad9cd0975f37abd736a)

## Anonymity and moderation

Two pen pals see anonymous profiles. The service still needs to identify an account when someone reports a letter or blocks a match. We used Firebase Authentication for account identity and Firestore for profiles, matches and messages. The public profile carries an anonymous identifier.
