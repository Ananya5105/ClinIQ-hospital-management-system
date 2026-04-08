module.exports = {
  apps: [{
    name: "cliniq-hms",
    script: "./server.js",
    instances: 1, // Change to 'max' if you have a multi-core EC2 instance and want clustering
    autorestart: true,
    watch: false,
    max_memory_restart: "1G",
    env: {
      NODE_ENV: "production",
      PORT: 3000
    }
  }]
};
