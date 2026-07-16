module.exports = {
  apps: [
    {
      name: 'message-server-api',
      script: 'dist/api.js',
      instances: 8,
      exec_mode: 'cluster',
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      max_memory_restart: '500M',
      env_dev: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'message-dispatch',
      script: 'dist/dispatch.js',
      instances: 1,
      exec_mode: 'fork',
      error_file: './logs/dispatch-error.log',
      out_file: './logs/dispatch-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      max_memory_restart: '300M',
      env_dev: {
        NODE_ENV: 'development',
      },
    },
  ],
}
