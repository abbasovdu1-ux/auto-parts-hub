import { MovementType, SaleCartStatus } from "@prisma/client";

export const movementTypeLabels: Record<MovementType, string> = {
  ADD: "Əlavə",
  SALE: "Satış",
  REMOVE: "Çıxarış",
  CORRECTION: "Düzəliş",
  MOVE: "Köçürmə",
  IMPORT: "Import"
};

export const saleCartStatusLabels: Record<SaleCartStatus, string> = {
  OPEN: "Açıq",
  COMPLETED: "Tamamlandı",
  CANCELLED: "Ləğv edildi"
};
