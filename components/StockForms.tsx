import { addStockAction, correctStockAction, moveStockAction, removeStockAction } from "../lib/actions";
import { SubmitButton } from "./SubmitButton";

type BoxOption = {
  id: string;
  code: string;
  locationNote: string | null;
};

type ProductOption = {
  id: string;
  name: string;
};

export function AddStockForm({
  products,
  boxes,
  productId,
  storageBoxId,
  redirectTo,
  title = "Stok əlavə et"
}: {
  products?: ProductOption[];
  boxes: BoxOption[];
  productId?: string;
  storageBoxId?: string;
  redirectTo: string;
  title?: string;
}) {
  return (
    <form action={addStockAction} className="grid gap-3 rounded-md border border-zinc-200 bg-white p-4">
      <div className="font-semibold text-zinc-900">{title}</div>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      {productId ? (
        <input type="hidden" name="productId" value={productId} />
      ) : (
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Hissə
          <select name="productId" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
            <option value="">Hissə seç</option>
            {products?.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {storageBoxId ? (
        <input type="hidden" name="storageBoxId" value={storageBoxId} />
      ) : (
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Qutu
          <select name="storageBoxId" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
            <option value="">Qutu seç</option>
            {boxes.map((box) => (
              <option key={box.id} value={box.id}>
                {box.code}
                {box.locationNote ? ` - ${box.locationNote}` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Say
          <input
            name="quantity"
            type="number"
            min="1"
            step="1"
            required
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Qeyd
          <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
        </label>
      </div>
      <SubmitButton>Stoka əlavə et</SubmitButton>
    </form>
  );
}

export function StockTools({
  productId,
  storageBoxId,
  currentQuantity,
  boxes,
  redirectTo
}: {
  productId: string;
  storageBoxId: string;
  currentQuantity: number;
  boxes: BoxOption[];
  redirectTo: string;
}) {
  return (
    <details className="rounded-md border border-zinc-200 bg-zinc-50">
      <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-zinc-800">Stoku dəyiş</summary>
      <div className="grid gap-3 border-t border-zinc-200 p-3">
        <form action={removeStockAction} className="grid gap-2 sm:grid-cols-[120px_1fr_auto] sm:items-end">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="storageBoxId" value={storageBoxId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Çıxar
            <input
              name="quantity"
              type="number"
              min="1"
              max={currentQuantity}
              step="1"
              required
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Qeyd
            <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
          </label>
          <SubmitButton className="bg-red-700 hover:bg-red-800">Çıxar</SubmitButton>
        </form>

        <form action={correctStockAction} className="grid gap-2 sm:grid-cols-[120px_1fr_auto] sm:items-end">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="storageBoxId" value={storageBoxId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Yeni say
            <input
              name="quantity"
              type="number"
              min="0"
              step="1"
              defaultValue={currentQuantity}
              required
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Qeyd
            <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
          </label>
          <SubmitButton className="bg-amber-700 hover:bg-amber-800">Düzəlt</SubmitButton>
        </form>

        <form action={moveStockAction} className="grid gap-2 sm:grid-cols-[120px_1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="storageBoxId" value={storageBoxId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Köçür
            <input
              name="quantity"
              type="number"
              min="1"
              max={currentQuantity}
              step="1"
              required
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Hədəf qutu
            <select name="targetStorageBoxId" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
              <option value="">Qutu seç</option>
              {boxes
                .filter((box) => box.id !== storageBoxId)
                .map((box) => (
                  <option key={box.id} value={box.id}>
                    {box.code}
                    {box.locationNote ? ` - ${box.locationNote}` : ""}
                  </option>
                ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            Qeyd
            <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
          </label>
          <SubmitButton className="bg-sky-700 hover:bg-sky-800">Köçür</SubmitButton>
        </form>
      </div>
    </details>
  );
}
