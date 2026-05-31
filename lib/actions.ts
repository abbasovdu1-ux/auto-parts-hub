"use server";

import { MovementType, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  formRequiredInt,
  formRequiredText,
  formText,
  normalizeBoxCode,
  withMessage
} from "./format";
import { applyImportRows, ImportKind, ImportRow } from "./importers";
import { prisma } from "./prisma";

type Tx = Prisma.TransactionClient;

function redirectTo(formData: FormData, fallback: string) {
  const value = String(formData.get("redirectTo") ?? fallback);
  return value.startsWith("/") ? value : fallback;
}

function requirePositiveQuantity(formData: FormData) {
  const quantity = formRequiredInt(formData.get("quantity"), "Say");
  if (quantity <= 0) {
    throw new Error("Say 0-dan böyük olmalıdır.");
  }
  return quantity;
}

async function setStockQuantity(tx: Tx, productId: string, storageBoxId: string, quantity: number) {
  if (quantity < 0) throw new Error("Say mənfi ola bilməz.");

  const existing = await tx.stockItem.findUnique({
    where: { productId_storageBoxId: { productId, storageBoxId } }
  });

  if (quantity === 0) {
    if (existing) {
      await tx.stockItem.delete({ where: { id: existing.id } });
    }
    return;
  }

  await tx.stockItem.upsert({
    where: { productId_storageBoxId: { productId, storageBoxId } },
    create: { productId, storageBoxId, quantity },
    update: { quantity }
  });
}

async function changeStockQuantity(tx: Tx, productId: string, storageBoxId: string, delta: number) {
  const existing = await tx.stockItem.findUnique({
    where: { productId_storageBoxId: { productId, storageBoxId } }
  });
  const nextQuantity = (existing?.quantity ?? 0) + delta;
  await setStockQuantity(tx, productId, storageBoxId, nextQuantity);
  return { previousQuantity: existing?.quantity ?? 0, nextQuantity };
}

async function getOrCreateOpenCart(tx: Tx) {
  const cart = await tx.saleCart.findFirst({
    where: { status: "OPEN" },
    orderBy: { createdAt: "desc" }
  });

  if (cart) return cart;
  return tx.saleCart.create({ data: { status: "OPEN" } });
}

export async function saveProductAction(formData: FormData) {
  const id = formText(formData.get("id"));
  const name = formRequiredText(formData.get("name"), "Hissənin adı");
  const target = redirectTo(formData, "/products");
  const existing = await prisma.product.findUnique({ where: { name } });

  if (existing && existing.id !== id) {
    redirect(withMessage(target, "error", "Bu adla başqa hissə artıq var."));
  }

  const data = {
    name,
    category: formText(formData.get("category")),
    synonyms: formText(formData.get("synonyms")),
    description: formText(formData.get("description")),
    minStock: formText(formData.get("minStock")) ? formRequiredInt(formData.get("minStock"), "Minimum stok") : 0,
    imageUrl: formText(formData.get("imageUrl"))
  };

  if (id) {
    await prisma.product.update({ where: { id }, data });
    revalidatePath(`/products/${id}`);
  } else {
    await prisma.product.create({ data });
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/low-stock");
  redirect(withMessage(target, "message", "Hissə yadda saxlandı."));
}

export async function deleteProductAction(formData: FormData) {
  const id = formRequiredText(formData.get("id"), "Hissə");
  const target = redirectTo(formData, "/products");
  const product = await prisma.product.findUnique({
    where: { id },
    include: { stockItems: true }
  });

  if (!product) {
    redirect(withMessage(target, "error", "Hissə tapılmadı."));
  }

  const total = product.stockItems.reduce((sum, item) => sum + item.quantity, 0);
  if (total > 0) {
    redirect(withMessage(target, "error", "Bu hissənin stoku var, silmək olmaz."));
  }

  await prisma.product.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/products");
  redirect(withMessage(target, "message", "Hissə silindi."));
}

export async function saveBoxAction(formData: FormData) {
  const id = formText(formData.get("id"));
  const code = normalizeBoxCode(formData.get("code"));
  const target = redirectTo(formData, "/boxes");

  if (!code) {
    redirect(withMessage(target, "error", "Qutu kodu mütləq yazılmalıdır."));
  }

  const existing = await prisma.storageBox.findUnique({ where: { code } });
  if (existing && existing.id !== id) {
    redirect(withMessage(target, "error", "Bu kodla başqa qutu artıq var."));
  }

  const data = {
    code,
    locationNote: formText(formData.get("locationNote")),
    description: formText(formData.get("description"))
  };

  if (id) {
    await prisma.storageBox.update({ where: { id }, data });
    revalidatePath(`/boxes/${code}`);
  } else {
    await prisma.storageBox.create({ data });
  }

  revalidatePath("/");
  revalidatePath("/boxes");
  redirect(withMessage(target, "message", "Qutu yadda saxlandı."));
}

export async function deleteBoxAction(formData: FormData) {
  const id = formRequiredText(formData.get("id"), "Qutu");
  const target = redirectTo(formData, "/boxes");
  const box = await prisma.storageBox.findUnique({ where: { id }, include: { stockItems: true } });

  if (!box) {
    redirect(withMessage(target, "error", "Qutu tapılmadı."));
  }

  const total = box.stockItems.reduce((sum, item) => sum + item.quantity, 0);
  if (total > 0) {
    redirect(withMessage(target, "error", "Bu qutuda hissələr var, silmək olmaz."));
  }

  await prisma.storageBox.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/boxes");
  redirect(withMessage(target, "message", "Qutu silindi."));
}

export async function openBoxAction(formData: FormData) {
  const code = normalizeBoxCode(formData.get("boxCode"));
  if (!code) {
    redirect(withMessage("/", "error", "Əvvəl qutu kodunu yaz."));
  }

  const box = await prisma.storageBox.findUnique({ where: { code } });
  if (box) {
    redirect(`/boxes/${encodeURIComponent(code)}`);
  }

  redirect(`/boxes?missingBox=${encodeURIComponent(code)}`);
}

export async function addStockAction(formData: FormData) {
  const productId = formRequiredText(formData.get("productId"), "Hissə");
  const storageBoxId = formRequiredText(formData.get("storageBoxId"), "Qutu");
  const quantity = requirePositiveQuantity(formData);
  const note = formText(formData.get("note"));
  const target = redirectTo(formData, "/");

  await prisma.$transaction(async (tx) => {
    await changeStockQuantity(tx, productId, storageBoxId, quantity);
    await tx.stockMovement.create({
      data: { productId, storageBoxId, type: MovementType.ADD, quantity, note }
    });
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/boxes");
  revalidatePath("/low-stock");
  redirect(withMessage(target, "message", "Stok əlavə edildi."));
}

export async function removeStockAction(formData: FormData) {
  const productId = formRequiredText(formData.get("productId"), "Hissə");
  const storageBoxId = formRequiredText(formData.get("storageBoxId"), "Qutu");
  const quantity = requirePositiveQuantity(formData);
  const note = formText(formData.get("note"));
  const target = redirectTo(formData, "/");
  let error: string | null = null;

  try {
    await prisma.$transaction(async (tx) => {
      const result = await changeStockQuantity(tx, productId, storageBoxId, -quantity);
      if (result.nextQuantity < 0) throw new Error("Bu qutuda kifayət qədər stok yoxdur.");
      await tx.stockMovement.create({
        data: { productId, storageBoxId, type: MovementType.REMOVE, quantity, note }
      });
    });
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Stok çıxarıla bilmədi.";
  }

  if (error) redirect(withMessage(target, "error", error));

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/boxes");
  revalidatePath("/low-stock");
  redirect(withMessage(target, "message", "Stok çıxarıldı."));
}

export async function correctStockAction(formData: FormData) {
  const productId = formRequiredText(formData.get("productId"), "Hissə");
  const storageBoxId = formRequiredText(formData.get("storageBoxId"), "Qutu");
  const quantity = formRequiredInt(formData.get("quantity"), "Say");
  const note = formText(formData.get("note"));
  const target = redirectTo(formData, "/");

  await prisma.$transaction(async (tx) => {
    const existing = await tx.stockItem.findUnique({
      where: { productId_storageBoxId: { productId, storageBoxId } }
    });
    await setStockQuantity(tx, productId, storageBoxId, quantity);
    await tx.stockMovement.create({
      data: {
        productId,
        storageBoxId,
        type: MovementType.CORRECTION,
        quantity,
        note: note ?? `${existing?.quantity ?? 0}-dən ${quantity}-ə düzəldildi`
      }
    });
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/boxes");
  revalidatePath("/low-stock");
  redirect(withMessage(target, "message", "Stok düzəldildi."));
}

export async function moveStockAction(formData: FormData) {
  const productId = formRequiredText(formData.get("productId"), "Hissə");
  const storageBoxId = formRequiredText(formData.get("storageBoxId"), "Mənbə qutu");
  const targetStorageBoxId = formRequiredText(formData.get("targetStorageBoxId"), "Hədəf qutu");
  const quantity = requirePositiveQuantity(formData);
  const note = formText(formData.get("note"));
  const target = redirectTo(formData, "/");
  let error: string | null = null;

  if (storageBoxId === targetStorageBoxId) {
    redirect(withMessage(target, "error", "Başqa hədəf qutu seç."));
  }

  try {
    await prisma.$transaction(async (tx) => {
      const source = await changeStockQuantity(tx, productId, storageBoxId, -quantity);
      if (source.nextQuantity < 0) throw new Error("Mənbə qutuda kifayət qədər stok yoxdur.");
      await changeStockQuantity(tx, productId, targetStorageBoxId, quantity);
      await tx.stockMovement.create({
        data: {
          productId,
          storageBoxId,
          targetStorageBoxId,
          type: MovementType.MOVE,
          quantity,
          note
        }
      });
    });
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Stok köçürülə bilmədi.";
  }

  if (error) redirect(withMessage(target, "error", error));

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/boxes");
  redirect(withMessage(target, "message", "Stok köçürüldü."));
}

export async function addNewProductToBoxAction(formData: FormData) {
  const storageBoxId = formRequiredText(formData.get("storageBoxId"), "Qutu");
  const name = formRequiredText(formData.get("name"), "Hissənin adı");
  const quantity = requirePositiveQuantity(formData);
  const target = redirectTo(formData, "/boxes");
  const existing = await prisma.product.findUnique({ where: { name } });

  if (existing) {
    redirect(withMessage(target, "error", "Bu adda hissə artıq var. Mövcud hissəni əlavə et bölməsindən istifadə et."));
  }

  await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name,
        category: formText(formData.get("category")),
        synonyms: formText(formData.get("synonyms")),
        minStock: formText(formData.get("minStock")) ? formRequiredInt(formData.get("minStock"), "Minimum stok") : 0
      }
    });
    await setStockQuantity(tx, product.id, storageBoxId, quantity);
    await tx.stockMovement.create({
      data: {
        productId: product.id,
        storageBoxId,
        type: MovementType.ADD,
        quantity,
        note: "Hissə birbaşa qutuda yaradıldı"
      }
    });
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/boxes");
  redirect(withMessage(target, "message", "Hissə yaradıldı və qutuya əlavə edildi."));
}

export async function addToCartAction(formData: FormData) {
  const productId = formRequiredText(formData.get("productId"), "Hissə");
  const storageBoxId = formRequiredText(formData.get("storageBoxId"), "Qutu");
  const quantity = requirePositiveQuantity(formData);
  const target = redirectTo(formData, "/");
  let error: string | null = null;

  try {
    await prisma.$transaction(async (tx) => {
      const stock = await tx.stockItem.findUnique({
        where: { productId_storageBoxId: { productId, storageBoxId } },
        include: { product: true }
      });
      if (!stock || stock.quantity <= 0) throw new Error("Bu qutuda mövcud stok yoxdur.");

      const cart = await getOrCreateOpenCart(tx);
      const existingItem = await tx.saleCartItem.findUnique({
        where: { saleCartId_productId_storageBoxId: { saleCartId: cart.id, productId, storageBoxId } }
      });
      const nextQuantity = (existingItem?.quantity ?? 0) + quantity;
      if (nextQuantity > stock.quantity) {
        throw new Error("Səbətdəki say mövcud stokdan çoxdur.");
      }

      await tx.saleCartItem.upsert({
        where: { saleCartId_productId_storageBoxId: { saleCartId: cart.id, productId, storageBoxId } },
        create: {
          saleCartId: cart.id,
          productId,
          storageBoxId,
          quantity,
          sellingPriceSnapshot: null
        },
        update: { quantity: nextQuantity }
      });
    });
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Hissə səbətə əlavə edilmədi.";
  }

  if (error) redirect(withMessage(target, "error", error));
  revalidatePath("/cart");
  redirect(withMessage(target, "message", "Satış səbətinə əlavə edildi."));
}

export async function updateCartItemQuantityAction(formData: FormData) {
  const id = formRequiredText(formData.get("id"), "Cart item");
  const quantity = formRequiredInt(formData.get("quantity"), "Say");
  const target = redirectTo(formData, "/cart");
  let error: string | null = null;

  try {
    await prisma.$transaction(async (tx) => {
      const item = await tx.saleCartItem.findUnique({ where: { id } });
      if (!item) throw new Error("Səbət hissəsi tapılmadı.");

      if (quantity === 0) {
        await tx.saleCartItem.delete({ where: { id } });
        return;
      }

      const stock = await tx.stockItem.findUnique({
        where: { productId_storageBoxId: { productId: item.productId, storageBoxId: item.storageBoxId } }
      });
      if (!stock || quantity > stock.quantity) throw new Error("Bu say üçün stok kifayət etmir.");
      await tx.saleCartItem.update({ where: { id }, data: { quantity } });
    });
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Səbət yenilənmədi.";
  }

  if (error) redirect(withMessage(target, "error", error));
  revalidatePath("/cart");
  redirect(withMessage(target, "message", "Səbət yeniləndi."));
}

export async function removeCartItemAction(formData: FormData) {
  const id = formRequiredText(formData.get("id"), "Cart item");
  await prisma.saleCartItem.delete({ where: { id } });
  revalidatePath("/cart");
  redirect(withMessage("/cart", "message", "Hissə səbətdən silindi."));
}

export async function completeCartAction(formData: FormData) {
  const cartId = formRequiredText(formData.get("cartId"), "Satış səbəti");
  let error: string | null = null;

  try {
    await prisma.$transaction(async (tx) => {
      const cart = await tx.saleCart.findUnique({
        where: { id: cartId },
        include: { items: { include: { product: true, storageBox: true } } }
      });

      if (!cart || cart.status !== "OPEN") throw new Error("Açıq satış səbəti tapılmadı.");
      if (cart.items.length === 0) throw new Error("Tamamlamaq üçün ən azı bir hissə əlavə et.");

      for (const item of cart.items) {
        const stock = await tx.stockItem.findUnique({
          where: { productId_storageBoxId: { productId: item.productId, storageBoxId: item.storageBoxId } }
        });
        if (!stock || stock.quantity < item.quantity) {
          throw new Error(`${item.product.name} üçün stok səbətdəki saydan azdır.`);
        }

        await setStockQuantity(tx, item.productId, item.storageBoxId, stock.quantity - item.quantity);
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            storageBoxId: item.storageBoxId,
            type: MovementType.SALE,
            quantity: item.quantity,
            note: `Manual satış səbəti ${cart.id}`
          }
        });
      }

      await tx.saleCart.update({ where: { id: cart.id }, data: { status: "COMPLETED" } });
    });
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Satış səbəti tamamlana bilmədi.";
  }

  if (error) redirect(withMessage("/cart", "error", error));
  revalidatePath("/");
  revalidatePath("/cart");
  revalidatePath("/products");
  revalidatePath("/boxes");
  revalidatePath("/low-stock");
  redirect(withMessage("/cart", "message", "Satış tamamlandı və stokdan çıxıldı."));
}

export async function cancelCartAction(formData: FormData) {
  const cartId = formRequiredText(formData.get("cartId"), "Satış səbəti");
  await prisma.saleCart.update({ where: { id: cartId }, data: { status: "CANCELLED" } });
  revalidatePath("/cart");
  redirect(withMessage("/cart", "message", "Satış səbəti ləğv edildi."));
}

export async function applyImportAction(formData: FormData) {
  const kind = formRequiredText(formData.get("kind"), "Import növü") as ImportKind;
  const rowsJson = formRequiredText(formData.get("rowsJson"), "Import sətirləri");

  if (!["products", "boxes", "stock"].includes(kind)) {
    redirect(withMessage("/import-export", "error", "Hissə, qutu və ya stok importu seç."));
  }

  let rows: ImportRow[] = [];
  try {
    rows = JSON.parse(rowsJson) as ImportRow[];
  } catch {
    redirect(withMessage("/import-export", "error", "Import ön baxış məlumatı oxunmadı."));
  }

  const stats = await applyImportRows(kind, rows);
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/boxes");
  revalidatePath("/low-stock");
  revalidatePath("/movements");

  const message = `Import tamamlandı: ${stats.created} yaradıldı, ${stats.updated} yeniləndi, ${stats.skipped} keçildi, ${stats.failed} xəta.`;
  const params = new URLSearchParams({
    message,
    importErrors: stats.errors.slice(0, 5).join(" | ")
  });
  redirect(`/import-export?${params.toString()}`);
}
