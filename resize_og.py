import sys
try:
    from PIL import Image
    
    # Open the existing OG image
    img = Image.open('public/og-image.png')
    
    # Target size
    target_w, target_h = 1200, 630
    
    # Create a new background image (using the same background color)
    # Let's sample the top-left pixel for the background color
    bg_color = img.getpixel((0, 0))
    if isinstance(bg_color, int):
        bg_color = (bg_color, bg_color, bg_color)
        
    new_img = Image.new(img.mode, (target_w, target_h), bg_color)
    
    # Calculate scale to fit the image within 1200x630 while maintaining aspect ratio
    scale = min(target_w / img.width, target_h / img.height)
    new_w = int(img.width * scale)
    new_h = int(img.height * scale)
    
    img_resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Paste the resized image into the center of the new image
    x = (target_w - new_w) // 2
    y = (target_h - new_h) // 2
    new_img.paste(img_resized, (x, y))
    
    # Save it back
    new_img.save('public/og-image.png', 'PNG')
    print("Successfully resized og-image.png to 1200x630")
except ImportError:
    print("Pillow not installed. Please install it.")
    sys.exit(1)
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
