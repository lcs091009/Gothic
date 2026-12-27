// Search only a controlled vocabulary. Never transmit names, excerpts, titles,
// user-entered queries, or identifiers from the student's session to Crossref.
const topics = [
  ["solar photovoltaic","태양광","태양전지","태양 전지","photovoltaic"],
  ["renewable energy","재생에너지","재생 에너지","신재생"], ["wind power","풍력"],
  ["energy storage","에너지 저장"], ["battery","이차전지","배터리","전지 성능"],
  ["electric vehicle","전기차","전기자동차"], ["electricity consumption","전력 소비","전력 사용"],
  ["climate change","기후변화","기후 변화","지구온난화","지구 온난화"],
  ["heat island","열섬"], ["temperature","기온","온도"], ["humidity","습도"], ["rainfall","강수량"],
  ["air pollution","대기오염","대기 오염","미세먼지"], ["carbon emissions","탄소 배출","탄소배출","탄소중립"],
  ["water quality","수질"], ["water filtration","정수 장치","정수기","여과"],
  ["microplastics","미세플라스틱","미세 플라스틱"], ["recycling","재활용"],
  ["biodiversity","생물다양성","생물 다양성"], ["ecosystem","생태계"], ["photosynthesis","광합성"],
  ["plant growth","식물 생장","식물의 생장","식물 성장"], ["light intensity","빛의 세기","조도 측정"],
  ["enzyme kinetics","효소","enzyme"], ["catalysis","촉매"], ["reaction rate","반응 속도","반응속도"],
  ["solution acidity","산성도","수소 이온 농도"], ["diffusion","확산 속도","확산 계수"],
  ["surface tension","표면장력","표면 장력"], ["thermal conductivity","열전도"], ["fluid dynamics","유체역학","유체 역학"],
  ["friction","마찰력","마찰 계수"], ["projectile motion","포물선 운동"], ["oscillation","진자 운동","진동수"],
  ["sound absorption","흡음","소음 저감"], ["electromagnetic induction","전자기 유도"], ["semiconductor","반도체"],
  ["optics","빛의 굴절","광학"], ["astronomy","천문학","천체"], ["exoplanet","외계행성","외계 행성"],
  ["earthquake","지진"], ["structural engineering","내진 설계","구조 역학"], ["urban planning","도시 계획","도시계획"],
  ["public transport","대중교통"], ["traffic flow","교통량","교통 체증"], ["population aging","고령화"],
  ["economic growth","경제 성장","경제성장"], ["inflation","인플레이션","물가 상승"],
  ["income inequality","소득 불평등","소득 격차"], ["consumer behavior","소비 행동","소비자 행동"],
  ["employment","고용률","실업률"], ["public policy","공공정책","공공 정책"], ["social inequality","사회 불평등","사회적 불평등"],
  ["educational inequality","교육 격차","교육격차"], ["academic performance","학업 성취","학업성취","학업 성적"],
  ["adolescents","청소년"], ["sleep duration","수면"], ["physical activity","신체 활동","운동량 측정"],
  ["working memory","작업 기억","기억력"], ["attention span","집중력","주의 집중"], ["stress","스트레스"],
  ["learning motivation","학습 동기"], ["reading comprehension","독해력","문해력"], ["language acquisition","언어 습득"],
  ["literary criticism","문학 비평"], ["narrative structure","서사 구조"], ["translation","번역"],
  ["historical memory","역사적 기억","집단 기억"], ["media literacy","미디어 리터러시"],
  ["social media","소셜 미디어","소셜미디어","sns"], ["misinformation","가짜 뉴스","가짜뉴스","허위 정보"],
  ["recommender systems","추천 알고리즘","추천 시스템"], ["algorithmic bias","알고리즘 편향","알고리즘의 편향"],
  ["artificial intelligence","인공지능","인공 지능"], ["large language models","언어 모델","생성형 ai","챗gpt"],
  ["machine learning","머신러닝","기계학습","기계 학습"], ["deep learning","딥러닝"],
  ["image classification","이미지 분류","영상 분류"], ["robotics","로봇"], ["neural network","신경망"],
  ["mathematical modeling","수학적 모델","수학적 모형"], ["regression analysis","회귀 분석","회귀분석"],
  ["optimization","최적화"], ["graph theory","그래프 이론"], ["probability distribution","확률분포","확률 분포"],
  ["time series","시계열"], ["network analysis","네트워크 분석"], ["music perception","음악 지각","음악 인지"],
  ["color perception","색채 지각","색상 인식"], ["game theory","게임 이론"],
];

export function paperTerms(data,question="") {
  const scores=new Map();
  const bySource=new Map();
  function score(text,weight,ref) {
    const lower=text.toLowerCase();
    for(const terms of topics) {
      const term=terms[0];
      if(!terms.some(word=>lower.includes(word))) continue;
      scores.set(term,(scores.get(term) || 0)+weight);
      if(ref) {
        if(!bySource.has(ref)) bySource.set(ref,new Set());
        bySource.get(ref).add(term);
      }
    }
  }
  // Titles and the common question take priority over incidental mentions.
  for(const r of data.activities) { score(r.title,5,r.ref);score(r.content,1,r.ref); }
  for(const t of data.teacherMaterials) { score(t.fileName,5,t.ref);score(t.description,1,t.ref); }
  for(const d of data.documents) {
    const ref=data.independentSources.includes(d.ref) ? d.ref : d.parent;
    score(d.fileName,4,ref);
    score(d.text,1,ref);
  }
  score(data.studentSupplement,3);
  score(question,6);
  const ranked=[...scores.keys()].sort((a,b)=>scores.get(b)-scores.get(a));
  const sources=data.independentSources.map(ref=>bySource.get(ref)).filter(Boolean);
  const best=new Set(sources.map(source=>ranked.find(term=>source.has(term))));
  return [...ranked.filter(term=>best.has(term)),...ranked.filter(term=>!best.has(term))].slice(0,3);
}

const plain=(value,max)=>typeof value==="string" ? value.slice(0,12000)
  .replace(/<[^>]{0,400}>/g," ").replace(/\s+/g," ").trim().slice(0,max) : "";
export function selectPapers(items,terms) {
  const byDOI=new Map();
  for(const item of items.slice(0,8)) {
    const doi=plain(item?.DOI,256).toLowerCase();
    const title=plain(item?.title?.[0],300);
    const abstract=plain(item?.abstract,1800);
    const year=item?.published?.["date-parts"]?.[0]?.[0];
    if(!/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(doi) || !title || !Number.isInteger(year) ||
        abstract.length<80 || /^(retracted|retraction|correction|erratum)\b/i.test(title)) continue;
    const text=(title+" "+abstract).toLowerCase();
    const matches=terms.filter(term=>term.split(" ").some(word=>word.length>=4 && text.includes(word))).length;
    if(matches) byDOI.set(doi,{doi,title,year,journal:plain(item["container-title"]?.[0],120),abstract,matches});
  }
  return [...byDOI.values()].sort((a,b)=>b.matches-a.matches).slice(0,3)
    .map(({doi,title,year,journal,abstract},index)=>({ref:"P"+(index+1),doi,title,year,journal,abstract}));
}

export async function findPapers(data,question,signal,fetchPapers=fetch) {
  const terms=paperTerms(data,question);
  if(!terms.length) return {status:"no_terms",papers:[]};
  const url=new URL("https://api.crossref.org/works");
  url.search=new URLSearchParams({"query.title":terms.join(" "),filter:"type:journal-article,has-abstract:true",
    rows:"8",select:"DOI,title,abstract,published,container-title"}).toString();
  try {
    const response=await fetchPapers(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),
      redirect:"error",headers:{Accept:"application/json","User-Agent":"StudentResearchPlatform/1.0"}});
    if(!response.ok) return {status:"unavailable",papers:[]};
    const papers=selectPapers((await response.json()).message.items,terms);
    return {status:papers.length ? "found":"no_results",papers};
  } catch {
    if(signal.aborted) throw signal.reason;
    return {status:"unavailable",papers:[]};
  }
}
