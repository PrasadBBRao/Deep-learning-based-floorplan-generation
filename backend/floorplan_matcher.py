# floorplan_matcher.py
# Floorplan Retrieval with Area-Based Ranking

import os
import re
import cv2
import numpy as np
import pandas as pd
import random
import base64
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt

# -------------------------------------------------------
# 🧱 PATHS
# -------------------------------------------------------
def get_dataset_paths():
    """Get dataset paths - configurable"""
    dataset_path = r"C:\projects\FloorPlanning_new\FloorPlanning_new\FloorPlanning_26\FINAL_2D_SIMPLE\dataset\floorplan_image"
    csv_path = os.path.join(dataset_path, "floorplan_room_counts.csv")
    return dataset_path, csv_path

# Load the dataset
try:
    _dataset_path, _csv_path = get_dataset_paths()
    _df = pd.read_csv(_csv_path)
    print(f"✅ Loaded {len(_df)} floorplans from CSV")
except Exception as e:
    print(f"⚠️ Warning: Could not load dataset: {e}")
    _df = None
    _dataset_path = None

# -------------------------------------------------------
# 🎨 COLOR MAP (BGR format - OpenCV standard)
# -------------------------------------------------------
color_map = {
    (0, 215, 255): "Bedroom",       # Yellow (255,215,0 RGB)
    (0, 165, 255): "Living Room",   # Orange (255,165,0 RGB)
    (230, 216, 173): "Bathroom",    # Light Blue (173,216,230 RGB)
    (128, 128, 240): "Kitchen",     # Light Red/Pink (240,128,128 RGB)
    (0, 0, 255): "Kitchen",         # Bright Red (255,0,0 RGB)
    (35, 142, 107): "Balcony",      # Olive Green (107,142,35 RGB)
    (170, 232, 238): "Hall/Common"  # Beige (238,232,170 RGB)
}

# -------------------------------------------------------
# 📏 SCALING PARAMETERS
# -------------------------------------------------------
TOTAL_WIDTH_FEET = 36.6
TOTAL_HEIGHT_FEET = 36.6
SCALE_UNIT = "ft"

# -------------------------------------------------------
# 🧠 TEXT PARSING (ROOMS + AREA)
# -------------------------------------------------------
def parse_text_description(text):
    """Extract room counts and optional target area (e.g., '900 sq ft')."""
    pattern = r"(\d+)\s*(\w+)"
    matches = re.findall(pattern, text.lower())
    mapping = {
        "bedroom": "Bedroom",
        "bathroom": "Bathroom",
        "kitchen": "Kitchen",
        "living": "Living Room",
        "hall": "Hall/Common",
        "balcony": "Balcony"
    }
    parsed = {}
    target_area = None
    for count, name in matches:
        if "sq" in name:
            target_area = int(count)
        else:
            for key, val in mapping.items():
                if key in name:
                    parsed[val] = int(count)
    return parsed, target_area

# -------------------------------------------------------
# ⚖️ SIMILARITY SCORING
# -------------------------------------------------------
def similarity_score(desc_counts, image_counts):
    all_rooms = set(desc_counts.keys()) | set(image_counts.keys())
    total_rooms = sum(desc_counts.values()) + 1e-6
    diff = sum(abs(desc_counts.get(r, 0) - image_counts.get(r, 0)) for r in all_rooms)
    return max(0, 1 - diff / total_rooms)

# -------------------------------------------------------
# 📐 EXTRACT ROOM SIZES + TOTAL AREA
# -------------------------------------------------------
def extract_total_area(img_path):
    img = cv2.imread(img_path)
    if img is None:
        return None
    h, w = img.shape[:2]
    scale_x = TOTAL_WIDTH_FEET / w
    scale_y = TOTAL_HEIGHT_FEET / h
    total_area = 0
    for bgr, _ in color_map.items():
        lower = np.array([max(0, c - 25) for c in bgr])
        upper = np.array([min(255, c + 25) for c in bgr])
        mask = cv2.inRange(img, lower, upper)
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for c in contours:
            x, y, bw, bh = cv2.boundingRect(c)
            if bw > 10 and bh > 10:
                total_area += (bw * scale_x) * (bh * scale_y)
    return round(total_area, 2)

def extract_room_details(img_path):
    """Extract detailed room information: name, color, width, height, area for each room."""
    img = cv2.imread(img_path)
    if img is None:
        return None
    
    h, w = img.shape[:2]
    scale_x = TOTAL_WIDTH_FEET / w
    scale_y = TOTAL_HEIGHT_FEET / h
    
    room_details = []
    
    for bgr, room_name in color_map.items():
        lower = np.array([max(0, c - 25) for c in bgr])
        upper = np.array([min(255, c + 25) for c in bgr])
        mask = cv2.inRange(img, lower, upper)
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        for c in contours:
            x, y, bw, bh = cv2.boundingRect(c)
            if bw > 10 and bh > 10:
                width_ft = round(bw * scale_x, 2)
                height_ft = round(bh * scale_y, 2)
                area_ft2 = round(width_ft * height_ft, 2)
                
                room_details.append({
                    'Room': room_name,
                    'Width_ft': width_ft,
                    'Height_ft': height_ft,
                    'Area_ft²': area_ft2,
                    'Color': bgr
                })
    
    return room_details

# -------------------------------------------------------
# 🧮 COMBINED SCORING: Layout + Area
# -------------------------------------------------------
def combined_score(layout_score, plan_area, target_area):
    if target_area is None:
        return layout_score
    # Area similarity factor (1 - relative difference)
    area_factor = max(0, 1 - abs(plan_area - target_area) / target_area)
    # Weighted combination
    return round(0.7 * layout_score + 0.3 * area_factor, 3)

# -------------------------------------------------------
# 🎲 RANDOM MATCH FUNCTION
# -------------------------------------------------------
def random_match_area_aware(input_text, sample_size=600, top_k=3, threshold=0.5):
    """Find matching floorplans from dataset based on room layout and area."""
    if _df is None or _dataset_path is None:
        raise Exception("Dataset not loaded. Please check dataset paths.")
    
    desc_counts, target_area = parse_text_description(input_text)
    print(f"🧠 Parsed Input: {desc_counts}")
    if target_area:
        print(f"📏 Target Area: ~{target_area} ft²")

    subset = _df.sample(sample_size, random_state=random.randint(0, 10000))
    results = []

    for _, row in subset.iterrows():
        counts = row.drop("image_name").to_dict()
        layout_score = similarity_score(desc_counts, counts)
        if layout_score < threshold:
            continue
        img_path = os.path.join(_dataset_path, row["image_name"])
        plan_area = extract_total_area(img_path)
        if plan_area is None:
            continue
        final_score = combined_score(layout_score, plan_area, target_area)
        results.append((row["image_name"], final_score, layout_score, plan_area, counts))

    if not results:
        print("⚠️ No good matches found.")
        return []

    results.sort(key=lambda x: x[1], reverse=True)
    top = results[:top_k]

    print(f"\n🏆 Top {len(top)} Matches Found:\n")
    for i, (fname, fscore, layout, area, detected) in enumerate(top, 1):
        print(f"{i}. {fname} — Final Score: {fscore:.2f} (Layout: {layout:.2f}, Area: {area:.1f} ft²)")
        print("   Detected:", detected)

    return top

# -------------------------------------------------------
# 📸 IMAGE TO BASE64 CONVERTER
# -------------------------------------------------------
def get_top_match_as_base64(input_text, sample_size=600, top_k=1, threshold=0.5):
    """Get the top matching floorplan as base64 encoded image with room details."""
    matches = random_match_area_aware(input_text, sample_size, top_k, threshold)
    
    if not matches:
        return None, None, None
    
    # Get the top match
    fname, fscore, layout, area, detected = matches[0]
    
    # Read image and convert to base64
    img_path = os.path.join(_dataset_path, fname)
    img = cv2.imread(img_path)
    if img is None:
        return None, None, None
    
    # Convert BGR to RGB
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Convert to base64
    _, buffer = cv2.imencode('.png', cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR))
    img_base64 = base64.b64encode(buffer).decode('utf-8')
    data_url = f"data:image/png;base64,{img_base64}"
    
    # Extract room details
    room_details = extract_room_details(img_path)
    
    # Generate descriptive text
    room_description = ", ".join([f"{count} {room_type}{'s' if count > 1 else ''}" 
                                  for room_type, count in detected.items() if count > 0])
    area_text = f" | Area: {area:.1f} ft²" if area else ""
    
    return data_url, f"Retrieved floorplan: {room_description}{area_text}", room_details

