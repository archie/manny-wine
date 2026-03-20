# Manny Wine

A personal wine collection manager with AI-powered label scanning. Point your camera at a bottle and Claude Vision will identify the wine and add it to your collection.

## Features

- Scan wine labels using your camera or by uploading a photo
- AI extracts name, vintage, region, grape variety, tasting notes, food pairings, and beginner tips
- Browse and manage your collection
- Add personal notes and ratings

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- An [Anthropic API key](https://console.anthropic.com/)

## Setup

**1. Clone the repo**

```bash
git clone https://github.com/archie/manny-wine.git
cd manny-wine
```

**2. Install dependencies**

```bash
npm run install:all
```

**3. Set up environment variables**

```bash
cp .env.example .env
```

Open `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=your_api_key_here
```

## Running locally

```bash
npm run dev
```

This starts both the backend (port 3001) and the Vite dev server concurrently. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Production build

```bash
npm run build
npm start
```

The Express server will serve the built client at [http://localhost:3001](http://localhost:3001).
