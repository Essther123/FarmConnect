import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/client";
import ProduceArt from "./ProduceArt";

export default function FarmerMarketAI({ user }) {
  const [products, setProducts] = useState([]);
  const [crop, setCrop] = useState("Maize");
  const [myPrice, setMyPrice] = useState("140");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/products/").then((r) => setProducts(r.data.results || r.data || [])).finally(() => setLoading(false));
  }, []);

  const matches = products.filter((p) => (p.name || "").toLowerCase().includes(crop.toLowerCase()) || (p.category || "").toLowerCase().includes(crop.toLowerCase()));
  const comps = matches.filter((p) => p.seller !== user?.id && p.farmer !== user?.id);
  const prices = comps.map((p) => Number(p.price)).filter((n) => n > 0);
  const avg = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
  const minP = prices.length ? Math.min(...prices) : 0;
  const maxP = prices.length ? Math.max(...prices) : 0;
  const rec = avg ? (avg * 0.95) : Number(myPrice || 0);
  const planned = Number(myPrice || 0);
  const ratio = avg && planned ? planned / avg : 1;
  const outlook = !avg ? ["Open Niche", "text-info", "No direct competitors listed yet ? strong first-mover advantage."]
    : ratio <= 0.95 ? ["High Buyability", "text-success", "Priced below market average ? likely to sell faster than competing farms."]
    : ratio <= 1.08 ? ["Competitive", "text-warning", "Aligned with market average ? highlight freshness or location to stand out."]
    : ["Overpriced Risk", "text-danger", "Above competitor average ? buyers may pick lower-priced listings first."];

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center gap-2 mb-3">
        <ProduceArt name="maize" size={28} />
        <div><h2 className="fw-bold font-display mb-0">Farmer Market &amp; Competitor Intelligence</h2><small className="opacity-75">Analyze competing prices, set your optimal KES/kg, and estimate buyer demand.</small></div>
      </div>
      <div className="card p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-5"><label className="form-label small fw-semibold">Product or Category to Analyze</label><input className="form-control" value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="e.g. Maize, Tomatoes, Sukuma" /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">Your Planned Price (KES/kg)</label><input type="number" className="form-control" value={myPrice} onChange={(e) => setMyPrice(e.target.value)} /></div>
          <div className="col-md-3"><div className="small opacity-75">Your Net Payout (95%)</div><div className="fs-5 fw-bold text-warning">KES {(planned * 0.95).toFixed(2)}</div></div>
        </div>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3"><div className="card p-3 h-100"><div className="small opacity-75">Competitors</div><div className="fs-4 fw-bold">{comps.length}</div></div></div>
        <div className="col-6 col-md-3"><div className="card p-3 h-100"><div className="small opacity-75">Market Avg</div><div className="fs-4 fw-bold">{avg ? `KES ${avg.toFixed(2)}` : "N/A"}</div><div className="small opacity-75">{avg ? `Range: ${minP}-${maxP}` : "No data"}</div></div></div>
        <div className="col-6 col-md-3"><div className="card p-3 h-100"><div className="small opacity-75">Suggested Price</div><div className="fs-4 fw-bold text-success">KES {rec.toFixed(2)}</div><div className="small opacity-75">5% edge vs avg</div></div></div>
        <div className="col-6 col-md-3"><div className="card p-3 h-100"><div className="small opacity-75">Buyability Outlook</div><div className={`fs-5 fw-bold ${outlook[1]}`}>{outlook[0]}</div><div className="small opacity-75">{outlook[2]}</div></div></div>
      </div>
      <div className="card p-3">
        {comps.length > 0 && <div className="alert alert-dark border-warning border-opacity-50 py-2 small mb-3"><strong>Actionable Verdict:</strong> Assign around <strong>KES {rec.toFixed(2)}/kg</strong> (net <strong>KES {(rec*0.95).toFixed(2)}</strong>). Top rival: <Link to={`/?product=${comps[0].id}`} className="text-warning fw-semibold">{comps[0].name} (#{comps[0].id}) at KES {Number(comps[0].price).toFixed(2)}</Link>.</div>}
        <h6 className="fw-bold mb-3 d-flex align-items-center gap-2"><ProduceArt name="basket" size={18} /><span>Competitor Listings ({loading ? "..." : comps.length})</span></h6>
        {comps.length === 0 ? <p className="small opacity-75 mb-0">No competing listings match &quot;{crop}&quot; right now.</p> : (
          <div className="table-responsive"><table className="table table-sm align-middle mb-0">
            <thead><tr><th>Product</th><th>Farm / Location</th><th>Price (KES/kg)</th><th>Stock</th><th>vs Yours</th></tr></thead>
            <tbody>{comps.map((c) => (
              <tr key={c.id}><td><Link to={`/?product=${c.id}`} className="text-warning fw-semibold text-decoration-none">{c.name} (#{c.id})</Link></td><td>{c.location || "Kenya"}</td><td className="fw-semibold">KES {Number(c.price).toFixed(2)}</td><td>{c.stock} kg</td>
              <td>{planned ? (Number(c.price) > planned ? <span className="badge bg-success">You are cheaper</span> : <span className="badge bg-warning text-dark">Cheaper than you</span>) : "-"}</td></tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}
