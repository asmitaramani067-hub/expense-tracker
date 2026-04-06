from PIL import Image, ImageDraw
import os

def draw_wallet_icon(size):
    """Draw the wallet icon matching the shared image: white bg, dark wallet, blue cards"""
    img = Image.new('RGBA', (size, size), (255, 255, 255, 255))
    draw = ImageDraw.Draw(img)

    s = size
    # Colors
    WHITE       = (255, 255, 255, 255)
    DARK_NAVY   = (15, 30, 55, 255)       # wallet body
    BLUE_CARD   = (30, 160, 220, 255)     # cards sticking out
    BLUE_LIGHT  = (100, 200, 240, 255)    # card highlight
    OUTLINE     = (15, 30, 55, 255)

    # ── Cards sticking out of top ──────────────────────────────
    # Card 1 (back, slightly left)
    c1_pts = [
        (s * 0.18, s * 0.18),
        (s * 0.62, s * 0.18),
        (s * 0.55, s * 0.42),
        (s * 0.11, s * 0.42),
    ]
    draw.polygon(c1_pts, fill=BLUE_CARD)
    draw.polygon(c1_pts, outline=OUTLINE, width=max(2, int(s * 0.018)))

    # Card 2 (front, slightly right)
    c2_pts = [
        (s * 0.32, s * 0.13),
        (s * 0.78, s * 0.13),
        (s * 0.72, s * 0.40),
        (s * 0.26, s * 0.40),
    ]
    draw.polygon(c2_pts, fill=BLUE_LIGHT)
    draw.polygon(c2_pts, outline=OUTLINE, width=max(2, int(s * 0.018)))

    # White inner highlight on card 2
    c2h_pts = [
        (s * 0.36, s * 0.16),
        (s * 0.72, s * 0.16),
        (s * 0.67, s * 0.30),
        (s * 0.31, s * 0.30),
    ]
    draw.polygon(c2h_pts, fill=(200, 235, 250, 180))

    # ── Wallet body (main rounded rect) ───────────────────────
    ow = max(3, int(s * 0.025))   # outline width
    bx1, by1 = s * 0.08, s * 0.35
    bx2, by2 = s * 0.92, s * 0.88
    br = s * 0.10

    # White outline/border around wallet
    draw.rounded_rectangle(
        [bx1 - ow, by1 - ow, bx2 + ow, by2 + ow],
        radius=br + ow, fill=WHITE
    )
    # Outer dark outline
    draw.rounded_rectangle(
        [bx1 - ow, by1 - ow, bx2 + ow, by2 + ow],
        radius=br + ow, outline=OUTLINE, width=ow
    )
    # Wallet body fill
    draw.rounded_rectangle([bx1, by1, bx2, by2], radius=br, fill=DARK_NAVY)

    # Inner lighter area (top portion of wallet)
    draw.rounded_rectangle(
        [bx1 + ow*2, by1 + ow*2, bx2 - ow*2, by1 + (by2 - by1) * 0.38],
        radius=br * 0.6, fill=(25, 45, 75, 255)
    )

    # ── Clasp / button on right side ──────────────────────────
    cl_w = s * 0.14
    cl_h = s * 0.10
    cl_x = bx2 - cl_w * 0.5
    cl_y = (by1 + by2) / 2
    cl_r = cl_h * 0.5

    # White clasp background
    draw.rounded_rectangle(
        [cl_x - cl_w/2 - ow, cl_y - cl_h/2 - ow,
         cl_x + cl_w/2 + ow, cl_y + cl_h/2 + ow],
        radius=cl_r + ow, fill=WHITE
    )
    draw.rounded_rectangle(
        [cl_x - cl_w/2 - ow, cl_y - cl_h/2 - ow,
         cl_x + cl_w/2 + ow, cl_y + cl_h/2 + ow],
        radius=cl_r + ow, outline=OUTLINE, width=ow
    )
    # Clasp inner dark pill
    pill_w = cl_w * 0.55
    pill_h = cl_h * 0.45
    draw.rounded_rectangle(
        [cl_x - pill_w/2, cl_y - pill_h/2,
         cl_x + pill_w/2, cl_y + pill_h/2],
        radius=pill_h/2, fill=DARK_NAVY
    )

    return img


def make_icon(size, path, round_icon=False):
    wallet = draw_wallet_icon(size)

    if round_icon:
        # Clip to circle
        mask = Image.new('L', (size, size), 0)
        md = ImageDraw.Draw(mask)
        md.ellipse([0, 0, size - 1, size - 1], fill=255)
        result = Image.new('RGBA', (size, size), (255, 255, 255, 255))
        result.paste(wallet, mask=mask)
    else:
        # Clip to rounded rect
        mask = Image.new('L', (size, size), 0)
        md = ImageDraw.Draw(mask)
        r = int(size * 0.22)
        md.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=255)
        result = Image.new('RGBA', (size, size), (255, 255, 255, 255))
        result.paste(wallet, mask=mask)

    os.makedirs(os.path.dirname(path), exist_ok=True)
    result.save(path, 'PNG')
    print(f"  ✓ {path} ({size}x{size})")


base = "ExpenseTracker/android/app/src/main/res"

sizes = {
    'mipmap-mdpi':    48,
    'mipmap-hdpi':    72,
    'mipmap-xhdpi':   96,
    'mipmap-xxhdpi':  144,
    'mipmap-xxxhdpi': 192,
}

print("Generating launcher icons (white background wallet)...")
for folder, size in sizes.items():
    make_icon(size, f"{base}/{folder}/ic_launcher.png",       round_icon=False)
    make_icon(size, f"{base}/{folder}/ic_launcher_round.png", round_icon=True)

# Large version for in-app use
print("Generating in-app logo (512px)...")
img = draw_wallet_icon(512)
img.save(f"{base}/drawable/app_logo.png", 'PNG')
print(f"  ✓ {base}/drawable/app_logo.png (512x512)")

print("\nDone! Rebuild the APK to see the new icon.")
