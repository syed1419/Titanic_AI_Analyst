
import { useEffect, useState } from "react";
import {
  Ship,
  Users,
  Database,
  MessageSquare,
  Send,
  LoaderCircle,
  Table,
  Code,
  Sparkles
} from "lucide-react";

function App() {
  const [dataset, setDataset] = useState(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chat, setChat] = useState([]);
  const [activeTab, setActiveTab] = useState("preview");

  useEffect(() => {
    fetch("/api/dataset")
      .then(async (res) => {
        if (!res.ok) throw new Error("Dataset API request failed.");
        return res.json();
      })
      .then((response) => {
  if (!response.success) {
    throw new Error(response.message || "Dataset loading failed");
  }
  setDataset(response.data);
})
      .catch((err) => setError(err.message));
  }, []);

  async function askQuestion(e) {
    e.preventDefault();
    if (!question.trim() || loading) return;

    const userQuestion = question.trim();
    setChat((old) => [...old, { role: "user", text: userQuestion }]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQuestion })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to process your question.");
      }

      setChat((old) => [
        ...old,
        {
          role: "assistant",
          text: data.explanation || "Query completed.",
          sql: data.sql,
          results: data.results
        }
      ]);
    } catch (err) {
      setChat((old) => [
        ...old,
        { role: "assistant", text: `Error: ${err.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [
    "How many passengers were on the Titanic?",
    "How many passengers survived?",
    "What was the average passenger age?",
    "Show the number of passengers by gender."
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Ship size={24} /></div>
          <div>
            <h2>Titanic AI</h2>
            <span>DATA ANALYST</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <div className="side-item active">
          <Database size={18} /> Dataset Explorer
        </div>
        <div className="side-item">
          <MessageSquare size={18} /> AI Assistant
        </div>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>Backend connection</span>
          <strong>Active</strong>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Titanic Dataset</span>
            <h1>Titanic Data Analyst</h1>
          </div>
          <div className="top-status">
            <span className="status-dot" /> System Ready
          </div>
        </header>

        <section className="welcome">
          <div>
            <div className="eyebrow"><Sparkles size={15} /> AI POWERED ANALYTICS</div>
            <h2>Explore your Titanic dataset.</h2>
            <p>Ask questions in plain English and let AI generate SQL and analyze your data.</p>
          </div>
          <div className="welcome-icon"><Ship size={54} /></div>
        </section>

        {error && <div className="error-box">{error}</div>}

        <section className="metrics">
          <div className="metric-card">
            <div className="metric-icon blue"><Users /></div>
            <span>Total Passengers</span>
            <strong>{dataset?.totalRows?.toLocaleString() ?? "..."}</strong>
          </div>
          <div className="metric-card">
            <div className="metric-icon purple"><Database /></div>
            <span>Total Columns</span>
            <strong>{dataset?.totalColumns ?? "..."}</strong>
          </div>
          <div className="metric-card">
            <div className="metric-icon green"><Table /></div>
            <span>Database</span>
            <strong>DuckDB</strong>
          </div>
        </section>

        <div className="content-grid">
          <section className="panel dataset-panel">
            <div className="panel-heading">
              <div>
                <h3><Database size={19} /> Dataset Explorer</h3>
                <p>Explore your Titanic CSV data</p>
              </div>
              <span className="pill">titanic</span>
            </div>

            <div className="tabs">
              <button
                className={activeTab === "preview" ? "tab selected" : "tab"}
                onClick={() => setActiveTab("preview")}
              >Data Preview</button>
              <button
                className={activeTab === "schema" ? "tab selected" : "tab"}
                onClick={() => setActiveTab("schema")}
              >Schema</button>
            </div>

            <div className="table-wrap">
              {activeTab === "preview" ? (
                dataset?.preview?.length ? (
                  <table>
                    <thead>
                      <tr>
                        {Object.keys(dataset.preview[0]).map((key) => (
                          <th key={key}>{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataset.preview.map((row, i) => (
                        <tr key={i}>
                          {Object.values(row).map((value, j) => (
                            <td key={j}>{String(value ?? "NULL")}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="empty">Loading dataset preview...</p>
              ) : (
                <table>
                  <thead><tr><th>Column Name</th><th>Data Type</th></tr></thead>
                  <tbody>
                    {dataset?.columns?.map((column, i) => (
                      <tr key={i}>
                        <td>{column.column_name}</td>
                        <td>{column.column_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          <section className="panel assistant-panel">
            <div className="panel-heading">
              <div>
                <h3><Sparkles size={19} /> AI Data Assistant</h3>
                <p>Ask questions about your dataset</p>
              </div>
              <span className="pill ai-pill">AI ONLINE</span>
            </div>

            <div className="chat-area">
              {chat.length === 0 ? (
                <div className="chat-welcome">
                  <div className="chat-icon"><MessageSquare size={25} /></div>
                  <h3>What would you like to know?</h3>
                  <p>Try asking one of these questions:</p>
                  <div className="suggestions">
                    {suggestions.map((item) => (
                      <button key={item} onClick={() => setQuestion(item)}>
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chat.map((message, i) => (
                  <div className={`message ${message.role}`} key={i}>
                    <div className="message-label">
                      {message.role === "user" ? "YOU" : "AI ASSISTANT"}
                    </div>
                    <p>{message.text}</p>

                    {message.sql && (
                      <details className="sql-details">
                        <summary><Code size={15} /> Generated SQL</summary>
                        <pre>{message.sql}</pre>
                      </details>
                    )}

                    {message.results && (
                      <details className="sql-details">
                        <summary><Table size={15} /> Query Results ({message.results.length})</summary>
                        <pre>{JSON.stringify(message.results, null, 2)}</pre>
                      </details>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="loading-message">
                  <LoaderCircle className="spin" size={18} />
                  AI is analyzing your question...
                </div>
              )}
            </div>

            <form className="chat-form" onSubmit={askQuestion}>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask anything about Titanic dataset..."
              />
              <button type="submit" disabled={loading || !question.trim()}>
                {loading ? <LoaderCircle className="spin" /> : <Send size={18} />}
              </button>
            </form>
            <div className="chat-footer">AI-generated SQL is validated before execution.</div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
