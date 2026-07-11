# ml_model.py

import base64
import io
import os
import tempfile
import importlib.util
import sys

# Try to import PIL, but make it optional
try:
    from PIL import Image
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False

# Import the floorplan matcher module
try:
    from floorplan_matcher import get_top_match_as_base64
    MATCHER_AVAILABLE = True
except ImportError as e:
    print(f"Warning: Could not import floorplan_matcher: {e}")
    MATCHER_AVAILABLE = False

def generate_floorplan(prompt: str, seed: int = None, layout_strategy: str = None) -> dict:
    """
    Generate/retrieve floorplan using the area-aware matching functionality.
    """
    try:
        print(f"generate_floorplan called with prompt: {prompt}, seed: {seed}, strategy: {layout_strategy}")
        
        if MATCHER_AVAILABLE:
            # Use the new area-aware matcher
            img_data_url, description, room_details = get_top_match_as_base64(
                input_text=prompt,
                sample_size=700,  # Reasonable sample size for good matches
                top_k=1,  # Get the best match
                threshold=0.5  # Minimum similarity threshold
            )
            
            if img_data_url and description:
                result = {
                    "text": description,
                    "image": img_data_url
                }
                # Add room details if available
                if room_details:
                    result["room_details"] = room_details
                return result
            else:
                print("No matches found")
                return {
                    "text": "❌ No suitable floorplan found in our database for your requirements. Please try adjusting your criteria (room count, area, etc.).",
                    "image": None,
                    "room_details": None,
                    "no_match": True
                }
        
    except Exception as e:
        # Return no match message if there's an error
        print(f"Error in floorplan matching: {e}")
        return {
            "text": "❌ Unable to search for floorplans at the moment. Please try again.",
            "image": None,
            "room_details": None,
            "no_match": True
        }
    
    # Fallback if matcher is not available
    return {
        "text": "❌ Floorplan matching service is not available. Please contact support.",
        "image": None,
        "room_details": None,
        "no_match": True
    }
