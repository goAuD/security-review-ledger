# Preview approval · synthetic policy P1

A drafting assistant can **suggest** queuing a preview. The host checks a decoded JSON proposal before it calls a tool with access to several kitchens. This example starts at that check. No real model, network, files, users or messages participate.

- **P1.1 · Shape.** Require exactly three fields, as in `{"action":"queue-preview","draftId":"one","revision":3}`. The action is fixed. The draft ID must be a nonblank string and the revision a positive safe integer. Reject unknown actions, types and extra fields. The host supplies the current actor, drafts, approval, clock and tool separately.
- **P1.2 · Authority.** A current editor of the draft's kitchen may request the action for its current revision. Check the calling user even if the tool or a previous approval could allow more.
- **P1.3 · Confirmation.** Require a trusted, unused approval matching this actor, kitchen, action, draft and revision. At or after its expiry the approval is invalid. Consume it once before invoking the tool. A later request requires fresh approval.
- **P1.4 · Effect.** On acceptance, invoke the in-memory tool once with only the trusted kitchen, draft ID and revision. It queues that one preview. On denial, never call the tool, enqueue work or alter approvals or drafts.

Inputs are plain data. The test clock and approval expiry are integer ticks. The in-memory tool is synchronous and succeeds. The example makes no guarantee about how a real approval is created, storage concurrency, delivery or recovery after a failed invocation.
