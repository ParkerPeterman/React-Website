import CaseLayout, { Section, Ticks } from './CaseLayout';
import RackElevation from '../components/RackElevation';
import Status, { RowHead } from '../components/Status';
import {
  labFacts,
  hardware,
  guests,
  models,
  routes,
  power,
  powerCut,
  tuning,
  backups,
  retention,
  boundaries,
  exporters,
  alerts,
} from '../data/homelab';
import './HomelabPage.css';

function Architecture() {
  return (
    <figure className="fig arch">
      <div className="arch__grid">
        <div className="arch__col">
          <div className="arch__box">
            <span className="caps">Around the house</span>
            <ul>
              <li>Phone and laptop</li>
              <li>Garmin watch and smart scale</li>
              <li className="is-planned">Desktop, wired to the switch</li>
            </ul>
          </div>
          <div className="arch__box">
            <span className="caps">Internet</span>
            <ul>
              <li>Tailscale coordination</li>
              <li>Cloudflare DNS, for the HTTPS certificate</li>
              <li className="is-planned">Backblaze B2, encrypted backups</li>
              <li>Open Food Facts lookups</li>
            </ul>
          </div>
        </div>

        <div className="arch__wire" aria-hidden="true" />

        <div className="arch__col">
          <div className="arch__box is-planned">
            <span className="caps">Rack network and power</span>
            <ul>
              <li>Cisco AP2802I (PoE+)</li>
              <li>Catalyst 3650-48, then a fanless SG2008P</li>
              <li>UPS, status over USB to NUT</li>
            </ul>
          </div>
        </div>

        <div className="arch__wire" aria-hidden="true" />

        <div className="arch__col arch__col--hosts">
          <div className="arch__box arch__host">
            <span className="arch__hostname">pve <Status value="running" /></span>
            <span className="caps">LXC</span>
            <p className="arch__chips">
              <span>Tailscale</span><span>AdGuard</span><span>Proxy Manager</span>
              <span className="is-planned">Samba</span>
            </p>
            <span className="caps">VMs</span>
            <dl className="arch__vms">
              <dt>apps</dt><dd>Nextcloud, Immich, Vaultwarden, Paperless, Health Coach, Grafana, Uptime Kuma</dd>
              <dt>gpu</dt><dd>llama-swap + llama.cpp, Open WebUI, Immich ML, ComfyUI; both P4000s via VFIO</dd>
              <dt>pbs</dt><dd>Proxmox Backup Server</dd>
            </dl>
          </div>
          <div className="arch__box arch__host is-planned">
            <span className="arch__hostname">desktop <Status value="planned" /></span>
            <p>Part-time helper when it’s on: Ollama on the RX 7700 XT for extra models, faster photo scanning, game streaming. Nothing depends on it.</p>
          </div>
        </div>
      </div>
      <figcaption>
        <b>Figure 1.</b> Architecture as built, with planned parts dashed. Today the host plugs
        straight into the router; the rack switch and access point go in next. Nothing reaches in from
        the internet except over Tailscale.
        <span className="legend arch__legend">
          <span><i />Running</span>
          <span><i className="dash" />Planned</span>
        </span>
      </figcaption>
    </figure>
  );
}

function StatusTable({ rows, label, caption, className = '' }) {
  return (
    <div className="table-scroll" tabIndex={0} aria-label={label}>
      <table className={`spec spec--stack lab__facts ${className}`}>
        <thead><tr><th scope="col">Item</th><th scope="col">Specification</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {rows.map((f, i) => (
            <tr key={i}>
              <RowHead label={f.label} i={i} rows={rows} />
              <td>{f.value}</td>
              <td><Status value={f.status} /></td>
            </tr>
          ))}
        </tbody>
        {caption && <caption>{caption}</caption>}
      </table>
    </div>
  );
}

export default function HomelabPage() {
  const sum = (rows, k) => rows.reduce((t, r) => t + r[k], 0);

  return (
    <CaseLayout
      id="lab"
      kind="Tech spec, revision 3.2, 26 Nov 2026"
      title="Homelab"
      summary="One Dell Precision 5820 in a 20U rolling rack, running Proxmox, the services I use every day and local LLMs on two Quadro P4000s. Written up as built through phase 7, with every estimate and assumption marked."
      facts={labFacts
        .filter((f) => f.label)
        .slice(0, 5)
        .map((f) => [f.label, f.value])}
    >
      <Section n={1} title="Status">
        <p>
          The host and its guests are running: DNS, a reverse proxy with a wildcard certificate,
          Nextcloud, Immich, Vaultwarden, Paperless with AI tagging, the health coach app, local LLMs and
          image tools, nightly backups and monitoring. The switch and access point from work, the UPS,
          the backup drive and the offsite copy come next. An earlier design added a second 5820 for a
          120B model; with 16 GB of VRAM that model would run mostly from RAM at 5–10 tokens a second,
          so the lab stays one host.
        </p>
        <StatusTable rows={labFacts} label="Lab at a glance" />
      </Section>

      <Section n={2} title="Architecture">
        <Architecture />
        <div className="table-scroll" tabIndex={0} aria-label="Request routing">
          <table className="spec">
            <thead><tr><th scope="col">Request</th><th scope="col">Path</th></tr></thead>
            <tbody>
              {routes.map(([r, path]) => (
                <tr key={r}><th scope="row">{r}</th><td>{path}</td></tr>
              ))}
            </tbody>
            <caption>Request routing. The desktop routes apply only while it’s on.</caption>
          </table>
        </div>
      </Section>

      <Section n={3} title="Hardware">
        <div className="lab__hw">
          <RackElevation n={2} />
          <StatusTable
            rows={hardware}
            label="Hardware"
            caption="The P4000s are Pascal cards: NVIDIA supports them through its 580 driver branch, about mid-2028, and llama.cpp has to use its CUDA 12 build because CUDA 13 can’t compile for Pascal. PyTorch no longer publishes Pascal builds, which limits PyTorch tools like ComfyUI."
          />
        </div>
      </Section>

      <Section n={4} title="Compute">
        <p>
          19 vCPUs on 8 threads is normal here; the guests rarely all work at once. About 111 GB of the
          128 GB is allocated, most of it the GPU VM’s 48 GB, which passthrough pins in full. Both GPUs
          pass through to the GPU VM with IOMMU on and the cards bound to vfio-pci on the host, so
          Proxmox itself has no screen and is managed from its web UI or SSH. Every guest starts at boot.
        </p>
        <div className="table-scroll" tabIndex={0} aria-label="Guests on pve">
          <table className="spec guests">
            <thead>
              <tr>
                <th scope="col" className="num">ID</th>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">OS</th>
                <th scope="col" className="num">vCPU</th>
                <th scope="col" className="num">RAM</th>
                <th scope="col">Runs</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id}>
                  <td className="num">{g.id}</td>
                  <th scope="row">{g.name}</th>
                  <td>{g.type}</td>
                  <td>{g.os}</td>
                  <td className="num">{g.vcpu}</td>
                  <td className="num">{g.ram}</td>
                  <td>{g.role}</td>
                  <td><Status value={g.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section n={5} title="AI stack">
        <p>
          The GPU VM runs llama-swap, which starts llama.cpp for whichever model is asked for and spreads
          it across both cards; whatever doesn’t fit in the 16 GB of VRAM runs from system RAM. Models
          unload after 15 idle minutes, so nothing sits in GPU memory when no one is using it. Open WebUI
          and coding tools talk to it through the same OpenAI-compatible API. llama.cpp rather than
          Ollama because it gives direct control of the split across cards and RAM, which is where the
          speed is on this hardware.
        </p>
        <div className="table-scroll" tabIndex={0} aria-label="Models">
          <table className="spec">
            <thead>
              <tr>
                <th scope="col">Model (4-bit)</th>
                <th scope="col" className="num">Size</th>
                <th scope="col">Where</th>
                <th scope="col">Fit</th>
                <th scope="col">Job</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m) => (
                <tr key={m.model}>
                  <th scope="row">{m.model}</th>
                  <td className="num">{m.size}</td>
                  <td>{m.where}</td>
                  <td>{m.fit}</td>
                  <td>{m.job}</td>
                </tr>
              ))}
            </tbody>
            <caption>Status: running. Qwen sizes from Unsloth’s published quantizations.</caption>
          </table>
        </div>
        <Ticks
          items={[
            'Two groups in llama-swap: the 4B stays loaded on its own, and the 9B and 35B take turns, so a coding session never pushes out document tagging.',
            'Don’t hard-set GPU layers on big mixture-of-experts models: llama.cpp’s automatic fit does better than hand tuning.',
            'Qwen 3.5’s small models still think unless the chat template turns it off, so thinking is off for chat and only on in the deeper presets.',
            'llama-swap restarts loaded models when its config changes, so the config is never edited during an agent run.',
          ]}
        />
      </Section>

      <Section n={6} title="Power">
        <div className="table-scroll" tabIndex={0} aria-label="Power budget">
          <table className="spec">
            <thead>
              <tr>
                <th scope="col">Device</th>
                <th scope="col" className="num">Idle (W)</th>
                <th scope="col" className="num">Full load (W)</th>
                <th scope="col">Outlet</th>
              </tr>
            </thead>
            <tbody>
              {power.map((d) => (
                <tr key={d.device}>
                  <th scope="row">{d.device}</th>
                  <td className="num">~{d.idle}</td>
                  <td className="num">~{d.full}</td>
                  <td>{d.outlet}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">On the UPS</th>
                <td className="num"><b>~{sum(power, 'idle')}</b></td>
                <td className="num"><b>~{sum(power, 'full')}</b></td>
                <td>{Math.round((sum(power, 'full') / 1000) * 100)}% of the UPS’s 1000 W</td>
              </tr>
            </tbody>
            <caption>
              Estimates. At idle the lab draws about 165 kWh and $25 a month at $0.15/kWh. The Catalyst
              alone is about $9 of that; the fanless SG2008P draws ~8 W, which brings the lab to ~150 W
              and ~$17 a month. UPS runtime ~14 minutes at idle, ~4 at full load. The desktop stays on
              its own surge strip.
            </caption>
          </table>
        </div>
        <h3>When the power goes out</h3>
        <p>Once the UPS is in:</p>
        <ol className="steps">
          {powerCut.map((s) => (
            <li key={s}><div><span>{s}</span></div></li>
          ))}
        </ol>
        <h3>Idle power and noise</h3>
        <p>
          An estimated 20–40 W less at idle with no purchases, and a quieter 5820. C-states, SpeedStep
          and Turbo stay on, and PCIe power saving isn’t forced: that risks bus errors for a few watts.
          The loudest device is the Catalyst at ~45 dB, with fans that can’t be turned down, which is
          the other reason the fanless switch takes over day to day. The Catalyst stays mounted,
          switched off, for Cisco practice.
        </p>
        <div className="table-scroll" tabIndex={0} aria-label="Idle tuning">
          <table className="spec">
            <thead><tr><th scope="col">Change</th><th scope="col">Where</th><th scope="col">Saves (est.)</th></tr></thead>
            <tbody>
              {tuning.map(([c, where, saves]) => (
                <tr key={c}><th scope="row">{c}</th><td>{where}</td><td>{saves}</td></tr>
              ))}
            </tbody>
            <caption>Status: planned. Boot-time settings run from cron on the host and the GPU VM.</caption>
          </table>
        </div>
      </Section>

      <Section n={7} title="Storage and backups">
        <div className="table-scroll" tabIndex={0} aria-label="3-2-1 backup plan">
          <table className="spec">
            <thead><tr><th scope="col">3-2-1</th><th scope="col">Where</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {backups.map((b, i) => (
                <tr key={i}>
                  <th scope="row">{b.copy || <span className="sr-only">Copy 2, continued</span>}</th>
                  <td>{b.where}</td>
                  <td><Status value={b.status} /></td>
                </tr>
              ))}
            </tbody>
            <caption>
              The Nextcloud and photo disks are left out of the nightly backup on purpose: that copy
              would sit on the same HDD, so they get the USB SSD copy instead. Offsite: Nextcloud data,
              Immich originals and database, Paperless, health database dumps, Vaultwarden, and the
              compose and env files, encrypted. Not sent: models, VM images, desktop disk images.
            </caption>
          </table>
        </div>
        <div className="table-scroll" tabIndex={0} aria-label="Retention">
          <table className="spec">
            <thead><tr><th scope="col">Policy</th><th scope="col">Rule</th></tr></thead>
            <tbody>
              {retention.map(([k, v]) => (
                <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>
              ))}
            </tbody>
            <caption>
              Both HDDs are single drives, so a dead data drive means a restore. The WD Blue is CMR, so
              a matching drive can turn it into a ZFS mirror later.
            </caption>
          </table>
        </div>
      </Section>

      <Section n={8} title="Security">
        <Ticks
          items={[
            'Remote access only through Tailscale, as a subnet router in its own container. No port forwards on the router.',
            'The Proxmox and backup UIs, the switch’s management page and SSH are reachable only on the LAN and Tailscale. SSH by key only; Proxmox root has 2FA.',
            'One Let’s Encrypt wildcard certificate, issued through a DNS challenge with a token that can only edit DNS for the one domain. Local names resolve only at home and over Tailscale.',
            'llama-swap, ComfyUI and IOPaint have no login, so they’re reachable only on the LAN and Tailscale.',
            'The health coach has no login and holds medication data, so the apps VM’s firewall admits it only from the reverse proxy. Its LLM never receives medication data.',
            'Vaultwarden runs with 2FA, sign-ups off and an admin token. No AI service can reach it.',
            'The switch and access point from work get their old configs wiped and new credentials before they join the network.',
            'Every VM takes security updates automatically; Proxmox is updated by hand each month, after its backup.',
          ]}
        />
        <div className="table-scroll" tabIndex={0} aria-label="AI boundaries">
          <table className="spec">
            <thead>
              <tr><th scope="col">AI surface</th><th scope="col">Can reach</th><th scope="col">Never</th></tr>
            </thead>
            <tbody>
              {boundaries.map(([a, can, never]) => (
                <tr key={a}><th scope="row">{a}</th><td>{can}</td><td>{never}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section n={9} title="Monitoring">
        <p>
          Uptime Kuma checks every web service each minute, plus the backup server and DNS. Prometheus
          scrapes Proxmox and GPU exporters into Grafana dashboards. The P4000s idle at about 5 W and
          31 °C, with fans at their 46% firmware minimum. Next, push heartbeats from the nightly jobs, so
          a job that silently stops running still raises an alert.
        </p>
        <div className="table-scroll" tabIndex={0} aria-label="Prometheus exporters">
          <table className="spec">
            <thead><tr><th scope="col">Exporter</th><th scope="col">Measures</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {exporters.map((e) => (
                <tr key={e.name}><th scope="row">{e.name}</th><td>{e.what}</td><td><Status value={e.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>ntfy pushes these to my phone:</p>
        <Ticks items={alerts} />
      </Section>

      <Section n={10} title="Open questions and parked plans">
        <Ticks
          items={[
            'Does the AP2802I have Mobility Express software, or controller-only software that needs converting first?',
            'Router admin access, so the router hands out the lab’s DNS server to every device.',
            'Is the Catalyst the PoE+ model with the standard 640 W supply? “show inventory” will tell.',
            'Parked: Home Assistant and a local voice assistant (Whisper, the quick chat model, Piper). Bringing them back changes nothing else; the RAM and GPU room is still free.',
            'Skipped on purpose: a Minecraft server (console friends can’t join without workarounds) and gpt-oss-120b (too slow from RAM on 16 GB of VRAM). Next up: code-server.',
          ]}
        />
      </Section>
    </CaseLayout>
  );
}
