# MelodyStream

A full-stack music streaming web application built with **Node.js**, **Express 5**, **MongoDB (Mongoose)**, and a **React 19 + Vite + Tailwind CSS** frontend. Users can sign up, stream MP3 tracks with queue playback, search the catalog, like songs, and create or manage playlists, while admins can upload songs and view registered users.

---

## Features

### Authentication & Profiles
- User registration and login (`bcrypt` password hashing + 7-day JWT authentication)
- Role-based access control (`user` and `admin`)
- Protected frontend routes with token expiry checks
- Profile viewing and edit

ing (username, email, and avatar image upload)

### Music Streaming & Library
- Browse all tracks and search by title, artist, or album
- HTTP `Range` streaming (`206 Partial Content` / `200`) for MP3 audio
- Sticky bottom audio player with queue auto-advance on track completion
- Like / unlike songs with a built-in **Favourite** playlist view
- Create, view, and delete personal playlists; add or remove songs; view admin-curated playlists

### Admin Panel
- Upload `.mp3` songs with metadata (`title`, `artist`, `album`, `duration`)
- View all registered users (excluding passwords)

---

## Tech Stack

- **Backend**: Node.js, Express 5, Mongoose 8, `jsonwebtoken`, `bcrypt`, Multer, CORS, `dotenv`
- **Frontend**: React 19, Vite 7, React Router DOM 7, Axios, `jwt-decode`, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Database**: MongoDB

---

## Project Structure

```text
melodyStream/
├── config/
│   └── db.js                      # MongoDB connection setup
├── middleware/
│   └── authMiddleware.js          # JWT verification & admin role guard
├── model/
│   ├── user.js                    # User schema & password helpers
│   ├── song.js                    # Song schema
│   └── playlist.js                # Playlist schema
├── routes/
│   ├── authRoutes.js              # Signup, login, profile & avatar update
│   ├── songRoutes.js              # Song listing, search, details & streaming
│   ├── favouriteRoutes.js         # Favourite / unfavourite song routes
│   ├── playlistRoutes.js          # Playlist CRUD & song management
│   └── adminRoutes.js             # Admin song upload & user list
├── uploads/                       # Created automatically for uploaded audio & avatars
│   ├── songs/
│   └── avatars/
├── frontend/                      # React + Vite + Tailwind CSS client
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── authentication/    # Login.jsx, Signup.jsx
│   │   │   └── dashboard/         # Dashboard.jsx, pages/Navbar.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── api.js                     # Axios instance + Bearer token interceptor
│   ├── authContext.jsx            # Auth state & JWT decoding
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── upload.js                      # Multer disk storage & file filter (.mp3, .jpg, .jpeg, .png; 50 MB limit)
├── server.js                      # Express app entrypoint
└── package.json
```

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/arman09k/melodyStream.git
cd melodyStream
```

### 2. Install dependencies

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

### 3. Configure environment variables

Create a `.env` file in the project root (`melodyStream/.env`):
```env
PORT=9000
mongo_url=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

> **Port alignment note:** `server.js` defaults `PORT` to `3000`, while `frontend/api.js` defaults `VITE_API_URL` to `http://localhost:9000`. Either set `PORT=9000` in the root `.env` (as shown above), or create `frontend/.env` with `VITE_API_URL=http://localhost:3000`.

### 4. Run the application

**Start the backend server:**
```bash
npm start
```

**Start the frontend dev server (in a second terminal):**
```bash
cd frontend
npm run dev
```

---

## API Endpoints

All protected endpoints expect an `Authorization: Bearer <token>` header.

### Auth & Profile
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/signup` | Public | Register a new user |
| `POST` | `/login` | Public | Authenticate user and return JWT |
| `GET` | `/profile` | User | Fetch current user profile |
| `PUT` | `/profile/update` | User | Update username, email, and/or `avatar` image |

### Songs & Streaming
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/songs` | User | List all songs |
| `GET` | `/songs/search?query=` | User | Search songs by title, artist, or album |
| `GET` | `/songs/:id` | User | Fetch a single song by ID |
| `GET` | `/songs/stream/:id` | User | Stream MP3 audio (supports `Range` requests) |

### Favourites
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/songs/:id/favourite` | User | Add song to user's favourites |
| `POST` | `/songs/:id/unfavourite` | User | Remove song from user's favourites |

### Playlists
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/playlists/create` | User | Create a new playlist |
| `GET` | `/playlists` | User | List visible playlists (admin playlists + own; all for admins) |
| `GET` | `/playlists/:id` | User | Get playlist details and populated songs |
| `POST` | `/playlists/:playlistId/add/:songId` | Owner | Add a song to a playlist |
| `POST` | `/playlists/:playlistId/remove/:songId` | Owner | Remove a song from a playlist |
| `DELETE` | `/playlists/:playlistId` | Owner | Delete a playlist |

### Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/admin/songs/upload` | Admin | Upload an MP3 (`song` field) with metadata |
| `GET` | `/admin/users` | Admin | List all registered users |

---

## License

ISC (per `package.json`)