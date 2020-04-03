var User = require("../models/user");

const controller = {};

controller.initUser = async () => {
    try {
        const temp = await User.find({
            username: process.env.initUser || 'admin'
        });
        if (temp.length === 0) {

            var newUser = new User({
                username: process.env.initUser || 'admin',
                password: process.env.initPassowrd || 'nimda@321'
            });
            // save the user
            
            return await newUser.save();
        } else {
            console.log("user already created");
        }
    } catch (error) {
        throw error;
    }
};

module.exports = controller;