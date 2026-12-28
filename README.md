# OpusByte Website and CMS

This repository contains the OpusByte public website, the CMS admin application, and its Express API.

## Repository layout

```text
frontend/   Existing public React + Vite site
admin/      React + Vite CMS dashboard
backend/    Express API, MongoDB models, authentication, and Cloudinary signing
```

The public website keeps its existing React layout and interactions. Hero, services, projects, team, and testimonials are read from published CMS records through the API.

## Run locally

Requires Node.js 20 or newer, npm, and a reachable MongoDB database. Cloudinary credentials are needed to upload images.

### 1. Install dependencies

From the repository root:

```sh
npm install
```

### 2. Configure the environment

Create or update the root `.env` file. It is ignored by Git. Set these values:

```dotenv
NODE_ENV=development
PORT=4000
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=at-least-32-random-characters
ADMIN_URL=http://localhost:5174
PUBLIC_URL=http://localhost:5173
VITE_API_URL=
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
ADMIN_EMAIL=your-admin-email
ADMIN_PASSWORD=a-unique-password-at-least-12-characters
```

Keep the Cloudinary API secret and MongoDB connection string only in `.env` or your hosting provider’s secret settings. Do not add them to frontend variables or commit `.env`.

### Contact form with Web3Forms

The proposal form in the website footer sends submissions to Web3Forms and displays a success or error message on the page.

1. Create an access key at [web3forms.com](https://web3forms.com/) using the email address where you want to receive inquiries, then complete any email verification Web3Forms requests.
2. Add the key to the root `.env` file:

   ```dotenv
   VITE_WEB3FORMS_ACCESS_KEY=your-web3forms-access-key
   ```

3. Restart the frontend dev server after editing `.env`. For production, add the same variable to the frontend hosting provider’s build environment and rebuild/redeploy the site.
4. Submit a test inquiry and confirm that it arrives at the email address linked to your Web3Forms key. The sender's email is included as the reply-to address.

The `VITE_` prefix means the access key is included in the public frontend bundle. Web3Forms access keys are intended for client-side use; do not put private server credentials in this variable.

### 3. Create the admin account

Run this once for a new database, or when you intentionally want to reset the admin password to the value in `.env`:

```sh
npm run create-admin --workspace backend
```

The command connects to MongoDB and creates or updates the account for `ADMIN_EMAIL`.

### 4. Start the backend

In terminal 1, from the repository root:

```sh
npm run dev:backend
```

The API runs at `http://localhost:4000`. Check `http://localhost:4000/api/health`; a ready database should report `connected`.

### 5. Start the admin app

In terminal 2:

```sh
npm run dev:admin
```

Open `http://localhost:5174` and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The admin Vite server proxies `/api` requests to the backend on port 4000.

### 6. Start the public website

In terminal 3, if you also want to work on the public site:

```sh
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`. Local Vite requests proxy `/api` to the backend on port 4000. The Render Blueprint configures `VITE_API_URL` for production; for a manual static-site setup, set it to the public API origin.

## Common commands

| Command | Purpose |
|---|---|
| `npm run dev:backend` | Start the Express API in watch mode |
| `npm run dev:admin` | Start the CMS dashboard |
| `npm run dev` | Start the public website |
| `npm run build` | Build both React apps and check backend JavaScript syntax |
| `npm start` | Start the backend in production mode |
| `npm run create-admin --workspace backend` | Create or update the admin account from `.env` |

## Troubleshooting

- **API reports `database: disconnected` or CMS requests return 503:** check `MONGODB_URI`, Atlas network access, and database user permissions, then restart the backend.
- **Sign-in says authentication is not configured:** set `JWT_SECRET` to at least 32 characters and restart the backend.
- **Image upload says it is not configured:** check the three Cloudinary variables, then restart the backend.
- **Admin page cannot reach the API:** make sure the backend is running on port 4000 and `ADMIN_URL` is `http://localhost:5174`.
- **Admin sign-in fails:** rerun the create-admin command only if you intend to set the database account password to the current `ADMIN_PASSWORD` value in `.env`.

## CMS features

- Cookie-based administrator login, logout, and password changes.
- Admin-only CRUD, publishing status, ordering, and search for hero, services, projects, team, and testimonials.
- Public content reads return published records only.
- Signed Cloudinary uploads organized under `opusbyte/<section>`.
- The API serves `admin/dist` in production and exposes a health check at `/api/health`.

## Render deployment

Deploy these as two separate Render services. Leave **Root Directory** empty for both services so Render runs the commands from this repository's npm-workspace root.

### 1. Admin portal and API Web Service

In Render, choose **New > Web Service**, connect this GitHub repository, and use:

| Render field | Value |
|---|---|
| Runtime | Node |
| Build Command | `npm ci --include=dev && npm run build:admin` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Instance plan | Free for initial setup, or a paid plan for an always-on production API |

Add these environment variables:

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | A unique random value with at least 32 characters |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Render supplies `PORT`. Leave `ADMIN_URL` unset for the initial `onrender.com` deployment; the backend uses Render's `RENDER_EXTERNAL_URL` automatically. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are only needed by the admin bootstrap command, not by the running web service. `PUBLIC_URL` is not required because public reads have their own read-only CORS handling.

After the service deploys, copy its URL, such as `https://opusbyte-admin-api.onrender.com`. The admin portal is served from this same URL. Check its health at `/api/health`.

### Keep a free Render web service awake with UptimeRobot

The backend already exposes the public `GET /api/health` endpoint. In UptimeRobot, add an **HTTP(s)** monitor with these settings:

| Setting | Value |
|---|---|
| Friendly name | `OpusByte Render API` |
| URL | `https://<your-render-web-service>.onrender.com/api/health` |
| Monitoring interval | `5 minutes` (UptimeRobot Free) |
| Alert contacts | Your preferred email or app notification |

Replace the example host with the Web Service URL shown in Render. Leave the monitor enabled. UptimeRobot's free 5-minute checks arrive before Render's 15-minute idle timeout, so the requests keep the service warm. Render says a sleeping free service can take about a minute to start after a request.

**Usage note:** a service kept awake around the clock uses about 720 hours in a 30-day month. Render currently includes 750 free instance hours per workspace, shared across its free web services, so this monitor can use nearly all of that monthly allowance.

### 2. Public Static Site

In Render, choose **New > Static Site**, connect the same repository, and use:

| Render field | Value |
|---|---|
| Build Command | `npm ci --include=dev && npm run build:public` |
| Publish Directory | `frontend/dist` |

Add these environment variables to the Static Site:

| Key | Value |
|---|---|
| `VITE_API_URL` | The Web Service URL copied above, with no trailing slash |
| `VITE_WEB3FORMS_ACCESS_KEY` | The access key created in Web3Forms for the inbox that should receive contact form submissions |

Vite embeds both values into the public site during its build. After adding or changing either value, trigger a new Static Site deploy so the generated frontend bundle includes it. The Web3Forms key is intended for browser-side use and will be visible in the built frontend.

If the Atlas database does not already contain the admin account, run `npm run create-admin --workspace backend` from your computer. The root `.env` must point to the same Atlas database and contain `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Skip this if that account already exists in the target database.

Render's free web service plan spins down after 15 minutes without requests and takes time to wake up. Use a paid plan if the public API needs to stay available without cold starts.

### Custom domains

Add the public domain to the Static Site and the admin domain to the Web Service in Render. Set the Web Service's `ADMIN_URL` to the exact admin HTTPS origin without a trailing slash. If the Web Service uses a custom API domain, update `VITE_API_URL` on the Static Site and redeploy it. The public domain does not need an allowlist entry because the public API returns published content only and never accepts writes. This deployment setup does not change the local `.env`, Vite ports, or `npm run dev*` commands.

## Environment variables

See `.env.example` for the full list. `MONGODB_URI` and `JWT_SECRET` are required in production. Cloudinary values are required for image uploads. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are used by the administrator bootstrap command and are not needed by the running web service after the account is created.
