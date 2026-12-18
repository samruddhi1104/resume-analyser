# AI Resume Analyser

## Run the server
    cd server
    npm install
    cp .env.example .env    # add JWT_SECRET
    npm run dev

Needs Node 22+ and MongoDB (local or Atlas).

## Routes
- POST /api/auth/register  { name, email, password }
- POST /api/auth/login     { email, password }
- POST /api/auth/logout
- GET  /api/auth/me

## Deployment note
The cookie uses SameSite=Lax. Serve the API under the frontend's domain
(for example a Vercel rewrite of /api/* to Render).
