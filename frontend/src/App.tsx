import React, { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function App() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      // AGORA É CORRETO ↓
      const res = await axios.get(`${API}/weather?limit=50`);

      if (Array.isArray(res.data)) {
        setData(res.data);
      } else {
        console.warn("API returned non-array:", res.data);
        setData([]);
      }
    } catch (e) {
      console.error("Fetch error:", e);
      setData([]);
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>Weather Dashboard</h1>

      <button onClick={fetchData}>Atualizar</button>

      <table
        style={{ width: "100%", marginTop: 10, borderCollapse: "collapse" }}
      >
        <thead>
          <tr>
            <th>timestamp</th>
            <th>temp</th>
            <th>wind</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d: any) => (
            <tr key={d._id}>
              <td>{new Date(d.timestamp).toLocaleString()}</td>
              <td>{d.temperature ?? "-"}</td>
              <td>{d.windSpeed ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
