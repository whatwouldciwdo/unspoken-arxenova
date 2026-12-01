module.exports = {
  apps: [
    {
      name: "unspoken-arxenova",
      script: ".output/server/index.mjs",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        PORT: 3080,
      },
    },
  ],
};
