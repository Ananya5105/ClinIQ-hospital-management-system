# Deployment Instructions for AWS EC2

This guide walks you through deploying your **clinIQ** application on an AWS EC2 instance. The architecture uses **Nginx** to serve the fast, static frontend files (`index.html`, `login.html`, `.css`, etc.) and **PM2** to reliably manage the backend Node.js (`server.js`) process. The backend connects to your **MongoDB Atlas** database.

## Prerequisites
1. An AWS EC2 instance running **Ubuntu**.
2. SSH access to your EC2 instance.
3. Your MongoDB Atlas connection URI (`MONGODB_URI`).

---

## Step 1: SSH into your EC2 Instance
```bash
ssh -i /path/to/your/key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

## Step 2: Update System & Install Dependencies
First, install Node.js (via NVM), PM2, and Nginx.

```bash
# Update Ubuntu package lists
sudo apt update && sudo apt upgrade -y

# Install Nginx
sudo apt install nginx -y

# Install Node Version Manager (NVM) and Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 24

# Install PM2 globally
npm install -g pm2
```

## Step 3: Transfer your Code to the EC2 Server
You must move your `cliniq-hms-main` folder to `/var/www/cliniq-hms`. You can use Git (recommended) or SCP.

### If using Git (Recommended)
```bash
sudo mkdir -p /var/www/cliniq-hms
sudo chown -R ubuntu:ubuntu /var/www/cliniq-hms
git clone https://github.com/your-username/cliniq-hms-main.git /var/www/cliniq-hms
```

## Step 4: Setup the Backend Environment
Navigate to the directory, copy your environment variables, and install node modules.

```bash
cd /var/www/cliniq-hms

# Install node dependencies
npm install

# Create your production environment file
cp .env.example .env
nano .env
```
Inside `.env`, ensure you supply exactly:
```
PORT=3000
MONGODB_URI="your-mongodb-atlas-connection-string"
DB_NAME="cliniq"
```

## Step 5: Start the Backend with PM2
Using the `ecosystem.config.js` we created, PM2 will manage your backend process.

```bash
cd /var/www/cliniq-hms
pm2 start ecosystem.config.js

# Tell PM2 to start automatically when the server reboots!
pm2 startup ubuntu
# (Run the sudo command that PM2 spits out at you here)
pm2 save
```

Your Node.js API is now running reliably on `http://127.0.0.1:3000`.

## Step 6: Configure Nginx (Frontend & Proxy)
We will now use the provided `nginx.conf` file to configure Nginx.

```bash
# Copy the provided nginx.conf to the sites-available directory
sudo cp /var/www/cliniq-hms/nginx.conf /etc/nginx/sites-available/cliniq-hms

# Enable the configuration by creating a symposium link
sudo ln -s /etc/nginx/sites-available/cliniq-hms /etc/nginx/sites-enabled/

# Remove the default Nginx configuration
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx for syntax errors
sudo nginx -t

# If syntax is ok, restart Nginx
sudo systemctl restart nginx
```

## Step 7: Done!
Go to `http://YOUR_EC2_PUBLIC_IP` in your browser.
1. The frontend (HTML/CSS) is being blasted at light-speed by Nginx directly from `/var/www/cliniq-hms`.
2. Whenever the frontend calls `/api/login` or `/api/register`, Nginx intercepts it and gracefully forwards it to PM2 (Node.js) on port 3000 via the reverse proxy.
3. Node.js talks to MongoDB Atlas and returns JSON data back through the Nginx proxy to the client.
