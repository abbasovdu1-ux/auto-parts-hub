import { MovementType, Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { normalizeBoxCode } from "./format";
import { productMatchesQuery } from "./search";

export type ProductWithStock = Prisma.ProductGetPayload<{
  include: {
    stockItems: {
      include: {
        storageBox: true;
      };
    };
  };
}>;

export type BoxWithStock = Prisma.StorageBoxGetPayload<{
  include: {
    stockItems: {
      include: {
        product: true;
      };
    };
  };
}>;

export function totalQuantity(product: ProductWithStock) {
  return product.stockItems.reduce((sum, item) => sum + item.quantity, 0);
}

export function sortedStockItems(product: ProductWithStock) {
  return [...product.stockItems].sort((a, b) => a.storageBox.code.localeCompare(b.storageBox.code));
}

export async function getDashboardProducts(query = "") {
  const products = await prisma.product.findMany({
    include: { stockItems: { include: { storageBox: true } } },
    orderBy: { name: "asc" }
  });

  const filtered = products.filter((product) => productMatchesQuery(product, query));
  return (query ? filtered : filtered.filter((product) => totalQuantity(product) > 0).slice(0, 24)).map((product) => ({
    ...product,
    stockItems: sortedStockItems(product)
  }));
}

export async function getProducts(query = "") {
  const products = await prisma.product.findMany({
    include: { stockItems: { include: { storageBox: true } } },
    orderBy: { name: "asc" }
  });

  return products
    .filter((product) => productMatchesQuery(product, query))
    .map((product) => ({ ...product, stockItems: sortedStockItems(product) }));
}

export async function getProductDetail(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      stockItems: {
        include: { storageBox: true },
        orderBy: { updatedAt: "desc" }
      },
      movements: {
        include: { storageBox: true, targetStorageBox: true },
        orderBy: { createdAt: "desc" },
        take: 50
      }
    }
  });
}

export async function getProductOptions() {
  return prisma.product.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });
}

export async function getBoxes(query = "") {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const normalizedBoxQuery = normalizeBoxCode(query).toLocaleLowerCase();
  const boxes = await prisma.storageBox.findMany({
    include: { stockItems: { include: { product: true } } },
    orderBy: { code: "asc" }
  });

  return boxes
    .filter((box) => {
      if (!normalizedQuery) return true;
      if (box.code.toLocaleLowerCase().includes(normalizedBoxQuery)) return true;
      return [
        box.code,
        box.locationNote,
        box.description,
        ...box.stockItems.flatMap((item) => [
          item.product.name,
          item.product.category,
          item.product.synonyms,
          item.product.description
        ])
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    })
    .map((box) => ({
      ...box,
      stockItems: [...box.stockItems].sort((a, b) => a.product.name.localeCompare(b.product.name))
    }));
}

export async function getBoxOptions() {
  return prisma.storageBox.findMany({
    select: { id: true, code: true, locationNote: true },
    orderBy: { code: "asc" }
  });
}

export async function getBoxByCode(code: string) {
  return prisma.storageBox.findUnique({
    where: { code: normalizeBoxCode(code) },
    include: {
      stockItems: {
        include: { product: true },
        orderBy: { updatedAt: "desc" }
      }
    }
  });
}

export async function getOpenCart() {
  return prisma.saleCart.findFirst({
    where: { status: "OPEN" },
    include: {
      items: {
        include: { product: true, storageBox: true },
        orderBy: { id: "asc" }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function getLowStockProducts() {
  const products = await prisma.product.findMany({
    include: { stockItems: { include: { storageBox: true } } },
    orderBy: { name: "asc" }
  });

  return products
    .map((product) => ({ ...product, stockItems: sortedStockItems(product), total: totalQuantity(product) }))
    .filter((product) => product.total <= product.minStock);
}

export type MovementFilters = {
  query?: string;
  type?: string;
  date?: string;
};

export async function getMovements(filters: MovementFilters) {
  const where: Prisma.StockMovementWhereInput = {};
  const type = filters.type as MovementType | undefined;

  if (type && Object.values(MovementType).includes(type)) {
    where.type = type;
  }

  if (filters.date) {
    const from = new Date(`${filters.date}T00:00:00.000`);
    const to = new Date(`${filters.date}T23:59:59.999`);
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime())) {
      where.createdAt = { gte: from, lte: to };
    }
  }

  const movements = await prisma.stockMovement.findMany({
    where,
    include: { product: true, storageBox: true, targetStorageBox: true },
    orderBy: { createdAt: "desc" },
    take: 500
  });

  const normalizedQuery = filters.query?.trim().toLocaleLowerCase();
  if (!normalizedQuery) {
    return movements;
  }

  return movements.filter((movement) =>
    [
      movement.product.name,
      movement.product.category,
      movement.product.synonyms,
      movement.storageBox?.code,
      movement.targetStorageBox?.code,
      movement.note
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase()
      .includes(normalizedQuery)
  );
}
