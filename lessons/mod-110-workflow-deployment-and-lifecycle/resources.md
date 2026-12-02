# Resources for mod-110-workflow-deployment-and-lifecycle (Workflow Deployment, Versioning, Scheduling, and Lifecycle)

Primary-source references cited across the chapters. Confirm each at date of use — product documentation, regulatory texts, and open-source project READMEs all drift.

## Promotion across dev / stage / prod environments (chapter 02)

- n8n documentation — official docs covering workflow exports, environments, and self-hosted / Cloud deployment models: <https://docs.n8n.io/>
- Make help centre — official help covering scenarios, teams, and blueprint export / import: <https://www.make.com/en/help>
- Zapier platform documentation — official docs covering Zap management and export capabilities: <https://platform.zapier.com/docs>
- Microsoft Copilot Studio documentation — official docs covering environments, publishing, and deployment: <https://learn.microsoft.com/en-us/microsoft-copilot-studio/>
- Microsoft Power Platform ALM — official documentation on solutions, pipelines, managed vs unmanaged solutions, and ALM accelerator: <https://learn.microsoft.com/en-us/power-platform/alm/>
- Microsoft Power Automate documentation — flow lifecycle and environment model: <https://learn.microsoft.com/en-us/power-automate/>

## Versioning, rollback, and release notes (chapter 03)

- Semantic Versioning 2.0.0 — the canonical specification: <https://semver.org/>
- Keep a Changelog — the conventional shape for the `CHANGELOG.md` file: <https://keepachangelog.com/>
- Conventional Commits — commit-message convention that pairs with SemVer and Keep a Changelog: <https://www.conventionalcommits.org/>
- Git tagging — official Git documentation on tags and signed tags: <https://git-scm.com/book/en/v2/Git-Basics-Tagging>

## Scheduling and triggers (chapter 04)

- POSIX cron — IEEE Std 1003.1 reference on `crontab` format (the baseline many platform schedulers extend from): <https://pubs.opengroup.org/onlinepubs/9699919799/utilities/crontab.html>
- IETF RFC 5789 — HTTP PATCH; alongside RFC 9110 / 9111 describes the HTTP surface webhook triggers are built on: <https://www.rfc-editor.org/rfc/rfc5789> and <https://www.rfc-editor.org/rfc/rfc9110>
- WebSub (W3C Recommendation) — a widely-cited pattern for event-driven subscription triggers: <https://www.w3.org/TR/websub/>
- CloudEvents (CNCF specification) — a vendor-neutral spec for describing event data, useful when an orchestration platform's event trigger exposes CloudEvents: <https://cloudevents.io/>

## Runbook authoring (chapter 05)

- Google SRE Book — Chapter on "Being On-Call" and the book-wide treatment of playbooks / runbooks: <https://sre.google/sre-book/being-on-call/>
- Google SRE Workbook — practical companion volume with playbook and incident-response templates: <https://sre.google/workbook/table-of-contents/>
- PagerDuty Incident Response documentation — a public open-source reference for incident-response practice including runbook structure: <https://response.pagerduty.com/>

## Pre-promotion checklists and change management (chapter 06)

- The Checklist Manifesto by Atul Gawande — book-length treatment of why professionals in high-consequence fields use checklists. Cited across the industry on why the discipline works. <!-- needs-research: confirm current edition at date of use -->
- ITIL change management — the industry-standard framework for change-management categories (standard, normal, emergency / hotfix). Confirm the current ITIL edition at date of use. <!-- needs-research: confirm current ITIL edition and change-management category naming at date of use -->

## Eval-gated CI/CD and the `ai-eval-engineer` lane (chapter 07)

- Promptfoo — open-source LLM eval framework the mod-108 goldset harness wraps and the pre-promotion checklist cites: <https://github.com/promptfoo/promptfoo>
- DeepEval — open-source Python framework for LLM evaluation: <https://github.com/confident-ai/deepeval>
- OpenAI Evals — reference eval framework, useful as a shared platform-scope harness: <https://github.com/openai/evals>
- LangSmith evaluation — vendor documentation for the eval surface on the trace platform from `mod-108`: <https://docs.smith.langchain.com/evaluation>
- Langfuse evaluations — vendor documentation on the Langfuse eval surface: <https://langfuse.com/docs/evaluation>

## Broader lifecycle and SRE context cited across the module

- Accelerate (Forsgren, Humble, Kim) — book on software-delivery performance metrics and DORA metrics (lead time, deployment frequency, mean time to recovery, change failure rate) that underlie the lifecycle discipline. <!-- needs-research: confirm current edition at date of use -->
- DORA State of DevOps reports — annual report series on software-delivery performance: <https://dora.dev/>
- NIST SP 800-53 (change control / configuration management families, CM and CP) — the US federal control catalogue many organisations' change-management policies derive from. Confirm the current revision at date of use. <!-- needs-research: confirm current NIST SP 800-53 revision at date of use -->

Each link above goes to a primary source. Vendor documentation changes between versions; regulatory references are time-sensitive; book editions update. Confirm at date of use.
