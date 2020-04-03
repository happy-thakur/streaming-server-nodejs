# move config file to nginx conf.
cp frontend/nginx.conf /etc/nginx/nginx.conf

# update env var
node frontend/change-env.js

# move static files
mv -f frontend/* /usr/share/nginx/html
