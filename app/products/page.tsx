"use client";

import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogActions,
} from "../../components/ui/dialog";
import { Field, Label } from "../../components/ui/fieldset";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";

type Product = {
  id: number;
  created_at: string;
  productID: number;
  productName: string | null;
  description: string | null;
  productPrice: number;
  stockQuantity: string | null;
};

async function fetchProducts() {
  const { data, error } = await supabase.from("Products").select("*");
  if (error) throw error;
  return (data as Product[]) ?? [];
}

const pageWrap = "min-h-screen p-8 bg-zinc-950 text-zinc-100";
const pageBg =
  "absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.12),transparent)] pointer-events-none";
const titleStyle = "text-3xl font-bold tracking-tight text-zinc-50 mb-6 relative";
const tableWrap =
  "relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/80";
const thStyle =
  "border-b border-zinc-700 bg-zinc-800/80 px-4 py-3 text-left text-sm font-medium text-zinc-300";
const tdStyle = "border-b border-zinc-800 px-4 py-3 text-sm text-zinc-400";
const btnSmall =
  "rounded-lg px-2 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [formProductID, setFormProductID] = useState("");
  const [formProductName, setFormProductName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formProductPrice, setFormProductPrice] = useState("");
  const [formStockQuantity, setFormStockQuantity] = useState("");

  const load = () => {
    setLoading(true);
    setError(null);
    fetchProducts()
      .then(setProducts)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load products")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setFormProductID("");
    setFormProductName("");
    setFormDescription("");
    setFormProductPrice("");
    setFormStockQuantity("");
    setCreateOpen(true);
  }

  function openEdit(p: Product) {
    setFormProductID(String(p.productID));
    setFormProductName(p.productName ?? "");
    setFormDescription(p.description ?? "");
    setFormProductPrice(String(p.productPrice));
    setFormStockQuantity(p.stockQuantity ?? "");
    setEditProduct(p);
  }

  async function handleCreate() {
    setSaving(true);
    const intPrice = formProductPrice ? Math.round(Number(formProductPrice)) : 0;
    const payload: Record<string, unknown> = {
      productName: formProductName || null,
      description: formDescription || null,
      productPrice: intPrice,
      stockQuantity: formStockQuantity || null,
    };
    if (formProductID.trim()) payload.productID = Number(formProductID);

    const { error: insertError } = await supabase
      .from("Products")
      .insert(payload);

    if (insertError) {
      const message =
        (insertError as any).message ||
        (insertError as any).error_description ||
        (insertError as any).hint ||
        "Failed to create product";
      console.error("Create product error:", insertError);
      setError(message);
      setSaving(false);
      return;
    }

    setCreateOpen(false);
    load();
    setSaving(false);
  }

  async function handleEdit() {
    if (!editProduct) return;
    setSaving(true);
    try {
      const intPrice = formProductPrice
        ? Math.round(Number(formProductPrice))
        : 0;
      const { error: updateError } = await supabase
        .from("Products")
        .update({
          productID: formProductID ? Number(formProductID) : editProduct.productID,
          productName: formProductName || null,
          description: formDescription || null,
          productPrice: intPrice,
          stockQuantity: formStockQuantity || null,
        })
        .eq("id", editProduct.id);
      if (updateError) throw updateError;
      setEditProduct(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update product");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteProduct) return;
    setDeletingId(deleteProduct.id);
    try {
      const { error: deleteError } = await supabase
        .from("Products")
        .delete()
        .eq("id", deleteProduct.id);
      if (deleteError) throw deleteError;
      setDeleteProduct(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className={pageWrap}>
        <div className={pageBg} />
        <h1 className={titleStyle}>Products</h1>
        <p className="text-zinc-400">Loading products…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={pageWrap}>
        <div className={pageBg} />
        <h1 className={titleStyle}>Products</h1>
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className={pageWrap}>
      <div className={pageBg} />
      <div className="relative mb-6 flex items-center justify-between gap-4">
        <h1 className={titleStyle}>Products</h1>
        <Button color="emerald" onClick={openCreate}>
          Create Product
        </Button>
      </div>

      <div className={tableWrap}>
        <table className="w-full table-auto">
          <thead>
            <tr>
              <th className={thStyle}>ID</th>
              <th className={thStyle}>Name</th>
              <th className={thStyle}>Description</th>
              <th className={thStyle}>Price</th>
              <th className={thStyle}>Stock</th>
              <th className={`${thStyle} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-800/50">
                <td className={tdStyle}>{p.productID}</td>
                <td className={tdStyle}>{p.productName ?? "—"}</td>
                <td className={`${tdStyle} max-w-[200px] truncate`}>
                  {p.description ?? "—"}
                </td>
                <td className={tdStyle}>
                  ${Number(p.productPrice).toFixed(2)}
                </td>
                <td className={tdStyle}>{p.stockQuantity ?? "—"}</td>
                <td className={`${tdStyle} text-right`}>
                  <Button
                    plain
                    className={btnSmall}
                    onClick={() => openEdit(p)}
                  >
                    Edit
                  </Button>
                  <Button
                    plain
                    className={`${btnSmall} text-red-400 hover:bg-red-500/10 hover:text-red-300 ml-2`}
                    onClick={() => setDeleteProduct(p)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {products.length === 0 && (
        <p className="mt-4 text-zinc-400">No products yet.</p>
      )}

      {/* Create modal */}
      <Dialog open={createOpen} onClose={setCreateOpen} size="lg">
        <DialogTitle>Create Product</DialogTitle>
        <DialogDescription>
          Add a new product. Fill in the details below.
        </DialogDescription>
        <DialogBody>
          <div className="space-y-4">
            <Field>
              <Label>Product ID (optional)</Label>
              <Input
                name="productID"
                type="number"
                value={formProductID}
                onChange={(e) => setFormProductID(e.target.value)}
                placeholder="Numeric ID"
              />
            </Field>
            <Field>
              <Label>Product Name</Label>
              <Input
                name="productName"
                value={formProductName}
                onChange={(e) => setFormProductName(e.target.value)}
                placeholder="Product name"
              />
            </Field>
            <Field>
              <Label>Description</Label>
              <Textarea
                name="description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Description"
              />
            </Field>
            <Field>
              <Label>Price (integer)</Label>
              <Input
                name="productPrice"
                type="number"
                min={0}
                step={1}
                value={formProductPrice}
                onChange={(e) => setFormProductPrice(e.target.value)}
                placeholder="0"
              />
            </Field>
            <Field>
              <Label>Stock Quantity</Label>
              <Input
                name="stockQuantity"
                value={formStockQuantity}
                onChange={(e) => setFormStockQuantity(e.target.value)}
                placeholder="e.g. 100"
              />
            </Field>
          </div>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button color="emerald" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit modal */}
      <Dialog
        open={!!editProduct}
        onClose={() => setEditProduct(null)}
        size="lg"
      >
        <DialogTitle>Edit Product</DialogTitle>
        <DialogDescription>
          Update product information.
        </DialogDescription>
        <DialogBody>
          <div className="space-y-4">
            <Field>
              <Label>Product ID</Label>
              <Input
                name="productID"
                type="number"
                value={formProductID}
                onChange={(e) => setFormProductID(e.target.value)}
              />
            </Field>
            <Field>
              <Label>Product Name</Label>
              <Input
                name="productName"
                value={formProductName}
                onChange={(e) => setFormProductName(e.target.value)}
                placeholder="Product name"
              />
            </Field>
            <Field>
              <Label>Description</Label>
              <Textarea
                name="description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Description"
              />
            </Field>
            <Field>
              <Label>Price (integer)</Label>
              <Input
                name="productPrice"
                type="number"
                min={0}
                step={1}
                value={formProductPrice}
                onChange={(e) => setFormProductPrice(e.target.value)}
              />
            </Field>
            <Field>
              <Label>Stock Quantity</Label>
              <Input
                name="stockQuantity"
                value={formStockQuantity}
                onChange={(e) => setFormStockQuantity(e.target.value)}
              />
            </Field>
          </div>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setEditProduct(null)}>
            Cancel
          </Button>
          <Button color="emerald" onClick={handleEdit} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteProduct}
        onClose={() => setDeleteProduct(null)}
        size="sm"
      >
        <DialogTitle>Delete Product</DialogTitle>
        <DialogDescription>
          Are you sure you want to delete{" "}
          <span className="font-medium text-zinc-200">
            {deleteProduct?.productName ?? `Product #${deleteProduct?.productID}`}
          </span>
          ? This cannot be undone.
        </DialogDescription>
        <DialogActions>
          <Button plain onClick={() => setDeleteProduct(null)}>
            Cancel
          </Button>
          <Button
            color="red"
            onClick={handleDeleteConfirm}
            disabled={deletingId === deleteProduct?.id}
          >
            {deletingId === deleteProduct?.id ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
