const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const prods = await prisma.product.findMany({ select: { id: true, name: true, category: true, price: true } });
  console.log("PRODUCTS IN DB: " + prods.length);
  prods.forEach(p => console.log("- [" + p.category + "] " + p.name + " (" + p.price + " BDT)"));
  const settings = await prisma.siteSetting.findMany({ where: { key: "store_categories" } });
  console.log("STORE CATEGORIES:", settings[0]?.value || "DEFAULT");
}
run().finally(() => prisma.$disconnect());
