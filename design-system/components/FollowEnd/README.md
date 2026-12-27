# FollowEnd

What is being written, kept in sight to its end: a conversation, an answer as it comes, the lines of a job.

**You provide** what is written as `children`; `of` (what it is the end of: the id of the last question, a job's), `live` (while more may come); `endLabel` for its button. In a drawing of your own, `useFollowEnd({ of, live })` gives `ref`, `away` and `toEnd`.

```tsx
<div className="h-96 overflow-y-auto">
  <FollowEnd of={lastQuestion.id} live={answering}>{messages}</FollowEnd>
</div>
```

- It finds what scrolls around it: the shell's page, a sheet's body, or the nearest frame. As the text grows, the view keeps to its foot, at once: a glide would lag behind the words.
- What gets shorter as it grows (a step of an `AIAgentActivity` once done), or a `PromptComposer` under it that takes a line more, leaves the view at the foot. What it ends with is in sight too, once it has come to its height.
- Scrolling up lets go, by a line as by a page, and nothing pulls the reader back. Once the end is out of sight, "Latest" shows at the foot, and glides there; coming back to the foot by hand takes it up again.
- What was over and is written on again (`live`) moves nobody: whoever is at its foot is followed, "Latest" leads the others there.
- Another `of` starts anew at the foot: a question just asked is seen, wherever one was reading, whether its answer has begun or not. Another conversation, opened rather than asked for, takes a `key` as well: it shows where the page shows it.
- While it loads, leave `of` out: being written, it then opens at its foot. An empty conversation has an `of` too, its own id: its first question is followed as the next ones are.
- The lines of a log with their levels and a search are a `LogViewer`, which follows its own.

## Accessibility

It says nothing: what is written would be read without end. Say that an answer has come in a word of your own. "Latest" is a button, there only while the end is out of sight.

| Key | What it does |
|---|---|
| Enter, Space | On Latest: goes to the end, and follows it again |
