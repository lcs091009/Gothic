import test from "node:test";
import assert from "node:assert/strict";
import {buildAnalysisContext} from "./analysisContext.js";
import {progressionChoices,progressionReport} from "./nextGrade.js";
import {analysisSections} from "../src/lib/analysisSections.js";

const records=[
  {subject:"지구과학",title:"기온에 따른 태양광 발전량 변화",content:"여름 기온과 발전량을 비교했다."},
  {subject:"수학",title:"지역별 기온의 변화율",content:"기온이 상승하는 구간을 찾았다."}
];
const context=grade=>buildAnalysisContext({current_grade:grade},records,[],"").data;
const choice={
  title:"폭염기 발전량의 변곡 시점 예측",question:"기온 상승률로 발전량이 줄어드는 시점을 다른 지역에서도 예측할 수 있을까?",
  sourceRefs:["R1","R2"],connection:"[R1]의 발전량과 [R2]의 기온 변화율을 날짜별로 맞춰요.",
  courses:[
    {subject:"미적분Ⅱ",area:"미분법",role:"변화율이 바뀌는 시점으로 출력 저하일을 예측해요."},
    {subject:"확률과 통계",area:"통계",role:"다른 지역에서 출력 저하일의 예측 오차 분포를 비교해요."}
  ],bridge:"출력 저하일",newStep:"관측한 관계가 다른 지역에서도 예측에 쓰일 수 있는지 검증해요.",
  method:"관찰 기간과 검증 기간을 분리해요.",interpretation:"오차가 커지면 지역별 차이를 재검토해요.",
  why:"공개 기상·발전 자료만으로 비교할 수 있어요."
};

test("uses each cohort's next year even without saved electives and never invents a fourth grade",()=>{
  const first=context("1학년").academic.nextGrade;
  assert.equal(first.grade,"2학년");
  assert.deepEqual(first.courses.find(c=>c.subject==="데이터 과학").semesters,[2]);
  assert.ok(first.courses.some(c=>c.subject==="미적분Ⅰ"));
  assert.ok(!first.courses.some(c=>c.subject==="미적분Ⅱ"));
  assert.equal(context("2").academic.nextGrade.grade,"3학년");
  assert.equal(context("3학년").academic.nextGrade,null);
  assert.equal(context("").academic.nextGrade,null);
});

test("rejects two separate projects, unavailable courses, copied topics and unsupported evidence",()=>{
  const data=context(2);
  const [first,second]=choice.courses;
  for(const bad of [
    {courses:[first,first]}, {courses:[first,{...second,subject:"데이터 과학"}]},
    {courses:[first,{...second,area:"가상 단원"}]}, {courses:[first,{...second,role:"공개된 인구 변화 통계를 조사해요."}]},
    {bridge:"자료"}, {newStep:""}, {title:"기온에 따른 태양광 발전량 변화 심화 탐구"},
    {connection:"[R1] 자료만으로 비교해요."}, {connection:"[R1]과 [R99]를 비교해요."}
  ]) assert.deepEqual(progressionChoices([{...choice,...bad}],data),[]);
  assert.deepEqual(progressionChoices([choice],context(1)),[]);
});

test("only validated cross-subject recommendations reach sections 03–05",()=>{
  const data=context(2);
  const choices=progressionChoices([choice,{...choice,title:"다른 제목"}],data);
  assert.equal(choices.length,1);
  assert.equal(choices[0].subject,"미적분Ⅱ × 확률과 통계");
  const report=progressionReport("01 탐구활동 요약\n공통 질문\n02 기존 탐구활동의 보완점\n한계\n03 심화·융합 탐구 방향\n제외할 반복 주제",choices,data.academic.nextGrade);
  assert.doesNotMatch(report,/제외할 반복 주제/);
  const sections=analysisSections(report);
  assert.equal(sections.length,5);
  assert.ok(sections[2].lines.includes(choice.newStep));
  assert.match(sections[3].lines.join(" "),/출력 저하일.*예측 오차/);
  assert.match(sections[4].lines.join(" "),/3학년 미적분Ⅱ × 확률과 통계/);
});

test("a different number range or wording cannot turn the previous title into a new topic",()=>{
  const data=context(2);
  data.activities[0].title="기질 농도와 효소 반응 속도";
  for(const title of ["기질 농도가 효소 반응 속도에 미치는 영향","기질 농도에 따른 효소 반응 속도 비교 2, 5, 10"]) {
    assert.deepEqual(progressionChoices([{...choice,title}],data),[]);
  }
});

test("a question copied from a report body is caught even when the file name differs",()=>{
  const data=context(2);
  data.activities[0].content="탐구 질문: "+choice.question+"\n기존 결론";
  assert.deepEqual(progressionChoices([choice],data),[]);
});
