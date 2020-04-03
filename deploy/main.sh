
# You can edit these varilables as you like.
RTMP_PORT=1931;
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

# check if the docker is installed.
if [ -x "$(command -v docker)" ]; then
    echo "Docker is already installed, so we can run now :)";
else
    echo "Installing docker now."
    apt-install docker.io
fi

# check if the docker-compose is installed.
if [ -x "$(command -v docker)" ]; then
    echo "Docker Compose is already installed, so we can run now :)";
else
    echo "Installing docker-compose now."
    apt-install docker-compose
fi

# making env files.
./make-env.sh

(docker-compose stop || true) && (docker-compose rm -f || true)
docker-compose up -d
echo "Done deploying backend"
