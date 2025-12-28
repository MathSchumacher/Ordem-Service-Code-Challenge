import os
from PIL import Image, ImageEnhance, ImageDraw

def create_shining_gif(input_path, output_path):
    print(f"Processing {input_path}...")
    # Load original image
    original = Image.open(input_path).convert("RGBA")
    width, height = original.size
    
    frames = []
    duration = 40  # Faster frame rate
    total_frames = 25
    
    # Shine settings
    shine_width = int(width * 0.6)
    
    for i in range(total_frames):
        # Create a blank image for this frame
        frame = original.copy()
        
        # Create a shine layer
        shine = Image.new('RGBA', (width, height), (0, 0, 0, 0))
        draw = ImageDraw.Draw(shine)
        
        # Calculate position of shine (moving right)
        # Start far left, end far right
        start_x = -shine_width + (i / total_frames) * (width + shine_width * 2)
        
        # Draw diagonal shine
        # Polygon points: top-left, top-right, bottom-right, bottom-left
        points = [
            (start_x, 0),
            (start_x + shine_width, 0),
            (start_x + shine_width - height, height),
            (start_x - height, height)
        ]
        
        # White semi-transparent shine
        draw.polygon(points, fill=(255, 255, 255, 80)) 
        
        # Composite shine onto frame
        frame.alpha_composite(shine)
        
        # Restore original alpha channel to clip the shine to the logo shape
        # This keeps the background transparent
        # We need to preserve the transparency of the original logo pixels too (e.g. the hole in the O)
        # So we use the original alpha channel as a mask
        original_alpha = original.split()[3]
        frame.putalpha(original_alpha)
        
        frames.append(frame)
        
    # Add pause frames (static logo)
    for _ in range(30):
        frames.append(original)

    # Save as GIF
    frames[0].save(
        output_path,
        save_all=True,
        append_images=frames[1:],
        optimize=False,
        duration=duration,
        loop=0,
        transparency=0, 
        disposal=2 
    )
    print(f"GIF saved to {output_path}")

if __name__ == "__main__":
    input_file = r"d:\Codes\CodechallengeFelipe\frontend\public\logo.png"
    output_file = r"d:\Codes\CodechallengeFelipe\frontend\public\logo.gif"
    
    if os.path.exists(input_file):
        create_shining_gif(input_file, output_file)
    else:
        print(f"File not found: {input_file}")
