# Campus Lost & Found

## Run locally

Install Node.js LTS, open a terminal in this folder, then run:

```bash
npm install
npm start
```

Create a private `.env` file in this folder containing `MONGODB_URI=...`, then open http://localhost:3000. Never upload `.env` or paste its value into chat.

## Publish free on Render

This project includes `render.yaml` for a free Render web service.

1. Put this project in a GitHub repository. Keep `.env` and `node_modules` out of the repository; `.gitignore` excludes them.
2. Sign in to Render, select **New → Blueprint**, and connect the GitHub repository that contains `render.yaml`.
3. Review the Blueprint and confirm the service plan says **Free**. The build command is `npm install`; the start command is `npm start`.
4. During setup, add `MONGODB_URI` as a private environment variable in Render. Copy it directly from your local `.env` into Render's secret field. Never place it in a file committed to GitHub or share it in chat.
5. Deploy and open the generated `onrender.com` link. Test the site and submit a sample Lost report and a sample Found report, including an image if desired.

Render's free web service sleeps after 15 minutes without traffic and may take about a minute to wake. Images are stored in MongoDB with reports, so they do not depend on Render's temporary local disk. Check Render's usage page before deployment; do not choose a paid plan.

If MongoDB Atlas rejects the connection, check Atlas Network Access for the deployed service's access requirements. Keep the database password private.

## API

- `GET /api/items` returns reports.
- `POST /api/items` accepts `title`, `description`, `location`, `type`, `date`, `contact`, and an optional `imageDataUrl` containing a JPG, PNG, WebP, or GIF image up to 5 MB.
- Reports and image data are stored in MongoDB Atlas.
