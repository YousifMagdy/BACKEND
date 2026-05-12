const cloudinary = require("../config/cloudinary");
const axios = require("axios");
const Result = require("../models/Result");

exports.analyzeImage = async (req, res) => {
    try {

        const uploaded = await cloudinary.uploader.upload(req.file.path);

        const ai = await axios.post("http://localhost:5000/predict", {
            image_url: uploaded.secure_url
        });

        const prediction = ai.data.result;

        const disease = Array.isArray(prediction)
            ? prediction[0]
            : prediction;

        const saved = await Result.create({
            user: req.user.id,
            imageUrl: uploaded.secure_url,
            disease,
            confidence: null
        });

        res.json(saved);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};