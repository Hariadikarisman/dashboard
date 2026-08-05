"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, inputClass } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { WEBHOOK_EVENTS } from "@/lib/mock-data";
import { useAppStore } from "@/lib/store";
import type { Webhook } from "@/lib/types";
import { Plus, Trash2, Webhook as WebhookIcon } from "lucide-react";
import { useState } from "react";

export function WebhooksPage() {
  const { webhooks, createWebhook, updateWebhook, deleteWebhook } =
    useAppStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Webhook | null>(null);
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>(["payment.completed"]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  function openCreate() {
    setEditing(null);
    setUrl("");
    setEvents(["payment.completed"]);
    setOpen(true);
  }

  function openEdit(w: Webhook) {
    setEditing(w);
    setUrl(w.url);
    setEvents(w.events);
    setOpen(true);
  }

  function toggleEvent(ev: string) {
    setEvents((prev) =>
      prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev],
    );
  }

  function save() {
    if (!url.trim() || events.length === 0) return;
    if (editing) {
      updateWebhook(editing.id, { url, events });
      showToast("Webhook updated");
    } else {
      createWebhook({ url, events });
      showToast("Webhook created");
    }
    setOpen(false);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Webhooks</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Webhooks provide notifications and callbacks that enable you to
            receive asynchronous notifications of events on the Dizimon platform.
          </p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={openCreate}>
          Create webhook
        </Button>
      </div>

      {webhooks.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#eef6ff] text-primary">
            <WebhookIcon size={28} />
          </div>
          <p className="text-lg font-semibold">No webhooks yet</p>
          <p className="mt-1 max-w-md text-sm text-muted">
            Create a webhook endpoint to receive payment, conversion, and
            dispute events in real time.
          </p>
          <Button className="mt-6" onClick={openCreate}>
            Create webhook
          </Button>
        </Card>
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                {["URL", "Events", "Status", "Created", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {webhooks.map((w) => (
                <tr key={w.id} className="border-t border-border">
                  <td className="max-w-[280px] truncate px-4 py-4 font-medium">
                    {w.url}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {w.events.slice(0, 3).map((e) => (
                        <Badge key={e} tone="info">
                          {e}
                        </Badge>
                      ))}
                      {w.events.length > 3 ? (
                        <Badge tone="neutral">+{w.events.length - 3}</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() =>
                        updateWebhook(w.id, {
                          status:
                            w.status === "Active" ? "Inactive" : "Active",
                        })
                      }
                    >
                      <Badge
                        tone={w.status === "Active" ? "success" : "neutral"}
                      >
                        {w.status}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-4">{w.createdAt}</td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(w)}
                      >
                        Edit
                      </Button>
                      <button
                        className="rounded-md p-1.5 text-muted hover:bg-[#ffe9e4] hover:text-danger"
                        onClick={() => setDeleteId(w.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit webhook" : "Create webhook"}
        width="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{editing ? "Save" : "Create"}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Endpoint URL">
            <input
              className={inputClass}
              placeholder="https://example.com/webhooks/dizimon"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </Field>
          <div>
            <p className="mb-2 text-sm text-muted">Events</p>
            <div className="grid grid-cols-2 gap-2">
              {WEBHOOK_EVENTS.map((ev) => (
                <label
                  key={ev}
                  className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={events.includes(ev)}
                    onChange={() => toggleEvent(ev)}
                  />
                  {ev}
                </label>
              ))}
            </div>
          </div>
          {editing ? (
            <Field label="Signing secret">
              <input className={inputClass} readOnly value={editing.secret} />
            </Field>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete webhook"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteId) deleteWebhook(deleteId);
                setDeleteId(null);
                showToast("Webhook deleted");
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Event deliveries to this endpoint will stop immediately.
        </p>
      </Modal>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-[60] rounded-lg bg-[#363740] px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
