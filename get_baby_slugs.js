const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
prisma.product.findMany({ where: { category: "baby" }, select: { slug: true, name: true } }).then(p => {
  console.log(JSON.stringify(p, null, 2));
  prisma.$disconnect();
});
