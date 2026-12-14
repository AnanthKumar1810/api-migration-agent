<div align="center">

# Migration Studio

**Follow the API change. Review the right patch.**

Find which Python requests an API change affects, understand the proposed fix, and verify it before applying it.

[**Open the live site**](https://migration-studio-invoice-9723b.sananthkumar3.chatgpt.site/) · [**Demo materials**](https://drive.google.com/drive/folders/12dCsjhMhFW0MijZ6jhHYbKdj2ZbLk9Ez?usp=sharing) · [How it works](#how-it-works) · [Run locally](#run-locally) · [Documentation](#more)

Try the guided invoice example — no account or model key required.

<br />

<img src="migration-studio/docs/images/review.png" alt="Migration Studio showing the invoice patch, review controls and candidate checks" width="860" />

</div>

---

## The problem

An API provider releases a new version. Your application still sends the old fields, reads the old response shape, or calls an endpoint that has moved. Before upgrading, someone has to find every affected request and decide how its behavior should change.

Searching for the old field name only gets you part of the way:

- The same key can appear in both an HTTP request and unrelated internal data.
- A shared helper can build payloads for several callers.
- A renamed identifier can refer to a different business entity.
- A decimal amount can become an integer measured in cents.
- A newly required value may have no equivalent in the existing application.

Changing every match can break working code. Updating only the obvious match can miss an indirect caller. A plausible patch still needs evidence that it preserves the behavior the application expects.

## What Migration Studio does for you

- **Compares your API contracts.** Supply the current and replacement OpenAPI JSON files alongside the Python client and relevant helpers.
- **Locates affected requests.** The analyzer follows supported HTTP calls, local payloads and simple shared helpers to show where a contract change reaches the code.
- **Shows the evidence.** Inspect the operation, changed fields, source locations and proposed diff before making a decision.
- **Prepares bounded patches.** Confirm the field meaning or explicitly map a response path and conversion. Unsupported changes remain available for manual review.
- **Checks the proposed change.** Inspect static validation, try paired JSON response examples, or authorize maintained application tests in qualified Linux isolation.
- **Exports work for code review.** Download the patch, review decisions and activity trace. You decide when to apply the patch to your repository.

## Why this approach works

- **A matching word has context.** The analyzer checks how a value reaches a request before proposing an edit.
- **The change stays visible.** Review the complete diff and the evidence supporting each supported transformation.
- **Business meaning stays with you.** You confirm whether two fields mean the same thing and where a new required value should come from.
- **Ambiguity has an explicit outcome.** Missing values, uncertain targets and unsupported data flow require developer investigation.
- **Approval belongs to a specific patch.** Changing the candidate, mapping or saved test plan requires a fresh review.
- **Test execution needs its own permission.** Approving the patch does not start application tests.
- **Your original source is preserved.** Candidates and verification snapshots are separate. Exporting a patch leaves applying it to your normal review process.

## Responsible AI by design

- **Rules establish the edit boundary.** Contract comparison, source tracing and patch validation run locally without a model key.
- **AI assistance is optional.** Configured providers can suggest a proposal or mapping advice. Each request requires consent for the data being shared.
- **Inspect before sharing.** The local app's mapping advisor includes a preview of the field names, JSON paths, types and required flags it would send. Previewing makes no model request.
- **Model suggestions are checked.** Unsupported fields, conversions and incompatible response mappings are rejected.
- **People authorize changes.** A model suggestion cannot approve a mapping, approve a patch or authorize test execution.
- **Failure preserves the review path.** If a provider fails, continue with the contract evidence and manual review.

The Adaption SDK, synthetic training pipeline and evaluation tools are implemented. Their integration checks use simulated responses. Live Adaption training and an OxCode-authored commit have not been completed. [Optional model workflows](migration-studio/docs/ADAPTION.md)

## How it works

1. **Upload** the two API contracts and the relevant Python files.
2. **Review** the findings, source evidence and affected call sites. Investigate unresolved uses.
3. **Confirm** the intended field meaning or supply an explicit response mapping.
4. **Approve** the exact patch and any maintained test plan after inspecting them.
5. **Verify** with the available checks. Separately authorize application tests when using qualified Linux isolation.
6. **Export** the patch and its review record for your normal code review process.

### What you approve

| Studio handles | You decide |
| --- | --- |
| Contract comparison and supported source tracing | Which project files and contracts to analyze |
| Candidate field and response mappings | Business equivalence, units and missing values |
| Optional model requests | Whether the disclosed data may be shared |
| Patch generation and static validation | Whether to approve the exact diff and test plan |
| Execution of an authorized test plan | Whether to run it and whether its coverage is sufficient |
| Patch and evidence downloads | Whether to apply, merge or deploy the change |

### Explore the affected code

<img src="migration-studio/docs/images/impact.png" alt="Invoice impact map connecting client.py to payloads.py, with source evidence in the sidebar" width="860" />

The optional Codebase Explorer represents files as buildings and displays detected relationships between them. Select a file to inspect its purpose, source and links. A red building identifies a directly affected area. Connected files give you places to investigate.

The live browser workspace includes larger package maps, including Django. Static relationships cannot establish every runtime dependency. [Explorer guide](migration-studio/EXPLORER.md)

## Try two examples

**A rename with an unrelated match.** Load the shared invoice helper example. Both the request builder and internal metadata contain `customer_name`. Confirm the proposed `customer_display_name` mapping and inspect the edit in `client.py`. The shared helper, unrelated metadata and amount should remain unchanged.

**A required value without a source.** Load the customer example that adds `region`. The client supplies only `user_id`. Expect a manual finding and no automatic patch. A developer must decide which region is valid.

[Step-by-step demo](migration-studio/docs/DEMO.md) · [Example inputs](migration-studio/examples/README.md) · [Offline walkthrough](review/index.html)

## Results

The synthetic benchmark contains eight cases with an expected patch and ten cases that require manual review.

| Strategy | Exact patches out of 8 | Manual cases unchanged out of 10 | Cases with unrelated edits out of 18 |
| --- | ---: | ---: | ---: |
| Informed global text replacement | 1 | 1 | 16 |
| Archived 1.1 engine | 3 | 8 | 3 |
| Current engine | **8** | **10** | **0** |

The current engine also flagged all ten manual cases. These authored cases measure decisions on the supplied inputs. They do not establish accuracy across arbitrary repositories.

In the recorded invoice comparison, the original passed **1 of 4** maintained checks and the candidate passed **4 of 4**. The consolidation checks also passed **216 Studio Python tests**, **215 earlier-controller Python tests**, **37 reference contract tests** and **12 Studio DOM interaction checks**. Browser workflows were checked at desktop, tablet and phone widths.

[Recorded invoice comparison](migration-studio/evidence/v1-6-shared-helper-review.json) · [Benchmark methodology](migration-studio/docs/BENCHMARKS.md) · [Consolidated checks](migration-studio/docs/RELEASE_CHECKS.md)

## Run locally

Use Python 3.12 or newer for Migration Studio. The core app requires no model account.

```bash
git clone --branch feature/adaption-migration-review --single-branch https://github.com/AnanthKumar1810/api-migration-agent.git
cd api-migration-agent/migration-studio
python server.py --open --port 0
```

On Windows, use `py -3.12` in place of `python`. Open the printed `http://127.0.0.1` address if the browser does not open automatically.

To repeat the Studio tests and benchmark, run from `migration-studio/` in a disposable checkout on a qualified Linux host:

```bash
python -m unittest discover -v
python benchmark_architecture.py --output benchmark-local.json
```

[Setup and troubleshooting](migration-studio/README.md) · [Browser checks](migration-studio/ui-tests/README.md)

## Scope

Migration Studio supports a bounded subset of **OpenAPI 3.0 JSON** and **Python requests/HTTPX** patterns. Each migration accepts up to **30 source files and 256 KB**. Automatic edits cover supported primitive field renames, certain operation moves and explicit required response mappings using identity or integer cents divided by 100.

Complex data flow, optional response defaults and unknown business values need manual work. An empty findings list does not prove compatibility.

The public site runs Python in your browser and offers static and JSON example checks. Running uploaded application tests requires the local app with qualified **Linux x86-64 or WSL2 Ubuntu**, Python and bubblewrap. If isolation cannot be qualified, execution is blocked.

Local runs save source and review material under `migration-studio/.state/`. Keep that directory and exports private. Optional model requests have separate data disclosures. Native Windows execution and real-user pilot qualification remain incomplete.

## More

[Architecture](migration-studio/ARCHITECTURE.md) · [Supported patterns](migration-studio/SUPPORT.md) · [Security and privacy](migration-studio/SECURITY.md) · [Approval and execution guide](migration-studio/README.md) · [Model setup](migration-studio/docs/ADAPTION.md) · [Documentation index](docs/README.md)

### Project map

The maintained local application is in **migration-studio/**. Start with [engine.py](migration-studio/engine.py) for analysis, [server.py](migration-studio/server.py) for the approval workflow, [static/](migration-studio/static/) for the interface and [explorer.py](migration-studio/explorer.py) for file relationships.

Root-level phase guides, the earlier CLI and release archives document previous versions. The packaged Windows 1.6 download predates Codebase Explorer. Use the branch source for the features described here.
