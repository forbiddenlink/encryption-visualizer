import { toBinary, toHex, type ByteTrace } from '@/lib/crypto/aes-trace';

interface ByteTracePanelProps {
  trace: ByteTrace;
  row: number;
  col: number;
  /** False while the learner is still working out the answer. */
  showResult: boolean;
}

function SBoxRow({ trace, showResult }: { trace: Extract<ByteTrace, { kind: 'sbox' }>; showResult: boolean }) {
  return (
    <div role="img" aria-label={`S-box row ${trace.tableRow.toString(16).toUpperCase()}: ${trace.lookupRow.map(toHex).join(', ')}`} className="aes-sbox-row">
      {trace.lookupRow.map((value, index) => (
        <span key={index} data-hit={(showResult && index === trace.tableCol) || undefined}>
          <small>{index.toString(16).toUpperCase()}</small>
          {toHex(value)}
        </span>
      ))}
    </div>
  );
}

/** Shows where the traced byte came from, with the actual numbers. */
export function ByteTracePanel({ trace, row, col, showResult }: ByteTracePanelProps) {
  const result = toHex(trace.result);

  if (trace.kind === 'load') {
    const printable = trace.result >= 32 && trace.result < 127;
    return (
      <p>
        Byte {trace.blockIndex + 1} of the block is {printable ? <>the character <b>{trace.result === 32 ? 'space' : String.fromCharCode(trace.result)}</b></> : 'padding or an unprintable character'}, stored
        as <b>{result}</b>. The block fills the grid one column at a time.
      </p>
    );
  }

  if (trace.kind === 'sbox') {
    const input = toHex(trace.input);
    return (
      <>
        {showResult && <p><b>{input}</b> points to S-box row {input[0]}, column {input[1]}. That entry is <b>{result}</b>.</p>}
        <SBoxRow trace={trace} showResult={showResult} />
      </>
    );
  }

  if (!showResult) return null;

  if (trace.kind === 'shift') {
    return (
      <p>
        {trace.shift === 0
          ? <>Row 0 does not move, so <b>{result}</b> stays in column {col}.</>
          : <>Row {row} moves left by {trace.shift}, so <b>{result}</b> comes from column {trace.fromCol} to column {col}.</>}
      </p>
    );
  }

  if (trace.kind === 'mix') {
    return (
      <table className="aes-sum">
        <caption>Column {col}, multiplied by matrix row {row}, then XORed</caption>
        <tbody>
          {trace.terms.map((term, index) => (
            <tr key={index}>
              <th scope="row">{toHex(term.input)} × {term.coefficient}</th>
              <td>{toHex(term.product)}</td>
              <td>{toBinary(term.product)}</td>
            </tr>
          ))}
          <tr className="aes-sum-result"><th scope="row">XOR</th><td>{result}</td><td>{toBinary(trace.result)}</td></tr>
        </tbody>
      </table>
    );
  }

  return (
    <table className="aes-sum">
      <caption>A result bit is 1 where the two bits differ</caption>
      <tbody>
        <tr><th scope="row">State</th><td>{toHex(trace.input)}</td><td>{toBinary(trace.input)}</td></tr>
        <tr><th scope="row">Key</th><td>{toHex(trace.key)}</td><td>{toBinary(trace.key)}</td></tr>
        <tr className="aes-sum-result"><th scope="row">XOR</th><td>{result}</td><td>{toBinary(trace.result)}</td></tr>
      </tbody>
    </table>
  );
}
