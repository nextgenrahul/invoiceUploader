"use client";

interface Invoice {
  invoice_id: string;
  client_id: string;
  uploaded_by: string;
  upload_time: string;
  file_path: string;
}

interface InvoiceTableProps {
  invoices: Invoice[];
}

export default function InvoiceTable({ invoices }: InvoiceTableProps) {
  return (
    <div className="overflow-x-auto bg-gray-50 rounded shadow text-gray-600">
      <table className="w-full text-left border-collapse">
        <thead className="bg-gray-200">
          <tr>
            <th className="px-4 py-2 border">Invoice ID</th>
            <th className="px-4 py-2 border">Client ID</th>
            <th className="px-4 py-2 border">Uploaded By</th>
            <th className="px-4 py-2 border">Upload Time</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center py-4 text-gray-500">
                No invoices found
              </td>
            </tr>
          ) : (
            invoices.map((inv) => (
              <tr key={inv.invoice_id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border">{inv.invoice_id}</td>
                <td className="px-4 py-2 border">{inv.client_id}</td>
                <td className="px-4 py-2 border">{inv.uploaded_by}</td>
                <td className="px-4 py-2 border">{new Date(inv.upload_time).toLocaleString()}</td>
                
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
