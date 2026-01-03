from flask import Flask, render_template, request, jsonify
import joblib
import easyocr
import numpy as np
from PIL import Image
import io

# Inisialisasi Flask
app = Flask(__name__)

# Load model dan vectorizer
svm_model = joblib.load("svm_model.joblib")
rf_model = joblib.load("rf_model.joblib")
vectorizer = joblib.load("vectorizer.joblib")

# Inisialisasi EasyOCR
reader = easyocr.Reader(['en'])

# Mapping label ke wilayah
label_to_region = {
    'BL': 'Aceh',
    'BK': 'Sumatra Utara'
}

def get_region(label):
    """Membersihkan label dan mengambil wilayah."""
    if not label:
        return 'Wilayah tidak diketahui'
    cleaned_label = label.strip().upper()
    return label_to_region.get(cleaned_label, 'Wilayah tidak diketahui')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict_text', methods=['POST'])
def predict_text():
    try:
        data = request.get_json()
        user_text = data.get('text', '')

        if not user_text.strip():
            return jsonify({'error': 'Teks kosong'}), 400

        # Transformasi teks
        text_vectorized = vectorizer.transform([user_text])

        # Prediksi dengan SVM dan Random Forest
        svm_pred = svm_model.predict(text_vectorized)[0]
        rf_pred = rf_model.predict(text_vectorized)[0]

        # Ambil wilayah
        svm_region = get_region(svm_pred)
        rf_region = get_region(rf_pred)

        return jsonify({
            'input_text': user_text,
            'svm_prediction': svm_pred,
            'svm_region': svm_region,
            'rf_prediction': rf_pred,
            'rf_region': rf_region
        })

    except Exception as e:
        return jsonify({'error': f'Terjadi kesalahan: {str(e)}'}), 500

@app.route('/predict_image', methods=['POST'])
def predict_image():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'Tidak ada file gambar'}), 400

        file = request.files['image']
        img_bytes = file.read()

        # Buka gambar
        image = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        img_array = np.array(image)

        # Ekstrak teks menggunakan OCR
        result = reader.readtext(img_array)
        extracted_text = " ".join([res[1] for res in result])

        if not extracted_text.strip():
            return jsonify({'error': 'Tidak ditemukan teks pada gambar'}), 400

        # Transformasi teks hasil OCR
        text_vectorized = vectorizer.transform([extracted_text])

        # Prediksi
        svm_pred = svm_model.predict(text_vectorized)[0]
        rf_pred = rf_model.predict(text_vectorized)[0]

        # Ambil wilayah
        svm_region = get_region(svm_pred)
        rf_region = get_region(rf_pred)

        return jsonify({
            'extracted_text': extracted_text,
            'svm_prediction': svm_pred,
            'svm_region': svm_region,
            'rf_prediction': rf_pred,
            'rf_region': rf_region
        })

    except Exception as e:
        return jsonify({'error': f'Terjadi kesalahan: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True)
