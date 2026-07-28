import sys
try:
    from PIL import Image
    
    img = Image.open('/home/angad/.gemini/antigravity/brain/6e29a632-cf7d-4e88-a83a-31241bd1f14e/og_image_base_1785243953843.png')
    
    # Target size
    target_w, target_h = 1200, 630
    
    # Calculate scale to fill the target size
    scale = max(target_w / img.width, target_h / img.height)
    new_w = int(img.width * scale)
    new_h = int(img.height * scale)
    
    img_resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Center crop
    left = (new_w - target_w) / 2
    top = (new_h - target_h) / 2
    right = (new_w + target_w) / 2
    bottom = (new_h + target_h) / 2
    
    img_cropped = img_resized.crop((left, top, right, bottom))
    img_cropped.save('public/og-image.png', 'PNG')
    print("Successfully generated 1200x630 OG image")
except ImportError:
    print("Pillow not installed.")
    sys.exit(1)
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
