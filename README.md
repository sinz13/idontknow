Rock Paper Scissors game with:
- Next.js (App Router)
- Node.js API routes (inside Next.js)
- MongoDB
- JWT auth (Sign up / Login / Logout)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Update `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/rps_game
JWT_SECRET=replace_with_a_long_random_secret_key
```

3. Run MongoDB locally (or use MongoDB Atlas URI in `MONGODB_URI`).

4. Start development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## API routes

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/game/play`

`/api/game/play` requires authentication and updates user stats in MongoDB.
