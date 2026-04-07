# MERN Renault Backend (CS310)

Backend za React frontend (Renault klon). Ispunjava zahteve iz projektnog zadatka:
- ✅ **Validacija** na backendu (Joi)
- ✅ **JWT autentifikacija** (hash lozinke u bazi preko bcrypt)
- ✅ **Paginacija i sortiranje** (`page`, `limit`, `sort` query params)
- ✅ **RBAC autorizacija** (uloge: `user`, `admin`)
- ✅ **Posebna funkcionalnost**: rezervacije test vožnji (bookings) + favoriti
- ✅ **Eksterna biblioteka**: `joi` (i još nekoliko: `helmet`, `rate-limit`)

## Pokretanje

1. Napravite `.env` po uzoru na `.env.example`.
2. Pokrenite MongoDB (lokalno ili Atlas).
3. Instalacija paketa i seed:
   ```bash
   npm i
   npm run seed
   npm run dev
   ```

API je na `http://localhost:4000`.

## Endpoints (skraćeno)

### Auth
- `POST /api/auth/register` – { name, email, password }
- `POST /api/auth/login` – { email, password }
- `GET /api/auth/me` – Bearer token

### Cars
- `GET /api/cars?sort=-createdAt&page=1&limit=10&minPrice=0&maxPrice=20000&q=clio`
- `GET /api/cars/:id`
- `POST /api/cars` (admin)
- `PUT /api/cars/:id` (admin)
- `DELETE /api/cars/:id` (admin)

### Ads
- `GET /api/ads?status=active&q=megane`
- `GET /api/ads/:id`
- `POST /api/ads` (user/admin)
- `PUT /api/ads/:id` (owner/admin)
- `DELETE /api/ads/:id` (owner/admin)

### Bookings (posebna funkcionalnost)
- `POST /api/bookings` (user/admin) – { carId, scheduledAt, note }
- `GET /api/bookings/me` (user/admin)
- `GET /api/bookings` (admin)
- `PATCH /api/bookings/:id/status` (admin) – { status }

### Favorites
- `GET /api/favorites` (user/admin)
- `POST /api/favorites` (user/admin) – { carId }
- `DELETE /api/favorites/:id` (user/admin)

### Users (admin)
- `GET /api/users`
- `GET /api/users/activities` – pregled aktivnosti

## Povezivanje sa React frontendom

- Setujte `CORS_ORIGIN` u `.env` na URL frontenda (npr. `http://localhost:3000`).
- Auth: čuvajte JWT u memory/httponly cookie ili localStorage (zavisno od pristupa).
- Za listanje tabela koristite `page`, `limit`, `sort` za server-side paginaciju.

## Napomene

- Šifre su hešovane, tokeni traju 7 dana.
- Validacija ulaza preko Joi i centralizovani error handler.
- Za slanje slika možete proširiti upload preko `multer` i foldera `uploads/`.
