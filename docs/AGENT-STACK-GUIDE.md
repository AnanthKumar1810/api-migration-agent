# API Migrant user and developer guide

[Back to the project overview](../README.md)

**[Open the public live demo](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html)** · **[Run the 10 test cases](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#tests)** · [3D explorer](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#explore)

API Migrant traces OpenAPI changes to Python requests and proposes edits for review. This is the original project. The newer standalone version lives in [api-migrant-ps04](https://github.com/AnanthKumar1810/api-migrant-ps04).

## One rename, two matching keys

The invoice API renamed `customer_name` to `customer_display_name`. A search finds the old key twice in `payloads.py`. Which use should change?

```python
def build_payload(name, amount):
    return {"customer_name": name, "amount": amount}

def unrelated_metadata():
    return {"customer_name": "internal label"}
```

Only the first dictionary feeds the invoice request. Editing every match would also change an internal label. Editing the shared helper could affect its other callers.

API Migrant traces the request in `client.py` back to `build_payload`. Once you confirm the meaning of the rename, it proposes this change in **client.py** for `POST /invoices`.

```diff
-        response = client.post("/invoices", json=build_payload(name, amount))
+        response = client.post("/invoices", json={'customer_display_name': name, 'amount': amount})
```

The amount stays intact. The helper and metadata stay untouched. The trade-off is a duplicated dictionary at this call site. This rewrite is limited to simple helpers whose inputs and output the analyzer can trace.

![Review of the invoice patch in client.py with the candidate checks beside the diff](../migration-studio/docs/images/review.png)

[Quick start](#quick-start) · [Explore a repository](#explore-a-repository) · [Test cases](#test-cases) · [Connect a coding agent](#connect-a-coding-agent) · [Run Migration Studio locally](#run-migration-studio-locally) · [Results](#results) · [Project map](#project-map) · [Contributing](#contributing) · [License](#license)

## Quick start

Open the [public live demo](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html). RawGitHack serves the demo directly from the HTML in this GitHub branch. If it shows a confirmation screen, choose **Open the page**. You can try the examples without installing anything, signing in or providing a model key.

### Trace the invoice rename

1. Choose **Try invoice sample** and **Analyze changes**. The first run downloads Python and the migration engine into your browser.
2. In **Impact**, open `client.py` and check the proposed rename from `customer_name` to `customer_display_name`. Confirm its meaning and select **Prepare patch**.
3. In **Review**, check that only the invoice request changes. The shared helper and unrelated metadata keep their original keys. Approve the diff and continue.
4. Select **Run checks** in **Verify**. The browser rebuilds and compiles the patch without executing the project. Continue to **Export** to download the patch and reports. Use [Migration Studio locally](#run-migration-studio-locally) for isolated application tests and a full evidence bundle.

### Check a patch before handing it to a reviewer

A **handoff** is the point when a coding agent sends a patch and its test results to a developer for review. The audit tool checks whether the patch still matches the recorded approval and tests. Its **receipt** lists the checks, the decision and the next action.

This example uses a separate customer request with recorded test results. You can try it without exporting anything from the invoice example.

1. Open [Patch review](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#audit). The approved patch sends `customer_id` to `POST /customers`. API Migrant checks the patch, review and activity log and returns **Ready for human review**.
2. Select **Check changed patch**. Someone changed the field to `account_id` after approval. The earlier tests cover a different patch, so API Migrant returns **Handoff blocked**.
3. Open **Agent receipt** to inspect the decision. Choose **Save JSON** to download it. Try **Pending approval** to see when the agent asks a developer to intervene.
### Run the browser tests

Open [Test cases](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#tests) and select **Run all 10 tests**. Expect **10 passed, 0 failed**. Inspect **Endpoint rename** to see the supporting 3D explorer trace one request through four downstream files.

These examples use synthetic files. For a real repository, choose **Run Flask example** at the bottom of the test page. It imports [20 files from Flask’s tutorial](https://github.com/pallets/flask/tree/49943b5a94413a530761350f04e896f76e8d620e/examples/tutorial) and looks for `/login`. Expect **4 matching files and 3 possible downstream files**. Select `tests/test_factory.py` to see how it reaches the route in `flaskr/auth.py` through `flaskr/__init__.py`.

## Explore a repository

The [public explorer](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#explore) opens with a snapshot of Pydantic 2.13.4. Each tower represents a file. Taller towers contain more lines. Select a tower to see which modules it imports and which files import it. Orange marks your selection and teal marks direct importers. Choose **Include indirect importers** to highlight additional dependents in purple. Select **Close** to return to repository controls.

1. Paste a public GitHub URL such as `https://github.com/pallets/flask` and select **Explore repository**. You can also paste a branch or folder URL. Check the scan count before interpreting the map.
2. Under **API change**, choose an input from the table below. Select **Show impact**.
3. Select a result to inspect the matching line or follow the import path. **Focus links** hides unrelated files. Use **2D map** if towers overlap.
4. Choose **View on GitHub** to inspect the source at the scanned commit. **Export report** saves the results as JSON.

| Question | What to enter | What to inspect |
| --- | --- | --- |
| Where do we use this route? | **Endpoint**, for example `/login` | Matching route definitions, requests, tests and documentation |
| Who uses the old field? | **Field or symbol**, for example `user_id` | Exact token matches, excluding longer names such as `user_ids` |
| What depends on this file? | Select a file, then **Selected module** | Direct and indirect importers |
| What changed between API versions? | Expand **Compare two OpenAPI JSON files**, choose both files, then **Compare** | Select a removed path, changed operation or named schema change to trace it |

**How to read an impact result.** A direct match means the text occurs in a scanned file. A downstream result means the explorer found an import path to a match. Either can be harmless. A test may mention the route intentionally, and a caller may never use the affected function. The replacement field labels your proposed change. The browser does not rewrite the project or run its code.

**Coverage.** The browser reads public files directly from GitHub. Each scan covers up to 240 files, 256 KiB per file and 9 MiB total. The importer filters file types and skips common generated and vendor paths. If the map is partial, select a smaller folder. GitHub rate limits can interrupt imports. Import detection varies by language and can miss aliases, dynamic imports and URLs assembled at runtime. The OpenAPI comparison accepts JSON files up to 2 MiB each and covers a subset of contract changes.

## Test cases

[Run all ten examples](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#tests) or choose **Run** beside a single case. **Inspect** opens the underlying example. A blocked handoff counts as a pass when the evidence should fail validation.

| Example | Expected result | What it checks |
| --- | --- | --- |
| Endpoint rename | 1 direct, 4 downstream | Trace `/customers` through the checkout app |
| Exact field name | 1 direct, 4 downstream | Keep `user_ids` separate from `user_id` |
| Shared Python module | 1 selected, 2 downstream | Find both importers of `checkout.py` |
| TypeScript endpoint | 1 direct, 1 downstream | Distinguish the request to `/payments` from the import of `./payments` |
| Unrelated path | 0 direct, 0 downstream | Avoid matching `/customers-old` to `/customers` |
| OpenAPI removal | 1 direct, 4 downstream | Trace a path removed from the new contract |
| Approved patch | Ready for human review | The patch matches the approval and recorded checks |
| Edited after approval | Handoff blocked | The patch changed after approval |
| Approval missing | Developer action needed | The proposal still needs authorization |
| Wrong activity log | Handoff blocked | The log comes from a different review |

## Connect a coding agent

[Agent Stack 48](https://lablab.build/ai-hackathons/agent-stack-48-ai-agents-hackathon) is an AI agents and tools hackathon. The [read-only Model Context Protocol (MCP) toolkit](../agent-stack-48/README.md) is the entry for Track 02, **Tools & Toolkits for AI Agents**. It builds on the existing Migration Studio application.

A coding agent calls `audit_migration` with three exports from one run. The tool compares the patch with the approved diff in the review JSON and checks the activity log for the corresponding approval and test results.

With Git and **Node.js 22+**, run the following commands. The demo and tests need no package installation or model key.

```sh
git clone --branch agent-stack-48 --single-branch https://github.com/AnanthKumar1810/api-migration-agent.git
cd api-migration-agent
node agent-stack-48/demo.mjs
node --test agent-stack-48/audit.test.mjs
```

The demo starts the MCP server and exercises three decisions. The separate Node test suite contains 14 checks.

| Receipt | Next action |
| --- | --- |
| `ready_for_review` | Send the patch and evidence to a developer. The developer decides whether to apply it. |
| `invalid_evidence` | Stop and request matching exports. |
| `needs_human_review` | Ask the developer to review the proposal or authorize missing checks. |

For your own files, open [Patch review](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#audit), choose **Open local files** and select the review JSON, patch and activity JSONL from one Studio run. Each file stays in the browser and can be up to 2 MiB. Choose **Save JSON** to download the receipt.

The audit checks recorded evidence without rerunning the tests. Matching hashes alone cannot prove who approved a patch. If you have a trusted review digest from an independent source, supply it to detect replacement of the entire bundle.

[Configure an MCP client](../agent-stack-48/README.md#connect-an-agent) · [Tool implementation](../agent-stack-48/audit.mjs) · [Submission and build history](../agent-stack-48/SUBMISSION.md)

<a id="run-locally"></a>

## Run Migration Studio locally

Use the local Python app to approve a test plan, compare application behavior before and after the patch, and export evidence for the MCP audit.

Use **Python 3.12 or newer**. If you already cloned the project for the MCP demo, run `cd migration-studio` from the repository root and skip to the last command. Otherwise, start here.

```sh
git clone --branch agent-stack-48 --single-branch https://github.com/AnanthKumar1810/api-migration-agent.git
cd api-migration-agent/migration-studio
python server.py --open --port 0
```

On Windows you can substitute `py -3.12` for `python`. If the browser stays closed, open the printed `http://127.0.0.1` address including its port. Press Ctrl+C to stop the server.

**Windows without Python**  
Download the [packaged 1.6 release](../downloads/API_Migration_Agent_1_6_Windows.zip), extract it and run `Start.cmd`. That package predates the explorer. Use the source commands above for the screens shown here.

No Linux setup is needed to analyze files, inspect a diff or explore dependencies. Running custom application tests requires qualified Linux isolation. [Setup and troubleshooting](../migration-studio/README.md)

## Try two examples in Studio

For a quick walkthrough, open [review/index.html](../review/index.html) in a browser after cloning. Switch between a reviewed invoice rename and a missing business value. This offline guide uses recorded examples. Launch Studio with the [local setup commands](#run-migration-studio-locally) to run the analysis and tests yourself.

### 1. Prepare the invoice patch

1. In **Project files**, open **Try a guided example → Shared payload helper**. Select **Analyze changes**.
2. In **Changes**, select the invoice finding. Inspect the contract and the link between `client.py` and `payloads.py`. Confirm the field mapping only after reviewing its meaning.
3. Choose **Prepare candidate patch**. In **Review**, compare the diff with the example above. Only `client.py` should change. You can stop here without executing any project code.
4. For an isolated comparison, inspect the supplied tests, save the reviewed plan, check isolation and approve the exact patch. Separately authorize the run. The [recorded invoice run](../migration-studio/evidence/v1-6-shared-helper-review.json) passed **1 of 4** checks before the change and **4 of 4** afterward.
5. In **Export**, download the patch, review JSON and activity trace. Inspect the patch in your normal code review process. Studio never writes it into the original repository.

### 2. See where automation stops

Start a new migration. From [this customer example](../migration-studio/examples/new-required-field-without-value), choose `old-api.json`, `new-api.json` and `client.py` in their corresponding fields. Analyze the change.

The new contract requires `region`. The request has only `user_id`. A developer needs to decide where the region comes from. Expect a finding and **no automatic patch**.

[Browse all examples and expected decisions](../migration-studio/examples/README.md) · [Reproduce the two demonstrations](../migration-studio/docs/DEMO.md)

## What you approve

Once you select **Analyze changes**, the agent compares the contracts, finds affected Python calls and shows the evidence. You can inspect the findings and dependency map without approving any edits.

| What the agent does | What you decide |
| --- | --- |
| Suggests a possible rename, such as `customer_name` → `customer_display_name`. | **Confirm the meaning** before it prepares a patch. If a required value is missing, such as `region`, the agent leaves the code unchanged for manual review. |
| Offers an optional AI-assisted proposal. | **Allow sharing** the selected code and finding before the request is sent. You can continue with the rules engine alone. |
| Prepares a diff and checks which lines changed. | **Approve or reject the exact patch.** For custom tests, review and save the test plan first. Your approval covers that patch and plan together. |
| Checks that the approved version is still current. | **Confirm the run separately.** Approving the patch does not start tests. Changing the patch, mapping or test plan requires fresh approval. |
| Makes the patch and review evidence available for download. | **You decide whether to apply it.** The agent never writes to your original repository, merges a change or deploys it. |

## Optional mapping advice

In the local version of Migration Studio, **Adaption** is an optional model provider. Its reviewer can flag a possible rename or a change in units. For example, if a response changes from cents to dollars, you decide whether to divide the value by 100. The standard migration workflow works without a model.

You can inspect the proposed model input without an account. After analysis, open **View contract and source evidence → Preview shared fields**. Studio shows the current and replacement fields side by side. Expand **Exact metadata JSON** to inspect every field the reviewer would receive. This preview stays on your computer.

With a model configured, the preview is under **Get mapping advice**. You authorize one request for selected contract metadata. Studio checks suggestions against the current finding. For a nested response you can copy a suggestion into a draft, check its units and explain the business rule yourself. You still control every mapping, patch approval and test run.

[Set up Adaption, train a reviewer or compare models](../migration-studio/docs/ADAPTION.md)

**For contributors only.** [OxCode](../migration-studio/docs/ADAPTION.md#use-oxcode-for-a-development-task) is a coding agent used in a separate development exercise. The [task](../migration-studio/tasks/oxcode-review.md) asks it to improve the review interface on `feature/adaption-migration-review`. Migration Studio never calls OxCode during a migration.

## How it works

Migration Studio compares the contracts and traces the affected Python calls. If it lacks a required value, it stops for manual review. For supported changes, you confirm the mapping, approve the patch and test plan, then authorize the test run separately. After export, a coding agent can check the evidence with the MCP tool.

```mermaid
flowchart TD
    A["Old and new OpenAPI contracts"] --> C["Compare operations and fields"]
    B["Python source snapshot"] --> D["Trace requests and helpers"]
    C --> E{"Supported change with enough evidence?"}
    D --> E
    E -->|No| F["Report for manual review"]
    E -->|Yes| G["Developer confirms the mapping"]
    G --> H["Build and validate the exact diff"]
    H --> I{"Approve patch and test plan?"}
    I -->|Revise| G
    I -->|Approve| R["Developer authorizes the test run"]
    R --> J["Run approved checks"]
    J --> K["Export patch, review JSON and activity log"]
    K --> L["Optional MCP audit of the exported evidence"]
```

### Explore the code behind a finding

![Invoice impact map with client.py selected and linked to payloads.py](../migration-studio/docs/images/impact.png)

Open **Explore codebase** to follow imports and callers, inspect source or compare proposed links. In this view the red building marks the directly affected request. Follow each connection to decide which callers need regression tests. [Explorer controls and limitations](../migration-studio/EXPLORER.md)

### Bring your own project

Select two OpenAPI 3.0 JSON contracts and a focused Python folder of at most **30 files and 256 KB**. Keep relative imports and relevant helpers together. Exclude credentials and virtual environments. Supply maintained tests separately.

| Change | Supported scope |
| --- | --- |
| Request or query key | Compatible primitive fields in direct calls, simple local dictionaries and certain shared helpers |
| Endpoint and transport | A unique operation ID with matching fields and explicit origins for GET query to POST JSON |
| Response shape or units | Explicit required primitive paths with identity or integer cents divided by 100 |
| Unknown business values, ambiguous targets or complex data flow | Manual investigation. An empty findings list does not establish compatibility. |

See the [support matrix](../migration-studio/SUPPORT.md) for exact restrictions.

## Results

The browser examples check the explorer and audit decisions. The benchmark below measures how the Migration Studio engine handles Python edits.

The [13 December 2026 test report](../migration-studio/docs/RELEASE_CHECKS.md) lists the Linux test counts, the before-and-after invoice results, the changes retained from earlier branches and the commands to repeat the checks.

The [18 authored cases](../migration-studio/benchmarks/architecture_cases.py) exercise two decisions. Eight have a precise expected patch. Ten should be left unchanged for review.

| Strategy | Exact patches / 8 | Manual cases unchanged / 10 | Cases with unrelated edits / 18 |
| --- | ---: | ---: | ---: |
| Informed global text replacement | 1 | 1 | 16 |
| Archived 1.1 engine | 3 | 8 | 3 |
| Migration Studio engine | **8** | **10** | **0** |

The Migration Studio engine also flagged all ten manual cases. These controlled examples measure edit decisions. They do not estimate accuracy on arbitrary repositories or test a live model.

From `migration-studio/`, reproduce the comparison without replacing the archived report and run focused regression tests.

```bash
python benchmark_architecture.py --output benchmark-local.json
python -m unittest tests_engine tests_explorer tests_benchmark
```

[Recorded comparison](../migration-studio/evidence/architecture-benchmark.json) · [How to interpret and reproduce results](../migration-studio/docs/BENCHMARKS.md)

## Verification and privacy

- **Static checks** parse and compile the candidate. **Paired JSON examples** exercise a selected response mapping. Neither runs the application.
- **Custom execution** compares original and candidate snapshots against separate developer-supplied unittest files. It requires qualified Linux x86-64 or WSL2 Ubuntu with Python and bubblewrap. If qualification fails, execution is blocked. No fallback runs uploaded code directly on the host.
- **Local state** includes source and review material under `migration-studio/.state/` by default. Treat this directory and exports as sensitive. An optional provider request can send code outside your machine. Review [data handling and isolation](../migration-studio/SECURITY.md) before enabling model assistance.
- **Coverage** depends on your assertions. Passing the selected tests does not establish live API compatibility or production readiness.

## Project map

| If you want to… | Start here |
| --- | --- |
| Try the public explorer or inspect its source | [Live demo](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html) · [Browser code](../agent-stack-48/index.html) |
| Connect an agent or rerun the audit tests | [MCP guide](../agent-stack-48/README.md) · [Server](../agent-stack-48/mcp.mjs) · [Tests](../agent-stack-48/audit.test.mjs) |
| Install Studio or run maintained tests | [Operator guide](../migration-studio/README.md) |
| Understand the HTTP server, approvals and persistence | [Architecture](../migration-studio/ARCHITECTURE.md) · [server.py](../migration-studio/server.py) |
| Follow analysis through validation | [engine.py](../migration-studio/engine.py) · [shared_payloads.py](../migration-studio/shared_payloads.py) · [candidate_validation.py](../migration-studio/candidate_validation.py) |
| Work on the interface or graph | [Browser UI](../migration-studio/static/) · [Graph extraction](../migration-studio/explorer.py) · [UI checks](../migration-studio/ui-tests/README.md) |
| Investigate verification | [Isolation code](../migration-studio/isolated_verification.py) · [Evidence](../migration-studio/evidence/) |
| Navigate earlier versions and the original CLI | [Documentation index](../docs/README.md) |

The public web demo and audit toolkit live in **agent-stack-48/**. The local Python application lives in **migration-studio/**. Root-level phase guides, the separate CLI and prior release archives document earlier work.

## Contributing

If API Migrant makes the wrong edit or blocks a valid patch, [open an issue](https://github.com/AnanthKumar1810/api-migration-agent/issues). Mention the branch or commit, include a small synthetic example and describe what you expected and what happened. Leave out credentials, private source code and real review exports.

For a fix, add a regression test that reproduces the issue and report which checks you ran. For changes to the evidence checker, run the [MCP tests](#connect-a-coding-agent). For changes to the Migration Studio engine, run the [Python regression tests](#results). For browser changes, try the [interactive test cases](#test-cases).

## License

This project is licensed under the [MIT License](../LICENSE). Third-party components retain their own licenses.
