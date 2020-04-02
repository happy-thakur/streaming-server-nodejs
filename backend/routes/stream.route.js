var express = require('express');
var router = express.Router();
const streamController = require('../controllers/stream.controller');
const fileUploadHelper = require('../helpers/fileUpload.helper');

router.get('/', (req, res) => {
  console.log("manage Stream api working");
  res.json({success: false, msg: 'manage Stream api working'});
});

router.post('/relay/delete/push', streamController.removePush);
router.post('/relay/delete/pull', streamController.removePull);

router.get('/:streamId', streamController.getOneStream);
router.get('/:streamId/start-record', streamController.startRecord);
router.put('/:streamId/upload-img/:type', fileUploadHelper.streamFileUploadMiddlware, streamController.uploadImg);
router.post('/:streamId/create-transcoding', streamController.createTranscoding);
router.post('/:streamId/stop-transcoding', streamController.stopTranscoding);
router.post('/:streamId/delete-record', streamController.deleteRecord);
router.get('/:streamId/stop-record', streamController.stopRecord);

router.get('/:channelId/list', streamController.listStreams);

router.post('/:channelId/add', streamController.addNewStream);


router.put('/:channelId/update/:streamId', streamController.updateStream);

router.put('/:channelId/delete/:streamId', streamController.deleteStream);

module.exports = router;
