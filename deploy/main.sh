
# You can edit these varilables as you like.
RTMP_PORT=1931;
# cant change SERVER_PORT
SERVER_PORT=3011;
SERVER_URL='159.65.145.180';
RECORDING_PATH='/recordings';
TOTAL_NO_OF_LIVES=10;
initUser=admin;
initPassowrd='nimda@321';
SSL_PORT=8441;
DB_URL='mongodb://94.23.26.113:27017/streaming-1';
mediaroot='/media';

# creating required folders.
mkdir -p $RECORDING_PATH;
mkdir -p $mediaroot;

# check if the curl is installed.
if [ -x "$(command -v curl)" ]; then
    echo "curl is already installed, so we can run now :)";
else
    echo "Installing curl-compose now."
    apt-install curl
fi

# check if the node is installed.
if [ -x "$(command -v node)" ]; then
    echo "node is already installed, so we can run now :)";
else
    echo "Installing nodejs now."
    curl -sL https://deb.nodesource.com/setup_10.x -o nodesource_setup.sh
    sudo bash nodesource_setup.sh
    sudo apt-get install nodejs
fi

# check if the ffmpeg is installed.
if [ -x "$(command -v docker)" ]; then
    echo "ffmpeg is already installed, so we can run now :)";
else
    echo "Installing ffmpeg now."
    apt-install ffmpeg
fi

# check if the nginx is installed.
if [ -x "$(command -v docker)" ]; then
    echo "nginx is already installed, so we can run now :)";
else
    echo "Installing nginx now."
    apt-install nginx
fi

# making env files.
./make-env.sh

./frontend-deploy

./backend-deploy


(docker-compose stop || true) && (docker-compose rm -f || true)
docker-compose up -d
echo "Done deploying backend"
