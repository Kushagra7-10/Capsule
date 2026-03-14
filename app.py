from flask import Flask, request, jsonify, render_template
import requests
import base64
import json
import re
import os
from PIL import Image
import io

app = Flask(__name__)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

# -------------------------------
# IMAGE ENHANCEMENT
# -------------------------------
def enhance_image(image_bytes):
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((img.width * 2, img.height * 2))
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG")
    return buffer.getvalue()

# -------------------------------
# AI CALL FUNCTION
# -------------------------------
def call_ai(prompt, image_base64=None):

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json"
    }

    messages = [{"role": "system", "content": prompt}]

    if image_base64:
        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{image_base64}"
                        }
                    }
                ]
            }
        ]

    payload = {
        "model": "anthropic/claude-3-haiku",
        "messages": messages,
        "max_tokens": 800,
        "temperature": 0
    }

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers=headers,
        json=payload,
        timeout=60
    )

    if response.status_code != 200:
        print(response.text)
        raise Exception("AI call failed")

    result = response.json()
    return result["choices"][0]["message"]["content"]


# -------------------------------
# ROUTES
# -------------------------------

@app.route("/")
def home():
    return render_template("analyzer.html")


@app.route("/analyze", methods=["POST"])
def analyze():

    if "image" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["image"]
    image_bytes = enhance_image(file.read())

    base64_image = base64.b64encode(image_bytes).decode("utf-8")

    # STEP 1 — Extract medicines
    extraction_prompt = """
Extract medicines from this prescription.

Return STRICT JSON:
[
  {
    "medicine": "",
    "dose_mg": number,
    "frequency_per_day": number
  }
]
Return [] if none.
"""

    extracted_text = call_ai(extraction_prompt, base64_image)

    json_match = re.search(r"\[.*\]", extracted_text, re.DOTALL)

    if not json_match:
        return jsonify({"detected_medicines": [], "summary": {"overall_risk_level": "Unknown", "total_medicines": 0}})

    medicines = json.loads(json_match.group(0))

    # STEP 2 — Safety Analysis
    safety_prompt = f"""
You are a clinical pharmacist.

Analyze:
{json.dumps(medicines)}

For each medicine:
- Calculate total_daily_mg
- Find standard adult maximum safe daily dose
- Determine safety_status
- Provide risk_score (0-100)

Return STRICT JSON:
{{
  "detected_medicines": [
    {{
      "medicine": "",
      "dose_mg": number,
      "frequency_per_day": number,
      "total_daily_mg": number,
      "max_safe_mg": number,
      "safety_status": "",
      "risk_score": number
    }}
  ],
  "summary": {{
    "overall_risk_level": "",
    "total_medicines": number
  }}
}}
"""

    safety_text = call_ai(safety_prompt)

    json_match = re.search(r"\{.*\}", safety_text, re.DOTALL)

    if not json_match:
        return jsonify({"error": "Safety parsing failed"}), 500

    final_report = json.loads(json_match.group(0))

    return jsonify(final_report)


if __name__ == "__main__":
    app.run(debug=True)