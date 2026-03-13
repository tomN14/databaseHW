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

type Customer = {
  id: number;
  created_at: string;
  firstname: string | null;
  lastname: string | null;
  email: string | null;
};

async function fetchCustomers() {
  const { data, error } = await supabase.from("customers").select("*");
  if (error) throw error;
  return (data as Customer[]) ?? [];
}

const pageWrap = "min-h-screen p-8 bg-zinc-950 text-zinc-100";
const pageBg =
  "absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent)] pointer-events-none";
const titleStyle = "text-3xl font-bold tracking-tight text-zinc-50 mb-6 relative";
const tableWrap =
  "relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/80";
const thStyle =
  "border-b border-zinc-700 bg-zinc-800/80 px-4 py-3 text-left text-sm font-medium text-zinc-300";
const tdStyle = "border-b border-zinc-800 px-4 py-3 text-sm text-zinc-400";
const btnSmall =
  "rounded-lg px-2 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deleteCustomer, setDeleteCustomer] = useState<Customer | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formEmail, setFormEmail] = useState("");

  const load = () => {
    setLoading(true);
    setError(null);
    fetchCustomers()
      .then(setCustomers)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load customers")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setFormFirstName("");
    setFormLastName("");
    setFormEmail("");
    setCreateOpen(true);
  }

  function openEdit(c: Customer) {
    setFormFirstName(c.firstname ?? "");
    setFormLastName(c.lastname ?? "");
    setFormEmail(c.email ?? "");
    setEditCustomer(c);
  }

  async function handleCreate() {
    setSaving(true);
    const { error: insertError } = await supabase
      .from("customers")
      .insert({
        firstname: formFirstName || null,
        lastname: formLastName || null,
        email: formEmail || null,
      });

    if (insertError) {
      const message =
        (insertError as any).message ||
        (insertError as any).error_description ||
        (insertError as any).hint ||
        "Failed to create customer";
      console.error("Create customer error:", insertError);
      setError(message);
      setSaving(false);
      return;
    }

    setCreateOpen(false);
    load();
    setSaving(false);
  }

  async function handleEdit() {
    if (!editCustomer) return;
    setSaving(true);
    try {
      const { error: updateError } = await supabase
        .from("customers")
        .update({
          firstname: formFirstName || null,
          lastname: formLastName || null,
          email: formEmail || null,
        })
        .eq("id", editCustomer.id);
      if (updateError) throw updateError;
      setEditCustomer(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update customer");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteCustomer) return;
    setDeletingId(deleteCustomer.id);
    try {
      const { error: deleteError } = await supabase
        .from("customers")
        .delete()
        .eq("id", deleteCustomer.id);
      if (deleteError) throw deleteError;
      setDeleteCustomer(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete customer");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className={pageWrap}>
        <div className={pageBg} />
        <h1 className={titleStyle}>Customers</h1>
        <p className="text-zinc-400">Loading customers…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={pageWrap}>
        <div className={pageBg} />
        <h1 className={titleStyle}>Customers</h1>
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className={pageWrap}>
      <div className={pageBg} />
      <div className="relative mb-6 flex items-center justify-between gap-4">
        <h1 className={titleStyle}>Customers</h1>
        <Button color="indigo" onClick={openCreate}>
          Create User
        </Button>
      </div>

      <div className={tableWrap}>
        <table className="w-full table-auto">
          <thead>
            <tr>
              <th className={thStyle}>First name</th>
              <th className={thStyle}>Last name</th>
              <th className={thStyle}>Email</th>
              <th className={`${thStyle} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-zinc-800/50">
                <td className={tdStyle}>
                  {c.firstname ?? "—"}
                </td>
                <td className={tdStyle}>{c.lastname ?? "—"}</td>
                <td className={tdStyle}>{c.email ?? "—"}</td>
                <td className={`${tdStyle} text-right`}>
                  <Button
                    plain
                    className={btnSmall}
                    onClick={() => openEdit(c)}
                  >
                    Edit
                  </Button>
                  <Button
                    plain
                    className={`${btnSmall} text-red-400 hover:bg-red-500/10 hover:text-red-300 ml-2`}
                    onClick={() => setDeleteCustomer(c)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {customers.length === 0 && (
        <p className="mt-4 text-zinc-400">No customers yet.</p>
      )}

      {/* Create modal */}
      <Dialog open={createOpen} onClose={setCreateOpen} size="md">
        <DialogTitle>Create User</DialogTitle>
        <DialogDescription>
          Add a new customer.
        </DialogDescription>
        <DialogBody>
          <Field>
            <Label>First name</Label>
            <Input
              name="firstname"
              value={formFirstName}
              onChange={(e) => setFormFirstName(e.target.value)}
              placeholder="First name"
            />
          </Field>
          <Field>
            <Label>Last name</Label>
            <Input
              name="lastname"
              value={formLastName}
              onChange={(e) => setFormLastName(e.target.value)}
              placeholder="Last name"
            />
          </Field>
          <Field>
            <Label>Email</Label>
            <Input
              name="email"
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="email@example.com"
            />
          </Field>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button color="indigo" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit modal */}
      <Dialog
        open={!!editCustomer}
        onClose={() => setEditCustomer(null)}
        size="md"
      >
        <DialogTitle>Edit User</DialogTitle>
        <DialogDescription>
          Update customer information.
        </DialogDescription>
        <DialogBody>
          <Field>
            <Label>First name</Label>
            <Input
              name="firstname"
              value={formFirstName}
              onChange={(e) => setFormFirstName(e.target.value)}
              placeholder="First name"
            />
          </Field>
          <Field>
            <Label>Last name</Label>
            <Input
              name="lastname"
              value={formLastName}
              onChange={(e) => setFormLastName(e.target.value)}
              placeholder="Last name"
            />
          </Field>
          <Field>
            <Label>Email</Label>
            <Input
              name="email"
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="email@example.com"
            />
          </Field>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setEditCustomer(null)}>
            Cancel
          </Button>
          <Button color="indigo" onClick={handleEdit} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteCustomer}
        onClose={() => setDeleteCustomer(null)}
        size="sm"
      >
        <DialogTitle>Delete User</DialogTitle>
        <DialogDescription>
          Are you sure you want to delete{" "}
          <span className="font-medium text-zinc-200">
            {deleteCustomer
              ? `${deleteCustomer.firstname ?? ""} ${
                  deleteCustomer.lastname ?? ""
                }`.trim() || deleteCustomer.email || deleteCustomer.id
              : ""}
          </span>
          ? This cannot be undone.
        </DialogDescription>
        <DialogActions>
          <Button plain onClick={() => setDeleteCustomer(null)}>
            Cancel
          </Button>
          <Button
            color="red"
            onClick={handleDeleteConfirm}
            disabled={deletingId === deleteCustomer?.id}
          >
            {deletingId === deleteCustomer?.id ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
