import { EVIDENCE_ROWS } from '../../data/learn';

export default function EvidenceTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">Each simulation or model, its source, its status and its main limitation</caption>
        <thead className="bg-sage text-ink">
          <tr>
            <th scope="col" className="p-3 font-semibold">Simulation or model</th>
            <th scope="col" className="p-3 font-semibold">Source</th>
            <th scope="col" className="p-3 font-semibold">Status</th>
            <th scope="col" className="p-3 font-semibold">Limitation</th>
          </tr>
        </thead>
        <tbody>
          {EVIDENCE_ROWS.map((row) => (
            <tr key={row.model} className="border-t border-line align-top">
              <th scope="row" className="p-3 font-semibold text-ink">{row.model}</th>
              <td className="p-3 text-ink">{row.source}</td>
              <td className="p-3 text-ink">{row.status}</td>
              <td className="p-3 text-ink">{row.limitation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
