

server_host=$1;
SERVER_PORT=$2 || 3011;
RTMP_PORT=$3 || 1931;
TOTAL_NO_OF_LIVES=$4 || 10;

initUser=$5 || 'admin';
initPassowrd=$6 || 'nimda@321';
SSL_PORT=$7 || 8441;
DB_URL=$8;
mediaroot=$9 || '/media';
RECORDING_PATH=${10} || '/recording';

RTMP_PROTOCOL='rtmp';
NODE_ENV_STREAM='prod';
FFMPEG_PATH='/snap/bin/ffmpeg';
logType=0

echo "
server_host=$server_host
server_url=http://${server_host}:${SERVER_PORT}
RTMP_PORT=$RTMP_PORT
RTMP_PROTOCOL=$RTMP_PROTOCOL
RECORDING_PATH=$RECORDING_PATH
TOTAL_NO_OF_LIVES=$TOTAL_NO_OF_LIVES
initUser=$initUser
initPassowrd=$initPassowrd
SSL_PORT=$SSL_PORT
PORT=$SERVER_PORT
DB_URL=$DB_URL
mediaroot=$mediaroot
NODE_ENV_STREAM=$NODE_ENV_STREAM
FFMPEG_PATH=$FFMPEG_PATH
" > ./backend/.env

cp ./backend/.env ./backend/streaming/.env

export SERVER_URL=http://${server_host}:${SERVER_PORT};
export WS_URL=http://${server_host}:${SERVER_PORT};
export STREAM_URL=http://${server_host}:${RTMP_PORT};

echo "
SERVER_URL=http://${server_host}:${SERVER_PORT}
WS_URL=http://${server_host}:${SERVER_PORT}
STREAM_URL=http://${server_host}:${RTMP_PORT}
" > frontend/frontend-environment.sh

sudo chmod +x frontend/frontend-environment.sh;
source ./frontend/frontend-environment.sh