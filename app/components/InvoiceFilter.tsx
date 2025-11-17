"use client";

interface InvoiceFilterProps {
  clientFilter: string;
  uploaderFilter: string;
  onChange: (field: string, value: string) => void;
}

export default function InvoiceFilter({ clientFilter, uploaderFilter, onChange }: InvoiceFilterProps) {
  return (
    <div className="bg-gray-200 p-4 rounded space-y-4 shadow">
      <h2 className="font-bold text-gray-700 text-lg mb-2">Filters</h2>
      <div>
        <label className="block text-gray-600 text-sm mb-1 ">Client ID</label>
        <input
          type="text"
          value={clientFilter}
          onChange={(e) => onChange("client", e.target.value)}
          className="w-full border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 bg-gray-100 text-gray-500 focus:ring-gray-500"
          placeholder="Filter by client"
        />
      </div>
      <div>
        <label className="block text-gray-600 text-sm mb-1">Uploaded By</label>
        <input
          type="text"
          value={uploaderFilter}
          onChange={(e) => onChange("uploader", e.target.value)}
          className="w-full border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 bg-gray-100 text-gray-500 focus:ring-gray-500"
          placeholder="Filter by uploader"
        />
      </div>
    </div>
  );
}
