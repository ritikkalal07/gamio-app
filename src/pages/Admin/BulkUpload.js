import React, { useState } from "react";
import API from "../../api/axios";

function BulkUpload() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessageType("error");
      setMessage("Choose a CSV or Excel file before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    setMessage("");
    setErrors([]);

    try {
      const res = await API.post("/games/bulk-upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessageType("success");
      setMessage(res.data.message || "Upload completed.");
      setErrors(res.data.errors || []);
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Upload failed");
      setErrors(err.response?.data?.errors || []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="section container">
        <div
          className="page__header"
          style={{
            textAlign: "center",
            marginBottom: "2rem",
            paddingTop: "1rem",
          }}
        >
          <h1
            className="page__title"
            style={{ fontSize: "2rem", color: "#333", marginBottom: "0.5rem" }}
          >
            📤 Bulk Upload Games
          </h1>
          <p
            className="page__subtitle"
            style={{ color: "#666", fontSize: "1rem" }}
          >
            Upload venues with pricing, capacity, opening hours, slot length, and optional photos.
          </p>
        </div>

        <div
          className="upload__card"
          style={{
            maxWidth: "600px",
            margin: "0 auto",
            backgroundColor: "#fff",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
            textAlign: "center",
          }}
        >
          <form onSubmit={handleSubmit}>
            <label
              style={{
                fontWeight: "600",
                display: "block",
                marginBottom: "1rem",
              }}
            >
              Select CSV or Excel File
            </label>

            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setMessage("");
                setErrors([]);
              }}
              style={{
                width: "100%",
                padding: "1rem",
                borderRadius: "10px",
                border: "2px dashed #ccc",
                cursor: "pointer",
                marginBottom: "1.5rem",
                transition: "border-color 0.3s ease",
              }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "0.75rem",
                backgroundColor: "var(--sun)",
                color: "var(--ink)",
                fontWeight: "600",
                fontSize: "1rem",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "wait" : "pointer",
                opacity: loading ? 0.7 : 1,
                transition: "0.3s",
              }}
            >
              {loading ? "Uploading..." : "Upload file"}
            </button>
          </form>

          {message && (
            <p
              role={messageType === "error" ? "alert" : "status"}
              style={{
                marginTop: "1.5rem",
                fontWeight: "500",
                color: messageType === "success" ? "#1d8a57" : "#c3352b",
              }}
            >
              {message}
            </p>
          )}

          {errors.length > 0 && (
            <div
              style={{
                marginTop: "1.5rem",
                background: "#ffecec",
                borderLeft: "5px solid #e74c3c",
                padding: "1rem",
                borderRadius: "8px",
                textAlign: "left",
              }}
            >
              <h4 style={{ marginBottom: "0.5rem" }}>⚠️ Validation Errors:</h4>
              <ul style={{ marginLeft: "1.2rem" }}>
                {errors.map((err, i) => (
                  <li key={i} style={{ color: "#a94442" }}>
                    {err}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            style={{
              marginTop: "2rem",
              backgroundColor: "#f9f9f9",
              padding: "1rem",
              borderRadius: "8px",
              border: "1px solid #eee",
              textAlign: "left",
            }}
          >
            <h4 style={{ marginBottom: "0.5rem" }}>📄 Prepare your CSV or spreadsheet</h4>
            <p>
              Download the blank template and add one real venue per row. Required: name, place,
              price, players. Optional: photo URL, description, openingHour, closingHour, and
              slotDuration (minutes). Hours use 24-hour values; defaults are 9, 22, and 60 minutes.
            </p>
            <p style={{ marginTop: "0.75rem" }}>
              <a href="/games-upload-template.csv" download>Download the games upload template</a>
            </p>
            <p style={{ marginTop: "0.75rem" }}>
              Upload imports venue/game records only. Generate booking slots separately from
              <strong> Manage slots</strong> after importing. The server accepts CSV/XLS/XLSX up to 10 MB.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default BulkUpload;
