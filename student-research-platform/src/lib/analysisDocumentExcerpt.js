import {sampleDocument,textBudgets} from "./analysisDocuments.js";
export const ATTACHMENT_BUDGET=240_000;

// Find shared concepts before sampling. Count a word only once per source.
function sharedTerms(texts) {
  if(texts.length<2) return [];
  const counts=new Map();
  for(const text of texts) {
    const words=text.toLowerCase().match(/[a-z]{4,25}|[가-힣]{3,15}/g) || [];
    for(const word of new Set(words)) counts.set(word,(counts.get(word)||0)+1);
  }
  return [...counts].filter(([,n])=>n>1)
    .sort(([a,n],[b,m])=>m-n || b.length-a.length).slice(0,8).map(([term])=>term);
}

export function jointExcerpts(texts,total,focus="") {
  const budgets=textBudgets(texts.map(text=>text.length),total);
  if(texts.every((text,i)=>text.length===budgets[i])) return texts;
  const query=[...sharedTerms(texts),focus].join(" ");
  return texts.map((text,i)=>documentExcerpt(text,budgets[i],query));
}
// Keep passages spread through a long source plus passages matching the selected
// subject/question. Work is linear in text length with at most 12 query terms.
export function documentExcerpt(text,budget,focus="") {
  if(text.length<=budget) return text;
  const terms=[...new Set(focus.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(term=>term.length>=2 && term.length<=64))].slice(0,12);
  if(!terms.length) return sampleDocument(text,budget);
  const relevant=[],limit=Math.max(1,Math.floor(budget/2400));
  for(let i=0;i<text.length;i+=1200) {
    const value=text.slice(i,i+1200),lower=value.toLowerCase();
    const score=terms.reduce((sum,term)=>sum+(lower.includes(term)?1:0),0);
    if(!score) continue;
    relevant.push({value,index:i,score});
    relevant.sort((a,b)=>b.score-a.score || a.index-b.index);
    if(relevant.length>limit) relevant.pop();
  }
  if(!relevant.length) return sampleDocument(text,budget);
  const passages="\n[자료 간 공통어·질문 관련 발췌]\n"+relevant.sort((a,b)=>a.index-b.index).map(chunk=>chunk.value).join("\n[발췌]\n");
  return (sampleDocument(text,Math.max(Math.floor(budget/2),budget-passages.length))+passages).slice(0,budget);
}

// Send exactly the evidence budget used by the server, retaining the fuller
// browser copy so later questions can select different relevant passages.
export function requestDocumentTexts(documents,focus="") {
  const excerpts=jointExcerpts(documents.map(file=>file.text),ATTACHMENT_BUDGET,focus);
  return documents.map((file,i)=>({...file,text:excerpts[i],partial:file.partial || file.text.length>excerpts[i].length}));
}
