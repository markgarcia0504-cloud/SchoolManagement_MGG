# Deploy School Management with Render and MongoDB Atlas

## Prepare MongoDB Atlas

1. Create an Atlas free cluster.
2. Under **Database Access**, create a database user and save its password somewhere private.
3. Under **Network Access**, add `0.0.0.0/0` so Render can connect. Use a strong database password and do not share the connection string publicly.
4. Select **Connect → Drivers**, choose Node.js, and copy the connection string. Replace the password placeholder with the database user's password (URL-encode special characters). Include a database name, for example `school_management`, before any query string: `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/school_management?retryWrites=true&w=majority`.

## Put the project on GitHub

Render needs a Git repository or a container image; this project is configured for a GitHub repository.

1. Create a new GitHub repository. Do not upload `.env` or any credentials.
2. From this `SchoolManagement` folder, initialize Git, commit the project, and push it to the repository. The `.gitignore` excludes `.env` and `node_modules`.

## Create the Render service

1. In Render, choose **New → Web Service**, connect GitHub, and select the repository.
2. Set **Root Directory** to `SchoolManagement` if the repository contains this folder within a larger project; leave it blank if this folder itself is the repository root.
3. Choose **Node**. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add environment variable `MONGO_URI` with the Atlas connection string. Do not set `PORT`; Render supplies it.
5. Create the Web Service and wait for the deploy to finish. Open its `onrender.com` URL.

## Verify

The web page is served at the service URL. API routes are under `/api/students` and `/api/teachers`. For example, `GET https://YOUR-SERVICE.onrender.com/api/students` should return JSON after Atlas is connected.

Keep `.env` local. If its value was ever committed or shared, rotate the Atlas database password and replace the Render `MONGO_URI` value.
