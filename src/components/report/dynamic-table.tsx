"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Trash2, Plus } from "lucide-react";

export interface ColumnDef {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "textarea" | "select";
  options?: string[];
}

interface DynamicTableProps {
  columns: ColumnDef[];
  value: Record<string, string>[];
  onChange: (rows: Record<string, string>[]) => void;
}

export function DynamicTable({ columns, value, onChange }: DynamicTableProps) {
  const addRow = () => {
    const newRow: Record<string, string> = {};
    columns.forEach((col) => {
      newRow[col.key] = "";
    });
    onChange([...value, newRow]);
  };

  const deleteRow = (index: number) => {
    const updated = value.filter((_, i) => i !== index);
    onChange(updated);
  };

  const updateCell = (rowIndex: number, key: string, cellValue: string) => {
    const updated = value.map((row, i) =>
      i === rowIndex ? { ...row, [key]: cellValue } : row
    );
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-center">#</TableHead>
              {columns.map((col) => (
                <TableHead key={col.key} className="min-w-[140px]">
                  {col.label}
                </TableHead>
              ))}
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {value.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 2}
                  className="text-center text-muted-foreground py-6"
                >
                  No entries yet. Click &quot;Add Row&quot; to begin.
                </TableCell>
              </TableRow>
            ) : (
              value.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  <TableCell className="text-center text-muted-foreground text-sm">
                    {rowIndex + 1}
                  </TableCell>
                  {columns.map((col) => (
                    <TableCell key={col.key} className="p-1">
                      {col.type === "textarea" ? (
                        <Textarea
                          value={row[col.key] || ""}
                          onChange={(e) =>
                            updateCell(rowIndex, col.key, e.target.value)
                          }
                          rows={2}
                          className="min-w-[140px] text-sm"
                        />
                      ) : col.type === "select" ? (
                        <select
                          value={row[col.key] || ""}
                          onChange={(e) =>
                            updateCell(rowIndex, col.key, e.target.value)
                          }
                          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring min-w-[180px]"
                        >
                          <option value="">Select...</option>
                          {col.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <Input
                          type={col.type}
                          value={row[col.key] || ""}
                          onChange={(e) =>
                            updateCell(rowIndex, col.key, e.target.value)
                          }
                          className="min-w-[140px] text-sm"
                        />
                      )}
                    </TableCell>
                  ))}
                  <TableCell className="p-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteRow(rowIndex)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addRow}
        className="gap-1"
      >
        <Plus className="h-4 w-4" />
        Add Row
      </Button>
    </div>
  );
}
