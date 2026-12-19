import type { Block } from '../../../types/blocks';

export default function ComparisonTableBlock({ block }: { block: Block<'comparisonTable'> }) {
  const p: any = block.props;
  const headers = String(p.headers || '').split(',').map((s: string) => s.trim()).filter(Boolean);
  const rows = String(p.rows || '')
    .split('\n')
    .map((r: string) => r.split(',').map((c: string) => c.trim()))
    .filter((r: string[]) => r.some(Boolean));

  return (
    <div style={{ overflow: 'auto', border: '1px solid #e5eaf1', borderRadius: 12 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr>
            {headers.map((h: string, i: number) => (
              <th
                key={i}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  background: i === 2 ? '#eef4ff' : '#f8fafc',
                  borderBottom: '1px solid #e5eaf1',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row: string[], i: number) => (
            <tr key={i}>
              {headers.map((_, j: number) => (
                <td
                  key={j}
                  style={{
                    padding: '12px',
                    borderBottom: '1px solid #eef2f7',
                    background: j === 2 ? '#fafcff' : '#fff',
                  }}
                >
                  {row[j] || ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
