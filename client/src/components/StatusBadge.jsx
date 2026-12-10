// Small colored label for status (pending, approved ...)
function StatusBadge({ status }) {
  return <span className={'badge badge-' + status}>{status.replace('_', ' ')}</span>;
}

export default StatusBadge;
