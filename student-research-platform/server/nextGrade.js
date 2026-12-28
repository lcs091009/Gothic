import courses from "../src/data/curriculumStandards/index.js";

// Gochon HS, 2026-08-26, p.1. Regular timetable only, not extra-credit programs.
// https://www.gpoe.kr/gochon-h/na/ntt/selectNttInfo.do?mi=1015&bbsId=102&nttSn=1136402
const plans = {
  "2026": {
    grade: "2학년",
    semesters: [
      ["문학","대수","영어 I","스포츠 문화","사회와 문화","윤리와 사상","세계사","한국지리 탐구","물리학","화학","생명과학","지구과학","일본어","중국어","인공지능 기초","인공지능 수학","미술 창작","음악 감상과 비평"],
      ["화법과 언어","미적분Ⅰ","영어 Ⅱ","스포츠 과학","정치","법과 사회","현대사회와 윤리","동아시아 역사 기행","세계시민과 지리","역학과 에너지","물질과 에너지","세포와 물질대사","지구시스템과학","일본어 회화","중국어 회화","데이터 과학","기하","미술 감상과 비평","음악과 미디어"],
    ],
  },
  "2025": {
    grade: "3학년",
    semesters: [
      ["독서와 작문","확률과 통계","영어 독해와 작문","스포츠 생활1","문학과 영상","미적분Ⅱ","경제 수학","세계 문화와 영어","경제","윤리문제 탐구","역사로 탐구하는 현대 세계","도시의 미래 탐구","여행지리","과학의 역사와 문화","전자기와 양자","화학 반응의 세계","생물의 유전","행성우주과학","음악 연주와 창작","미술과 매체","스포츠 생활2","심화일본어","심화중국어","정보과학","인간과 심리"],
      ["주제 탐구 독서","수학과제 탐구","심화 영어","운동과 건강","매체 의사소통","미디어 영어","사회문제 탐구","인문학과 윤리","문화로 보는 한국사","기후변화와 지속가능한 세계","과학의 역사와 문화","기후변화와 환경생태","음악 연주와 창작","미술과 매체","스포츠 생활2","일본 문화","중국 문화","소프트웨어와 생활","인간과 경제활동"],
    ],
  },
};

const areas = new Map(courses.filter(c=>c.revision==="2022").map(c=>
  [c.subject,[...new Set(c.standards.map(s=>s.area).filter(Boolean))]]
));

export function nextGrade(curriculum) {
  const plan=plans[curriculum.admissionYear];
  if(!plan || Number(curriculum.grade?.[0])+1!==Number(plan.grade[0])) return null;
  const offered=new Map();
  plan.semesters.forEach((names,index)=>{
    for(const subject of names) {
      if(!areas.get(subject)?.length) continue;
      if(!offered.has(subject)) offered.set(subject,{subject,semesters:[],areas:areas.get(subject)});
      offered.get(subject).semesters.push(index+1);
    }
  });
  return {grade:plan.grade,asOf:"2026-08-26",courses:[...offered.values()]};
}

export const PROGRESSION_RULES=`
주제 선정의 최우선 기준은 기존 탐구의 맥락을 살리면서 다음 학년에 처음 답할 수 있는 질문을 찾는 것이다.
- 기존 질문, 이미 바꾼 조건, 관찰 결과, 해결하지 못한 한계를 먼저 구별한다. 기존 활동 설명은 두 문장 이내로 끝낸다. 수치 범위·표본 수·반복 횟수만 늘리거나 같은 관찰에 그래프를 추가한 주제는 폐기한다. 원인 구분, 새 예측의 검증, 다른 맥락으로의 일반화처럼 결론을 바꾸는 새 판단이 필요하다.
- 두 자료를 사용하면 각 자료의 서로 다른 발견이나 방법을 근거 번호와 함께 connection에 쓰고, 둘이 만나는 미해결 지점 하나를 찾는다. 과목 이름이나 활동 제목 나열로 대체하지 않는다. 각 자료를 하나씩 뺐을 때 질문이나 검증 방법이 그대로라면 다시 설계한다.
- academic.nextGrade가 있으면 다음 학년의 편제 후보 중 서로 다른 두 과목을 고른다. 저장한 선택과목과 무관하다. 과목과 내용 영역은 courses에서 정확히 복사한다. 수강이나 개설 확정을 단정하지 않는다. 첫 과목에서 만든 예측·지표·분류를 둘째 과목의 개념이나 방법으로 검증해 하나의 결론을 내려야 한다. 두 과목에 같은 역할을 주거나 두 번째 과목을 단순 기록·계산·발표에만 쓰지 않는다.
- nextGrade가 null이면 다음 학년을 추측하지 않는다. 고3은 졸업 전 융합 탐구로, 학년 미확인은 학년을 특정하지 않는 융합 탐구로 제안한다. 이미 고른 주제의 심화 안내도 두 과목의 역할과 새 판단을 유지한다.
`;

export const PROGRESSION_FORMAT=`
각 choice에 다음 필드를 반드시 추가한다. academic.nextGrade가 없으면 과목과 개념은 제안으로만 쓰고 학년·학기는 지어내지 않는다.
"courses":[{"subject":"편제 과목명","area":"areas 중 하나","role":"이 개념으로 산출할 구체적인 결과"},{"subject":"다른 과목명","area":"areas 중 하나","role":"앞 결과를 받아 검증하는 구체적 방법"}],
"bridge":"첫 과목에서 얻어 두 번째 과목에서 사용할 특정 지표·예측·분류의 짧은 이름",
"newStep":"기존 자료로는 구분하지 못한 설명과 이번에 새로 판단할 내용",
"method":"두 과목을 연결하는 실행 순서, 자료와 비교 기준",
"interpretation":"결과에 따라 어느 설명을 지지하거나 기각할지",
"why":"준비물·기간·실현 가능성과 기존 한계를 넘는 이유".
bridge에 쓴 구체적 명사구를 두 role 문장 모두에 그대로 포함한다. '자료', '결과', '그래프' 같은 일반어만 쓰지 않는다. 예를 들어 첫 과목에서 '예측 전환점'을 산출하고 둘째 과목에서는 '예측 전환점'과 실제 변화를 대조한다. 예시 문구를 그대로 쓰지 않는다.
connection에는 각 sourceRefs의 번호를 [R1], [R2]처럼 개별 표기하고 그 근거가 새 질문에 왜 필요한지 쓴다. 관련 연구의 [P번호]도 함께 넣는다. 결과나 목표를 바꾼 서로 다른 질문을 제안하고 가장 좋은 것을 첫 번째에 둔다. 같은 주제를 다른 표현으로 반복하지 않는다.
`;

const normalize=text=>String(text || "").normalize("NFKC").replace(/[^\p{L}]/gu,"").toLowerCase();
const subjectKey=text=>String(text || "").normalize("NFKC").replace(/[\s·⋅]/g,"").toLowerCase();
function topicKey(text) {
  const stripped=String(text || "")
    .replace(/에\s*미치는\s*영향|에\s*따른|에\s*대한|의\s*변화/g," ")
    .replace(/([가-힣]{2,})(?:이|가|와|과|을|를|의|은|는)(?=\s|$)/g,"$1");
  return normalize(stripped).replace(/실험|연구|탐구|분석|비교|재검증|심화|재측정/g,"");
}

function verifiedCourse(entry,plan) {
  const course=plan.courses.find(c=>subjectKey(c.subject)===subjectKey(entry.subject));
  const area=course?.areas.find(label=>normalize(label)===normalize(entry.area));
  if(!area || normalize(entry.role).length<8) return null;
  return {subject:course.subject,area,role:entry.role,semesters:course.semesters};
}

// Only use server-verified course/semester labels. The model supplies the
// proposed operations, never the school's timetable or enrollment status.
export function progressionChoices(choices,data,limit=3) {
  const plan=data.academic.nextGrade;
  const prior=new Set([...data.activities.map(item=>item.title),...data.teacherMaterials.map(item=>item.fileName),
    ...data.documents.map(item=>item.fileName.replace(/\.[a-z0-9]+$/i,""))].map(topicKey).filter(key=>key.length>=5));
  const previousQuestions=new Set();
  for(const body of [...data.activities.map(a=>a.content),...data.documents.map(d=>d.text)]) {
    for(const sentence of (body || "").split(/[.?!。\n]/)) {
      const key=topicKey(sentence.replace(/^\s*(?:기존\s*)?(?:탐구\s*)?(?:주제|질문|목적)\s*[:：]\s*/,""));
      if(key.length>=8) previousQuestions.add(key);
    }
  }
  const accepted=[];
  for(const choice of choices) {
    if(choice.courses?.length!==2 || !choice.connection ||
      [choice.newStep,choice.method,choice.interpretation,choice.why].some(text=>normalize(text).length<8)) continue;
    const pair=plan ? choice.courses.map(entry=>verifiedCourse(entry,plan)) : choice.courses;
    if(!plan && pair.some(course=>!course.subject || !course.area || normalize(course.role).length<8)) continue;
    if(pair.some(course=>!course) || pair[0].subject===pair[1].subject ||
      normalize(pair[0].role)===normalize(pair[1].role)) continue;
    const bridge=normalize(choice.bridge);
    if(bridge.length<2 || /^(?:자료|결과|실험결과|데이터|그래프|분석결과|측정값)$/.test(bridge) ||
       !pair.every(course=>normalize(course.role).includes(bridge))) continue;
    if([choice.title,choice.question].some(value=>prior.has(topicKey(value)) || previousQuestions.has(topicKey(value)))) continue;
    if(data.independentSources.length>1) {
      const citations=new Set(choice.connection.match(/\b[RTD]\d+\b/g) || []);
      for(const doc of data.documents) if(citations.has(doc.ref)) citations.add(doc.parent);
      if(choice.sourceRefs.filter(ref=>citations.has(ref)).length<2) continue;
    }
    const subject=pair.map(c=>c.subject).join(" × ");
    accepted.push({...choice,courses:pair,subject,targetGrade:plan?.grade || '융합 탐구'});
    prior.add(topicKey(choice.title));
    prior.add(topicKey(choice.question));
    if(accepted.length===limit) break;
  }
  return accepted;
}

// Render the report and cards from the same checked choices, so a rejected
// repeat cannot reappear as the recommended topic in the prose.
export function progressionReport(analysis,choices,plan) {
  const opening=analysis.split(/^\s*(?:#+\s*)?(?:\*\*)?0?[345][.)\s]+(?:심화·융합|교과과정|후속 탐구|종합 추천|다음 탐구|기록 보완)/m)[0].trim();
  if(!choices.length) return opening || "다음 학년의 두 과목을 함께 적용할 근거가 부족해요.";
  const best=choices[0];
  const parts=[opening,"03 심화·융합 탐구 방향",best.newStep,best.connection,
    choices.length===3 ? "04 후속 탐구활동 세 가지" : "04 후속 탐구활동"];
  for(const [index,c] of choices.entries()) {
    parts.push(`**${index+1}. ${c.title}**`,`① 주제와 목적 · ${c.question}`);
    if(index) parts.push(c.newStep,c.connection);
    parts.push(`② 탐구 방법 · ${plan?.grade || "융합 탐구"} ${c.subject} · 연결할 근거는 **${c.bridge}**`);
    for(const course of c.courses) parts.push(`**${course.subject} · ${course.area}** · ${course.role}`);
    parts.push(c.method,`③ 결과 해석 · ${c.interpretation}`);
  }
  parts.push("05 종합 추천",`**${best.title}** · ${plan?.grade || "융합 탐구"} ${best.subject}`,best.why);
  if(best.reviewReason) parts.push(best.reviewReason);
  return parts.join("\n\n");
}
