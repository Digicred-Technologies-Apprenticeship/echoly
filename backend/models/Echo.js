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
        },
        // The brands the AI listed, in order. Worked out once when the answer
        // is saved, not every time the Results page is opened.
        brands: {
            type: [String],
            default: []
        }
    },
    { timestamps: true }
);
module.exports = mongoose.model("Echo", echoSchema);
