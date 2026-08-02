const mongoose = require('mongoose');

const echoSchema = new mongoose.Schema(
    {
        prompt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prompt",    
            required: true
        },
        engine: {
            type: String,
            required: true
        },
        responseText: {
            type: String,
        },
        mentioned: {
            type: Boolean,
            default: false
        },
        sentiment: {
            type: String,
            enum: ["positive", "neutral", "negative"],
            default: "neutral"
        }
    },
    { timestamps: true }
);
module.exports = mongoose.model("Echo", echoSchema);
