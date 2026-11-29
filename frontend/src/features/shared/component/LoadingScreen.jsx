import BrandLogo from "./BrandLogo";
import "../styles/loading.css";

export default function LoadingScreen() {
  return (
    <div
      className="vload-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="vload-mark">
        <span className="vload-ring" aria-hidden="true" />
        <BrandLogo size={44} withName={false} />
      </div>
    </div>
  );
}
