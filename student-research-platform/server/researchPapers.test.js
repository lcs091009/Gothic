import test from "node:test";
import assert from "node:assert/strict";
import {findPapers,paperTerms,selectPapers} from "./researchPapers.js";

const base={independentSources:["R1","R2"],documents:[],teacherMaterials:[],studentSupplement:""};
test("several terms from one report do not crowd out the second report",()=>{
  const data={...base,activities:[
    {ref:"R1",title:"태양광과 기온, 습도, 강수량",content:"태양광 기온 습도 강수량"},
    {ref:"R2",title:"실험 기록",content:"배터리 효율"},
  ]};
  const terms=paperTerms(data);
  assert.equal(terms.length,3);
  assert.ok(terms.includes("battery"));
  assert.ok(terms.includes("solar photovoltaic"));
});

test("unknown topics do not send arbitrary text to a third party",async()=>{
  let called=false;
  const data={...base,activities:[{ref:"R1",title:"이름과 학번",content:"학교 보고서 본문"}]};
  const result=await findPapers(data,"",new AbortController().signal,async()=>{called=true;});
  assert.equal(called,false);
  assert.equal(result.status,"no_terms");
});

test("prefer joint matches, deduplicate DOIs and exclude articles without relevant evidence",()=>{
  const article=(doi,title)=>({DOI:doi,title:[title],published:{"date-parts":[[2023]]},abstract:"A comparative study of output measured in a controlled experiment over an extended observation period."});
  const papers=selectPapers([
    article("10.1234/a","Temperature"),
    article("10.1234/B","Temperature and solar photovoltaic output"),
    article("10.1234/b","Temperature and solar photovoltaic output"),
    article("10.1234/c","Unrelated"),
    article("10.1234/d","Retracted: Temperature"),
  ],["temperature","solar photovoltaic"]);
  assert.deepEqual(papers.map(p=>p.doi),["10.1234/b","10.1234/a"]);
});
