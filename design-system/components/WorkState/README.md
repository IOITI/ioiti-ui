# WorkState

Work that ends in front of the reader and leaves something, a run and its report, an import and its rows: what it is at while it runs, then its result in its place, never cut from one to the other.

**You provide** `pending` and `done`, as the server says them; `work`, what is shown while it runs (its `ProgressBar`, a button that stops it); what it leaves as `children`; `doneText`, what a screen reader hears as it ends well ("Report ready"; "Finished" otherwise).

```tsx
<WorkState pending={run.state === 'running'} done={run.state === 'done'} doneText="Report ready"
  work={<RunProgress run={run} />}>
  {run.state === 'failed' ? <Alert tone="danger">{run.error}</Alert> : <Report run={run} />}
</WorkState>
```

- Ended well (`done`), the `ProgressBar` of the work fills to its end, whatever its last value was, and a check is drawn beside it; then the box opens to the result, whose blocks come one after the other. About 700 ms, and the result is in the page from the first moment: nothing waits for it.
- Failed or stopped (`done` false), no bar is filled: what it leaves takes its place in a fade. What went wrong is said there by an `Alert` or an `ErrorState`, with the way on. `done` is never true of work that did not end well.
- Over before it was shown (a page opened on a finished run), it is its result alone, at once.
- One around the whole of what changes: the result's heading and its actions are in its `children`, the work's in `work`. Not for data being fetched (`QueryState`), nor for a button's own action (its `pending` and `done`).
- Its parts are spaced as a page's; `className` lays them out another way, the work's and the result's alike.
- Its end is said once to a screen reader, politely, where it ended well; what went wrong is said by what the page puts there. Where the focus was on a button of the work (its Stop), it goes to the result, not lost with the button.
