import { Link } from "react-router-dom";

function renderParts(line) {
  const tokens = line.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    const link = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <Link key={i} to={link[2]} className="ai-product-pill">{link[1]}</Link>;
    const bold = tok.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    return <span key={i}>{tok}</span>;
  });
}

export default function AiAnswerBox({ text }) {
  if (!text) return null;
  const items = String(text).split(/\n|(?:\s+\*\s+)/).map((s) => s.replace(/^[\*\-]\s*/, "").trim()).filter(Boolean);
  return (
    <div className="ai-answer-card mt-3">
      <div className="small fw-bold text-warning text-uppercase mb-2">FarmConnect AI Verdict</div>
      <ul className="mb-0 ps-3 d-grid gap-2 small">
        {items.map((line, idx) => <li key={idx}>{renderParts(line)}</li>)}
      </ul>
    </div>
  );
}
