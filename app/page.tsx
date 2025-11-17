"use client";

import { useState, useEffect } from "react";
import { validateInvoice } from "@/app/validation/invoiceSchema";
import InvoiceFilter from "./components/InvoiceFilter";
import InvoiceTable from "./components/InvoiceTable";
import Pagination from "./components/Pagination";
import { useRef } from "react";

interface Invoice {
  invoice_id: string;
  client_id: string;
  uploaded_by: string;
  upload_time: string;
  file_path: string;
}

export default function InvoiceDashboardPage() {
  const [clientId, setClientId] = useState("");
  const [uploadedBy, setUploadedBy] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState({
    clientId: "",
    uploadedBy: "",
    file: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [clientFilter, setClientFilter] = useState("");
  const [uploaderFilter, setUploaderFilter] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({ clientId: "", uploadedBy: "", file: "" });
    setMessage(null);

    const formData = new FormData();
    formData.append("client_id", clientId);
    formData.append("uploaded_by", uploadedBy);

    const validationResult = await validateInvoice(formData);

    let valid = true;
    const newErrors = { clientId: "", uploadedBy: "", file: "" };

    if (!validationResult.success) {
      if (validationResult?.message?.includes("client_id"))
        newErrors.clientId = validationResult.message;
      else if (validationResult?.message?.includes("uploaded_by"))
        newErrors.uploadedBy = validationResult.message;
      valid = false;
    }

    if (!file) {
      newErrors.file = "Invoice file is required";
      valid = false;
    } else if (
      !["application/pdf", "image/png", "image/jpeg"].includes(file.type)
    ) {
      newErrors.file = "Only PDF, PNG, JPG files are allowed";
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    setLoading(true);
    try {
      if (file) formData.append("file", file);

      const res = await fetch("/api/invoices", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.status === "success") {
        setMessage(`Invoice uploaded successfully! ID: ${data.invoice_id}`);
        setClientId("");
        setUploadedBy("");
        setFile(null);

        if (fileInputRef.current) fileInputRef.current.value = "";
        fetchInvoices();
      } else {
        setMessage(`Error: ${data.message}`);
      }
    } catch (err) {
      setMessage("Something went wrong!");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoices = async () => {
    const params = new URLSearchParams({
      page: currentPage.toString(),
      client: clientFilter,
      uploader: uploaderFilter,
    });

    const res = await fetch(`/api/invoices?${params.toString()}`);
    console.log(res);
    const data = await res.json();

    if (data.status === "error") {
      console.error(data.message);
      setInvoices([]);
      setTotalPages(1);
    } else {
      setInvoices(data.invoices || []);
      setTotalPages(data.totalPages || 1);
    }
  };
  useEffect(() => {
    fetchInvoices();
  }, [currentPage, clientFilter, uploaderFilter]);

  const handleFilterChange = (field: string, value: string) => {
    if (field === "client") setClientFilter(value);
    else if (field === "uploader") setUploaderFilter(value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Invoice Dashboard
      </h1>

      <div className="flex gap-19">
        <div className="w-1/2 bg-gray-200 rounded-lg shadow-md p-6 space-y-6">
          <h2 className="text-xl font-bold text-gray-800 text-center">
            Upload Invoice
          </h2>
          <p className="text-center text-gray-600 mb-4">
            Fill in all fields and upload your invoice. Supported formats: PDF,
            JPG, PNG.
          </p>

          {message && (
            <div
              className={`p-3 rounded ${
                message.includes("success")
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-gray-100 p-4 rounded">
              <label className="block text-gray-700 font-semibold mb-1">
                Client ID
              </label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Enter Client ID"
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 text-gray-700 ${
                  errors.clientId
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-gray-500"
                }`}
              />
              {errors.clientId && (
                <p className="text-red-500 text-sm mt-1">{errors.clientId}</p>
              )}
            </div>

            <div className="bg-gray-100 p-4 rounded">
              <label className="block text-gray-700 font-semibold mb-1">
                Uploaded By
              </label>
              <input
                type="text"
                value={uploadedBy}
                onChange={(e) => setUploadedBy(e.target.value)}
                placeholder="Your Name"
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 text-gray-700 ${
                  errors.uploadedBy
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-gray-500"
                }`}
              />
              {errors.uploadedBy && (
                <p className="text-red-500 text-sm mt-1">{errors.uploadedBy}</p>
              )}
            </div>

            <div className="bg-gray-100 p-4 rounded">
              <label className="block text-gray-700 font-semibold mb-1">
                Select File
              </label>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                ref={fileInputRef} 
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 text-gray-600 ${
                  errors.file
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-gray-500"
                }`}
              />
              {errors.file && (
                <p className="text-red-500 text-sm mt-1">{errors.file}</p>
              )}
              <p className="text-gray-500 text-sm mt-1">
                Choose the invoice file to upload.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-700 text-white py-2 rounded hover:bg-gray-800 transition-colors disabled:bg-gray-400"
            >
              {loading ? "Uploading..." : "Upload Invoice"}
            </button>
          </form>
        </div>

        {/* Right: Invoice List */}
        <div className="w-1/2 bg-gray-200 p-4 ">
          <InvoiceFilter
            clientFilter={clientFilter}
            uploaderFilter={uploaderFilter}
            onChange={handleFilterChange}
          />
          <div className="mt-4">
            <InvoiceTable invoices={invoices} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
