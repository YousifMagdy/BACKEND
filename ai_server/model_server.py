from flask import Flask, request, jsonify
import tensorflow as tf
import numpy as np
from PIL import Image
import requests
from io import BytesIO

model = tf.keras.models.load_model(
    "Scoperia_model_fixed.keras",
    compile=False
)

print("Model Loaded")

classes = [
    "AKIEC",
    "BCC",
    "BKL",
    "DF",
    "MEL",
    "NV",
    "VASC"
]

app = Flask(__name__)

def preprocess_pil_image(pil_image):
    image = pil_image.convert("RGB")
    image = image.resize((224, 224))
    image = np.array(image)
    image = image / 255.0
    image = np.expand_dims(image, axis=0)
    return image

@app.route("/predict", methods=["POST"])
def predict():

    try:

        pil_image = None

        if "image" in request.files:
            file = request.files["image"]
            pil_image = Image.open(file.stream)

        elif request.is_json:
            data = request.get_json()
            image_url = data.get("image_url")
            if not image_url:
                return jsonify({"error": "Provide either an 'image' file or 'image_url' in JSON body"}), 400
            headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"}
            response = requests.get(image_url, timeout=10, headers=headers)
            response.raise_for_status()
            pil_image = Image.open(BytesIO(response.content))

        elif "image_url" in request.form:
            image_url = request.form["image_url"]
            headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"}
            response = requests.get(image_url, timeout=10, headers=headers)
            response.raise_for_status()
            pil_image = Image.open(BytesIO(response.content))

        else:
            return jsonify({"error": "Provide either an 'image' file (form-data) or 'image_url' (JSON)"}), 400

        image = preprocess_pil_image(pil_image)

        prediction = model.predict(image)

        predicted_index = int(np.argmax(prediction))

        confidences = {classes[i]: float(round(prediction[0][i] * 100, 2)) for i in range(len(classes))}

        return jsonify({
            "result": classes[predicted_index],
            "confidence": confidences
        })

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )