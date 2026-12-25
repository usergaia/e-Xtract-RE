"""Writes tests/fixtures/python-reference.json: what the original models find in the test photos, in Python.

The browser tests compare the scanner with it. Needs numpy, onnxruntime and pillow.

    python scripts/python_reference.py <folder with the original .onnx models> <folder with the test photos>

The folders hold <model>.onnx (full precision, not the .fp16 copies) and <model>_0.jpg to <model>_7.jpg.
"""

import ast
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

INPUT_SIZE = 1280
PADDING = (114, 114, 114)  # the gray the models were trained with
MIN_SCORE = 0.25
PHOTOS_PER_MODEL = 8
DEVICES = {"smartphone": "smartphone", "laptop": "laptop", "router": "telecom", "computer": "computer"}
OUTPUT = Path(__file__).parent.parent / "tests" / "fixtures" / "python-reference.json"


def letterbox(photo):
    """Fits the photo into a square. Returns the square and where the photo is in it."""
    scale = INPUT_SIZE / max(photo.size)
    width, height = round(photo.width * scale), round(photo.height * scale)
    left, top = (INPUT_SIZE - width) // 2, (INPUT_SIZE - height) // 2
    square = Image.new("RGB", (INPUT_SIZE, INPUT_SIZE), PADDING)
    square.paste(photo.resize((width, height), Image.BILINEAR), (left, top))
    return square, (left, top, width, height)


def find_parts(session, names, photo):
    """Boxes are left, top, right, bottom as fractions of the photo."""
    square, (left, top, width, height) = letterbox(photo)
    pixels = np.asarray(square, np.float32).transpose(2, 0, 1)[None] / 255
    rows = session.run(None, {session.get_inputs()[0].name: pixels})[0][0]
    return [
        {
            "label": names[int(label)],
            "score": round(float(score), 4),
            "box": [
                round(float(value), 5)
                for value in ((x1 - left) / width, (y1 - top) / height, (x2 - left) / width, (y2 - top) / height)
            ],
        }
        for x1, y1, x2, y2, score, label in rows
        if score >= MIN_SCORE
    ]


def reference(model, models, photos):
    session = ort.InferenceSession(models / f"{model}.onnx", providers=["CPUExecutionProvider"])
    names = ast.literal_eval(session.get_modelmeta().custom_metadata_map["names"])
    results = {}
    for number in range(PHOTOS_PER_MODEL):
        name = f"{model}_{number}.jpg"
        photo = ImageOps.exif_transpose(Image.open(photos / name)).convert("RGB")
        found = find_parts(session, names, photo)
        results[name] = {"width": photo.width, "height": photo.height, "detections": found}
    return {"device": DEVICES[model], "names": [names[key] for key in sorted(names)], "photos": results}


if __name__ == "__main__":
    models_folder, photos_folder = map(Path, sys.argv[1:3])
    everything = {model: reference(model, models_folder, photos_folder) for model in DEVICES}
    OUTPUT.write_text(json.dumps(everything, indent=1), encoding="utf8", newline="\n")
