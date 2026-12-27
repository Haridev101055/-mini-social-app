# Mini Social Post Application

**Live app:** [https://mini-social-app-pearl.vercel.app/](https://mini-social-app-pearl.vercel.app/)
A TaskPlanet-inspired social feed: React (Vite) + MUI, Node + Express, MongoDB Atlas, Cloudinary.

## Features
- Email/password signup and login (bcrypt + JWT)
- Public feed; posts with text, image or both
- Optimistic likes and comments with rollback; delete your own posts and comments
- Cursor pagination with infinite scroll and a "Load more" fallback
- Profile page, dark mode, mobile bottom navigation, skeletons and empty states
- Exactly two collections: `users` and `posts` (likes and comments are embedded)

## Local setup
Needs Node 20.19+ (or 22.12+), a MongoDB Atlas URI and a free Cloudinary account (for images).

    cd backend && cp .env.example .env && npm install && npm run dev
    cd frontend && cp .env.example .env && npm install && npm run dev

## Environment variables
| App | Variable | Meaning |
|---|---|---|
| backend | PORT | API port (Render sets it) |
| backend | NODE_ENV | `production` on Render |
| backend | MONGO_URI | Atlas connection string |
| backend | JWT_SECRET | Long random string |
| backend | JWT_EXPIRES_IN | Token life, e.g. `7d` |
| backend | CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET | Image hosting |
| backend | CLIENT_URL | Allowed frontend origin(s), comma separated |
| frontend | VITE_API_URL | Backend URL ending in `/api` |

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | no | `{username,email,password}` → `{token,user}` |
| POST | /api/auth/login | no | `{email,password}` → `{token,user}` |
| GET | /api/auth/me | yes | Current user |
| GET | /api/posts?cursor=&limit=&author= | no | Feed page → `{posts,nextCursor,hasMore}` |
| POST | /api/posts | yes | Multipart `text`, `image` (at least one) |
| POST | /api/posts/:id/like | yes | Toggle like |
| POST | /api/posts/:id/comments | yes | `{text}` |
| DELETE | /api/posts/:id | owner | Delete post |
| DELETE | /api/posts/:id/comments/:commentId | owner | Delete comment |
| GET | /api/health | no | Health check |

## Deployment
1. **Atlas:** create an M0 cluster and database user, allow `0.0.0.0/0`, copy the URI (add a database name such as `/social`).
2. **Render:** new Web Service, root `backend`, build `npm install`, start `npm start`, add the backend variables.
3. **Vercel:** import the repo, root `frontend`, preset Vite, set `VITE_API_URL`.
4. Set `CLIENT_URL` on Render to the Vercel URL and redeploy.

Render's free service sleeps when idle, so the first request can be slow. Open the site shortly before a demo.

## Screenshots
_Add feed, create post and mobile screenshots here._
