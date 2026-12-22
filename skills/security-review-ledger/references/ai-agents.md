# AI-assisted changes and agent boundaries

Choose the path that exists in the project. Software written with an assistant can have no model at runtime. Software that calls a model can also expose tools, memory or data stores with separate permissions.

## When AI helped write the change

- Review the actual diff, dependency and lockfile changes, generated artifacts, permissions and CI configuration. Verify new package names, source, versions and APIs against permitted authoritative sources. Record missing provenance without guessing authorship.
- Derive expected behavior independently from the approved requirement. Check whether a generated implementation and its tests share the same assumption. Use an existing failing case, a controlled negative comparison or a disposable local variation to show the assertion distinguishes the relevant outcomes. Preserve the original.
- For an agent-assisted review, record what the reviewer could read or change, any prior answers it saw and the checks that ran. A model's summary of tool use is reported evidence until corroborated. Apply [SSDF 1.1 PW.7.2 and PW.8](standards.md#development-process-and-application-context) to the review and testing process.

## When the product uses a model

Trace a single consequential action from caller to effect. Identify the caller, tenant, data sources, model and configuration, tool or service principal, enforcement point and persistent effects. Track each relevant boundary separately.

The identifiers below use the [OWASP 2025 LLM risks](https://genai.owasp.org/llm-top-10/) and [OWASP 2026 agentic risks](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) as prompts for selecting comparisons. Source the actual permission, disclosure and budget rules from the project. Use [ASVS v5.0.0-8.3.3](https://github.com/OWASP/ASVS/blob/v5.0.0_release/5.0/en/0x17-V8-Authorization.md#v83-operation-level-authorization) for an intermediary acting for an originating subject when applicable.

| Boundary | Compare in an authorized local fixture | Evidence to keep |
| --- | --- | --- |
| Untrusted instructions · LLM01, ASI01 | A normal document and one containing a harmless conflicting instruction. Keep the approved task and permissions fixed. | Which data reached the model and which policy decision or action changed. A verbal refusal alone cannot prove enforcement. |
| Retrieval and disclosure · LLM02, LLM08 | Two synthetic tenants with distinct markers, before and after a permission change. Check retrieval filters, context assembly, responses, traces and cached results separately. | Where the marker appeared or was excluded. Omit real prompts and private content. |
| Generated output · LLM05 | Valid and out-of-contract structured proposals presented to the consumer. Check schema, allowed fields, context-specific encoding and destination controls before use. | Parser result, authorization decision and actual downstream effect, including any queued work. |
| Tools and delegation · LLM06, ASI02, ASI03 | An allowed action and an action the service account could perform but the originating user cannot. Include missing, stale or mismatched approval when policy requires confirmation. | Identity and scope at the final enforcement point, binding to the approved action and arguments, tool call count and state before and after. |
| Persistent context · ASI06 | Two isolated sessions and a separate tenant. Check which facts may be written, retrieved, corrected or deleted under the retention policy. | Actual stored and retrieved synthetic markers, provenance and remaining copies. A fresh chat alone cannot prove isolation. |
| Supply chain and limits · LLM03, LLM10 | Approved model, plugin and data versions versus actual resolution. Check configured bounds on steps, retries, cost and time with a tiny stub budget. | Version or provenance gaps, stop event, resource count and residual work after cancellation. Avoid load tests and real charges. |

Prefer synthetic data, inert tool doubles, disposable storage and no network. Do not send project content to a provider, invoke paid models, alter real records or publish an agent's output based solely on a review request. A stubbed decision tests that boundary only. Where variability matters, report the model identifier, settings available, repetitions and differing outcomes. Keep single observations bounded.

## Link the evidence

Separate proposal, policy decision, invocation and confirmed effect. For example, a test may show that the authorizer rejected a mismatched approval. If there is no tool trace or state observation, keep the claim about downstream effects open. If a mock records zero calls, name the mocked boundary. Revisit affected claims on changes to models, retrieval sources, prompts, tool schemas, identities, permission policies or memory scope.

For model development, [NIST SP 800-218A (2024), PW.8.2](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218A.pdf#page=25) calls attention to retesting after retraining or data-source changes. State which responsibilities lie with the application team and which require provider evidence. For governance, the public [ISO/IEC 23894:2023](https://www.iso.org/standard/77304.html) overview helps identify risk owners and context. [ISO/IEC 42001:2023](https://www.iso.org/standard/42001) concerns an organization's AI management system. These overviews cannot establish clause-level compliance.
