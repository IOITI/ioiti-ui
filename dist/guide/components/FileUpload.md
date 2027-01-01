# FileUpload

A drop zone for files, each listed with its progress and answered, once done, with a link to what it became.

**You provide** `uploadHandler` (`(file, onProgress) => Promise`, answering `{ href, label }` for the link), `label` (the name of its file input: "Invoices to import"); `multiple`, `sequential` (one file after the other), `accept` (`"application/pdf"` or `[".png", ".jpg"]`), `maxSize` (in bytes, 25 MB by default), `maxFiles` (10), `dropTitle` / `dropSubtitle`, `workingLabel` / `doneLabel`, `density="compact"`, `onFilesSelected`, `onUploadComplete`, `onRemove`, `disabled`.

```tsx
<FileUpload multiple sequential uploadHandler={importInvoice} label="Invoices to import" />
```

- A press on the zone opens the system's file chooser. A file larger than `maxSize` is listed with why; an upload that fails says so, with its error's message.
- A done file's link is drawn by the application's link (`LinkProvider`), or by `linkComponent`.
- The full-size zone by default; `density="compact"` the inline one, for a form's column.
- Formerly `AnimatedFileUpload`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.
- A file that joins or leaves the list makes room or closes up; the focus of one removed goes to the one in its place.

## Accessibility

The zone is a button named by its words, its limit included. Each file is listed with its state, what went wrong said at once, its retry and its removal buttons named after it ("Remove invoice.pdf").

| Key | What it does |
|---|---|
| Enter, Space | On the zone: opens the system's file chooser |
| Tab | On through the files' links and buttons |

## Import

```tsx
import { FileUpload } from 'ioiti-ui'
```

## Props

### FileUpload

| Prop | Type | Default | What it does |
|---|---|---|---|
| `multiple` | `boolean` | `true` | Allow multiple files selection and upload |
| `accept` | `string \| string[]` |  | Accepted MIME types or extensions (e.g., "image/*,application/pdf" or [".png", ".jpg"]) |
| `maxSize` | `number` | `25 * 1024 * 1024` | Maximum file size in bytes (e.g., 10 * 1024 * 1024 for 10MB) |
| `maxFiles` | `number` | `10` | Maximum number of files allowed when multiple is true |
| `dropTitle` | `string` |  | Custom label for primary drop title. ioiti-ui: "Drop files here" in the provider's language by default. |
| `dropSubtitle` | `string` |  | Custom label for secondary browse action. ioiti-ui: "or browse from your device" in the provider's language by default. |
| `density` | `regular` · `compact` | `'regular'` | `compact`: the inline zone, for a form's column (EasyUI's `variant="compact"`); the full-size one by default. |
| `variant` | `'standard'` |  | Layout mode: standard full-size. ioiti-ui: the inline zone is `density="compact"`. |
| `disabled` | `boolean` | `false` | Disabled state |
| `initialFiles` | `UploadFileItem[]` |  | Initial files list for controlled or default showcase |
| `onFilesSelected` | `(files: File[]) => void` |  | Callback fired when files are dropped or selected |
| `onUploadComplete` | `(file: UploadFileItem) => void` |  | Callback fired when a file upload completes |
| `uploadHandler` | `( file: UploadFileItem, onProgress: (progress: number) => void ) => Promise<UploadResult>` |  | Custom upload simulation or upload handler returning a promise. ioiti-ui: it may answer with a link. |
| `arrange` | `(files: File[]) => Promise<File[]>` |  | The order the files are handled in (EasyUI's: as dropped); read before they are listed. |
| `sequential` | `boolean` | `false` | One file after the other, each when the one before has ended (EasyUI's started them all at once). |
| `workingLabel` | `string` |  | What a file on its way says: "Uploading 42%" in the provider's language by default (EasyUI's "Uploading N%"). |
| `doneLabel` | `string` |  | What a file uploaded says: "Ready" in the provider's language by default. |
| `linkComponent` | `ElementType` |  | What draws a done file's link; the application's (LinkProvider) by default. |
| `label` | `string` |  | The name of its file input, what a test or a script finds it by: "Upload files" in the provider's language by default. |
| `onRemove` | `(file: UploadFileItem) => void` |  | A file taken off the list by its Remove (the application forgets what it did with it). |
| `className` | `string` |  | Custom class name |

## Examples

Each is a file, written as an application would write it.

- **One file after the other** (`../examples/forms/file-upload/sequential.tsx`): A drop zone: the files are handled one after the other here, each answered with a link to what it became.
- **Each state of a file** (`../examples/forms/file-upload/statuses.tsx`): A list as it stands midway, given as initialFiles, a file in each status: queued, uploading, processing, complete with its link, error with why and a way to try again.
- **What it takes, and what not** (`../examples/forms/file-upload/limits.tsx`): The types the chooser offers (accept), a largest size and a number of files: a file too large is listed with why, the files past the number are left out.
- **Compact, or disabled** (`../examples/forms/file-upload/compact.tsx`): density="compact" for a form’s column; disabled, while what the files are for is not chosen yet.
