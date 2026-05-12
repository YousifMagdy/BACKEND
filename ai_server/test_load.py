import tensorflow as tf
import os

original_from_config = tf.keras.layers.Dense.from_config

def custom_from_config(cls, config):
    config.pop('quantization_config', None)
    return original_from_config(config)

tf.keras.layers.Dense.from_config = classmethod(custom_from_config)

try:
    print("Loading model...")
    model = tf.keras.models.load_model('Scoperia_model.keras', compile=False)
    print("Model loaded successfully. Re-saving model without quantization_config...")
    # Save the model
    model.save('Scoperia_model_fixed.keras')
    print("Model saved to Scoperia_model_fixed.keras")
except Exception as e:
    import traceback
    traceback.print_exc()
