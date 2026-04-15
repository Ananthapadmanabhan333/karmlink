# KarmLink Setup & Running Instructions

## Current Status
- ✅ **Frontend**: Running on http://localhost:3004
- ❌ **Backend**: Running but MongoDB is not connected
- ❌ **Database**: MongoDB not installed

## Prerequisites

### Option 1: MongoDB Atlas (Cloud - Recommended for Quick Setup)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get connection string (should look like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/karmlink`)
5. Update `server/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/karmlink
   ```

### Option 2: MongoDB Community Edition (Local Installation)
1. Download from: https://www.mongodb.com/try/download/community
2. Run installer and follow setup instructions
3. MongoDB will run as a service on `mongodb://localhost:27017`
4. The server/.env already has: `MONGODB_URI=mongodb://localhost:27017/karmlink`

### Option 3: Docker (If Docker is installed)
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Running the Application

### Terminal 1 - Backend Server
```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

### Terminal 2 - Frontend
```bash
cd client
npm run dev
# App runs on http://localhost:3000 (or next available port if 3000 is busy)
```

## Demo
1. Once MongoDB is set up, restart the server
2. Go to http://localhost:3000 (or the frontend port shown)
3. Enter any 10-digit Indian number (starting with 6-9) to get OTP
4. OTP will be logged to the server console in development mode
5. Enter the OTP to complete login

## Troubleshooting
- **Port already in use**: Kill the process or the app will use the next available port
- **MongoDB connection error**: Make sure MongoDB is running on localhost:27017 or update the connection string in .env
- **Build errors**: Run `npm install` in both client and server directories
