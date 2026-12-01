import { labSummary, labFacts } from '../data/homelab';
import RackElevation from './RackElevation';
import Status, { RowHead } from './Status';
import './LabSheet.css';

const decisions = [
  'llama.cpp, not Ollama. It gives direct control of how a model splits across the two cards and system RAM, which is where the speed is on this hardware: a 35B mixture-of-experts coding model runs at ~24 tokens a second with its overflow in RAM.',
  'One model at a time. llama-swap loads models on demand and unloads them when idle, while a small 4B model keeps a group of its own for documents and the health coach, so the big ones never push it out.',
  'Nothing listens on the internet. Remote access is Tailscale only, the router has no port forwards, and services without their own login are reachable only at home and over Tailscale.',
  'Backups never share a drive with what they protect. The photo and file disks skip the nightly backup, which would land on the same HDD, and get a nightly copy to a separate USB SSD instead.',
]

export default function LabSheet({ sheet, of }) {
  return (
    <section className="sheet" id="lab" aria-labelledby="lab-title">
      <div className="sheet__body">
        <header className="sheet__head">
          <div>
            <h2 className="sheet__title" id="lab-title">Homelab</h2>
            <p className="lede lab__lede">{labSummary}</p>
          </div>
          <p className="sheet__no" aria-label={`Sheet ${sheet} of ${of}`}>
            <span>Sheet</span>
            <span>{sheet} / {of}</span>
          </p>
        </header>

        <div className="lab">
          <RackElevation n={5} />

          <div className="lab__side">
            <div className="table-scroll" tabIndex={0} aria-label="Lab at a glance">
              <table className="spec spec--stack lab__facts">
                <caption>From the as-built tech spec, revision 3.3. Running parts are solid, racked parts (installed, not working yet) solid redline, planned parts dashed.</caption>
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Specification</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {labFacts.map((f, i) => (
                    <tr key={i}>
                      <RowHead label={f.label} i={i} />
                      <td>{f.value}</td>
                      <td><Status value={f.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="lab__h">Design decisions</h3>
            <ul className="lab__decisions">
              {decisions.map((d) => (
                <li key={d.slice(0, 24)}>{d}</li>
              ))}
            </ul>

            <a className="btn" href="#homelab">Read the full lab spec</a>
          </div>
        </div>
      </div>
    </section>
  );
}
