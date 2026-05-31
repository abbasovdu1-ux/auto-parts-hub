import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { formatDate } from "../../../lib/format";
import { movementTypeLabels } from "../../../lib/labels";
import { getBoxes, getLowStockProducts, getMovements, getProducts, totalQuantity } from "../../../lib/queries";
import { prisma } from "../../../lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind") ?? "inventory";
  const workbook = XLSX.utils.book_new();

  if (kind === "inventory" || kind === "products") {
    const products = await getProducts();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        products.map((product) => ({
          name: product.name,
          category: product.category ?? "",
          synonyms: product.synonyms ?? "",
          description: product.description ?? "",
          minStock: product.minStock,
          totalStock: totalQuantity(product),
          imageUrl: product.imageUrl ?? ""
        }))
      ),
      "Hissələr"
    );
  }

  if (kind === "inventory" || kind === "boxes") {
    const boxes = await getBoxes();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        boxes.map((box) => ({
          code: box.code,
          locationNote: box.locationNote ?? "",
          description: box.description ?? "",
          productCount: box.stockItems.length,
          totalPieces: box.stockItems.reduce((sum, item) => sum + item.quantity, 0)
        }))
      ),
      "Qutular"
    );
  }

  if (kind === "inventory" || kind === "stock") {
    const stock = await prisma.stockItem.findMany({
      include: { product: true, storageBox: true },
      orderBy: [{ storageBox: { code: "asc" } }, { product: { name: "asc" } }]
    });
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        stock.map((item) => ({
          productName: item.product.name,
          boxCode: item.storageBox.code,
          quantity: item.quantity,
          category: item.product.category ?? "",
          locationNote: item.storageBox.locationNote ?? ""
        }))
      ),
      "Stok"
    );
  }

  if (kind === "inventory" || kind === "low-stock") {
    const products = await getLowStockProducts();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        products.map((product) => ({
          name: product.name,
          category: product.category ?? "",
          currentTotal: product.total,
          minStock: product.minStock,
          boxes: product.stockItems.map((item) => `${item.storageBox.code}: ${item.quantity}`).join(", ")
        }))
      ),
      "Az Qalanlar"
    );
  }

  if (kind === "inventory" || kind === "movements") {
    const movements = await getMovements({});
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        movements.map((movement) => ({
          date: formatDate(movement.createdAt),
          product: movement.product.name,
          box: movement.storageBox?.code ?? "",
          targetBox: movement.targetStorageBox?.code ?? "",
          type: movementTypeLabels[movement.type],
          quantity: movement.quantity,
          note: movement.note ?? ""
        }))
      ),
      "Tarixçə"
    );
  }

  if (workbook.SheetNames.length === 0) {
    return NextResponse.json({ error: "Export növü tapılmadı." }, { status: 400 });
  }

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  const fileName = `mercedes-anbar-${kind}-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${fileName}"`
    }
  });
}
