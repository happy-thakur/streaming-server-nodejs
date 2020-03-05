var express = require('express');
var router = express.Router();
const channelController = require('../controllers/channel.controller');

router.get('/', function(req, res) {
  console.log("manage Channel api working");
  res.json({success: false, msg: 'manage Channel api working'});
});

router.get('/list', channelController.listChannels);

router.post('/add', channelController.addNewChannel);
router.get('/:channelId', channelController.getOneChannel);

router.put('/update/:channelId', channelController.updateChannel);

router.put('/delete/:channelId', channelController.deleteChannel);

module.exports = router;
