# installing dependencies

cd backend;
npm i

cd streaming;
npm i

npm install pm2@3.5.0 -g --silent

CMD pm2 start ecosystem.config.js && tail -f /dev/null
