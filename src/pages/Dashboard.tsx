import { useEffect, useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import * as XLSX from "xlsx";
import "./Dashboard.css";

type ChartData = {
  lineChart: Point[];
  barChart: BarPoint[];
  pieChart: PiePoint[];
  summary: SummaryData;
};

type Point = { day: string; calls: number; successRate: number };
type BarPoint = { category: string; count: number; color: string };
type PiePoint = { name: string; value: number; color: string };
type SummaryData = {
  totalCalls: number;
  successRate: number;
  avgResponseTime: number;
  sentimentScore: number;
};

const defaultData: ChartData = {
  lineChart: [
    { day: "Mon", calls: 1247, successRate: 94.2 },
    { day: "Tue", calls: 1832, successRate: 92.8 },
    { day: "Wed", calls: 987, successRate: 96.1 },
    { day: "Thu", calls: 1543, successRate: 93.5 },
    { day: "Fri", calls: 2210, successRate: 95.7 },
    { day: "Sat", calls: 1789, successRate: 94.9 },
    { day: "Sun", calls: 1321, successRate: 95.2 },
  ],
  barChart: [
    { category: "STT Errors", count: 42, color: "#ef4444" },
    { category: "LLM Errors", count: 28, color: "#f59e0b" },
    { category: "TTS Errors", count: 19, color: "#8b5cf6" },
    { category: "Network", count: 35, color: "#3b82f6" },
    { category: "User Drop", count: 87, color: "#10b981" },
  ],
  pieChart: [
    { name: "Successful", value: 94.5, color: "#10b981" },
    { name: "Failed", value: 3.2, color: "#ef4444" },
    { name: "Partial", value: 2.3, color: "#f59e0b" },
  ],
  summary: {
    totalCalls: 10129,
    successRate: 94.5,
    avgResponseTime: 850,
    sentimentScore: 0.82,
  },
};

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [data, setData] = useState<ChartData>(defaultData);
  const [existing, setExisting] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string>("");
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState<"charts" | "edit">("charts");

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Auto-calculated values
  const calculatedValues = useMemo(() => {
    if (!data?.lineChart || !data?.barChart) {
      return {
        totalCalls: 0,
        avgSuccessRate: 0,
        totalErrors: 0,
        successPercentage: 0,
        failedPercentage: 0,
        partialPercentage: 0,
        successfulCalls: 0,
        failedCalls: 0,
        partialCalls: 0,
      };
    }

    const totalCalls = data.lineChart.reduce(
      (sum, item) => sum + (item?.calls || 0),
      0
    );
    const avgSuccessRate =
      data.lineChart.length > 0
        ? data.lineChart.reduce(
            (sum, item) => sum + (item?.successRate || 0),
            0
          ) / data.lineChart.length
        : 0;
    const totalErrors = data.barChart.reduce(
      (sum, item) => sum + (item?.count || 0),
      0
    );

    const successfulCalls = Math.round((avgSuccessRate / 100) * totalCalls);
    const failedCalls = Math.round((totalErrors / totalCalls) * totalCalls);
    const partialCalls = totalCalls - successfulCalls - failedCalls;

    const successPercentage = Math.max(0, Math.min(100, avgSuccessRate));
    const failedPercentage = Math.max(
      0,
      Math.min(100, (failedCalls / (totalCalls || 1)) * 100)
    );
    const partialPercentage = Math.max(
      0,
      Math.min(100, 100 - successPercentage - failedPercentage)
    );

    return {
      totalCalls,
      avgSuccessRate,
      totalErrors,
      successPercentage,
      failedPercentage,
      partialPercentage,
      successfulCalls,
      failedCalls,
      partialCalls,
    };
  }, [data?.lineChart, data?.barChart]);

  // Update summary and pie chart
  useEffect(() => {
    setData((prev) => ({
      ...prev,
      summary: {
        ...prev.summary,
        totalCalls: calculatedValues.totalCalls,
        successRate: calculatedValues.avgSuccessRate,
      },
      pieChart: [
        {
          name: "Successful",
          value: Number(calculatedValues.successPercentage.toFixed(1)),
          color: "#10b981",
        },
        {
          name: "Failed",
          value: Number(calculatedValues.failedPercentage.toFixed(1)),
          color: "#ef4444",
        },
        {
          name: "Partial",
          value: Number(calculatedValues.partialPercentage.toFixed(1)),
          color: "#f59e0b",
        },
      ],
    }));
  }, [calculatedValues]);

  // Fetch saved data
  useEffect(() => {
    if (!isValidEmail(email)) return;
    const t = setTimeout(fetchSaved, 500);
    return () => clearTimeout(t);
  }, [email]);

  const fetchSaved = async () => {
    try {
      const { data: result, error } = await supabase
        .from("user_chart_preferences")
        .select("*")
        .eq("email", email)
        .maybeSingle();

      if (error) {
        console.error("Error fetching saved data:", error);
        return;
      }

      if (result?.chart_data) {
        const savedData = result.chart_data;
        if (isValidChartData(savedData)) {
          setExisting(savedData);
          setData(savedData);
          setSaveMessage("✅ Previous settings loaded!");
          setTimeout(() => setSaveMessage(""), 3000);
        }
      }
    } catch (error) {
      console.error("Error in fetchSaved:", error);
    }
  };

  const isValidChartData = (data: any): data is ChartData => {
    try {
      if (!data || typeof data !== "object") return false;
      if (!Array.isArray(data.lineChart)) return false;
      if (!Array.isArray(data.barChart)) return false;
      if (!Array.isArray(data.pieChart)) return false;
      if (!data.summary || typeof data.summary !== "object") return false;

      const requiredSummaryFields = [
        "totalCalls",
        "successRate",
        "avgResponseTime",
        "sentimentScore",
      ];
      for (const field of requiredSummaryFields) {
        if (typeof data.summary[field] !== "number") return false;
      }

      return true;
    } catch (error) {
      console.error("Validation error:", error);
      return false;
    }
  };

  const saveData = async () => {
    if (!isValidEmail(email)) {
      setSaveMessage("❌ Please enter a valid email address");
      setTimeout(() => setSaveMessage(""), 3000);
      return;
    }

    if (existing && !window.confirm("Overwrite existing settings?")) {
      return;
    }

    setLoading(true);
    setSaveMessage("💾 Saving...");

    try {
      const { data: existingRecord } = await supabase
        .from("user_chart_preferences")
        .select("email")
        .eq("email", email)
        .maybeSingle();

      let result;

      if (existingRecord) {
        result = await supabase
          .from("user_chart_preferences")
          .update({ chart_data: data })
          .eq("email", email);
      } else {
        result = await supabase
          .from("user_chart_preferences")
          .insert([{ email, chart_data: data }]);
      }

      if (result.error) {
        setSaveMessage(`❌ ${result.error.message || "Failed to save"}`);
        setTimeout(() => setSaveMessage(""), 3000);
        return;
      }

      setExisting(data);
      setSaveMessage("✅ Settings saved!");
      setTimeout(() => setSaveMessage(""), 3000);
    } catch (error: any) {
      setSaveMessage(`❌ ${error.message || "Failed to save"}`);
      setTimeout(() => setSaveMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  const resetData = () => {
    if (window.confirm("Reset all data to default values?")) {
      setData(defaultData);
      setExisting(null);
      setSaveMessage("🔄 Reset to default values");
      setTimeout(() => setSaveMessage(""), 3000);
    }
  };

  const updateLineChart = (index: number, field: keyof Point, value: number) => {
    const newValue = Math.max(0, value);
    setData((prev) => ({
      ...prev,
      lineChart: prev.lineChart.map((item, i) =>
        i === index ? { ...item, [field]: newValue } : item
      ),
    }));
  };

  const updateBarChart = (index: number, value: number) => {
    const newValue = Math.max(0, value);
    setData((prev) => ({
      ...prev,
      barChart: prev.barChart.map((item, i) =>
        i === index ? { ...item, count: newValue } : item
      ),
    }));
  };

  const updateSummary = (field: keyof SummaryData, value: number) => {
    const newValue = Math.max(0, value);
    setData((prev) => ({
      ...prev,
      summary: { ...prev.summary, [field]: newValue },
    }));
  };

  const exportToExcel = () => {
    const exportData = {
      "Report Information": [
        {
          "Report Generated For": email || "Anonymous User",
          "Report Date": new Date().toLocaleDateString(),
          "Report Time": new Date().toLocaleTimeString(),
          "Total Calls": calculatedValues.totalCalls,
          "Successful Calls": calculatedValues.successfulCalls,
          "Failed Calls": calculatedValues.failedCalls,
          "Partial Calls": calculatedValues.partialCalls,
          "Total Errors": calculatedValues.totalErrors,
          "Success Rate": `${calculatedValues.avgSuccessRate.toFixed(2)}%`,
        },
      ],
      "Daily Call Analytics": data.lineChart.map((item, index) => ({
        "Day Number": index + 1,
        Day: item.day,
        Calls: item.calls,
        "Success Rate (%)": item.successRate,
        "Successful Calls": Math.round((item.successRate / 100) * item.calls),
        "Failed Calls": Math.round(((100 - item.successRate) / 100) * item.calls),
      })),
      "Error Distribution": data.barChart.map((item, index) => ({
        "Error ID": index + 1,
        Category: item.category,
        Count: item.count,
        "Percentage of Total Errors": `${((item.count / calculatedValues.totalErrors) * 100).toFixed(2)}%`,
        "Percentage of Total Calls": `${((item.count / calculatedValues.totalCalls) * 100).toFixed(2)}%`,
      })),
      "Call Success Distribution": data.pieChart.map((item, index) => ({
        "Status ID": index + 1,
        Status: item.name,
        "Percentage (%)": item.value,
        "Number of Calls": Math.round((item.value / 100) * calculatedValues.totalCalls),
      })),
      "Summary Statistics": [
        {
          "Total Calls": data.summary.totalCalls,
          "Success Rate (%)": data.summary.successRate,
          "Avg Response Time (ms)": data.summary.avgResponseTime,
          "Sentiment Score": data.summary.sentimentScore,
          "Data Source": "Voice Agent Performance Dashboard",
          "Export Date": new Date().toISOString(),
        },
      ],
    };

    const wb = XLSX.utils.book_new();
    Object.entries(exportData).forEach(([sheetName, sheetData]) => {
      const ws = XLSX.utils.json_to_sheet(sheetData);
      XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const emailPart = email ? email.split('@')[0] : 'anonymous';
    const fileName = `VoiceAnalytics_${emailPart}_${timestamp}.xlsx`;

    XLSX.writeFile(wb, fileName);
    setSaveMessage("📊 Excel report downloaded!");
    setTimeout(() => setSaveMessage(""), 3000);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`${payload[0].name} : ${payload[0].value}%`}</p>
        </div>
      );
    }
    return null;
  };

  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize={isMobile ? 10 : 12}
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <span className="badge">🔬 Production Analytics</span>
        <h1>Voice Agent Performance Dashboard</h1>
        <p>Monitor, customize, and persist real-time voice AI analytics</p>

        <div className="header-actions">
          <div className="email-input-group">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email to enable editing"
              className="email-input"
            />
            <div className="input-hint">
              {existing ? "📁 Previous settings found" : "📧 Enter email to enable editing"}
              {email && !isValidEmail(email) && (
                <span style={{ color: "#ef4444", marginLeft: "8px" }}>
                  Invalid email
                </span>
              )}
            </div>
          </div>

          <div className="action-buttons">
            <button
              onClick={saveData}
              disabled={loading || !isValidEmail(email)}
              className="btn-save"
            >
              {loading ? "💾 Saving..." : "💾 Save Settings"}
            </button>
            <button
              onClick={resetData}
              className="btn-reset"
              disabled={!isValidEmail(email)}
            >
              🔄 Reset
            </button>
            <button 
              onClick={exportToExcel} 
              className="btn-export"
              title="Export detailed Excel report"
            >
              📊 Export Excel
            </button>
          </div>

          {saveMessage && (
            <div className={`save-message ${saveMessage.includes("✅") ? "success" : "error"}`}>
              {saveMessage}
            </div>
          )}
        </div>
      </header>

      {/* Tab Navigation for Mobile */}
      {isMobile && (
        <div className="mobile-tabs">
          <button 
            className={`tab-btn ${activeTab === "charts" ? "active" : ""}`}
            onClick={() => setActiveTab("charts")}
          >
            📊 Charts
          </button>
          <button 
            className={`tab-btn ${activeTab === "edit" ? "active" : ""}`}
            onClick={() => setActiveTab("edit")}
            disabled={!isValidEmail(email)}
          >
            ✏️ Edit Data
          </button>
        </div>
      )}

      {/* Enhanced Summary Stats */}
      <div className={`summary-stats ${isMobile ? "mobile" : ""}`}>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Calls</h3>
            <div className="stat-value">
              {calculatedValues.totalCalls.toLocaleString()}
            </div>
            <div className="stat-details">
              <span>✓ {calculatedValues.successfulCalls.toLocaleString()}</span>
              <span>✗ {calculatedValues.failedCalls.toLocaleString()}</span>
              <span>~ {calculatedValues.partialCalls.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Success Rate</h3>
            <div className="stat-value">
              {calculatedValues.avgSuccessRate.toFixed(1)}%
            </div>
            <div className="stat-details">
              <span>Failed: {calculatedValues.failedPercentage.toFixed(1)}%</span>
              <span>Partial: {calculatedValues.partialPercentage.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Total Errors</h3>
            <div className="stat-value">
              {calculatedValues.totalErrors.toLocaleString()}
            </div>
            <div className="stat-details">
              <span>Rate: {((calculatedValues.totalErrors / calculatedValues.totalCalls) * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>Performance</h3>
            <div className="stat-value">
              {data.summary.sentimentScore > 0.7 ? "Excellent" : data.summary.sentimentScore > 0.5 ? "Good" : "Needs Improvement"}
            </div>
            <div className="stat-details">
              <span>Sentiment: +{data.summary.sentimentScore.toFixed(2)}</span>
              <span>Response: {data.summary.avgResponseTime}ms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form - Only shown when email is entered */}
      {(!isMobile || activeTab === "edit") && isValidEmail(email) && (
        <div className="edit-form-container">
          <div className="edit-form-header">
            <h2>⚙️ Edit Data Values</h2>
            <p>Click values to edit. Changes auto-calculate percentages and totals.</p>
          </div>

          <div className="edit-form-grid">
            {/* Daily Call Data */}
            <div className="edit-form-section">
              <h3>📅 Daily Call Data</h3>
              <div className="edit-table">
                <div className="edit-table-header">
                  <span>Day</span>
                  <span>Calls</span>
                  <span>Success %</span>
                  {!isMobile && <span>Successful Calls</span>}
                </div>
                {data.lineChart.map((item, index) => (
                  <div key={`${item.day}-${index}`} className="edit-table-row">
                    <span>{item.day}</span>
                    <input
                      type="number"
                      value={item.calls}
                      onChange={(e) =>
                        updateLineChart(index, "calls", Number(e.target.value))
                      }
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={item.successRate}
                      onChange={(e) =>
                        updateLineChart(
                          index,
                          "successRate",
                          Number(e.target.value)
                        )
                      }
                    />
                    {!isMobile && (
                      <span className="calculated-value">
                        {Math.round((item.successRate / 100) * item.calls).toLocaleString()}
                      </span>
                    )}
                  </div>
                ))}
                <div className="edit-table-footer">
                  <span>Total: <strong>{calculatedValues.totalCalls.toLocaleString()}</strong></span>
                  <span>Avg: <strong>{calculatedValues.avgSuccessRate.toFixed(1)}%</strong></span>
                </div>
              </div>
            </div>

            {/* Error Categories */}
            <div className="edit-form-section">
              <h3>⚠️ Error Categories</h3>
              <div className="edit-table">
                <div className="edit-table-header">
                  <span>Category</span>
                  <span>Count</span>
                  <span>% of Errors</span>
                </div>
                {data.barChart.map((item, index) => (
                  <div key={`${item.category}-${index}`} className="edit-table-row">
                    <span style={{ color: item.color }}>{item.category}</span>
                    <input
                      type="number"
                      value={item.count}
                      onChange={(e) =>
                        updateBarChart(index, Number(e.target.value))
                      }
                    />
                    <span className="calculated-value">
                      {((item.count / calculatedValues.totalErrors) * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
                <div className="edit-table-footer">
                  <span>Total Errors: <strong>{calculatedValues.totalErrors}</strong></span>
                  <span>Error Rate: <strong>
                    {((calculatedValues.totalErrors / (calculatedValues.totalCalls || 1)) * 100).toFixed(1)}%
                  </strong></span>
                </div>
              </div>
            </div>

            {/* Summary Statistics */}
            <div className="edit-form-section">
              <h3>📊 Summary Stats</h3>
              <div className="summary-edit-grid">
                <div className="summary-edit-item">
                  <label>Avg Response Time</label>
                  <input
                    type="number"
                    value={data.summary.avgResponseTime}
                    onChange={(e) =>
                      updateSummary("avgResponseTime", Number(e.target.value))
                    }
                  />
                  <span>ms</span>
                </div>
                <div className="summary-edit-item">
                  <label>Sentiment Score</label>
                  <input
                    type="number"
                    step="0.01"
                    value={data.summary.sentimentScore}
                    onChange={(e) =>
                      updateSummary("sentimentScore", Number(e.target.value))
                    }
                  />
                </div>
              </div>
              <div className="auto-calc-notice">
                <span>📊 Total Calls, Success Rate, and Errors auto-calculated</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      {(!isMobile || activeTab === "charts") && (
        <div className={`charts-grid ${isMobile ? "mobile" : ""}`}>
          {/* Line Chart - Call Volume */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>📈 Daily Call Volume & Success Rate</h3>
              <span className="chart-subtitle">Last 7 days performance</span>
            </div>
            <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
              <LineChart data={data.lineChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="day" tick={{ fill: "#94a3b8", fontSize: isMobile ? 11 : 12 }} />
                <YAxis yAxisId="left" tick={{ fill: "#94a3b8" }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                    border: "1px solid rgba(139, 92, 246, 0.3)",
                    borderRadius: "8px",
                    fontSize: isMobile ? 12 : 14,
                  }}
                  formatter={(value, name) => {
                    if (name === "successRate") return [`${value}%`, "Success Rate"];
                    return [value, "Calls"];
                  }}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="successRate"
                  stroke="#10b981"
                  fill="rgba(16, 185, 129, 0.1)"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="calls"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6, fill: "#8b5cf6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart - Error Distribution */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>📊 Error Distribution</h3>
              <span className="chart-subtitle">By error category</span>
            </div>
            <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
              <BarChart data={data.barChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: isMobile ? 11 : 12 }} />
                <YAxis tick={{ fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                    border: "1px solid rgba(139, 92, 246, 0.3)",
                    borderRadius: "8px",
                    fontSize: isMobile ? 12 : 14,
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.barChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart - Success Distribution */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>🍩 Call Success Distribution</h3>
              <span className="chart-subtitle">Auto-calculated from data</span>
            </div>
            <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
              <PieChart>
                <Pie
                  data={data.pieChart}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={isMobile ? 70 : 80}
                  innerRadius={isMobile ? 30 : 40}
                  dataKey="value"
                  paddingAngle={2}
                >
                  {data.pieChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                {!isMobile && <Legend />}
              </PieChart>
            </ResponsiveContainer>
            {isMobile && (
              <div className="mobile-legend">
                {data.pieChart.map((entry, index) => (
                  <div key={index} className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: entry.color }}></span>
                    <span className="legend-text">{entry.name}: {entry.value}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="dashboard-footer">
        <div className="footer-info">
          <span className="footer-icon">📧</span>
          <div>
            <strong>User Email</strong>
            <p>Report includes: {email || "Anonymous"}</p>
          </div>
        </div>
        <div className="footer-info">
          <span className="footer-icon">📊</span>
          <div>
            <strong>Enhanced Export</strong>
            <p>Excel includes detailed calculations</p>
          </div>
        </div>
        <div className="footer-info">
          <span className="footer-icon">🔢</span>
          <div>
            <strong>Complete Data</strong>
            <p>All calculations included</p>
          </div>
        </div>
      </div>
    </div>
  );
}