const messages = {
  unavailable: "논문 검색에 연결하지 못했어요. 외부 논문 초록은 이번 분석에 포함되지 않았어요.",
  no_terms: "자료에서 검색 가능한 학술 용어를 찾지 못했어요. 관련 논문을 첨부해 보세요.",
  no_results: "관련 논문 초록을 찾지 못했어요. 관련 논문을 첨부해 보세요.",
};

export default function PaperReferences({ literature }) {
  if (!literature) return null;
  const papers = literature.papers || [];
  if (!papers.length) return <p className="workspace-caption">{messages[literature.status]}</p>;
  const count = papers.filter(paper => paper.cited).length;
  return <details className="analysis-papers">
    <summary>참고 논문 · 인용 {count}편 / 검색 후보 {papers.length}편</summary>
    <p>Crossref에 등록된 초록을 발췌해 비교했어요. 제목을 누르면 DOI를 통해 출판사 페이지로 이동해요.</p>
    {papers.map(paper => <div key={paper.doi}>
      <strong>[{paper.ref}] {paper.cited ? "답변에 인용" : "검색 후보"}</strong>
      <a href={"https://doi.org/"+encodeURI(paper.doi)} target="_blank" rel="noreferrer">{paper.title} ↗</a>
      <small>{[paper.journal, paper.year, paper.doi].filter(Boolean).join(" · ")}</small>
    </div>)}
  </details>;
}
