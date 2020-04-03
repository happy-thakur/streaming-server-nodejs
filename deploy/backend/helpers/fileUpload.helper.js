var multer  = require('multer')
var fs  = require('fs')
var path  = require('path')
const fileUploadHelper = {};


var streamStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const tempPath = path.join(__dirname, `../images/stream/${req.params.streamId}`);
        fs.mkdirSync(tempPath, { recursive: true });
      cb(null, tempPath)
    },
    filename: function (req, file, cb) {
      cb(null, `${req.params.type}.png`)
    }
});

fileUploadHelper.streamFileUploadMiddlware = multer({ storage: streamStorage }).any();


module.exports = fileUploadHelper;
