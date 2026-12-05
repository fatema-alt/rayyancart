const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function run() {
  const prods = await p.product.findMany();
  console.log('Total Products in DB:', prods.length);

  const bad = prods.filter(x => 
    x.images.includes('1584308666744') || 
    x.images.includes('1533227268428') || 
    x.images.includes('1555252333')
  );
  console.log('Total Unwanted/Medicine Images in DB:', bad.length);

  const feeding = prods.filter(x => x.category === 'feeding-nursing');
  console.log('\n--- FEEDING PRODUCTS AUDIT (Total: ' + feeding.length + ') ---');
  feeding.forEach((x, i) => {
    let img = 'none';
    try { img = JSON.parse(x.images)[0]; } catch(e) {}
    console.log((i+1) + '. ' + x.name + ' -> ' + img);
  });

  const settings = await p.siteSetting.findUnique({ where: { key: 'storefront_theme_config' } });
  if (settings) {
    const hasBad = settings.value.includes('1584308666744');
    console.log('\nStorefront theme hero contains medicine image:', hasBad);
  }
}

run().catch(console.error).finally(() => p.$disconnect());
