# Pixie PhotoBooth - Deployment Guide

## Vercel Deployment

### Prerequisites
- GitHub account with this repository
- MongoDB Atlas account
- Vercel account

### Step 1: Prepare Environment Variables
1. Copy `.env.example` to `.env.local`
2. Update with your MongoDB URI:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/pixie-photobooth?retryWrites=true&w=majority
   ```

### Step 2: Deploy to Vercel
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "Add New..." → "Project"
4. Connect your GitHub repository
5. Configure project:
   - Framework: `Other`
   - Root Directory: `./`
   - Build Command: Leave blank (default)
   - Output Directory: Leave blank
   - Install Command: `npm install`
6. Add environment variables:
   - `MONGO_URI`: Your MongoDB connection string
   - `NODE_ENV`: `production`
7. Click "Deploy"

### Step 3: After Deployment
- Vercel will assign you a URL (e.g., `your-project.vercel.app`)
- All requests will be routed through `server.js`
- Static files (HTML, CSS, JS) are served automatically
- API endpoints are available at:
  - `GET /reviews` - Fetch all reviews
  - `POST /add-review` - Add a new review

### Important Notes
- Ensure `MONGO_URI` is set in Vercel env variables
- The server listens on the port Vercel assigns (via `process.env.PORT`)
- All static assets (images, fonts) should be in the root directory
- For production, ensure images like `pixie3-removebg-preview.png` are accessible

### Local Testing
```bash
npm install
# Create .env file with MONGO_URI
npm start
# Visit http://localhost:5000
```
