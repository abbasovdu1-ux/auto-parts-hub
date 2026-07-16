import { MovementType, Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { normalizeBoxCode } from "./format";
import { productMatchesQuery } from "./search";
import { mockBoxes, mockProducts } from "./mock-data";

export const DEMO_MODE = process.env.DEMO_MODE === "true" || !process.env.DATABASE_URL;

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

export type ProductDetail = Prisma.ProductGetPayload<{
  include: {
    stockItems: { include: { storageBox: true } };
    movements: { include: { storageBox: true; targetStorageBox: true } };
  };
}>;

export function totalQuantity(product: ProductWithStock) {
  return product.stockItems.reduce((sum, item) => sum + item.quantity, 0);
}

export function sortedStockItems(product: ProductWithStock) {
  return [...product.stockItems].sort((a, b) => a.storageBox.code.localeCompare(b.storageBox.code));
}

export async function getDashboardStats() {
  if (DEMO_MODE) {
    const totals = mockProducts.map(totalQuantity);
    return {
      totalParts: mockProducts.length,
      totalUnits: totals.reduce((sum, quantity) => sum + quantity, 0),
      lowStockParts: mockProducts.filter((product) => totalQuantity(product) <= product.minStock).length,
      salesToday: 0
    };
  }

  const products = await prisma.product.findMany({
    include: { stockItems: { include: { storageBox: true } } }
  });
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const salesToday = await prisma.stockMovement.count({
    where: {
      type: MovementType.SALE,
      createdAt: { gte: today }
    }
  });

  return {
    totalParts: products.length,
    totalUnits: products.reduce((sum, product) => sum + totalQuantity(product), 0),
    lowStockParts: products.filter((product) => totalQuantity(product) <= product.minStock).length,
    salesToday
  };
}

export async function getDashboardProducts(query = "") {
  if (DEMO_MODE) {
    const filtered = mockProducts.filter((product) => productMatchesQuery(product, query));
    return (query ? filtered : filtered.filter((product) => totalQuantity(product) > 0).slice(0, 24)).map((product) => ({
      ...product,
      stockItems: sortedStockItems(product)
    }));
  }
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
  if (DEMO_MODE) {
    return mockProducts.filter((product) => productMatchesQuery(product, query)).map((product) => ({
      ...product,
      stockItems: sortedStockItems(product)
    }));
  }
  const products = await prisma.product.findMany({
    include: { stockItems: { include: { storageBox: true } } },
    orderBy: { name: "asc" }
  });

  return products
    .filter((product) => productMatchesQuery(product, query))
    .map((product) => ({ ...product, stockItems: sortedStockItems(product) }));
}

export async function getProductDetail(id: string): Promise<ProductDetail | null> {
  if (DEMO_MODE) {
    const product = mockProducts.find((currentProduct) => currentProduct.id === id);
    return product ? ({ ...product, movements: [] } as ProductDetail) : null;
  }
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
  if (DEMO_MODE) return mockProducts.map(({ id, name }) => ({ id, name }));
  return prisma.product.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });
}

export async function getBoxes(query = "") {
  if (DEMO_MODE) {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return mockBoxes.filter((currentBox) => !normalizedQuery || `${currentBox.code} ${currentBox.locationNote}`.toLocaleLowerCase().includes(normalizedQuery));
  }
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
  if (DEMO_MODE) return mockBoxes.map(({ id, code, locationNote }) => ({ id, code, locationNote }));
  return prisma.storageBox.findMany({
    select: { id: true, code: true, locationNote: true },
    orderBy: { code: "asc" }
  });
}

export async function getBoxByCode(code: string) {
  if (DEMO_MODE) return mockBoxes.find((currentBox) => currentBox.code === normalizeBoxCode(code)) ?? null;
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
  if (DEMO_MODE) return null;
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
  if (DEMO_MODE) {
    return mockProducts.map((product) => ({ ...product, stockItems: sortedStockItems(product), total: totalQuantity(product) })).filter((product) => product.total <= product.minStock);
  }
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
  if (DEMO_MODE) return [];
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
