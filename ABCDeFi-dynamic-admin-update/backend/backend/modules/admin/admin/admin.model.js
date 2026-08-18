const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema({
    name: {
        type: String
    },
    email: {
        type: String
    },
    password: {
        type: String
    },
    role: {
        type: String,
        enum: ["admin"],
        default: "admin"
    }
}, { timestamps: true });

const Admin = mongoose.model("Admin", AdminSchema);
module.exports = Admin;