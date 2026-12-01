// Homelab, from the 5820 tech spec (v3.3, 2026-11-29, as built through
// Phase 7, Paperless, monitoring and the start page). Published at the architecture level only: no IP addresses,
// ports, domain names or hostnames beyond the VM names.
//
// status: 'running' — built and in use today
//         'racked'  — installed in the rack, not working yet
//         'planned' — designed or owned, not built or installed yet
// Flip a status here and every figure and table follows.

export const labSummary =
  'One Dell Precision 5820 in a 20U rolling rack runs Proxmox and everything I use day to day: files, photos, passwords, documents, a health coach app, and local LLMs on two Quadro P4000s. Nothing is open to the internet; remote access is Tailscale only.';

export const labFacts = [
  { label: 'Host', value: 'Dell Precision 5820, Proxmox VE 9', status: 'running' },
  { label: 'Compute', value: 'Xeon W-2223 (4C/8T), 128 GB DDR4 ECC', status: 'running' },
  { label: 'GPUs', value: '2× Quadro P4000 (16 GB) passed through to the GPU VM', status: 'running' },
  { label: 'Guests', value: '3 VMs and 3 LXCs, ~30 services', status: 'running' },
  { label: 'Access', value: 'Tailscale only, no ports open on the router', status: 'running' },
  { label: 'Network', value: 'Cisco Catalyst 3650-48 and AP2802I, from work; in the rack, not working yet', status: 'racked' },
  { label: '', value: 'Fanless TP-Link SG2008P for everyday use', status: 'planned' },
  { label: 'Backups', value: 'Proxmox Backup Server nightly, plus a nightly copy to a USB SSD', status: 'running' },
  { label: '', value: 'Offsite copy, encrypted; provider not chosen yet', status: 'planned' },
  { label: 'Power', value: 'UPS, 1500 VA / 1000 W, with NUT shutdown', status: 'planned' },
  { label: '', value: '~225 W idle, ~$25/month; ~150 W with the fanless switch (est.)' },
];

/* Rack elevation, U counted from the floor (20U frame). */
export const rack = [
  { u: [20, 20], name: 'Free', detail: 'cable slack', status: 'empty' },
  { u: [19, 19], name: 'SG2008P', detail: 'fanless, 8 ports', status: 'planned' },
  { u: [18, 18], name: 'Catalyst', detail: '3650-48 PoE+', status: 'racked' },
  { u: [9, 17], name: 'Free', detail: '9U for growth', status: 'empty' },
  { u: [4, 8], name: 'pve', detail: '5820, Proxmox VE 9', status: 'running' },
  { u: [1, 3], name: 'UPS', detail: '1500 VA / 1000 W', status: 'planned' },
];

/* Hardware, one row per part. */
export const hardware = [
  { label: 'Host', value: 'Dell Precision 5820 tower, on its side on a 5U shelf', status: 'running' },
  { label: 'CPU', value: 'Xeon W-2223, 4C/8T, 3.6 GHz (4.0 GHz turbo)', status: 'running' },
  { label: 'RAM', value: '128 GB DDR4-2666 ECC, 8 × 16 GB RDIMM, all four channels', status: 'running' },
  { label: 'GPUs', value: '2× Quadro P4000 8 GB, both passed through to the GPU VM', status: 'running' },
  { label: 'Power supply', value: '950 W', status: 'running' },
  { label: 'Disks', value: '1 TB SATA SSD: Proxmox, guest disks, models', status: 'running' },
  { label: '', value: '4 TB WD Blue (CMR): files, photos, documents', status: 'running' },
  { label: '', value: '2 TB USB SSD: nightly second copies', status: 'running' },
  { label: '', value: '4 TB backup HDD: backup store', status: 'planned' },
  { label: 'Switch', value: 'Cisco Catalyst 3650-48 PoE+, 4× 1G SFP uplinks', status: 'racked' },
  { label: '', value: 'TP-Link SG2008P: fanless, VLANs and SNMP, 4 PoE+ ports', status: 'planned' },
  { label: 'Access point', value: 'Cisco AP2802I, Wi-Fi 5 Wave 2, PoE+ from the switch', status: 'racked' },
  { label: 'UPS', value: 'CyberPower CP1500PFCLCD, pure sine wave, USB to NUT', status: 'planned' },
  { label: 'Helper', value: 'Gaming desktop (Ryzen 9 7900X, RX 7700 XT 12 GB) for extra models, photo scanning and game streaming when it’s on', status: 'planned' },
];

/* Guests on pve: 15 vCPUs on 8 threads, ~74 GB of 128 GB allocated. */
export const guests = [
  { id: 100, name: 'apps', type: 'VM', os: 'Debian 13 + Docker', vcpu: 4, ram: '20 GB', role: 'Homepage, Nextcloud, Immich, Vaultwarden, Paperless-ngx + Paperless-AI, Health Coach, Prometheus + Grafana, Uptime Kuma', status: 'running' },
  { id: 101, name: 'gpu', type: 'VM', os: 'Ubuntu 24.04', vcpu: 6, ram: '48 GB', role: 'llama-swap + llama.cpp, Open WebUI, Immich ML, ComfyUI, IOPaint, OpenCode; both GPUs via VFIO', status: 'running' },
  { id: 103, name: 'pbs', type: 'VM', os: 'Proxmox Backup Server', vcpu: 2, ram: '4 GB', role: 'Nightly backups of every other guest', status: 'running' },
  { id: 200, name: 'ts', type: 'LXC', os: 'Debian 13', vcpu: 1, ram: '0.5 GB', role: 'Tailscale subnet router', status: 'running' },
  { id: 2201, name: 'dns', type: 'LXC', os: 'Debian 13', vcpu: 1, ram: '0.5 GB', role: 'AdGuard Home: DNS, ad blocking, local names', status: 'running' },
  { id: 202, name: 'proxy', type: 'LXC', os: 'Debian 13', vcpu: 1, ram: '1 GB', role: 'Nginx Proxy Manager: names and a wildcard HTTPS certificate for every web service', status: 'running' },
];

/* Models served by llama-swap today (4-bit weights), plus the other GPU work. */
export const models = [
  { model: 'Qwen 3.5 9B', size: '~6 GB', where: 'Both P4000s', fit: '100% on GPU, 32K context', job: 'Chat in Open WebUI and the Conduit phone app' },
  { model: 'Qwen 3.6 35B-A3B (MoE)', size: '~22 GB', where: 'Both P4000s + RAM', fit: 'Auto split, 128K context, ~24 tok/s', job: 'Coding agent (OpenCode)' },
  { model: 'Qwen 3.5 4B', size: '~3 GB', where: 'Both P4000s', fit: '100% on GPU, own group, 10 min idle unload', job: 'Paperless titles, tags and chat; health coach' },
  { model: 'Immich ML', size: '~1.5 GB', where: 'GPU VM', fit: 'Own container', job: 'Faces and photo search' },
  { model: 'SD 1.5 / SDXL (ComfyUI)', size: '—', where: 'Second P4000', fit: '~30–60 s per image', job: 'Image generation and inpainting' },
  { model: 'LaMa (IOPaint)', size: '—', where: 'CPU', fit: '—', job: 'Object removal' },
];

/* Request routing, one line each. */
export const routes = [
  ['Chat', 'Phone or laptop → reverse proxy → Open WebUI or the Conduit app → llama-swap → Qwen 3.5 9B on both P4000s'],
  ['Coding', 'OpenCode on the GPU VM → llama-swap → Qwen 3.6 35B-A3B, with the overflow in RAM'],
  ['Documents', 'Paperless-AI → Qwen 3.5 4B for titles, tags and questions about my documents'],
  ['Health coach', 'Scheduler at 04:00, 07:30 and 10:30 → Garmin Connect sync; the daily message comes from Qwen 3.5 4B, which never sees medication data'],
  ['Images', 'ComfyUI on the second P4000; IOPaint on the CPU'],
  ['Photos', 'Immich app → Immich → Immich ML on the GPU VM → data HDD'],
  ['Notes', 'Joplin on the desktop and phone → Nextcloud WebDAV, one app password per device'],
  ['Remote', 'Phone → Tailscale → subnet router → reverse proxy → service'],
];

/* Power budget (est.). Everything below sits on the UPS's battery side. */
export const power = [
  { device: '5820 (2× P4000)', idle: 130, full: 440, outlet: 'Battery' },
  { device: 'Catalyst 3650-48', idle: 81, full: 100, outlet: 'Battery' },
  { device: 'AP2802I (PoE+)', idle: 13, full: 22, outlet: 'Through the switch' },
];

export const powerCut = [
  'Mains fails and the UPS switches to battery.',
  'NUT on the Proxmox host sees it and ntfy alerts my phone. The switch and access point stay up, so Wi-Fi and alerts keep working.',
  'At 50% battery or 5 minutes left, Proxmox shuts every guest down cleanly, then itself.',
  'When power returns the BIOS powers the host on, and guests start in order: DNS, Tailscale, proxy, apps, GPU, backups.',
];

/* Idle power and noise tuning, no purchases (est. 20–40 W). */
export const tuning = [
  ['GPU persistence mode at boot', 'GPU VM', '0–25 W'],
  ['powersave governor + balance_power EPP', 'Host', '5–15 W'],
  ['powertop auto-tune, USB kept awake', 'Host', 'A few W'],
  ['Backup HDD spins down after 30 minutes', 'Host', '3–4 W'],
  ['BIOS fan speed control on Low', 'BIOS', 'Quieter idle'],
  ['Unused switch ports shut down', 'Switch', '1–3 W'],
];

export const backups = [
  { copy: 'Copy 1', where: 'Live data on the WD Blue HDD and the SSD', status: 'running' },
  { copy: 'Copy 2', where: 'Proxmox Backup Server at 02:00, every guest except itself; the store shares the data HDD for now', status: 'running' },
  { copy: '', where: 'Nightly copy of photos, the Nextcloud backup, a Paperless export, Vaultwarden and the coach database to a USB SSD', status: 'running' },
  { copy: '', where: 'Backup store moves to its own 4 TB HDD', status: 'planned' },
  { copy: 'Copy 3', where: 'Offsite copy, encrypted; provider not chosen yet', status: 'planned' },
];

export const retention = [
  ['Proxmox Backup Server', 'Keep 7 daily, 4 weekly, 3 monthly; first restore test passed'],
  ['Nextcloud', 'Its own daily encrypted borg backup, copied nightly to the USB SSD'],
  ['Restore test', 'One VM and one file from the USB SSD copy every 3 months'],
];

/* What each AI surface is allowed to touch. */
export const boundaries = [
  ['Open WebUI chat', 'Past chats only', 'Tools, documents, health data'],
  ['Paperless-AI', 'My Paperless documents', 'Everything else'],
  ['Health coach LLM', 'Actions the rules already chose', 'Medication data'],
  ['Any AI service', 'Nothing below', 'Passwords, Proxmox, the backup server'],
];

/* Prometheus exporters. */
export const exporters = [
  { name: 'pve-exporter', what: 'VM and container state and usage', status: 'running' },
  { name: 'nvidia_gpu_exporter', what: 'GPU use, VRAM, temperature, power', status: 'running' },
  { name: 'node_exporter', what: 'Every VM and the Proxmox host', status: 'planned' },
  { name: 'nut-exporter', what: 'UPS load, battery, runtime', status: 'planned' },
  { name: 'smartctl_exporter', what: 'SSD wear, HDD health', status: 'planned' },
  { name: 'postgres_exporter', what: 'Health database', status: 'planned' },
  { name: 'snmp_exporter', what: 'Switch ports, PoE and temperature (SNMPv3)', status: 'planned' },
];

export const alerts = [
  'A service down for more than 3 minutes',
  'UPS on battery',
  'A disk over 85% full, or a SMART warning',
  'A GPU over 85 °C',
  'A nightly job that didn’t report in (push heartbeats from the coach, the backup server and the USB SSD copy)',
];
