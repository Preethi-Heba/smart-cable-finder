import React, { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { products } from "./products";
import jsPDF from "jspdf";
function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enquiries, setEnquiries] = useState([]);
  const [filter, setFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotAnswer, setCopilotAnswer] = useState("");
  const [copilotError, setCopilotError] = useState("");

  const [unitPrice, setUnitPrice] = useState("");
  const [quotationQty, setQuotationQty] = useState("");
  const [gstRate, setGstRate] = useState("");
  const [deliveryTerms, setDeliveryTerms] = useState("");
  const [validityDays, setValidityDays] = useState("15");
  const [sendingQuotation, setSendingQuotation] = useState(false);

  const statuses = ["New", "Contacted", "Quoted", "Closed"];

  // Verify that the signed-in user is a registered Siechem administrator
  useEffect(() => {
    let mounted = true;

    async function verifyAdmin(session) {
      if (!session) {
        if (mounted) setLoggedIn(false);
        return;
      }

      const { data, error } = await supabase.rpc("is_siechem_admin");

      if (!mounted) return;

      if (error || data !== true) {
        console.error("Admin verification failed:", error);
        setLoggedIn(false);
        setDashboardError("Access denied. This account is not an authorized administrator.");
        await supabase.auth.signOut();
        return;
      }

      setDashboardError("");
      setLoggedIn(true);
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error);
        if (mounted) setLoggedIn(false);
        return;
      }
      verifyAdmin(data.session);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      verifyAdmin(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch enquiries from Supabase
  useEffect(() => {
    if (!loggedIn) return;

    let cancelled = false;

    async function fetchEnquiries() {
      setLoadingData(true);
      setDashboardError("");

      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Fetch error:", error);
        setDashboardError(
          "Unable to load enquiries. Please refresh and try again."
        );
      } else {
        const formattedData = data.map(item => ({
          ...item,
          crossSection: item.cross_section,
          createdAt: item.created_at,
          date: new Date(item.created_at).toLocaleString()
        }));

        setEnquiries(formattedData);
      }

      setLoadingData(false);
    }

    fetchEnquiries();

    return () => {
      cancelled = true;
    };
  }, [loggedIn]);

  // Supabase admin login
  async function handleLogin(e) {
    e.preventDefault();
    setDashboardError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      console.error("Login error:", error);
      setDashboardError("Invalid email or password. Please try again.");
    }
  }

  // Update enquiry status in Supabase
  async function updateStatus(id, newStatus) {
    setDashboardError("");

    const { error } = await supabase
      .from("enquiries")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      console.error("Status update error:", error);
      setDashboardError(
        "Unable to update enquiry status. Please try again."
      );
      return;
    }

    setEnquiries(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedEnquiry(previous =>
      previous && previous.id === id
        ? { ...previous, status: newStatus }
        : previous
    );
  }

  // Export enquiries as CSV
  function downloadCSV() {
    const headers = [
      "Customer",
      "Company",
      "Email",
      "Phone",
      "Product",
      "Application",
      "Voltage",
      "Cross Section",
      "Quantity",
      "Date",
      "Status"
    ];

    const rows = filteredEnquiries.map(item => [
      item.name,
      item.company,
      item.email,
      item.phone,
      item.product,
      item.application,
      item.voltage,
      item.crossSection,
      item.quantity,
      item.date,
      item.status || "New"
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Siechem_Customer_Enquiries.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  // Logout from Supabase
  async function logout() {
    setDashboardError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      setDashboardError("Unable to log out. Please try again.");
      return;
    }

    setEmail("");
    setPassword("");
    setEnquiries([]);
    setSelectedEnquiry(null);
  }

  async function runCopilot(task, enquiry = selectedEnquiry) {
    setCopilotLoading(true);
    setCopilotAnswer("");
    setCopilotError("");

    try {
      if (task !== "business_insights" && !enquiry) {
        throw new Error("Please select an enquiry first.");
      }

      const safeEnquiry = enquiry
        ? {
            name: enquiry.name,
            company: enquiry.company,
            product: enquiry.product,
            application: enquiry.application,
            voltage: enquiry.voltage,
            crossSection: enquiry.cross_section || enquiry.crossSection,
            quantity: enquiry.quantity,
            message: enquiry.message,
            status: enquiry.status,
          }
        : undefined;

      const safeEnquiries = enquiries.map((item) => ({
        product: item.product,
        application: item.application,
        voltage: item.voltage,
        crossSection: item.cross_section || item.crossSection,
        quantity: item.quantity,
        status: item.status,
        created_at: item.created_at,
      }));

      const safeProducts = products.map((item) => ({
        code: item.code,
        name: item.name,
        category: item.category,
        crossSection: item.crossSection,
        standard: item.standard,
        conductorMaterial: item.conductorMaterial,
        insulation: item.insulation,
        voltage: item.voltage,
        cores: item.cores,
        conductorType: item.conductorType,
        armour: item.armour,
        outerSheath: item.outerSheath,
        currentRatings: item.currentRatings,
        application: item.application,
      }));

      const { data, error } = await supabase.functions.invoke(
        "siechem-sales-copilot",
        {
          body: {
            task,
            enquiry: safeEnquiry,
            products: task === "business_insights" ? undefined : safeProducts,
            enquiries:
              task === "business_insights" ? safeEnquiries : undefined,
          },
        }
      );

      if (error) throw error;

      setCopilotAnswer(
        typeof data?.answer === "string"
          ? data.answer
          : JSON.stringify(data, null, 2)
      );
    } catch (error) {
      console.error("Sales Copilot error:", error);
      setCopilotError(error.message || "Unable to generate a response.");
    } finally {
      setCopilotLoading(false);
    }
  }


  // Generate customer quotation PDF
  function generateQuotationPDF(isDraft = true, download = true) {
    if (!selectedEnquiry) return;

    const qty = Number(quotationQty);
    const price = Number(unitPrice);
    const gst = Number(gstRate);

    if (!Number.isFinite(qty) || qty <= 0 ||
        !Number.isFinite(price) || price < 0 ||
        !Number.isFinite(gst) || gst < 0 || gst > 100) {
      alert("Enter a valid quantity, unit price and GST percentage.");
      return;
    }

    const subtotal = qty * price;
    const taxAmount = subtotal * gst / 100;
    const total = subtotal + taxAmount;
    const quoteNumber = `SIE-${Date.now()}`;
    const doc = new jsPDF();

    const money = value =>
      "INR " + value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

    doc.setFontSize(19);
    doc.text("SIECHEM TECHNOLOGIES", 20, 22);

    doc.setFontSize(15);
    doc.text("SALES QUOTATION", 20, 34);

    doc.setFontSize(10);
    doc.text(isDraft ? "DRAFT - FOR SALES APPROVAL" : "SALES QUOTATION", 20, 42);
    doc.text(`Quotation No: ${quoteNumber}`, 20, 54);
    doc.text(`Date: ${new Date().toLocaleDateString("en-IN")}`, 20, 61);

    doc.setFontSize(12);
    doc.text("Customer Details", 20, 76);

    doc.setFontSize(10);
    doc.text(`Name: ${selectedEnquiry.name || "-"}`, 20, 84);
    doc.text(`Company: ${selectedEnquiry.company || "-"}`, 20, 91);
    doc.text(`Email: ${selectedEnquiry.email || "-"}`, 20, 98);
    doc.text(`Phone: ${selectedEnquiry.phone || "-"}`, 20, 105);

    doc.setFontSize(12);
    doc.text("Product Details", 20, 121);

    doc.setFontSize(10);
    const productLines = doc.splitTextToSize(
      `Product: ${selectedEnquiry.product || "As discussed"}`,
      165
    );
    doc.text(productLines, 20, 130);

    const tableY = 145;
    doc.text("Description", 20, tableY);
    doc.text("Quantity", 95, tableY);
    doc.text("Unit Price", 125, tableY);
    doc.text("Amount", 170, tableY);

    doc.line(20, tableY + 3, 190, tableY + 3);

    doc.text(
      doc.splitTextToSize(selectedEnquiry.product || "Cable product", 65),
      20, tableY + 12
    );
    doc.text(String(qty), 95, tableY + 12);
    doc.text(money(price), 125, tableY + 12);
    doc.text(money(subtotal), 170, tableY + 12);

    doc.line(20, tableY + 25, 190, tableY + 25);

    doc.text(`Subtotal: ${money(subtotal)}`, 125, 183);
    doc.text(`GST (${gst}%): ${money(taxAmount)}`, 125, 192);

    doc.setFontSize(12);
    doc.text(`Grand Total: ${money(total)}`, 125, 204);

    doc.setFontSize(10);
    doc.text("Delivery Terms:", 20, 222);
    const terms = doc.splitTextToSize(deliveryTerms || "To be confirmed", 165);
    doc.text(terms, 20, 230);

    doc.text(`Quotation Validity: ${validityDays || "15"} days`, 20, 250);

    doc.setFontSize(9);
    doc.text(
      isDraft
        ? "This is a draft quotation. Prices and terms require authorised sales approval."
        : "Quotation issued by Siechem Technologies.",
      20, 270
    );

    if (download) {
      doc.save(`${quoteNumber}.pdf`);
      return;
    }

    return doc.output("datauristring");
  }

  // Send the final quotation to the customer
  async function sendQuotationEmail() {
    if (!selectedEnquiry) return;

    const customerEmail = selectedEnquiry.email?.trim();

    if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      alert("This enquiry does not have a valid customer email address.");
      return;
    }

    if (!window.confirm(`Send the final quotation PDF to ${customerEmail}?`)) {
      return;
    }

    setSendingQuotation(true);
    setDashboardError("");

    try {
      const pdfDataUri = generateQuotationPDF(false, false);

      if (!pdfDataUri) {
        throw new Error("Unable to generate the quotation PDF.");
      }

      const pdfBase64 = pdfDataUri.split(",")[1];

      const { data, error } = await supabase.functions.invoke(
        "send-quotation-email",
        {
          body: {
            enquiryId: selectedEnquiry.id,
            pdfBase64
          }
        }
      );

      if (error) throw error;
      if (!data?.success) {
        throw new Error(data?.error || "Quotation email could not be sent.");
      }

      if (data.warning) {
        setDashboardError(data.warning);
        return;
      }

      setEnquiries(previous =>
        previous.map(item =>
          item.id === selectedEnquiry.id
            ? { ...item, status: "Quoted" }
            : item
        )
      );

      setSelectedEnquiry(previous =>
        previous ? { ...previous, status: "Quoted" } : previous
      );

      alert(`Quotation successfully emailed to ${customerEmail}.`);
    } catch (error) {
      console.error("Quotation email failed:", error);
      setDashboardError(
        error.message || "Unable to send quotation email. Please try again."
      );
    } finally {
      setSendingQuotation(false);
    }
  }

  // Search and filter enquiries
  const filteredEnquiries = enquiries.filter(item => {
    const matchesStatus =
      filter === "All" ||
      (item.status || "New") === filter;

    const enquiryDate = new Date(item.createdAt || item.date);
    const validDate = !Number.isNaN(enquiryDate.getTime());

    const matchesStartDate =
      !startDate ||
      (validDate &&
        enquiryDate >= new Date(startDate + "T00:00:00"));

    const matchesEndDate =
      !endDate ||
      (validDate &&
        enquiryDate <= new Date(endDate + "T23:59:59"));

    const search = searchTerm.toLowerCase();

    const matchesSearch = [
      item.name,
      item.company,
      item.email,
      item.product
    ].some(value =>
      String(value || "").toLowerCase().includes(search)
    );

    return (
      matchesStatus &&
      matchesStartDate &&
      matchesEndDate &&
      matchesSearch
    );
  });

  // Summary statistics
  const countStatus = status =>
    enquiries.filter(
      item => (item.status || "New") === status
    ).length;

  const stats = [
    { label: "Total Enquiries", value: enquiries.length },
    { label: "New", value: countStatus("New") },
    { label: "Contacted", value: countStatus("Contacted") },
    { label: "Quoted", value: countStatus("Quoted") },
    { label: "Closed", value: countStatus("Closed") }
  ];

  // Enquiry status chart data
  const statusData = statuses.map(status => ({
    label: status,
    value: countStatus(status)
  }));

  // Product demand chart data
  const productCounts = {};

  enquiries.forEach(item => {
    const product = item.product || "Not specified";
    productCounts[product] =
      (productCounts[product] || 0) + 1;
  });

  const productData = Object.entries(productCounts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Monthly enquiry trend for the last six months
  const now = new Date();

  const monthData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1
    );

    return {
      label: date.toLocaleString("en", { month: "short" }),
      month: date.getMonth(),
      year: date.getFullYear(),
      value: 0
    };
  });

  enquiries.forEach(item => {
    const date = new Date(item.createdAt || item.date);

    if (!Number.isNaN(date.getTime())) {
      const matchingMonth = monthData.find(month =>
        month.month === date.getMonth() &&
        month.year === date.getFullYear()
      );

      if (matchingMonth) {
        matchingMonth.value++;
      }
    }
  });

  // Sales performance insights
  const pendingCount =
    countStatus("New") + countStatus("Contacted");

  const convertedCount =
    countStatus("Quoted") + countStatus("Closed");

  const conversionRate = enquiries.length
    ? Math.round(
        (convertedCount / enquiries.length) * 100
      )
    : 0;

  const mostRequested = productData.length
    ? productData[0].label
    : "No data yet";

  const maxStatus = Math.max(
    1,
    ...statusData.map(item => item.value)
  );

  const maxProduct = Math.max(
    1,
    ...productData.map(item => item.value)
  );

  const maxMonth = Math.max(
    1,
    ...monthData.map(item => item.value)
  );

  // Dashboard styles
  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f5f8fc",
      padding: "40px 6%",
      color: "#10213b"
    },

    panel: {
      maxWidth: "450px",
      margin: "70px auto",
      padding: "30px",
      background: "white",
      borderRadius: "12px",
      boxShadow: "0 4px 18px rgba(0,0,0,0.07)"
    },

    input: {
      width: "100%",
      padding: "13px",
      marginTop: "8px",
      marginBottom: "18px",
      border: "1px solid #cbd5e1",
      borderRadius: "7px",
      background: "white",
      color: "#10213b"
    },

    button: {
      background: "#078bc7",
      color: "white",
      border: "none",
      padding: "12px 20px",
      borderRadius: "7px",
      cursor: "pointer"
    },

    stats: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: "15px",
      margin: "25px 0"
    },

    statCard: {
      background: "white",
      padding: "20px",
      borderRadius: "10px",
      border: "1px solid #dce5f0"
    },

    chartGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
      gap: "20px",
      marginTop: "20px"
    },

    chartCard: {
      background: "white",
      padding: "22px",
      borderRadius: "12px",
      border: "1px solid #dce5f0",
      minWidth: 0
    },

    tableWrapper: {
      overflowX: "auto",
      background: "white",
      padding: "15px",
      borderRadius: "10px",
      marginTop: "20px"
    },

    table: {
      width: "100%",
      minWidth: "850px",
      borderCollapse: "collapse"
    },

    cell: {
      padding: "13px",
      borderBottom: "1px solid #e2e8f0",
      textAlign: "left",
      color: "#10213b"
    }
  };

  // Reusable bar chart
  function renderBarChart(data, maximum, color) {
    return (
      <div style={{ marginTop: "22px" }}>
        {data.length === 0 ? (
          <p style={{ color: "#64748b" }}>
            No enquiry data available yet.
          </p>
        ) : (
          data.map(item => (
            <div
              key={item.label}
              style={{ marginBottom: "18px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  fontSize: "13px",
                  marginBottom: "7px"
                }}
              >
                <strong style={{ overflowWrap: "anywhere" }}>
                  {item.label}
                </strong>

                <strong>{item.value}</strong>
              </div>

              <div
                style={{
                  height: "12px",
                  background: "#eaf0f7",
                  borderRadius: "20px",
                  overflow: "hidden"
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(item.value / maximum) * 100}%`,
                    background: color,
                    borderRadius: "20px",
                    minWidth: item.value > 0 ? "5px" : "0"
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  // Admin login screen
  if (!loggedIn) {
    return (
      <div style={styles.page}>
        <div style={styles.panel}>
          <p
            style={{
              color: "#078bc7",
              letterSpacing: "2px"
            }}
          >
            SIECHEM MANAGEMENT
          </p>

          <h1 style={{ fontSize: "28px", margin: "15px 0" }}>
            Admin Login
          </h1>

          <p>Sign in to manage customer enquiries.</p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>

            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter admin email"
              required
            />

            <label>Password</label>

            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />

            {dashboardError && (
              <p
                style={{
                  color: "#dc2626",
                  fontSize: "13px",
                  marginBottom: "12px"
                }}
              >
                {dashboardError}
              </p>
            )}

            <button style={styles.button} type="submit">
              Login →
            </button>
          </form>

          <p
            style={{
              fontSize: "12px",
              marginTop: "15px",
              color: "#64748b"
            }}
          >
            Authorized administrators only.
          </p>
        </div>
      </div>
    );
  }

  // Main admin dashboard
  return (
    <div style={styles.page}>
      {dashboardError && (
        <p
          style={{
            color: "#dc2626",
            background: "#fef2f2",
            padding: "12px",
            borderRadius: "7px",
            marginBottom: "15px"
          }}
        >
          {dashboardError}
        </p>
      )}

      {loadingData && (
        <p style={{ color: "#64748b", marginBottom: "15px" }}>
          Loading enquiries...
        </p>
      )}

      {/* DASHBOARD HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px"
        }}
      >
        <div>
          <p style={{ color: "#078bc7", letterSpacing: "2px" }}>
            SIECHEM MANAGEMENT
          </p>

          <h1 style={{ fontSize: "32px", margin: "12px 0" }}>
            Admin Dashboard
          </h1>

          <p>
            Monitor enquiries, product demand and sales activity.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap"
          }}
        >
          <button
            style={styles.button}
            onClick={downloadCSV}
            disabled={enquiries.length === 0}
          >
            ↓ Download Enquiry Report
          </button>

          <button
            style={styles.button}
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div style={styles.stats}>
        {stats.map(stat => (
          <div key={stat.label} style={styles.statCard}>
            <p style={{ color: "#64748b", fontSize: "13px" }}>
              {stat.label}
            </p>

            <h2 style={{ fontSize: "30px", marginTop: "10px" }}>
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* SALES INTELLIGENCE */}
      <h2 style={{ marginTop: "35px", fontSize: "25px" }}>
        Sales Intelligence & Analytics
      </h2>

      <p style={{ marginTop: "7px", color: "#64748b" }}>
        Visual analysis of customer enquiries and product interest.
      </p>

      <div style={styles.chartGrid}>
        <div style={styles.chartCard}>
          <h3>Enquiry Status Analysis</h3>

          <p
            style={{
              color: "#64748b",
              fontSize: "13px",
              marginTop: "6px"
            }}
          >
            Enquiries by current status
          </p>

          {renderBarChart(statusData, maxStatus, "#078bc7")}
        </div>

        <div style={styles.chartCard}>
          <h3>Top Product Demand</h3>

          <p
            style={{
              color: "#64748b",
              fontSize: "13px",
              marginTop: "6px"
            }}
          >
            Most requested cable products
          </p>

          {renderBarChart(productData, maxProduct, "#16a085")}
        </div>

        <div
          style={{
            ...styles.chartCard,
            gridColumn: "1 / -1"
          }}
        >
          <h3>Monthly Enquiry Trend</h3>

          <p
            style={{
              color: "#64748b",
              fontSize: "13px",
              marginTop: "6px"
            }}
          >
            Enquiries received over the last six months
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              gap: "12px",
              alignItems: "end",
              height: "210px",
              marginTop: "20px"
            }}
          >
            {monthData.map(item => (
              <div
                key={`${item.year}-${item.month}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                  gap: "8px",
                  minWidth: 0
                }}
              >
                <strong style={{ fontSize: "13px" }}>
                  {item.value}
                </strong>

                <div
                  style={{
                    width: "65%",
                    maxWidth: "55px",
                    height: `${Math.max(
                      item.value > 0 ? 8 : 3,
                      (item.value / maxMonth) * 125
                    )}px`,
                    background: "#078bc7",
                    borderRadius: "6px 6px 0 0"
                  }}
                />

                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PERFORMANCE INSIGHTS */}
      <h2 style={{ marginTop: "35px" }}>
        Sales Performance Insights
      </h2>

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <p style={{ color: "#64748b", fontSize: "13px" }}>
            Pending Enquiries
          </p>

          <h2 style={{ fontSize: "28px", marginTop: "10px" }}>
            {pendingCount}
          </h2>

          <p style={{ fontSize: "12px", marginTop: "8px" }}>
            New + Contacted
          </p>
        </div>

        <div style={styles.statCard}>
          <p style={{ color: "#64748b", fontSize: "13px" }}>
            Quoted / Closed Rate
          </p>

          <h2 style={{ fontSize: "28px", marginTop: "10px" }}>
            {conversionRate}%
          </h2>

          <p style={{ fontSize: "12px", marginTop: "8px" }}>
            Quoted + Closed enquiries
          </p>
        </div>

        <div style={styles.statCard}>
          <p style={{ color: "#64748b", fontSize: "13px" }}>
            Most Requested Product
          </p>

          <h3
            style={{
              fontSize: "18px",
              marginTop: "10px",
              overflowWrap: "anywhere"
            }}
          >
            {mostRequested}
          </h3>
        </div>
      </div>


      {/* AI SALES COPILOT - BUSINESS INSIGHTS */}
      <div
        style={{
          marginTop: "35px",
          marginBottom: "30px",
          padding: "25px",
          background: "white",
          border: "1px solid #dce5f0",
          borderRadius: "12px"
        }}
      >
        <p style={{ color: "#078bc7", letterSpacing: "1px" }}>
          AI-POWERED SALES ASSISTANCE
        </p>

        <h2 style={{ marginTop: "10px" }}>
          Siechem AI Sales Copilot
        </h2>

        <p style={{ color: "#64748b", marginTop: "8px" }}>
          Analyse customer enquiries and identify useful business insights.
        </p>

        <button
          style={{ ...styles.button, marginTop: "18px" }}
          onClick={() => runCopilot("business_insights")}
          disabled={copilotLoading || enquiries.length === 0}
        >
          {copilotLoading ? "Analysing..." : "Generate Business Insights"}
        </button>

        {copilotError && (
          <p style={{ color: "#dc2626", marginTop: "15px" }}>
            {copilotError}
          </p>
        )}

        {copilotLoading && (
          <p style={{ color: "#64748b", marginTop: "15px" }}>
            Analysing enquiries...
          </p>
        )}

        {copilotAnswer && (
          <div
            style={{
              marginTop: "20px",
              padding: "18px",
              background: "#f5f8fc",
              borderRadius: "8px",
              whiteSpace: "pre-wrap",
              lineHeight: "1.7",
              overflowWrap: "anywhere"
            }}
          >
            <h3>Copilot Response</h3>
            {copilotAnswer}
          </div>
        )}
      </div>

      {/* CUSTOMER ENQUIRIES */}
      <h2 style={{ marginTop: "35px" }}>
        Customer Enquiries
      </h2>

      <div style={{ marginTop: "18px", marginBottom: "18px" }}>
        <input
          type="text"
          placeholder="Search by customer, company, email or product..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            maxWidth: "450px",
            padding: "13px",
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            background: "white",
            color: "#10213b"
          }}
        />
      </div>

      {/* DATE FILTERS */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "15px",
          alignItems: "center",
          marginTop: "18px",
          padding: "18px",
          background: "white",
          borderRadius: "10px",
          border: "1px solid #dce5f0"
        }}
      >
        <div>
          <label>From Date</label>
          <br />

          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            style={{ padding: "10px", marginTop: "6px" }}
          />
        </div>

        <div>
          <label>To Date</label>
          <br />

          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={e => setEndDate(e.target.value)}
            style={{ padding: "10px", marginTop: "6px" }}
          />
        </div>

        <button
          style={styles.button}
          onClick={() => {
            setStartDate("");
            setEndDate("");
            setSearchTerm("");
            setFilter("All");
          }}
        >
          Clear All Filters
        </button>
      </div>

      {/* STATUS FILTER */}
      <div style={{ marginTop: "18px" }}>
        <label>
          <strong>Filter by status: </strong>
        </label>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "7px",
            border: "1px solid #cbd5e1",
            marginLeft: "10px",
            background: "white",
            color: "#10213b"
          }}
        >
          <option>All</option>

          {statuses.map(status => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      {/* ENQUIRY TABLE */}
      <div style={styles.tableWrapper}>
        {loadingData ? (
          <p style={{ padding: "30px", textAlign: "center" }}>
            Loading enquiries...
          </p>
        ) : filteredEnquiries.length === 0 ? (
          <div
            style={{
              padding: "30px",
              textAlign: "center",
              color: "#64748b"
            }}
          >
            <h3>No Enquiries Found</h3>

            <p>
              No enquiries match your current search or filters.
              Try changing your search or clicking Clear All Filters.
            </p>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {[
                  "Customer",
                  "Contact",
                  "Product",
                  "Application",
                  "Quantity",
                  "Date",
                  "Status",
                  "Details"
                ].map(label => (
                  <th key={label} style={styles.cell}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredEnquiries.map(item => (
                <tr key={item.id}>
                  <td style={styles.cell}>
                    <strong>{item.name}</strong>
                    <br />
                    {item.company || "Individual"}
                  </td>

                  <td style={styles.cell}>
                    {item.email}
                    <br />
                    {item.phone}
                  </td>

                  <td style={styles.cell}>{item.product}</td>
                  <td style={styles.cell}>{item.application}</td>
                  <td style={styles.cell}>{item.quantity}</td>
                  <td style={styles.cell}>{item.date}</td>

                  <td style={styles.cell}>
                    <select
                      value={item.status || "New"}
                      onChange={e =>
                        updateStatus(item.id, e.target.value)
                      }
                      style={{
                        padding: "8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "white",
                        color: "#10213b"
                      }}
                    >
                      {statuses.map(status => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </td>

                  <td style={styles.cell}>
                    <button
                      style={styles.button}
                      onClick={() => setSelectedEnquiry(item)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ENQUIRY DETAILS POPUP */}
      {selectedEnquiry && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000
          }}
        >
          <div
            style={{
              background: "white",
              color: "#10213b",
              width: "100%",
              maxWidth: "550px",
              maxHeight: "85vh",
              overflowY: "auto",
              padding: "25px",
              borderRadius: "12px"
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h2>Enquiry Details</h2>

              <button
                style={styles.button}
                onClick={() => setSelectedEnquiry(null)}
              >
                Close
              </button>
            </div>

            {[
              ["Customer Name", selectedEnquiry.name],
              ["Company", selectedEnquiry.company],
              ["Email", selectedEnquiry.email],
              ["Phone", selectedEnquiry.phone],
              ["Product", selectedEnquiry.product],
              ["Application", selectedEnquiry.application],
              ["Voltage", selectedEnquiry.voltage],
              ["Cross Section", selectedEnquiry.crossSection],
              ["Quantity", selectedEnquiry.quantity],
              ["Date", selectedEnquiry.date],
              ["Status", selectedEnquiry.status || "New"],
              ["Message", selectedEnquiry.message]
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  padding: "10px 0",
                  borderBottom: "1px solid #e2e8f0"
                }}
              >
                <strong>{label}</strong>

                <p
                  style={{
                    marginTop: "4px",
                    overflowWrap: "anywhere"
                  }}
                >
                  {value || "Not provided"}
                </p>
              </div>
            ))}


            {/* QUOTATION GENERATOR */}
            <div
              style={{
                marginTop: "25px",
                padding: "20px",
                background: "#f0f7ff",
                border: "1px solid #bfdbfe",
                borderRadius: "10px"
              }}
            >
              <h3>Customer Quotation</h3>
              <p style={{ color: "#64748b", margin: "8px 0 16px" }}>
                Enter authorised sales details to prepare a draft quotation PDF.
              </p>

              {[
                {
                  label: "Quantity",
                  value: quotationQty,
                  setter: setQuotationQty,
                  placeholder: "Enter quantity",
                  type: "number"
                },
                {
                  label: "Unit Price (INR)",
                  value: unitPrice,
                  setter: setUnitPrice,
                  placeholder: "Enter approved unit price",
                  type: "number"
                },
                {
                  label: "GST (%)",
                  value: gstRate,
                  setter: setGstRate,
                  placeholder: "Enter applicable GST",
                  type: "number"
                },
                {
                  label: "Delivery Terms",
                  value: deliveryTerms,
                  setter: setDeliveryTerms,
                  placeholder: "e.g. Delivery schedule to be confirmed",
                  type: "text"
                },
                {
                  label: "Quotation Validity (days)",
                  value: validityDays,
                  setter: setValidityDays,
                  placeholder: "15",
                  type: "number"
                }
              ].map(field => (
                <label
                  key={field.label}
                  style={{
                    display: "block",
                    marginBottom: "12px",
                    fontWeight: "600"
                  }}
                >
                  {field.label}
                  <input
                    type={field.type}
                    min={field.type === "number" ? "0" : undefined}
                    step={field.label === "GST (%)" ? "0.01" : "any"}
                    value={field.value}
                    placeholder={field.placeholder}
                    onChange={e => field.setter(e.target.value)}
                    style={{
                      display: "block",
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "10px",
                      marginTop: "5px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px"
                    }}
                  />
                </label>
              ))}

              <button
                style={{ ...styles.button, marginTop: "8px" }}
                onClick={generateQuotationPDF}
              >
                Download Draft Quotation PDF
              </button>
              <button
                style={{
                  ...styles.button,
                  marginTop: "10px",
                  background: "#166534",
                  opacity: sendingQuotation ? 0.6 : 1
                }}
                onClick={sendQuotationEmail}
                disabled={sendingQuotation}
              >
                {sendingQuotation ? "Sending Quotation..." : "Send Quotation Email"}
              </button>
            </div>

            {/* AI SALES COPILOT ACTIONS */}
            <div
              style={{
                marginTop: "25px",
                padding: "20px",
                background: "#f5f8fc",
                borderRadius: "10px"
              }}
            >
              <h3>AI Sales Copilot</h3>
              <p style={{ color: "#64748b", margin: "8px 0 16px" }}>
                AI assistance for managing this customer enquiry.
              </p>

              {[
                ["Analyse Lead", "lead_analysis"],
                ["Suggest Products", "product_suggestions"],
                ["Draft Customer Reply", "draft_reply"],
                ["Generate Follow-up", "follow_up"]
              ].map(([label, task]) => (
                <button
                  key={task}
                  style={{ ...styles.button, margin: "5px" }}
                  disabled={copilotLoading}
                  onClick={() => runCopilot(task, selectedEnquiry)}
                >
                  {label}
                </button>
              ))}

              {copilotLoading && <p>Generating AI response...</p>}

              {copilotError && (
                <p style={{ color: "#dc2626", marginTop: "12px" }}>
                  {copilotError}
                </p>
              )}

              {copilotAnswer && (
                <div
                  style={{
                    marginTop: "15px",
                    padding: "15px",
                    background: "white",
                    borderRadius: "8px",
                    whiteSpace: "pre-wrap",
                    lineHeight: "1.6",
                    overflowWrap: "anywhere"
                  }}
                >
                  <strong>Copilot Response</strong>
                  <p>{copilotAnswer}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <p
        style={{
          fontSize: "12px",
          color: "#64748b",
          marginTop: "20px"
        }}
      >
        Enquiry data is stored in the shared database.
        Access is restricted to authorized administrator accounts.
      </p>
    </div>
  );
}

export default Admin;
