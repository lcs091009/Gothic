import test from "node:test";
import assert from "node:assert/strict";
import {createElement,act} from "react";
import {create} from "react-test-renderer";
import {createServer} from "vite";
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
test("analysis renders actual bold emphasis, paginates and opens a separate retained exploration screen",async()=>{
  const server=await createServer({server:{middlewareMode:true}});let root;
  try {
    const {default:Workspace}=await server.ssrLoadModule("/src/components/AnalysisWorkspace.jsx");
    const {default:PaperReferences}=await server.ssrLoadModule("/src/components/PaperReferences.jsx");
    await act(async()=>{root=create(createElement(PaperReferences,{literature:{status:"found",papers:[
      {ref:"P1",title:"Panel efficiency",year:2022,doi:"10.1234/test",cited:true}
    ]}}));});
    assert.equal(root.root.findByType("a").props.href,"https://doi.org/10.1234/test");
    await act(async()=>root.unmount());
    await act(async()=>{root=create(createElement(Workspace,{analysis:"1. 핵심 흐름\n- 핵심: **온도와 활성**을 비교했어요.\n2. 교과 연결\n- 근거: 효소의 구조를 살펴봐요.",exploration:{intro:"주제를 골라요",choices:[]},records:[],files:[]}));});
    assert.ok(root.root.findAllByType("strong").some(node=>node.props.children==="온도와 활성"));
    const content=node=>typeof node==="string" ? node:(node.children || []).map(content).join("");
    const button=text=>root.root.findAllByType("button").find(node=>content(node)===text);
    await act(async()=>button("다음 →").props.onClick());assert.ok(root.root.findAllByType("h3").some(node=>content(node).startsWith("교과 연결")));
    await act(async()=>button("← 이전").props.onClick());
    await act(async()=>root.root.findByProps({className:"exploration-next-screen"}).props.onClick());
    assert.equal(root.root.findByProps({className:"analysis-workspace"}).props.hidden,true);
    assert.equal(root.root.findAllByProps({className:"analysis-workspace exploration-screen"}).length,1);
    await act(async()=>button("← 분석 노트로").props.onClick());assert.equal(root.root.findByProps({className:"analysis-workspace"}).props.hidden,false);
    const choice={
      reviewReason:"새 지역으로 범위를 넓혀 예측력을 검증해요.",score:17,scores:[4,4,5,4],title:"지역별 전환점 예측",question:"다른 지역에서도 같은 시점을 예측할 수 있을까요?",
      subject:"미적분Ⅱ × 확률과 통계",targetGrade:"3학년",newStep:"지역별 예측력을 검증해요.",bridge:"전환점",
      courses:[
        {subject:"미적분Ⅱ",semesters:[1],area:"미분법",role:"변화율에서 전환점을 찾아요."},
        {subject:"확률과 통계",semesters:[1],area:"통계",role:"전환점의 오차 분포를 비교해요."}
      ],
    };
    await act(async()=>root.update(createElement(Workspace,{key:"new",analysis:"01 탐구활동 요약\n자료 비교",records:[],files:[],exploration:{intro:"공통 질문",choices:[choice],review:{generated:10,screened:9,roadmap:["자료 수집하기","함수로 예측하기","다른 지역에서 검증하기"]}}})));
    const preview=content(root.root.findByProps({className:"progression-preview"}));
    assert.match(preview,/3학년 추천 탐구/);
    assert.match(content(root.root.findByProps({className:"topic-review"})),/초기 후보 10개.*3학년다른 지역에서 검증하기/);
    assert.ok(preview.includes(choice.question) && choice.courses.every(c=>preview.includes(c.role)));
    await act(async()=>button("융합 주제 비교하기 →").props.onClick());
    assert.match(content(root.root.findByProps({className:"topic-score"})),/융합성 5\/5/);
    assert.match(content(root.root.findByProps({className:"exploration-progression"})),/두 과목을 잇는 근거 · 전환점/);
  } finally {if(root) await act(async()=>root.unmount());await server.close();}
});
