export default function StatusMessage({ message, retry }) {
  return (
    <div role={retry ? "alert" : "status"} className="status-message">
      <p>{message}</p>
      {retry && (
        <button type="button" className="primary-button mt-4" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
