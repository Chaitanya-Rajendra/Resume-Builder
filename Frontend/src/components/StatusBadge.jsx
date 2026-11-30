const statusClassNames = {
  Applied: "status-applied",
  Interview: "status-interview",
  Offer: "status-offer",
  Rejected: "status-rejected",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${statusClassNames[status] || ""}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}