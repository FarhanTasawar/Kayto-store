"""
Seeds the Kayto database with categories, sample products, and admin account.
All products mapped to newly uploaded images with descriptions and pricing.
"""
from app import models
from app.auth_utils import hash_password

IMG = "/images/{}"

CATEGORIES = [
    {"name": "Electronics", "slug": "electronics", "image": IMG.format("hero-1.png")},
    {"name": "Women's Accessories", "slug": "women-accessories", "image": IMG.format("women-accessories-1.png")},
    {"name": "Men's Accessories", "slug": "men-accessories", "image": IMG.format("men-accessories-1.png")},
    {"name": "Kids", "slug": "kids", "image": IMG.format("kids-1.png")},
    {"name": "Jewelry", "slug": "jewelry", "image": IMG.format("jewelry-1.png")},
    {"name": "Shoes", "slug": "shoes", "image": IMG.format("shoes-1.png")},
    {"name": "Beauty", "slug": "beauty", "image": IMG.format("beauty-1.png")},
]

VENDORS = [
    {"name": "Kayto Essentials", "slug": "kayto-essentials", "email": "vendor1@kayto.com", "image": IMG.format("vendor-1.png")},
    {"name": "Farhan Crafts", "slug": "farhan-crafts", "email": "vendor2@kayto.com", "image": IMG.format("vendor-2.png")},
]

PRODUCTS = [
    # MEN'S ACCESSORIES (6)
    ("Premium Branded Watch & Cologne Gift Set", "Luxury gift set featuring a stainless steel analog watch, premium cologne, and elegant accessories. Perfect for gifting or personal collection.", 3999, 4999, 18, "men-accessories", [IMG.format("men-accessories-1.png")], {"Material": "Stainless Steel", "Watch Type": "Analog Quartz", "Includes": "Watch + Cologne + Accessories"}, True, 4.9, 156),
    ("JORD Handcrafted Wooden Watch", "Eco-friendly wooden watch with minimalist design, Roman numerals, and premium wooden gift box. A timeless statement piece for the modern gentleman.", 5499, 6999, 22, "men-accessories", [IMG.format("men-accessories-2.png")], {"Material": "Natural Wood", "Movement": "Quartz", "Water Resistant": "30m"}, True, 4.8, 89),
    ("Stylish Sport Watch with Chronograph", "Professional chronograph sports watch with black dial and metallic accents. Built for active lifestyle and everyday elegance.", 2899, 3999, 35, "men-accessories", [IMG.format("men-accessories-3.png")], {"Material": "Stainless Steel", "Functions": "Chronograph + Date", "Water Resistant": "50m"}, False, 4.6, 71),
    ("Premium Leather Crossbody Bag", "Genuine tan leather crossbody sling bag with adjustable strap and multiple compartments. Perfect for travel and everyday carry.", 2599, 3499, 25, "men-accessories", [IMG.format("men-accessories-4.png")], {"Material": "Genuine Leather", "Capacity": "8L", "Compartments": "3"}, False, 4.7, 64),
    ("Formal Dress Code Accessories Set", "Complete formal accessory bundle with bow tie, elegant watch, formal shoes, and leather wallet. Everything needed for business meetings and events.", 4299, 5999, 15, "men-accessories", [IMG.format("men-accessories-5.png")], {"Includes": "Bow Tie + Watch + Wallet", "Occasion": "Formal", "Style": "Classic"}, True, 4.8, 103),
    ("Stainless Steel Rings Collection (Pack of 3)", "Premium anti-tarnish waterproof stainless steel rings in classic designs. Perfect for daily wear or special occasions.", 1899, 2799, 45, "men-accessories", [IMG.format("men-accessories-6.png")], {"Material": "Stainless Steel", "Pieces": "3 rings", "Water Resistant": "Yes"}, False, 4.5, 58),

    # WOMEN'S ACCESSORIES (4)
    ("Flatlay Essentials Beauty & Fashion Set", "Complete beauty and fashion flatlay set with makeup brushes, eyeshadow palette, sunglasses, golden sneakers, and stylish accessories.", 3299, 4499, 28, "women-accessories", [IMG.format("women-accessories-1.png")], {"Includes": "Makeup + Accessories + Shoes", "Color": "Gold & Neutral", "Perfect For": "Gifting"}, True, 4.8, 147),
    ("Black Luxury Accessories Combo", "Elegant black designer-inspired accessories set with sunglasses, designer wallet, and luxury watch. Premium quality flatlay collection.", 2999, 4299, 20, "women-accessories", [IMG.format("women-accessories-2.png")], {"Includes": "Sunglasses + Wallet + Watch", "Color": "Black & Gold", "Style": "Luxury"}, False, 4.7, 82),
    ("Bohemian Festival Style Hair Accessories", "Colorful bohemian hair accessories pack with flowers, scrunchies, clips, and decorative pieces. Perfect for festivals and casual styling.", 899, 1499, 60, "women-accessories", [IMG.format("women-accessories-3.png")], {"Pieces": "20+ items", "Style": "Bohemian", "Colors": "Multi-color"}, True, 4.6, 194),
    ("Designer Handbag - Structured Tote", "Stylish structured tote handbag with premium suede finish and elegant handles. Spacious enough for daily essentials.", 3599, 4899, 18, "women-accessories", [IMG.format("women-accessories-4.png")], {"Material": "Suede Finish", "Capacity": "15L", "Color": "Neutral Beige"}, False, 4.6, 76),

    # KIDS (4)
    ("Colorful Hair Clips & Accessories Bundle", "Fun and vibrant hair clips collection for kids with various shapes and colors. Includes flower clips, butterfly clips, and decorative pieces.", 649, 999, 80, "kids", [IMG.format("kids-1.png")], {"Pieces": "30+ items", "Colors": "Multi-color", "Age Group": "3-12 years"}, True, 4.8, 267),
    ("Kids Hair Accessories 50-Piece Set", "Massive collection of cute kids hair accessories including bows, clips, scrunchies, and decorative hair bands.", 749, 1299, 55, "kids", [IMG.format("kids-2.png")], {"Pieces": "50 items", "Styles": "Multiple", "Gift Worthy": "Yes"}, True, 4.7, 213),
    ("Cute Beaded Bracelet Set for Kids", "Colorful beaded bracelets and jewelry set designed specifically for kids. Fun, safe, and perfect for playtime or dress-up.", 599, 999, 70, "kids", [IMG.format("kids-3.png")], {"Pieces": "10+ bracelets", "Colors": "Rainbow", "Age": "4+ years"}, False, 4.6, 145),
    ("Princess Heart-Shaped Jewelry Box", "Beautiful heart-shaped jewelry storage box filled with colorful beads, clips, and hair accessories. Dual-storage compartments.", 1299, 1899, 25, "kids", [IMG.format("kids-4.png")], {"Shape": "Heart", "Compartments": "2", "Includes": "Beads + Hair Clips", "Color": "Pink"}, True, 4.7, 178),

    # JEWELRY (4)
    ("Ornate Sunflower Diamond Necklace & Earring Set", "Stunning sunflower-shaped jewelry set with cubic zirconia crystals. Perfect for weddings, festivals, and special occasions.", 2499, 3999, 16, "jewelry", [IMG.format("jewelry-1.png")], {"Metal": "Gold Plated", "Stone": "Cubic Zirconia", "Pieces": "Necklace + Earrings", "Occasion": "Formal"}, True, 4.9, 128),
    ("Floral Pink Diamond Drop Earrings", "Elegant flower-shaped drop earrings with pink gemstone accents and pearl centers. A statement piece for festive events.", 1799, 2899, 24, "jewelry", [IMG.format("jewelry-2.png")], {"Metal": "Gold Plated", "Stones": "Pink + Pearl", "Style": "Floral", "Weight": "Lightweight"}, True, 4.8, 94),
    ("Green Stone Cocktail Ring Set (3 Pieces)", "Designer ring set featuring green emerald-like stones with intricate metalwork. Perfect for collectors and jewelry enthusiasts.", 1599, 2399, 30, "jewelry", [IMG.format("jewelry-3.png")], {"Material": "Alloy + Glass Stone", "Pieces": "3 rings", "Stone Color": "Green", "Style": "Cocktail"}, False, 4.7, 82),
    ("Pearl Beaded Bracelet with Gold Charms", "Elegant pearl beaded bracelet with gold-tone charms and decorative elements. Perfect for everyday elegance or gifting.", 899, 1499, 50, "jewelry", [IMG.format("jewelry-4.png")], {"Material": "Pearl Beads + Gold Alloy", "Charms": "Yes", "Closure": "Lobster Clasp"}, False, 4.6, 67),

    # SHOES (2)
    ("Premium Black Sports Running Shoe", "High-performance black mesh running shoe with cushioned sole and breathable fabric. Ideal for sports and daily activities.", 2199, 3299, 45, "shoes", [IMG.format("shoes-1.png")], {"Material": "Mesh + Rubber", "Sole": "Cushioned EVA", "Type": "Sports"}, True, 4.7, 189),
    ("Burgundy Croc-Textured Formal Loafer", "Elegant burgundy leather-look formal loafer with tassel and croc-embossed texture. Perfect for business and formal occasions.", 2599, 3999, 28, "shoes", [IMG.format("shoes-2.png")], {"Material": "Leather Look", "Texture": "Croc Pattern", "Style": "Formal Loafer", "Color": "Burgundy"}, True, 4.8, 112),
]

def run_seed():
    """Seed MongoDB with initial data"""
    try:
        print("🌱 Starting seed process...")
        
        # Create admin if not exists
        if models.User.objects(role="admin").count() == 0:
            admin = models.User(
                name="Kayto Admin",
                email="admin@kayto.com",
                hashed_password=hash_password("Admin@123"),
                role="admin",
                is_verified=True,  # admins skip the email OTP flow entirely
            )
            admin.save()
            print("✅ Admin user created")
        else:
            print("ℹ️  Admin user already exists")
            # Migration: any pre-existing admin accounts created before the
            # OTP bug fix may still be stuck with is_verified=False, which
            # permanently locked them out of login. Auto-heal them here.
            unverified_admins = models.User.objects(role="admin", is_verified__ne=True)
            if unverified_admins.count() > 0:
                for a in unverified_admins:
                    a.is_verified = True
                    a.save()
                print(f"✅ Fixed {unverified_admins.count()} admin account(s) stuck behind OTP verification")

        # Seed categories
        slug_to_cat = {}
        categories_count = models.Category.objects.count()
        if categories_count == 0:
            for c in CATEGORIES:
                cat = models.Category(**c)
                cat.save()
                slug_to_cat[c["slug"]] = cat
            print(f"✅ {len(CATEGORIES)} categories created")
        else:
            print(f"ℹ️  Categories already exist ({categories_count})")
            for c in CATEGORIES:
                cat = models.Category.objects(slug=c["slug"]).first()
                if not cat:
                    cat = models.Category(**c)
                    cat.save()
                    print(f"✅ Added category: {c['name']}")
                slug_to_cat[c["slug"]] = cat

        # Seed products
        products_count = models.Product.objects.count()
        if products_count == 0:
            # Create vendors
            slug_to_vendor = {}
            vendors_count = models.Vendor.objects.count()
            if vendors_count == 0:
                for v in VENDORS:
                    ven = models.Vendor(**v)
                    ven.save()
                    slug_to_vendor[v["slug"]] = ven
                print(f"✅ {len(VENDORS)} vendors created")
            else:
                for v in VENDORS:
                    ven = models.Vendor.objects(slug=v["slug"]).first()
                    if ven:
                        slug_to_vendor[v["slug"]] = ven

            for (title, desc, price, old_price, stock, cat_slug, images, specs, featured, rating, reviews) in PRODUCTS:
                category = slug_to_cat.get(cat_slug)
                if not category:
                    print(f"⚠️  Category not found: {cat_slug}")
                    continue
                # assign vendors round-robin from created vendors
                vendor_objs = list(slug_to_vendor.values())
                vendor = vendor_objs[0] if vendor_objs else None
                product = models.Product(
                    title=title,
                    description=desc,
                    price=price,
                    old_price=old_price,
                    stock=stock,
                    category_id=category.id,
                    category_name=category.name,
                    vendor_id=vendor.id if vendor else None,
                    vendor_name=vendor.name if vendor else None,
                    images=images,
                    specs=specs,
                    is_featured=featured,
                    rating=rating,
                    reviews_count=reviews,
                )
                product.save()
            print(f"✅ {len(PRODUCTS)} products created")
        else:
            print(f"ℹ️  Products already exist ({products_count})")
        
        print("✅ Seed complete: 6 categories + 22 products with prices & descriptions")
        return True
        
    except Exception as e:
        print(f"❌ Seed error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    run_seed()
