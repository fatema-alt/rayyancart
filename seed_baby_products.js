const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const BABY_PRODUCTS = [
  {
    name: "GOTS Certified Organic Ribbed Cotton Romper (3-Pack)",
    slug: "gots-certified-organic-ribbed-cotton-romper-3pack",
    description: "Ultra-gentle hypoallergenic organic cotton designed for newborns and toddlers. Tested free from harmful dyes, toxic bleaches, and heavy metals. Nickel-free snap closures for effortless diaper changes.",
    price: 1650,
    compareAtPrice: 2100,
    category: "baby",
    subCategory: "Newborn Rompers & Onesies",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 60,
    sizes: "0-3M,3-6M,6-12M,12-18M",
    colors: "Oatmeal,Sage Green,Warm Biscuit",
    isFeatured: true,
    metaTitle: "GOTS Certified Organic Baby Romper 3-Pack | RayyanCart",
    metaDesc: "Certified safe 100% organic cotton baby romper set with nickel-free snaps in Bangladesh."
  },
  {
    name: "Ultra-Soft Bamboo Cotton Hooded Baby Bath Towel Set",
    slug: "ultra-soft-bamboo-cotton-hooded-baby-bath-towel-set",
    description: "3-layer breathable organic bamboo fiber towel with adorable bear ears hood. Hypoallergenic and 3x more absorbent than regular cotton, specifically tailored for sensitive newborn skin after bath time.",
    price: 950,
    compareAtPrice: 1350,
    category: "baby",
    subCategory: "Baby Bath & Care",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 45,
    sizes: "0-12M,1-3Y",
    colors: "Cloud White,Mint Green,Soft Peach",
    isFeatured: true,
    metaTitle: "Bamboo Hooded Baby Bath Towel | RayyanCart Baby Care",
    metaDesc: "Ultra-soft 3-layer bamboo hooded baby towel with bear ears in Bangladesh."
  },
  {
    name: "Anti-Colic Natural Latch Feeding Bottle (240ml)",
    slug: "anti-colic-natural-latch-feeding-bottle-240ml",
    description: "BPA-Free, heat-resistant borosilicate glass with air-free vent system to prevent gas, colic and reflux. Mimics natural breastfeeding latch with ultra-soft flexible silicone nipple.",
    price: 850,
    compareAtPrice: 1200,
    category: "baby",
    subCategory: "Feeding & Nursing",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1594824813589-9a2cfb729e28?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 55,
    sizes: "240ml,160ml",
    colors: "Pure Clear,Pastel Sky,Blush Pink",
    isFeatured: true,
    metaTitle: "Anti-Colic Baby Feeding Bottle | RayyanCart",
    metaDesc: "BPA-free glass anti-colic baby feeding bottle with air-free vent system."
  },
  {
    name: "100% Organic Muslin Cotton Swaddle Blankets (4-Pack)",
    slug: "organic-muslin-cotton-swaddle-blankets-4pack",
    description: "Extra large 120x120cm pre-washed organic muslin swaddles. Ultra-breathable open-weave fabric prevents overheating while keeping baby snug, calm, and sleeping deeper. Versatile as stroller shade or nursing cover.",
    price: 1450,
    compareAtPrice: 1950,
    category: "baby",
    subCategory: "Bedding & Sleep",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 50,
    sizes: "120x120cm",
    colors: "Boho Woodland,Safari Animal,Pure Pastel",
    isFeatured: true,
    metaTitle: "Organic Muslin Baby Swaddles 4-Pack | RayyanCart",
    metaDesc: "Premium 100% organic cotton muslin baby swaddle set in Bangladesh."
  },
  {
    name: "Ergonomic Anti-Flat Head Newborn Shaping Pillow",
    slug: "ergonomic-anti-flat-head-newborn-shaping-pillow",
    description: "Pediatrician-designed memory foam contour pillow with concave center to relieve pressure on baby's delicate skull and prevent plagiocephaly (flat head syndrome). Breathable organic cotton cover keeps baby cool.",
    price: 780,
    compareAtPrice: 1150,
    category: "baby",
    subCategory: "Bedding & Sleep",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 40,
    sizes: "Newborn (0-12M)",
    colors: "Soft Honey,Sky Blue,Blossom Pink",
    isFeatured: true,
    metaTitle: "Anti-Flat Head Baby Shaping Pillow | RayyanCart",
    metaDesc: "Memory foam ergonomic head shaping pillow for newborn baby sleep."
  },
  {
    name: "Food-Grade Silicone Suction Plate & Cutlery Weaning Set",
    slug: "food-grade-silicone-suction-plate-cutlery-set",
    description: "100% platinum food-grade silicone (BPA & Phthalate free). Strong non-slip suction base sticks firmly to high-chair trays. Complete with ergonomic soft spoon and fork that protects tender gums.",
    price: 890,
    compareAtPrice: 1250,
    category: "baby",
    subCategory: "Feeding & Nursing",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 65,
    sizes: "Standard Highchair Size",
    colors: "Sage Green,Mustard Gold,Dusty Blue",
    isFeatured: true,
    metaTitle: "Silicone Baby Suction Plate & Cutlery Set | RayyanCart",
    metaDesc: "Non-slip food grade silicone baby weaning plate and spoon set."
  },
  {
    name: "Montessori Natural Wooden Teething Rattle & Sensory Toy Set",
    slug: "montessori-natural-wooden-teething-rattle-set",
    description: "Handcrafted from smooth, chemical-free natural beechwood and organic crochet cotton beads. Develops early fine motor skills, grasping reflex, and provides natural soothing teething relief.",
    price: 750,
    compareAtPrice: 1050,
    category: "baby",
    subCategory: "Toys & Learning",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 40,
    sizes: "Infant Handheld",
    colors: "Natural Beech,Pastel Rainbow",
    isFeatured: true,
    metaTitle: "Montessori Wooden Baby Teething Toys | RayyanCart",
    metaDesc: "Natural beechwood sensory baby rattle and teether set in Bangladesh."
  },
  {
    name: "Waterproof Deep-Pocket Silicone Feeding Bibs (2-Pack)",
    slug: "waterproof-deep-pocket-silicone-feeding-bibs-2pack",
    description: "Super lightweight, flexible silicone bib with wide spill-catcher pocket that stays open. 4 adjustable neck buttons suitable for 6 to 36 months. Waterproof and easy 1-wipe clean.",
    price: 590,
    compareAtPrice: 850,
    category: "baby",
    subCategory: "Feeding & Nursing",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 80,
    sizes: "6M-36M Adjustable",
    colors: "Olive & Oat,Terracotta & Sand",
    isFeatured: false,
    metaTitle: "Waterproof Silicone Baby Bibs (2-Pack) | RayyanCart",
    metaDesc: "Easy-clean waterproof silicone bibs with food catching deep pocket."
  },
  {
    name: "Safe Electric Baby Nail Trimmer with LED Night Light",
    slug: "safe-electric-baby-nail-trimmer-led-light",
    description: "Whisper-quiet motor (35dB) safely files tiny soft fingernails and cuticles without harming delicate skin. Includes 6 cushioned grinding pads for all infant stages and built-in front LED spotlight.",
    price: 820,
    compareAtPrice: 1190,
    category: "baby",
    subCategory: "Baby Bath & Care",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1510154221590-ff63e90a136f?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 35,
    sizes: "Compact Handheld",
    colors: "Pastel Mint,Baby Pink",
    isFeatured: true,
    metaTitle: "Electric Baby Nail Trimmer with LED Light | RayyanCart",
    metaDesc: "Safe silent electric nail filer for infants and toddlers in Bangladesh."
  },
  {
    name: "Ergonomic 4-in-1 Breathable Baby Wrap Carrier",
    slug: "ergonomic-4in1-breathable-baby-wrap-carrier",
    description: "Evenly distributes baby weight across parent shoulders and hips to prevent back strain. Certified ergonomic M-position for healthy hip development. Premium modal cotton stretch blend.",
    price: 1950,
    compareAtPrice: 2750,
    category: "baby",
    subCategory: "Baby Gear & Travel",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 25,
    sizes: "Free Size (Adjustable)",
    colors: "Charcoal Slate,Pure Heather Grey,Oat Beige",
    isFeatured: true,
    metaTitle: "Ergonomic Baby Wrap Carrier Sling | RayyanCart",
    metaDesc: "Breathable all-position baby wrap carrier sling for newborns to toddlers."
  },
  {
    name: "High-Contrast Soft Cloth Crinkle Sensory Book",
    slug: "high-contrast-soft-cloth-crinkle-sensory-book",
    description: "BPA-free non-toxic fabric with squeaker, crinkle paper pages, and tactile 3D animal tails. Washable, tear-resistant, ideal for early cognitive brain development and tummy time engagement.",
    price: 480,
    compareAtPrice: 700,
    category: "baby",
    subCategory: "Toys & Learning",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 70,
    sizes: "Standard Infant Book",
    colors: "Jungle Tails,Farm Friends",
    isFeatured: false,
    metaTitle: "Soft Cloth Baby Crinkle Book | RayyanCart",
    metaDesc: "High contrast soft cloth sensory crinkle book for infants."
  },
  {
    name: "Pure Combed Cotton Hand-Knit Baby Cardigan & Beanie Set",
    slug: "pure-combed-cotton-handknit-baby-cardigan-set",
    description: "Chunky knit organic cotton with wooden buttons. Keeps newborn warm and breathable without any synthetic scratchiness. Perfect for hospital homecoming or winter outings.",
    price: 1350,
    compareAtPrice: 1850,
    category: "baby",
    subCategory: "Baby Clothing",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80"
    ]),
    stock: 30,
    sizes: "0-6M,6-12M,12-24M",
    colors: "Warm Beige,Forest Moss,Dusty Terracotta",
    isFeatured: true,
    metaTitle: "Hand-Knit Baby Cardigan & Beanie Set | RayyanCart",
    metaDesc: "100% combed cotton cozy knitted baby sweater and hat set."
  }
];

const NEW_CATEGORIES = [
  {
    id: "cat-baby",
    name: "Baby Clothes & Essentials",
    slug: "baby",
    image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-women",
    name: "Women's Clothing",
    slug: "women",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-watch",
    name: "Watch & Accessories",
    slug: "watch",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-bags",
    name: "Bags & Travel",
    slug: "bags",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-saree",
    name: "Saree Atelier",
    slug: "saree",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-men",
    name: "Men's Clothing",
    slug: "men",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-genz",
    name: "Gen-Z Streetwear",
    slug: "genz",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80",
  },
];

async function seed() {
  console.log("Updating Baby Products in RayyanCart database...");
  for (const prod of BABY_PRODUCTS) {
    const p = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: prod,
      create: prod,
    });
    console.log("✓ Updated Baby Product:", p.name);
  }

  await prisma.siteSetting.upsert({
    where: { key: "store_categories" },
    update: { value: JSON.stringify(NEW_CATEGORIES) },
    create: { key: "store_categories", value: JSON.stringify(NEW_CATEGORIES) },
  });
  console.log("✓ Categories synced successfully.");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
