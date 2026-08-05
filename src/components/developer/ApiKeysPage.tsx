"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, inputClass, selectClass } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useAppStore } from "@/lib/store";
import type { ApiKey } from "@/lib/types";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

export function ApiKeysPage() {
  const { apiKeys, createApiKey, updateApiKey, revokeApiKey, deleteApiKey } =
    useAppStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState<"Live" | "Sandbox">("Sandbox");
  const [createdKey, setCreatedKey] = useState<ApiKey | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">API Keys</h1>
          <p className="mt-1 text-sm text-muted">
            Create and manage keys for Live and Sandbox environments.
          </p>
        </div>
        <Button
          leftIcon={<Plus size={16} />}
          onClick={() => {
            setName("");
            setEnvironment("Sandbox");
            setCreatedKey(null);
            setCreateOpen(true);
          }}
        >
          Create new API key
        </Button>
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Name",
                "Key",
                "Environment",
                "Created",
                "Last used",
                "Status",
                "Actions",
              ].map((h) => (
                <th key={h} className="px-4 py-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apiKeys.map((k) => (
              <tr key={k.id} className="border-t border-border">
                <td className="px-4 py-4 font-medium">{k.name}</td>
                <td className="px-4 py-4 font-mono text-xs">{k.keyPreview}</td>
                <td className="px-4 py-4">
                  <Badge tone={k.environment === "Live" ? "info" : "neutral"}>
                    {k.environment}
                  </Badge>
                </td>
                <td className="px-4 py-4">{k.createdAt}</td>
                <td className="px-4 py-4">{k.lastUsed}</td>
                <td className="px-4 py-4">
                  <Badge tone={k.status === "Active" ? "success" : "danger"}>
                    {k.status}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-1">
                    <button
                      className="rounded-md p-1.5 text-muted hover:bg-[#f1f1f1]"
                      onClick={() => {
                        setEditId(k.id);
                        setEditName(k.name);
                      }}
                      aria-label="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    {k.status === "Active" ? (
                      <Button
                        size="sm"
                        variant="warning"
                        onClick={() => {
                          revokeApiKey(k.id);
                          showToast("API key revoked");
                        }}
                      >
                        Revoke
                      </Button>
                    ) : null}
                    <button
                      className="rounded-md p-1.5 text-muted hover:bg-[#ffe9e4] hover:text-danger"
                      onClick={() => setDeleteId(k.id)}
                      aria-label="Delete"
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

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={createdKey ? "API key created" : "Create new API key"}
        footer={
          createdKey ? (
            <Button onClick={() => setCreateOpen(false)}>Done</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (!name.trim()) return;
                  const key = createApiKey({ name, environment });
                  setCreatedKey(key);
                  showToast("API key created");
                }}
              >
                Create
              </Button>
            </>
          )
        }
      >
        {createdKey ? (
          <div className="space-y-3">
            <p className="text-sm text-muted">
              Copy this key now. You won&apos;t be able to see it again.
            </p>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-[#f7f8fc] px-3 py-3 font-mono text-sm">
              <span className="flex-1 break-all">{createdKey.fullKey}</span>
              <button
                className="text-primary"
                onClick={() => {
                  void navigator.clipboard.writeText(createdKey.fullKey ?? "");
                  showToast("Copied to clipboard");
                }}
              >
                <Copy size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Field label="Key name">
              <input
                className={inputClass}
                placeholder="e.g. Production backend"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label="Environment">
              <select
                className={selectClass}
                value={environment}
                onChange={(e) =>
                  setEnvironment(e.target.value as "Live" | "Sandbox")
                }
              >
                <option value="Sandbox">Sandbox</option>
                <option value="Live">Live</option>
              </select>
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editId)}
        onClose={() => setEditId(null)}
        title="Edit API key"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditId(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (editId) updateApiKey(editId, { name: editName });
                setEditId(null);
                showToast("API key updated");
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Field label="Name">
          <input
            className={inputClass}
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
        </Field>
      </Modal>

      <Modal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete API key"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteId) deleteApiKey(deleteId);
                setDeleteId(null);
                showToast("API key deleted");
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Apps using this key will stop authenticating immediately.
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
