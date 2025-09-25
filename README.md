# Place Finder (LLM Maps)

A modern Next.js app to find places using natural language, with speech-to-text and geolocation support.

## Features

- **Conversational Place Search**: Chat with the bot to find places (e.g., "Coffee shops near Central Park").
- **Speech-to-Text**: Use your microphone to speak your query and search automatically.
- **Geolocation**: Automatically uses your current location to improve search results.
- **Google Maps Integration**: See results with embedded maps.
- **Retro UI**: Styled with a pixel-art inspired look using the Press Start 2P font.

## Getting Started

First, install dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

- Type or speak your place query in the chat.
- Click the microphone button to use speech-to-text.
- Results will appear with maps and addresses.

## Configuration

- Set your Google Maps API key in your environment as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

## Tech Stack

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [react-speech-recognition](https://www.npmjs.com/package/react-speech-recognition)
- [Google Maps Embed API](https://developers.google.com/maps/documentation/embed)

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [react-speech-recognition](https://www.npmjs.com/package/react-speech-recognition)
- [Google Maps Embed API](https://developers.google.com/maps/documentation/embed)

## Deploy

Deploy easily on [Vercel](https://vercel.com/) or your preferred platform.
