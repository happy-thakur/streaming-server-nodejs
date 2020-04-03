const assert = require('assert');
const channel = require("../models/channel.model");
const channelController = {};


channelController.getOneChannel = async (req, res) => {
    try {
        assert(req.params.channelId, 'ChannelId is required');
        const t = await channel.findById(req.params.channelId);
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({success: false, msg: error});
    }
}

channelController.addNewChannel = async (req, res) => {
    try {
        const t = await channel.create({
            name: req.body.name,
            description: req.body.description,
            status: req.body.status,
            creatorEmail: req.user.username,
            creatorId: req.user._id.toString()
        });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({success: false, msg: error});
    }
}

channelController.listChannels = async (req, res) => {
    try {
        const t = await channel.find({
            $or: [
                {creatorId: req.user._id.toString()},
                {creatorEmail: 'autoEmail'}
            ]
        });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

channelController.updateChannel = async (req, res) => {
    try {
        assert(req.params.channelId, 'ChannelId is required');
        const t = await channel.findByIdAndUpdate(req.params.channelId, {
            name: req.body.name,
            description: req.body.description,
            status: req.body.status
        });
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

channelController.deleteChannel = async (req, res) => {
    try {
        assert(req.params.channelId, 'ChannelId is required');
        const t = await channel.findByIdAndRemove(req.params.channelId);
        res.json({ success: true, data: t});
    } catch (error) {
        res.json({ success: false, msg: error });
    }
}

channelController.createInitChannel = async () => {
    try {

        const channelList = await channel.find();

        if (channelList && channelList.length === 0) {
            const appNames = [{
                name: 'live',
                creatorEmail: 'autoEmail'
            }];
            process.env.TOTAL_NO_OF_LIVES = process.env.TOTAL_NO_OF_LIVES || 5;
            for (var i=0; i<process.env.TOTAL_NO_OF_LIVES; i++ ) {
                appNames.push({
                    name: `live${(i+1)}`,
                    creatorEmail: 'autoEmail'
                });
            }
            return await channel.insertMany(appNames);
        } else {
            console.log("Channels Already present");
            return true;
        }
    } catch (error) {
        throw error;
    }
}

module.exports = channelController;