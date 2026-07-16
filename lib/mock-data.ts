import type { ProductWithStock } from "./queries";

const now = new Date("2026-07-16T10:00:00.000Z");

function box(id: string, code: string, locationNote: string) {
  return {
    id,
    code,
    locationNote,
    description: "Demo lager box",
    createdAt: now,
    updatedAt: now
  };
}

const boxes = [
  box("box-w211", "W211-A01", "Regal A · Reihe 01"),
  box("box-w210", "W210-B04", "Regal B · Reihe 04"),
  box("box-w203", "W203-C02", "Regal C · Reihe 02")
];

export const mockProducts: ProductWithStock[] = [
  {
    id: "demo-1",
    name: "Mercedes W211 sol fara",
    category: "İşıqlandırma",
    synonyms: "W211, E-Class, fara, OEM A2118200961",
    description: "Sol ön fara. OEM: A2118200961.",
    purchasePrice: 85,
    sellingPrice: 140,
    minStock: 2,
    imageUrl: null,
    createdAt: now,
    updatedAt: now,
    stockItems: [
      { id: "stock-1", productId: "demo-1", storageBoxId: "box-w211", quantity: 4, createdAt: now, updatedAt: now, storageBox: boxes[0] }
    ]
  },
  {
    id: "demo-2",
    name: "Mercedes W210 ön qanad",
    category: "Kuzov",
    synonyms: "W210, qanad, Kotflügel, OEM A2108800218",
    description: "Sol ön qanad. OEM: A2108800218.",
    purchasePrice: 45,
    sellingPrice: 90,
    minStock: 1,
    imageUrl: null,
    createdAt: now,
    updatedAt: now,
    stockItems: [
      { id: "stock-2", productId: "demo-2", storageBoxId: "box-w210", quantity: 1, createdAt: now, updatedAt: now, storageBox: boxes[1] }
    ]
  },
  {
    id: "demo-3",
    name: "Mercedes W203 şüşəqaldıran motoru",
    category: "Elektrik",
    synonyms: "W203, M271, şüşəqaldıran, OEM A2038203142",
    description: "Ön qapı üçün motor. OEM: A2038203142.",
    purchasePrice: 30,
    sellingPrice: 65,
    minStock: 2,
    imageUrl: null,
    createdAt: now,
    updatedAt: now,
    stockItems: [
      { id: "stock-3", productId: "demo-3", storageBoxId: "box-w203", quantity: 0, createdAt: now, updatedAt: now, storageBox: boxes[2] }
    ]
  }
];

export const mockBoxes = boxes.map((storageBox) => ({
  ...storageBox,
  stockItems: mockProducts.flatMap((product) =>
    product.stockItems
      .filter((item) => item.storageBoxId === storageBox.id)
      .map((item) => ({ ...item, product }))
  )
}));
