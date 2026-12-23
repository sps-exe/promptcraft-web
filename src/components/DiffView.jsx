const tokenize = (text) => text.trim().match(/\S+\s*/g) || [];
const sameWord = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Word-by-word comparison using the longest common subsequence. */
function compare(original, enhanced) {
    const before = tokenize(original);
    const after = tokenize(enhanced);
    const common = Array.from({ length: before.length + 1 }, () => new Uint32Array(after.length + 1));

    for (let i = before.length - 1; i >= 0; i--) {
        for (let j = after.length - 1; j >= 0; j--) {
            common[i][j] = sameWord(before[i], after[j])
                ? common[i + 1][j + 1] + 1
                : Math.max(common[i + 1][j], common[i][j + 1]);
        }
    }

    const parts = [];
    const add = (type, text) => {
        const last = parts.at(-1);
        if (last?.type === type) last.text += text;
        else parts.push({ type, text });
    };
    let i = 0, j = 0;
    while (i < before.length || j < after.length) {
        if (i < before.length && j < after.length && sameWord(before[i], after[j])) {
            add('same', after[j]);
            i++; j++;
        } else if (i < before.length && (j >= after.length || common[i + 1][j] >= common[i][j + 1])) {
            add('removed', `${before[i].trim()} `);
            i++;
        } else {
            add('added', after[j]);
            j++;
        }
    }
    return parts;
}

export default function DiffView({ original, enhanced }) {
    return (
        <p dir="auto" className="text-[16px] leading-[1.8] text-cream/90 whitespace-pre-wrap wrap-anywhere">
            {compare(original, enhanced).map(({ type, text }, i) => {
                if (type === 'added') return <ins key={i} className="no-underline rounded bg-green-accent/25 text-green-light">{text}</ins>;
                if (type === 'removed') return <del key={i} className="rounded bg-red-500/15 text-red-300">{text}</del>;
                return <span key={i}>{text}</span>;
            })}
        </p>
    );
}
