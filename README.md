<p align="center">
  <img src="./assets/header.svg" width="100%" alt="bifrost0x - Security Architecture, Incident Response and Detection Engineering">
</p>

<p align="center">
  <a href="https://graewer.com"><img src="https://img.shields.io/badge/graewer.com-website-0D1117?style=for-the-badge&logo=firefoxbrowser&logoColor=white" alt="Website"></a>
  <a href="https://github.com/bifrost0x/webssh"><img src="https://img.shields.io/github/stars/bifrost0x/webssh?style=for-the-badge&logo=github&label=WebSSH%20Stars" alt="WebSSH stars"></a>
  <a href="https://github.com/bifrost0x/webssh"><img src="https://img.shields.io/github/forks/bifrost0x/webssh?style=for-the-badge&logo=github&label=WebSSH%20Forks" alt="WebSSH forks"></a>
  <a href="https://buymeacoffee.com/bifrost0x"><img src="https://img.shields.io/badge/Support-Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=000000" alt="Buy Me a Coffee"></a>
</p>

## `$ whoami`

Security practitioner focused on **architecture, incident response, detection engineering and Microsoft security**.

I spend a lot of my time around Microsoft Sentinel, Defender XDR, KQL, secure infrastructure and self-hosted tooling. Outside the day job, I build open-source software, harden things that probably worked fine before I looked at them, and contribute fixes and detection content upstream.

`CISSP`  •  `Microsoft Sentinel`  •  `Defender XDR`  •  `KQL`  •  `Python`  •  `Docker`  •  `Linux`  •  `GitHub Actions`

---

## Featured project

<table>
<tr>
<td width="64%" valign="top">

### [WebSSH](https://github.com/bifrost0x/webssh)

**A security-focused, self-hosted SSH and SFTP workspace for homelabs and teams.**

Browser-based administration without handing connection data to a hosted control plane. Multi-user by design, with encrypted SSH keys, passkeys, OIDC, audit logging, host-key trust, SFTP, backups, Tailscale SSH and strong operational guardrails.

**Security is part of the product design, not a checkbox added later.**

[Product site](https://bifrost0x.github.io/webssh/) · [Repository](https://github.com/bifrost0x/webssh) · [Discussions](https://github.com/bifrost0x/webssh/discussions) · [Container](https://github.com/bifrost0x/webssh/pkgs/container/webssh)

</td>
<td width="36%" valign="top">

**Stack**

`Python` `Flask` `Socket.IO`  
`Paramiko` `SFTP` `WebAuthn`  
`OIDC` `Docker` `Redis`  
`CodeQL` `Dependabot` `Trivy`

**Built around**

- secure defaults
- self-hosting
- multi-user isolation
- auditable administration
- reproducible builds
- no telemetry

</td>
</tr>
</table>

---

## Microsoft Sentinel contributions

I also contribute to the official [`Azure/Azure-Sentinel`](https://github.com/Azure/Azure-Sentinel) repository.

<table>
<tr>
<td valign="top" width="50%">

### AI agent configuration drift hunting

**Merged upstream - PR [#14702](https://github.com/Azure/Azure-Sentinel/pull/14702)**

Added four Microsoft Sentinel hunting queries for security-relevant AI agent changes:

- published agent instruction changes
- newly observed MCP servers
- owners added to MCP-enabled agents
- sharing expanded organization-wide

Includes schema compatibility handling, entity mappings and defensible MITRE ATT&CK mappings.

</td>
<td valign="top" width="50%">

### Sentinel Training Lab identity setup

**Merged upstream - PR [#14678](https://github.com/Azure/Azure-Sentinel/pull/14678)**

Added an idempotent Azure Cloud Shell Bash workflow for the Microsoft Sentinel Training Lab.

The contribution handles managed identity creation, Entra service principal propagation, Microsoft Graph app-role assignment and verification.

</td>
</tr>
</table>

---

## What I care about

```text
security architecture   -> controls that survive contact with reality
incident response       -> evidence, speed, containment and clean decisions
detection engineering   -> high-signal detections over alert noise
identity                -> strong auth, least privilege and explicit trust
open source             -> useful tools, transparent design and good defaults
self-hosting            -> ownership of data, infrastructure and trust boundaries
```

---

## Current engineering themes

- Building and hardening **WebSSH**
- Secure authentication with **passkeys, OIDC and recovery controls**
- **Microsoft Sentinel** hunting and detection engineering
- AI-agent security and configuration-drift detection
- Secure CI/CD, dependency hygiene and software supply-chain controls
- Practical tools for homelabs, administrators and security teams

---

## Toolbox

<p>
  <img src="https://img.shields.io/badge/Microsoft_Sentinel-0078D4?style=flat-square&logo=microsoftazure&logoColor=white" alt="Microsoft Sentinel">
  <img src="https://img.shields.io/badge/Defender_XDR-5E5CE6?style=flat-square&logo=microsoft&logoColor=white" alt="Defender XDR">
  <img src="https://img.shields.io/badge/KQL-0078D4?style=flat-square&logo=microsoftazure&logoColor=white" alt="KQL">
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/Linux-FCC624?style=flat-square&logo=linux&logoColor=black" alt="Linux">
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white" alt="GitHub Actions">
  <img src="https://img.shields.io/badge/CodeQL-181717?style=flat-square&logo=github&logoColor=white" alt="CodeQL">
  <img src="https://img.shields.io/badge/Tailscale-242424?style=flat-square&logo=tailscale&logoColor=white" alt="Tailscale">
  <img src="https://img.shields.io/badge/Proxmox-E57000?style=flat-square&logo=proxmox&logoColor=white" alt="Proxmox">
</p>

---

## GitHub

<p align="center">
  <img height="165" src="https://github-readme-stats.vercel.app/api?username=bifrost0x&show_icons=true&hide_title=true&hide_border=true&theme=transparent&rank_icon=github" alt="GitHub stats">
  <img height="165" src="https://streak-stats.demolab.com?user=bifrost0x&hide_border=true&theme=transparent" alt="GitHub streak">
</p>

<p align="center">
  <sub>I read logs so you don't have to.</sub>
</p>
