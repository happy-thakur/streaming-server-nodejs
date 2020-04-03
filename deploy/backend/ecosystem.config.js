module.exports = {
    apps: [{
        name: "backend",
        script: "./streaming/app.js",
        instances: process.env.PM2_Instances || 2,
        exec_mode: "cluster",
        watch: false,
        error_file: `/var/log/pm2/err.log`,
        out_file: `/var/log/pm2/out.log`,
        info_file: `/var/log/pm2/info.log`,
        merge_logs: true,
        log_date_format: "YYYY-MM-DD HH:mm Z"
    }]
};
