import AnalysisParagraph from "./AnalysisParagraph";
import PaperReferences from "./PaperReferences";
import ExplorationLoading from "./ExplorationLoading";
import RetainedView from "./RetainedView";
import { useEffect, useRef, useState } from "react";
import { analysisPages } from "../lib/analysisSections";
import "./AnalysisWorkspace.css";
import ExplorationPage from "./ExplorationPage";

export default function AnalysisWorkspace({analysis,loading,message,scope,warning,records,files,onBack,onRetry,exploration,extraContext,academicProfile,documentTexts=[],initialSubject="",fileProgress="",explorationState,onExplorationChange,readOnly=false,onResume,noteId}) {
  const [active,setActive]=useState(0);
  const [exploring,setExploring]=useState(false);
  const heading=useRef(null),explorationScreen=useRef(null);
  useEffect(()=>{heading.current?.focus();},[]);
  useEffect(()=>{setActive(0);setExploring(false);},[analysis]);
  useEffect(()=>{heading.current?.focus();},[active]);
  useEffect(()=>{if(exploring) {explorationScreen.current?.querySelector("summary")?.focus({preventScroll:true});explorationScreen.current?.scrollIntoView?.({block:"start"});}},[exploring]);
  const sections=analysisPages(analysis);
  const featured=analysis && !loading && exploration?.choices?.[0]?.courses?.length===2
    ? exploration.choices[0] : null;
  const chapters=Object.values(sections.reduce((items,section,index)=>{items[section.number] ||= {...section,index};return items;},{}));
  const review=exploration?.review;
  const subjects=new Map();
  for(const record of records) { const name=record.subject || "과목 미입력";subjects.set(name,(subjects.get(name)||0)+1); }
  const explorationView=<ExplorationPage noteId={noteId} readOnly={readOnly} initialState={explorationState} onChange={onExplorationChange} documentTexts={documentTexts} initialSubject={initialSubject} academicProfile={academicProfile} seed={exploration} records={records} files={files} extraContext={extraContext} onBack={()=>setExploring(false)} />;
  return <>
    <RetainedView active={exploring}><div ref={explorationScreen} className="analysis-workspace exploration-screen">{explorationView}</div></RetainedView>
    <section hidden={exploring} className="analysis-workspace">
    <aside className="analysis-workspace-nav">
      <button type="button" onClick={onBack}>← 자료 선택</button>
      <p className="student-eyebrow">나의 탐구 연결</p><h2 ref={heading} tabIndex={-1}>분석 작업실</h2>
      <nav aria-label="분석 항목">{chapters.map(section=><button key={section.number} type="button" disabled={loading || !analysis}
        aria-pressed={sections[active]?.number===section.number} onClick={()=>setActive(section.index)}><span>{String(section.number).padStart(2,"0")}</span>{section.title}</button>)}</nav>
      <p className="workspace-caption">선택한 기록 {records.length}개<br />선생님 첨부 {files.length}개</p>
    </aside>
    <div className="analysis-workspace-main">
      {readOnly && <div className="analysis-note-restored"><p>저장된 분석 노트예요. 새 분석을 하려면 원본 자료를 다시 확인해 주세요.</p><button type="button" onClick={onResume}>이 자료로 새 분석 준비</button></div>}
      {featured && active===0 ? <section className="progression-preview" aria-label="다음 학년 융합 탐구 추천">
        <header><p className="student-eyebrow">{featured.targetGrade} 추천 탐구 · {featured.subject}</p>
          <h3>{featured.question}</h3></header>
        <AnalysisParagraph text={featured.newStep} />
        {featured.reviewReason && <p><strong>가장 추천하는 이유</strong> {featured.reviewReason}</p>}
        <div className="progression-pair">
          {featured.courses.map(course=><div key={course.subject}>
            <strong>{course.subject} · {course.semesters?.length ? course.semesters.join("·")+"학기" : "연계 제안"}</strong>
            <small>{course.area}</small>
            <AnalysisParagraph text={course.role} />
          </div>)}
        </div>
        <p className="workspace-caption">두 과목을 잇는 근거 · {featured.bridge}</p>
        {featured.courses[0].semesters && <p className="workspace-caption"><a href="https://www.gpoe.kr/gochon-h/na/ntt/selectNttInfo.do?mi=1015&bbsId=102&nttSn=1136402" target="_blank" rel="noreferrer">고촌고 편제표 ↗</a> · 2026. 8. 26. 기준이며 실제 개설 여부는 달라질 수 있어요.</p>}
        <button type="button" onClick={()=>setExploring(true)}>융합 주제 비교하기 →</button>
      </section> : <>
      <header><p className="student-eyebrow">기록에서 다음 탐구로</p><h3>{loading ? "활동의 연결을 분석하고 있어요" : analysis ? "나의 활동을 한눈에" : "분석을 완료하지 못했어요"}</h3></header>
      <div className="analysis-flow" aria-label="분석에 사용한 자료의 연결">
        {[{label:"활동 기록",value:`${records.length}개`},{label:"관련 과목",value:`${subjects.size}개`},{label:"선생님 첨부",value:`${files.length}개`},{label:"다음 탐구",value:analysis ? "제안 확인" : "분석 중"}].map(item=><div key={item.label}><small>{item.label}</small><strong>{item.value}</strong></div>)}
      </div>
      </>}
      {loading && <ExplorationLoading title={fileProgress ? "첨부 자료의 본문을 읽고 있어요":"탐구 주제를 만들고 심사하고 있어요"} description={fileProgress || "기존 탐구와 겹치지 않는지, 두 과목이 모두 필요한지 확인해요. 화면을 닫아도 접수된 분석은 노트에 저장돼요."} cancelLabel="자료 선택으로 돌아가기" onCancel={onBack} />}
      {message && <div className="analysis-workspace-error" role="alert"><p>{message}</p><button type="button" disabled={loading} onClick={onRetry}>다시 분석</button></div>}
      {warning && <p className="workspace-caption" role="status">{warning}</p>}
      {review && !loading && active===0 && <section className="topic-review" aria-label="주제 선정 과정">
        <p>초기 후보 {review.generated}개 · 형식 통과 {review.screened}개{review.redesigned>0 && ` · 재설계 ${review.redesigned}개`} · 최종 추천 {exploration.choices.length}개</p>
        {review.roadmap?.length===3 && <details open>
          <summary>학년별 탐구 발전 제안</summary>
          <ol>{review.roadmap.map((line,index)=><li key={index}><strong>{index+1}학년</strong><span>{line}</span></li>)}</ol>
        </details>}
      </section>}
      {analysis && !loading && <article className="analysis-section" aria-live="polite"><div className="analysis-section-title"><span>{String(sections[active]?.number || 1).padStart(2,"0")}</span><h3>{sections[active]?.title}{sections[active]?.parts>1 && <small> · {sections[active].part}/{sections[active].parts}</small>}</h3></div>
        {(sections[active]?.lines || []).map((line,index)=><AnalysisParagraph key={index} text={line} />)}
        {!sections[active]?.lines.length && <p>이 항목의 설명이 반환되지 않았습니다. 다른 항목을 확인해 주세요.</p>}
        <div className="analysis-section-switch"><button type="button" disabled={active===0} onClick={()=>setActive(index=>index-1)}>← 이전</button><span>{active+1} / {sections.length}</span><button type="button" disabled={active>=sections.length-1} onClick={()=>setActive(index=>index+1)}>다음 →</button></div>
      </article>}
      <PaperReferences literature={scope?.literature} />
      <details className="analysis-evidence"><summary>분석 근거와 과목별 활동 보기</summary>
        <div className="analysis-subject-chart" aria-label="선택 활동의 과목별 개수">{[...subjects].map(([subject,count])=><div key={subject}><span>{subject}</span><div className="analysis-bar-track"><span style={{width:`${count/Math.max(1,records.length)*100}%`}} /></div><strong>{count}개</strong></div>)}</div>
        <ol className="analysis-record-timeline">{records.map(record=><li key={record.id}><small>{[record.grade,record.semester,record.subject].filter(Boolean).join(" · ")}</small><strong>{record.title || "제목 없음"}</strong><details><summary>기록 내용</summary><p>{record.content || "작성한 내용이 없습니다."}</p></details></li>)}</ol>
        {!!files.length && <div className="analysis-source-files"><h4>선택한 선생님 첨부</h4>{files.map(file=><p key={file.key}>{file.name} · {file.title}</p>)}<small>본문을 읽은 범위는 아래 자료 확인 내역에 표시합니다.</small></div>}
        {!!scope?.documentEvidence?.length && <div className="analysis-document-evidence"><h4>첨부 본문 확인 내역</h4>{scope.documentEvidence.map((file,index)=><p key={index}>{file.name} · {file.included>0 && `${file.included.toLocaleString("ko-KR")}자 반영 · `}{file.pages ? `${file.pages}쪽 텍스트 확인 · `:""}{file.partial ? "일부 발췌/읽지 못한 부분 있음":"추출한 텍스트 전체 반영"}{file.unreadPages>0 ? ` · 텍스트 없는 페이지 ${file.unreadPages}쪽`:""}</p>)}<small>이미지·그래프와 수식의 시각 정보는 텍스트로 추출된 부분만 참고합니다.</small></div>}
        {!!scope?.curriculumEvidence?.length && <details className="analysis-curriculum-evidence"><summary>교육과정 근거 · 내용 영역과 성취기준</summary><p>교과서별 대·중·소단원과 학교 진도는 별도로 확인해야 해요.</p>{scope.curriculumEvidence.map(course=><section key={`${course.revision}:${course.subject}`}><h4>{course.subject} · {course.revision} 개정</h4><ul>{course.criteria.map(criterion=><li key={criterion.code}><strong>{criterion.area}</strong><p>{criterion.objective}</p><small>{criterion.code}</small></li>)}</ul>{/^https:\/\/(www\.)?moe\.go\.kr\//.test(course.source) && <a href={course.source} target="_blank" rel="noreferrer">교육부 원문 확인 ↗</a>}</section>)}</details>}
        {scope?.timings && <p className="workspace-caption">처리 시간 · 자료 준비 {(scope.timings.documentReadMs/1000).toFixed(1)}초 · AI 응답 {(scope.timings.providerMs/1000).toFixed(1)}초</p>}
        {scope && <p className="workspace-caption">활동 개요 {scope.scannedRecords}개 · 본문 {scope.detailedRecords}개 {scope.partialRecords>0 && `(일부 발췌 ${scope.partialRecords}개)`} · 선생님 자료 {scope.teacherMaterials}개</p>}
      </details>
      {analysis && !loading && <button className="exploration-next-screen" type="button" onClick={()=>setExploring(true)}><span><strong>후속 탐구 정하러 가기</strong><small>분석을 바탕으로 주제를 고르고, 접이식 카드로 이어가요.</small></span><span aria-hidden="true">→</span></button>}
    </div>
  </section></>;
}
