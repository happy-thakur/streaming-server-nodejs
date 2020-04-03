const path = require("path");
const fs = require("fs");
const util = require("util");
// get application version from package.json
const appVersion = 1;
// promisify core API's
const readDir = util.promisify(fs.readdir);
const writeFile = util.promisify(fs.writeFile);
const readFile = util.promisify(fs.readFile);
console.log("\nRunning post-build tasks");
// our version.json will be in the dist folder
const versionFilePath = path.join(__dirname + "./version.json");
let mainHash = "";
let mainBundleFile = "";
// RegExp to find main.bundle.js, even if it doesn't include a hash in it's name (dev build)
let mainBundleRegexp = /^main.*.js$/;
const backendServer = process.env.BACKEND_SERVER_URL;
// read the dist folder files and find the one we're looking for
readDir(path.join(__dirname, "./"))
    .then(files => {
        console.log(`Backend url used is - ${backendServer}`);
        mainBundleFile = files.find(f => mainBundleRegexp.test(f));
        console.log(mainBundleFile);
        if (mainBundleFile) {
            mainHash = mainBundleFile;
        }
        console.log(`Writing version and hash to ${versionFilePath}`);
        // write current version and hash into the version.json file
        const src = `{"version": "${appVersion}", "hash": "${mainHash}"}`;
        console.log(src);
        return null;
    })
    .then(() => {
        // main bundle file not found, dev build?
        if (!mainBundleFile) {
            return;
        }
        console.log(`Replacing hash in the ${mainBundleFile}`);
        // replace hash placeholder in our main.js file so the code knows it's current hash
        const mainFilepath = path.join(__dirname, "./", mainBundleFile);
        return readFile(mainFilepath, "utf8").then(mainFileData => {
            let replacedFile = mainFileData.replace(
                "{{POST_BUILD_ENTERS_HASH_HERE}}",
                mainHash
            );
            replacedFile = mainFileData.replace(
                "{{env-var-SERVER_URL}}",
                process.env.SERVER_URL
            );
            replacedFile = mainFileData.replace(
                "{{env-var-WS_URL}}",
                process.env.WS_URL
            );
            replacedFile = mainFileData.replace(
                "{{env-var-STREAM_URL}}",
                process.env.STREAM_URL
            );
            return writeFile(mainFilepath, replacedFile);
        });
    })
    .catch(err => {
        console.log("Error with post build:", err);
    });

