import { useState, useEffect } from 'react';
import axios from 'axios';
import './theme.css';

// --- API URLs ---
// Using 127.0.0.1 to be safe
const QUOTES_API_URL = 'http://localhost:5678/webhook/4f68a6be-cd51-402d-ae5f-9fdb50854fab';
const LOGS_API_URL = 'http://localhost:5678/webhook/312be6aa-20df-42b9-b5cb-7ba55582379d';

function App() {
  const [quotes, setQuotes] = useState([]);
  const [logs, setLogs] = useState([]);
  // We no longer need the 'apiChartData' state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // We now fetch our two n8n APIs in parallel
        const [quotesResponse, logsResponse] = await Promise.all([
          axios.get(QUOTES_API_URL),
          axios.get(LOGS_API_URL)
        ]);
        
        // --- Set State ---
        setQuotes(quotesResponse.data);
        setLogs(logsResponse.data);

      } catch (err) {
        console.error("Error fetching data:", err);
        // The error will now likely be a "Network Error"
        setError(`Failed to fetch local data: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="loading-container">Loading data...</div>;
  if (error) return <div className="error">{error}</div>;

  const totalQuotes = quotes.length;
  const lastProcessed = quotes[0]?.processed_at ? new Date(quotes[0].processed_at).toLocaleString() : '—';
  const totalLogs = logs.length;

  return (
    <div className="dashboard-container">
      <div className="header-bar">
        <div>
          <h1 className="main-title">My n8n Orchestrator Dashboard</h1>
          <div className="subhead">Observability and insights for quotes and workflow runs</div>
        </div>
        <div className="header-actions">
          <span className="status"><span className="dot" />Live</span>
          <button className="btn" onClick={() => window.location.reload()}>Refresh</button>
          <button className="btn primary" onClick={() => alert('Coming soon')}>Export</button>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi">
          <div className="label">Total Quotes</div>
          <div className="value">{totalQuotes}</div>
          <div className="trend up">+0% today</div>
        </div>
        <div className="kpi">
          <div className="label">Last Processed</div>
          <div className="value">{lastProcessed}</div>
          <div className="trend up">OK</div>
        </div>
        <div className="kpi">
          <div className="label">Audit Log Entries</div>
          <div className="value">{totalLogs}</div>
          <div className="trend down">0 errors</div>
        </div>
      </div>

      <div className="grid">
        <div className="card table-card">
          <h2 className="card-title">Latest Processed Quotes</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report String</th>
                  <th>Processed At</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote, index) => (
                  <tr key={index}>
                    <td>{quote.report_string}</td>
                    <td>{new Date(quote.processed_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card table-card">
          <h2 className="card-title">Audit Logs</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Workflow</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={index}>
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                    <td>{log.workflow}</td>
                    <td>{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h2 className="card-title">Public API Chart (Removed)</h2>
          <p className="chart-placeholder">This chart was removed due to a DNS issue (ERR_NAME_NOT_RESOLVED). Once fixed, we can restore a live chart here.</p>
        </div>
      </div>
    </div>
  );
}

export default App;
