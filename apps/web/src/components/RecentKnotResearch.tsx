import { useEffect, useState } from 'react';

type Article = { doi: string; title: string; date: string };
type Deposit = { DOI?: string; title?: string[]; 'published-online'?: { 'date-parts'?: number[][] } };

const journal = 'https://api.crossref.org/journals/0218-2165/works';
const archived: Article[] = [
  {
    doi: '10.1142/s021821652650077x',
    title: 'A polynomial invariant of virtual knots from parallel chords in Gauss diagrams',
    date: '2026-12-04',
  },
  {
    doi: '10.1142/s0218216527500015',
    title: 'Diquandle Coloring and Module Quivers for Dichromatic Links',
    date: '2026-12-04',
  },
  {
    doi: '10.1142/s0218216526400183',
    title: 'Invariants of handlebody-links and spatial graphs',
    date: '2026-11-28',
  },
];

const readingNotes: Record<string, string> = {
  '10.1142/s021821652650077x':
    '沿虚结走一圈，把同一个交叉的两次相遇用弦相连。作者挑出成对的不相交弦，用它们共同留下的信息构造多项式。',
  '10.1142/s0218216527500015':
    '给带两类标记的链环上色。一幅图可以有许多合规的涂法，作者把涂法之间的关系也记下来，再从中读出多项式。',
  '10.1142/s0218216526400183':
    '如果把绳加厚并允许它分岔，怎样辨认空间里的纠缠？作者研究哪些着色规则仍能给这类物件留下可靠的记号。',
};
let latest: { fetched: number; articles: Article[] } | undefined;

function unpack(deposits: Deposit[]): Article[] {
  const articles: Article[] = [];
  for (const item of deposits) {
    const doi = item.DOI?.toLowerCase();
    const title = item.title?.[0]
      ?.replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .trim();
    const parts = item['published-online']?.['date-parts']?.[0];
    if (!doi || !/^10\.\d{4,9}\/\S+$/.test(doi) || !title || !parts?.length) continue;
    if (/^(preface|foreword|editorial|erratum|corrigendum|retraction)\b/i.test(title)) continue;
    const date = parts.map((n) => String(n).padStart(2, '0')).join('-');
    if (!articles.some((article) => article.doi === doi)) articles.push({ doi, title, date });
    if (articles.length === 3) break;
  }
  return articles;
}

export function RecentKnotResearch() {
  const [open, setOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [articles, setArticles] = useState(latest?.articles ?? archived);
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!open) return;
    if (latest && Date.now() - latest.fetched < 15 * 60_000) {
      setArticles(latest.articles);
      setStatus('已同步期刊在线题录');
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    let active = true;
    async function sync() {
      setStatus('正在核对期刊在线题录…');
      try {
        const today = new Date().toISOString().slice(0, 10);
        const query = new URLSearchParams({
          filter: 'type:journal-article,until-online-pub-date:' + today,
          sort: 'published-online',
          order: 'desc',
          rows: '8',
          select: 'DOI,title,published-online',
        });
        const response = await fetch(journal + '?' + query, {
          signal: controller.signal,
          credentials: 'omit',
        });
        if (!response.ok) throw Error();
        const records = unpack((await response.json()).message.items);
        if (!records.length) throw Error();
        if (active) {
          latest = { fetched: Date.now(), articles: records };
          setArticles(records);
          setStatus('已同步期刊在线题录');
        }
      } catch {
        if (active) setStatus('暂时无法连接期刊，显示已收录的题录');
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void sync();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [open, refresh]);
  return (
    <details className="history-research" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>近期扭结研究</summary>
      {open && (
        <div className="recent-content">
          <p>
            《Journal of Knot Theory and Its Ramifications》近期在线发表的论文，按 Crossref 登记日期排列。
          </p>
          <ol>
            {articles.map((article) => (
              <li key={article.doi}>
                <time dateTime={article.date}>{article.date}</time>
                <div>
                  <a href={'https://doi.org/' + article.doi} lang="en">
                    {article.title}
                  </a>
                  {readingNotes[article.doi] && <p>{readingNotes[article.doi]}</p>}
                </div>
              </li>
            ))}
          </ol>
          <div className="recent-status">
            <small role="status">{status}</small>
            <button
              type="button"
              className="text-button"
              disabled={status.startsWith('正在')}
              onClick={() => {
                if (latest) latest = { ...latest, fetched: 0 };
                setRefresh((n) => n + 1);
              }}
            >
              刷新题录
            </button>
          </div>
        </div>
      )}
    </details>
  );
}
