# 29 Card Game - Player App

React 18 + Vite (JavaScript), Redux Toolkit, React Router, Axios, socket.io-client, SCSS, Font Awesome, react-toastify.

## Install & run
```
cp .env.example .env     # copy .env.example .env on Windows
npm install
npm run dev              # http://localhost:5173
npm run build
npm test
```
Backend must run at `VITE_API_URL` (default http://localhost:4000/api) with sockets at `VITE_SOCKET_URL`.
Demo flow: register -> Home -> Play Now / Create Private Room -> lobby -> ready -> game.
Dev OTP is `123456` when the backend is not in production.

## Structure
- `src/api` axios instance (token + single-flight refresh) and REST modules
- `src/socket` socket client + event-to-Redux wiring (reconnect -> `requestState`)
- `src/features/*` Redux slices
- `src/components/game` table, cards, bidding, trump, scoreboard, chat...
- `src/pages` route pages
- `src/utils` card helpers

Only your own cards are rendered face-up; other seats show card backs with counts.
"# 29-card-game-player" 
