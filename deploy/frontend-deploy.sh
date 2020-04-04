
server_host=$1;
SERVER_PORT=$2 || 3011;
RTMP_PORT=$3 || 1931;

SERVER_URL=http://${server_host}:${SERVER_PORT}
WS_URL=http://${server_host}:${SERVER_PORT}
STREAM_URL=http://${server_host}:${RTMP_PORT}

# move config file to nginx conf.
cp frontend/nginx.conf /etc/nginx/nginx.conf

# update env var
SERVER_URL=$SERVER_URL WS_URL=$WS_URL STREAM_URL=$STREAM_URL node frontend/change-env.js

# move static files
cp -rf frontend/* /usr/share/nginx/html

sudo systemctl restart nginx