import { wcagChecks } from '../../utils/colorMath';
import PassFail from './PassFail';

/** The WCAG 2.x threshold table for one ratio. Thresholds are printed so the result can be checked. */
export default function WcagTable({ ratio }: { ratio: number }) {
  const checks = wcagChecks(ratio);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] text-left text-sm">
        <caption className="sr-only">WCAG 2.x contrast checks for the current pair</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className="py-2 pr-3 font-semibold">Check</th>
            <th scope="col" className="py-2 pr-3 font-semibold">Needs</th>
            <th scope="col" className="py-2 font-semibold">Result</th>
          </tr>
        </thead>
        <tbody>
          {checks.map((check) => (
            <tr key={check.id} className="border-b border-line/60">
              <th scope="row" className="py-2 pr-3 font-medium text-ink">{check.label}</th>
              <td className="tabular py-2 pr-3">{check.required} : 1</td>
              <td className="py-2"><PassFail pass={check.pass} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
