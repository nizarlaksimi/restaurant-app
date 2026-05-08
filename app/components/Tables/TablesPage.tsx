"use client";

import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

type Table = {
  id: number;
  name: string;
};

const STORAGE_KEY = "tables-data";

export default function Tables() {
  const [tables, setTables] = useState<Table[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  /* LOAD (safe parse + no overwrite bugs) */
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setTables(parsed);
          return;
        }
      } catch {
        // ignore corrupted data
      }
    }

    const initial = [
      { id: 1, name: "Table 1" },
      { id: 2, name: "Table 2" },
      { id: 3, name: "Table 3" },
    ];

    setTables(initial);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  }, []);

  /* SAVE (always sync, never conditional bugs) */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
  }, [tables]);

  const addTable = () => {
    setTables((prev) => {
      const nextId =
        prev.length > 0
          ? Math.max(...prev.map((t) => t.id)) + 1
          : 1;

      const updated = [
        ...prev,
        { id: nextId, name: `Table ${nextId}` },
      ];

      return updated;
    });
  };

  const removeTable = (id: number) => {
    setTables((prev) => prev.filter((t) => t.id !== id));
  };

  const startRename = (table: Table) => {
    setEditingId(table.id);
    setEditValue(table.name);
  };

  const confirmRename = () => {
    if (editingId === null) return;

    setTables((prev) =>
      prev.map((t) =>
        t.id === editingId
          ? { ...t, name: editValue.trim() || t.name }
          : t
      )
    );

    setEditingId(null);
    setEditValue("");
  };

  const shareTable = (id: number) => {
    const url = `${window.location.origin}/table/${id}`;

    if (navigator.share) {
      navigator.share({ title: `Table ${id}`, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  const printTable = (id: number) => {
    const url = `${window.location.origin}/table/${id}`;
    const win = window.open("", "_blank");
    if (!win) return;

    win.document.write(`
      <html>
        <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;">
          <h2>Table ${id}</h2>
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
            url
          )}" />
          <p>${url}</p>
          <script>window.print();</script>
        </body>
      </html>
    `);

    win.document.close();
  };

  return (
    <div className="text-white">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-bold">Tables</h1>

        <button
          onClick={addTable}
          className="bg-white text-black px-4 py-2 rounded-xl font-semibold"
        >
          + Add Table
        </button>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">

        {tables.map((table) => {
          const url = `${window.location.origin}/table/${table.id}`;

          return (
            <div
              key={table.id}
              className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col items-center gap-3"
            >

              {editingId === table.id ? (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && confirmRename()
                  }
                  className="bg-white/10 text-white px-2 py-1 rounded text-center w-full"
                />
              ) : (
                <h2 className="text-lg font-semibold">
                  {table.name}
                </h2>
              )}

              <div className="bg-white p-2 rounded-lg">
                <QRCodeCanvas value={url} size={110} />
              </div>

              <div className="flex gap-2 w-full">
                <button
                  onClick={() => shareTable(table.id)}
                  className="flex-1 bg-blue-500/20 text-blue-300 text-sm py-1 rounded-lg"
                >
                  Share
                </button>

                <button
                  onClick={() => printTable(table.id)}
                  className="flex-1 bg-green-500/20 text-green-300 text-sm py-1 rounded-lg"
                >
                  Print
                </button>
              </div>

              <div className="flex gap-2 w-full">
                <button
                  onClick={() => startRename(table)}
                  className="flex-1 bg-yellow-500/20 text-yellow-300 text-sm py-1 rounded-lg"
                >
                  Rename
                </button>

                <button
                  onClick={() => removeTable(table.id)}
                  className="flex-1 bg-red-500/20 text-red-400 text-sm py-1 rounded-lg"
                >
                  Remove
                </button>
              </div>

              {editingId === table.id && (
                <button
                  onClick={confirmRename}
                  className="w-full bg-white text-black text-sm py-1 rounded-lg"
                >
                  Save
                </button>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}