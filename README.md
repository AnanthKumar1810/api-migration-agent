<div align="center">

<img src="docs/api-migrant.svg" width="88" height="88" alt="API Migrant logo" />

# API Migrant

**Which line needs to change when an API breaks?**

Trace a changed field to the Python request that uses it, review the fix and check that the patch still matches what you approved.

[**Open the live site**](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html) · [**Try the patch demo**](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#audit) · [How it works](#how-it-works) · [Documentation](#more)

Choose **Try invoice sample** to get started. No sign-up or model key required.

<br />

<img src="migration-studio/docs/images/review.png" alt="Migration Studio showing the proposed invoice change in client.py alongside the checks that passed" width="860" />

</div>

---

## The problem

An invoice test passes. The customer’s name is right, the amount is right, and the billing API still rejects the request. The provider renamed `customer_name` to `customer_display_name`. Your test checked the values and missed the key.

A search for `customer_name` finds two matches in the same file.

- One builds the JSON sent to `POST /invoices`. That request needs the new key.
- The other stores an internal label. Renaming it could break code that never calls the API.

Even the first match is tricky. Other callers use the same helper. How do you fix just the invoice request? And if someone edits the patch after the tests pass, how can a reviewer tell?

<a id="explore-a-repository"></a>

## What API Migrant does for you

- **Finds the affected request.** Compare two OpenAPI contracts and follow the changed field to the Python file and line that send it.
- **Shows which files depend on it.** In the [3D explorer](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#explore), select a file to see its direct and indirect importers. Paste a public GitHub URL to explore another project.
- **Proposes a focused edit.** In the invoice example, API Migrant changes the outgoing JSON in `client.py`. The amount, shared helper and internal label stay intact.
- **Checks the patch before review.** A coding agent can compare the patch with the recorded approval and test results, then flag any mismatch.
- **Lets you take the fix with you.** Download the diff and review evidence. You decide whether to apply it to your repository.

## Why this approach works

- **The request determines what changes.** API Migrant follows the Python code that builds the request. In this example, keeping the shared helper intact means duplicating a small dictionary at the call site. You can see that trade-off in the diff.
- **A later edit is visible.** In the [customer example](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#audit), the developer approved `customer_id`. Switch to **Changed patch**. The new patch sends `account_id`. The agent blocks the handoff because the recorded tests covered the earlier version.
- **You can check the results.** In the [recorded invoice run](migration-studio/evidence/v1-6-shared-helper-review.json), the original client passed **1 of 4** behavior checks. The patched client passed **4 of 4**. Those results describe this example only.

<a id="what-you-approve"></a>

## Responsible AI by design

- **You confirm the meaning.** A removed field and an added field might be a rename. You decide whether they mean the same thing.
- **Missing values stay unresolved.** If the API now requires `region` and the request only contains `user_id`, API Migrant asks for a decision and leaves the code unchanged.
- **Model advice is optional.** Local Migration Studio lets you preview the selected contract metadata before authorizing a request to a model.
- **Approval and execution are separate.** Approving a patch does not start application tests. The agent cannot merge or deploy the change.

<a id="quick-start"></a>
<a id="shared-payload-helper-walkthrough-15"></a>
<a id="one-rename-two-matching-keys"></a>

## How it works

1. **Load the example.** Open the [live demo](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html), choose **Try invoice sample** and select **Analyze changes**. RawGitHack serves the demo from GitHub. If prompted, choose **Open the page**.
2. **Trace the change.** In **Impact**, inspect `POST /invoices` and confirm the field mapping. Select **Prepare patch**.
3. **Review and verify.** Check that only `client.py` changes. Approve the diff, then select **Run checks** to rebuild and compile the candidate.
4. **Export the patch.** Download the diff and reports. To compare application behavior and produce a full audit bundle, [run Migration Studio locally](docs/AGENT-STACK-GUIDE.md#run-migration-studio-locally).

<a id="bring-your-own-project"></a>

## Scope

The migration workflow accepts two OpenAPI 3.0 JSON contracts and up to **30 Python files totaling 256 KB**. The explorer can scan up to **240 files**. Import links suggest where to look for effects. Browser checks do not run the application or establish live API compatibility.

<a id="run-locally"></a>
<a id="run-migration-studio-locally"></a>
<a id="test-cases"></a>
<a id="results"></a>
<a id="connect-a-coding-agent"></a>
<a id="project-map"></a>

## More

[How it works in detail](docs/AGENT-STACK-GUIDE.md#how-it-works) · [Run locally](docs/AGENT-STACK-GUIDE.md#run-migration-studio-locally) · [Full guide](docs/AGENT-STACK-GUIDE.md) · [Supported changes](migration-studio/SUPPORT.md) · [Run 10 tests](https://raw.githack.com/AnanthKumar1810/api-migration-agent/28ddf7f046e4c37d59518a56cb9ea1fa9c96d301/agent-stack-48/index.html#tests) · [Results](docs/AGENT-STACK-GUIDE.md#results) · [Privacy](migration-studio/SECURITY.md)

**Agent Stack 48.** This branch adds a [read-only Model Context Protocol (MCP) tool](agent-stack-48/README.md) for the hackathon’s [Tools & Toolkits for AI Agents track](agent-stack-48/SUBMISSION.md). A coding agent calls `audit_migration` with a patch, review JSON and activity log. The tool checks the recorded evidence and reports whether to request approval, stop or send the patch to a human reviewer.

This is the original API Migrant project. The newer standalone version lives in [api-migrant-ps04](https://github.com/AnanthKumar1810/api-migrant-ps04).

## Contributing

[Report an issue](https://github.com/AnanthKumar1810/api-migration-agent/issues) with a small synthetic example, the expected result and what happened. Keep credentials and private code out of reports. For fixes, include a regression test and [run the relevant checks](docs/AGENT-STACK-GUIDE.md#contributing).

## License

This project is licensed under the [MIT License](LICENSE). Third-party components retain their own licenses.
