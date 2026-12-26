import { useLocation, useNavigate } from "react-router-dom";

export default function BackButton() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <button
      type="button"
      aria-label="Go back"
      className="icon-button"
      onClick={() => (location.key === "default" ? navigate("/") : navigate(-1))}
    >
      <i className="ri-arrow-left-line text-xl" aria-hidden="true" />
    </button>
  );
}
