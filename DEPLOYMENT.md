# Deployment Guide: GitHub & Railway

This document outlines the step-by-step process to deploy your PrepIQ monorepo (containing both `backend` and `frontend`) to Railway using GitHub.

## 1. Commit and Push to GitHub
Your repository has been initialized locally and a comprehensive `.gitignore` is in place. Follow these steps to push your code:

1. Open your terminal in the root `prepiq` directory.
2. Add all files to staging:
   ```bash
   git add .
   ```
3. Commit the changes:
   ```bash
   git commit -m "Initial commit: Ready for production deployment"
   ```
4. Create a new repository on [GitHub](https://github.com/new) (do NOT initialize it with a README or .gitignore, leave it completely empty).
5. Link your local repository to GitHub and push (replace `<YOUR_USERNAME>` and `<REPO_NAME>` with your actual details):
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
   git branch -M main
   git push -u origin main
   ```

## 2. Deploy to Railway

Railway natively supports monorepos. You will create **three** services within a single Railway Project: a Database, a Backend, and a Frontend.

### Step 2.1: Create Project & Database
1. Go to your [Railway Dashboard](https://railway.app/dashboard).
2. Click **New Project** -> **Provision PostgreSQL** (Wait, you explicitly requested to keep **MySQL**, so click **Provision MySQL** instead).
3. Wait for the MySQL database to finish provisioning. Railway will automatically generate credentials for it.

### Step 2.2: Deploy the Backend
1. In the same Railway Project, click **New** -> **GitHub Repo** and select your newly pushed repository.
2. **Crucial Step:** As soon as it starts deploying, it might fail because it tries to build the root directory. Click on the newly created service.
3. Go to **Settings** -> **Build**.
4. Set the **Root Directory** to `/backend`.
5. Under **Environment**, click **Add Variable** and map the following:
   - `SPRING_DATASOURCE_URL` = `jdbc:mysql://${MYSQLHOST}:${MYSQLPORT}/${MYSQLDATABASE}` (Click the "Reference" icon 🔗 to link to your MySQL variables).
   - `SPRING_DATASOURCE_USERNAME` = `${MYSQLUSER}`
   - `SPRING_DATASOURCE_PASSWORD` = `${MYSQLPASSWORD}`
   - `JWT_SECRET` = `<generate-a-secure-random-string>`
   - `PORT` = `8080`
6. Go to **Settings** -> **Networking** and click **Generate Domain** (e.g., `prepiq-backend.up.railway.app`).
7. Save changes. The backend will automatically rebuild and successfully deploy.

### Step 2.3: Deploy the Frontend
1. Back in your Railway Project, click **New** -> **GitHub Repo** and select your repository again.
2. Click on this second service.
3. Go to **Settings** -> **Build**.
4. Set the **Root Directory** to `/frontend`.
5. Under **Environment**, click **Add Variable**:
   - `VITE_API_BASE_URL` = `https://<YOUR_BACKEND_DOMAIN>` (e.g., `https://prepiq-backend.up.railway.app`).
6. Go to **Settings** -> **Networking** and click **Generate Domain** (e.g., `prepiq-frontend.up.railway.app`).
7. Save changes. The frontend will rebuild and deploy.

### Step 2.4: Finalize CORS Configuration
1. Go back to your **Backend Service** -> **Environment**.
2. Add a new variable:
   - `CORS_ALLOWED_ORIGINS` = `https://<YOUR_FRONTEND_DOMAIN>` (e.g., `https://prepiq-frontend.up.railway.app`).
3. This will trigger a final restart of the backend.

**Your deployment is now fully live!** You can visit your frontend domain to log in and use the application.
