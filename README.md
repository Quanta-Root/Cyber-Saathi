# Cyber Saathi Scam Sense

Build a modern, mobile-friendly application called CyberSaathi, a voice-first AI cyber safety companion for ordinary people in India.

The goal is to help people identify potential online scams and understand how to protect themselves without needing technical knowledge.

Build one complete, functional user journey:

Create a welcoming home screen with the CyberSaathi name, a short introduction, and a large microphone button labelled "Ask CyberSaathi".

Allow users to describe suspicious messages or situations using their voice. Use browser-supported speech recognition where available, with a text input fallback.

Convert speech into text and analyse the user's description for potential scams, including fake bank messages, KYC fraud, OTP theft, UPI scams, phishing, and impersonation.

Display a clear risk level: Low, Medium, or High.

Explain the suspicious signs in simple language and highlight potentially dangerous phrases.

Provide practical next steps to help the user stay safe.

Read the response aloud using text-to-speech where supported.

Allow users to analyse another situation easily.

Support English, Hindi, and Hinglish where possible.

Use AI for analysis if available, with a rule-based fallback. Never pretend a real security or threat-intelligence check happened if it did not. Make it clear that risk assessments are not guarantees.

Design the interface to feel friendly and trustworthy, using deep navy blue, teal accents, and amber or red warning indicators. Keep the interface clean, accessible, and responsive.

Do not continuously record audio. Request microphone permission only when needed. Never ask for OTPs, passwords, UPI PINs, or banking credentials.

Prioritise a genuinely working end-to-end experience over additional features or decorative animations. This is a hackathon prototype, not a full commercial product.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bcdf42ed-d232-4828-9dc4-88e0481fab1b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
