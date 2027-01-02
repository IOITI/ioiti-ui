import { jsx as _jsx } from "react/jsx-runtime";
import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from './ui/button.js';
import { downloadCsv, toCsv } from '../lib/csv.js';
import { toIsoDay } from '../lib/format.js';
import { useMessages } from './locale-context.js';
/** How long it is done, in milliseconds: as long as its button says so. Exported again after that, it says it again. */
const DONE_MS = 1500;
/** Saves the rows currently loaded on the page as a CSV file, and says it did. Its words are the provider's language's. */
export function ExportButton({ name, rows, columns }) {
    const words = useMessages().field;
    const [exported, setExported] = useState(false);
    useEffect(() => {
        if (!exported)
            return;
        const timer = setTimeout(() => setExported(false), DONE_MS);
        return () => clearTimeout(timer);
    }, [exported]);
    return (_jsx(Button, { variant: "outline", size: "sm", leftIcon: _jsx(Download, { className: "size-3.5" }), disabled: rows.length === 0, done: exported, doneText: words.exported, onClick: () => {
            downloadCsv(`${name}-${toIsoDay(new Date())}.csv`, toCsv(rows, columns));
            setExported(true);
        }, children: words.exportCsv }));
}
