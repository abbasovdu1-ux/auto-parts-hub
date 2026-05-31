import { MovementType, PrismaClient } from "@prisma/client";
import { normalizeBoxCode } from "./format";
import { prisma } from "./prisma";

export type ImportKind = "products" | "boxes" | "stock";
export type ImportRow = Record<string, unknown>;

export type ImportStats = {
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  errors: string[];
};

type DbClient = PrismaClient;

function blankStats(): ImportStats {
  return { created: 0, updated: 0, skipped: 0, failed: 0, errors: [] };
}

function readValue(row: ImportRow, column: string) {
  const found = Object.entries(row).find(([key]) => key.trim().toLocaleLowerCase() === column.toLocaleLowerCase());
  return found?.[1];
}

function text(row: ImportRow, column: string) {
  const value = readValue(row, column);
  const normalized = String(value ?? "").trim();
  return normalized.length ? normalized : null;
}

function optionalInt(row: ImportRow, column: string) {
  const value = text(row, column);
  if (value === null) return undefined;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new Error(`${column} 0 və ya daha böyük tam ədəd olmalıdır.`);
  }
  return number;
}

function requiredInt(row: ImportRow, column: string) {
  const number = optionalInt(row, column);
  if (number === undefined) {
    throw new Error(`${column} vacibdir.`);
  }
  return number;
}

function addError(stats: ImportStats, rowNumber: number, error: unknown) {
  stats.failed += 1;
  stats.errors.push(`${rowNumber}-ci sətir: ${error instanceof Error ? error.message : "Naməlum xəta"}`);
}

export async function applyImportRows(kind: ImportKind, rows: ImportRow[], db: DbClient = prisma) {
  const stats = blankStats();

  for (const [index, row] of rows.entries()) {
    const rowNumber = index + 2;

    try {
      if (kind === "products") {
        const name = text(row, "name");
        if (!name) throw new Error("name vacibdir.");

        const existing = await db.product.findUnique({ where: { name } });
        const data = {
          category: text(row, "category"),
          synonyms: text(row, "synonyms"),
          description: text(row, "description"),
          minStock: optionalInt(row, "minStock") ?? 0
        };

        if (existing) {
          await db.product.update({
            where: { id: existing.id },
            data
          });
          stats.updated += 1;
        } else {
          await db.product.create({ data: { name, ...data } });
          stats.created += 1;
        }
      }

      if (kind === "boxes") {
        const code = normalizeBoxCode(text(row, "code"));
        if (!code) throw new Error("code vacibdir.");

        const existing = await db.storageBox.findUnique({ where: { code } });
        const data = {
          locationNote: text(row, "locationNote"),
          description: text(row, "description")
        };

        if (existing) {
          await db.storageBox.update({ where: { id: existing.id }, data });
          stats.updated += 1;
        } else {
          await db.storageBox.create({ data: { code, ...data } });
          stats.created += 1;
        }
      }

      if (kind === "stock") {
        const productName = text(row, "productName");
        const boxCode = normalizeBoxCode(text(row, "boxCode"));
        const quantity = requiredInt(row, "quantity");

        if (!productName) throw new Error("productName vacibdir.");
        if (!boxCode) throw new Error("boxCode vacibdir.");

        const product = await db.product.upsert({
          where: { name: productName },
          create: {
            name: productName
          },
          update: {}
        });

        const box = await db.storageBox.upsert({
          where: { code: boxCode },
          create: { code: boxCode },
          update: {}
        });

        const existing = await db.stockItem.findUnique({
          where: { productId_storageBoxId: { productId: product.id, storageBoxId: box.id } }
        });

        if ((existing?.quantity ?? 0) === quantity) {
          stats.skipped += 1;
          continue;
        }

        if (quantity === 0) {
          if (existing) {
            await db.stockItem.delete({ where: { id: existing.id } });
          }
        } else {
          await db.stockItem.upsert({
            where: { productId_storageBoxId: { productId: product.id, storageBoxId: box.id } },
            create: { productId: product.id, storageBoxId: box.id, quantity },
            update: { quantity }
          });
        }

        await db.stockMovement.create({
          data: {
            productId: product.id,
            storageBoxId: box.id,
            type: MovementType.IMPORT,
            quantity,
            note: `Excel importu sayı ${existing?.quantity ?? 0}-dən ${quantity}-ə dəyişdi`
          }
        });

        if (existing) {
          stats.updated += 1;
        } else {
          stats.created += 1;
        }
      }
    } catch (error) {
      addError(stats, rowNumber, error);
    }
  }

  return stats;
}
