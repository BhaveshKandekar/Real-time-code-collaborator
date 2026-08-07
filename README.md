# CodeSync

CodeSync is a real-time collaborative code editor built with Next.js, Socket.IO, MongoDB, Firebase Auth, and Monaco Editor. It lets users create or join coding rooms, collaborate live, chat in-room, and run code through a Piston execution service.

## Architecture

- `pages/`: Next.js Pages Router views and API routes
- `components/`: reusable UI sections and editor controls
- `lib/`: shared utilities and runtime integrations such as Firebase, DB, auth, and socket helpers
- `models/`: Mongoose schemas
- `socket-server/`: standalone Express + Socket.IO realtime server
- `styles/`: global Tailwind CSS styles
- `docs/`: operational setup notes

## Project Structure

```text
collab-editor/
|-- docs/
|-- components/
|-- lib/
|-- models/
|-- pages/
|-- public/
|-- socket-server/
|   `-- src/
|-- styles/
|-- next.config.ts
|-- package.json
`-- tsconfig.json
```

## Environment Variables

Create `.env.local` in the project root with:

```env
MONGODB_URI=
JWT_SECRET=
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
GMAIL_USER=
GMAIL_PASS=
PISTON_URL=http://localhost:2000/api/v2/piston
```

Create `socket-server/.env` with:

```env
MONGODB_URI=
PISTON_URL=http://localhost:2000/api/v2/piston
PORT=3001
```

## Local Development

Install dependencies:

```bash
npm install
cd socket-server && npm install
```

Start the frontend:

```bash
npm run dev
```

Start the realtime server in a second terminal:

```bash
npm run dev:socket
```

The app runs at `http://localhost:3000` and the socket server runs at `http://localhost:3001`.

## Code Execution

Piston setup is documented in [docs/PISTON_SETUP.md](./docs/PISTON_SETUP.md).

## Notes

- The frontend currently uses Google sign-in via Firebase and also includes separate email/password API routes.
- The collaborative room state is managed in memory on the socket server.
- The repository should not commit local env files, build output, or service runtime data.
