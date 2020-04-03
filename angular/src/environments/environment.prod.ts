export const environment = {
  // SERVER_URL: `http://94.23.26.113:3011`,
  // WS_URL: `http://94.23.26.113:3011`,
  // STREAM_URL: 'rtmp://94.23.26.113:1931',
  SERVER_URL: `{{env-var-SERVER_URL}}`,
  WS_URL: `{{env-var-SERVER_URL}}`,
  STREAM_URL: '{{env-var-STREAM_URL}}',
  production: true,
  useHash: true,
  hmr: false,
};
