export default function StatusMessage({ message, retry }) {
  return (
    <div
      role={retry ? "alert" : "status"}
      className="rounded-lg border border-white/10 bg-zinc-900/65 px-4 py-6 text-center text-zinc-300 sm:p-8"
    >
      <p>{message}</p>
      {retry && (
        <button type="button" className="primary-button mt-4" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
