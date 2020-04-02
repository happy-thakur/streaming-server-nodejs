const assert = require('assert');
const channelModel = require('../models/channel.model');
const streamModel = require('../models/streamKey.model');
const middlewares = {};

middlewares.checkChannelAndStream = async (req, res, next) => {
    try {
        const channel = await channelModel.findOne({ name: req.body.app });
        assert(channel, `No Channel found with name - ${req.body.app}`);
        assert(channel.status, `Channel (${req.body.app}) is not active please activate it to use.`);
        const stream = await streamModel.findOne({ streamKey: req.body.name, channelId: channel._id.toString() });
        assert(stream, `No stream found with name - ${req.body.name}`);
        assert(stream.status, `stream (${req.body.name}) is not active please activate it to use.`);
        req.channel = channel;
        req.stream = stream;
        next();
    } catch (error) {
        console.error(error);
        res.json({
            success: false,
            error: (error && error.message)
        })
    }
};

middlewares.checkBeforeRelay = (req, res, next) => {
    try {
        console.log("Ending  middleware - checkBeforeRelay");
        next();

    } catch (error) {
        throw error;
    }
};

module.exports = middlewares;