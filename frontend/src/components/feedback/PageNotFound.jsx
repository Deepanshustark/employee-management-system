import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PageNotFound() {
  return (
    <div className="not-found-page">
      <span className="eyebrow">404 / PAGE NOT FOUND</span>
      <h1>This page isn't here.</h1>
      <p>The link may be old, or the page may have moved.</p>
      <Link to="/dashboard" className="button button-primary"><ArrowLeft size={16} /> Back to workspace</Link>
    </div>
  );
}
