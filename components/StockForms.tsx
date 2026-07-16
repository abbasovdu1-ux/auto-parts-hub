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

export type StockFormsCopy = {
  addTitle: string;
  selectPart: string;
  choosePart: string;
  box: string;
  chooseBox: string;
  quantity: string;
  note: string;
  addButton: string;
  toolsTitle: string;
  remove: string;
  newQuantity: string;
  correct: string;
  move: string;
  targetBox: string;
};

const defaultCopy: StockFormsCopy = {
  addTitle: "Stok əlavə et",
  selectPart: "Hissə",
  choosePart: "Hissə seç",
  box: "Qutu",
  chooseBox: "Qutu seç",
  quantity: "Say",
  note: "Qeyd",
  addButton: "Stoka əlavə et",
  toolsTitle: "Stoku dəyiş",
  remove: "Çıxar",
  newQuantity: "Yeni say",
  correct: "Düzəlt",
  move: "Köçür",
  targetBox: "Hədəf qutu"
};

export function AddStockForm({
  products,
  boxes,
  productId,
  storageBoxId,
  redirectTo,
  title,
  copy = defaultCopy
}: {
  products?: ProductOption[];
  boxes: BoxOption[];
  productId?: string;
  storageBoxId?: string;
  redirectTo: string;
  title?: string;
  copy?: StockFormsCopy;
}) {
  return (
    <form action={addStockAction} className="grid gap-3 rounded-md border border-zinc-200 bg-white p-4">
      <div className="font-semibold text-zinc-900">{title ?? copy.addTitle}</div>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      {productId ? (
        <input type="hidden" name="productId" value={productId} />
      ) : (
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          {copy.selectPart}
          <select name="productId" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
            <option value="">{copy.choosePart}</option>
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
          {copy.box}
          <select name="storageBoxId" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
            <option value="">{copy.chooseBox}</option>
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
          {copy.quantity}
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
          {copy.note}
          <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
        </label>
      </div>
      <SubmitButton>{copy.addButton}</SubmitButton>
    </form>
  );
}

export function StockTools({
  productId,
  storageBoxId,
  currentQuantity,
  boxes,
  redirectTo,
  copy = defaultCopy
}: {
  productId: string;
  storageBoxId: string;
  currentQuantity: number;
  boxes: BoxOption[];
  redirectTo: string;
  copy?: StockFormsCopy;
}) {
  return (
    <details className="rounded-md border border-zinc-200 bg-zinc-50">
      <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-zinc-800">{copy.toolsTitle}</summary>
      <div className="grid gap-3 border-t border-zinc-200 p-3">
        <form action={removeStockAction} className="grid gap-2 sm:grid-cols-[120px_1fr_auto] sm:items-end">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="storageBoxId" value={storageBoxId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            {copy.remove}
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
            {copy.note}
            <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
          </label>
          <SubmitButton className="bg-red-700 hover:bg-red-800">{copy.remove}</SubmitButton>
        </form>

        <form action={correctStockAction} className="grid gap-2 sm:grid-cols-[120px_1fr_auto] sm:items-end">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="storageBoxId" value={storageBoxId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            {copy.newQuantity}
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
            {copy.note}
            <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
          </label>
          <SubmitButton className="bg-amber-700 hover:bg-amber-800">{copy.correct}</SubmitButton>
        </form>

        <form action={moveStockAction} className="grid gap-2 sm:grid-cols-[120px_1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="storageBoxId" value={storageBoxId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <label className="grid gap-1 text-sm font-medium text-zinc-700">
            {copy.move}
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
            {copy.targetBox}
            <select name="targetStorageBoxId" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
              <option value="">{copy.chooseBox}</option>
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
            {copy.note}
            <input name="note" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
          </label>
          <SubmitButton className="bg-sky-700 hover:bg-sky-800">{copy.move}</SubmitButton>
        </form>
      </div>
    </details>
  );
}
