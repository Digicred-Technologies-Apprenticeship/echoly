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
        },
        // How those brands were identified. "ai" means the model read the
        // answer and returned them; "pattern" means the AI call failed and we
        // fell back to text matching, which is less reliable. Stored so the
        // app can be honest about which one produced a given list.
        brandSource: {
            type: String,
            enum: ["ai", "pattern", "none"],
            default: "none"
        }
    },
    { timestamps: true }
);

// Every score and results lookup asks the same question: "the newest echoes
// for these prompts". Without an index MongoDB scans the whole collection to
// answer that. This index stores them already grouped by prompt and ordered
// newest-first, so the query reads straight off it.
echoSchema.index({ prompt: 1, createdAt: -1 });

module.exports = mongoose.model("Echo", echoSchema);
