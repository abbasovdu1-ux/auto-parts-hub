import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const boxes = Array.from({ length: 50 }, (_, index) => ({
  code: `B-${String(index + 1).padStart(3, "0")}`,
  locationNote: null,
  description: null
}));

async function main() {
  await prisma.saleCartItem.deleteMany();
  await prisma.saleCart.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.stockItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.storageBox.deleteMany();

  for (const box of boxes) {
    await prisma.storageBox.create({ data: box });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
