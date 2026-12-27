import test from "node:test";
import assert from "node:assert/strict";
import {requestDocumentTexts,ATTACHMENT_BUDGET} from "./analysisDocumentExcerpt.js";
import {validDocumentTexts} from "./analysisDocuments.js";
test("two long documents share the available budget and keep evidence from the middle",()=>{
  const files=["가","나"].map((letter,i)=>{
    const text=letter.repeat(85_000)+" 공통측정지표 "+letter.repeat(95_000);
    return {id:String(i),text,characters:text.length,pages:90,unreadPages:0,partial:false};
  });
  for(const file of requestDocumentTexts(files)) {
    assert.match(file.text,/공통측정지표/);
    assert.ok(file.partial && file.text.length<=ATTACHMENT_BUDGET/2);
  }
  const mixed=requestDocumentTexts([files[0],{...files[1],text:"짧은 자료",characters:5}]);
  assert.equal(mixed[0].text,files[0].text);
  assert.equal(mixed[0].partial,false);
});
test("request body uses the server evidence budget and keeps full text available for later topics",()=>{
  const text="배경 ".repeat(50000)+"효소 촉매 활성화 에너지 ".repeat(100)+"후반 ".repeat(50000);
  const documents=[{id:"doc",text,characters:text.length,pages:100,unreadPages:0,partial:false}];
  const result=requestDocumentTexts(documents,"효소 촉매");
  assert.ok(result[0].text.length<=ATTACHMENT_BUDGET);assert.match(result[0].text,/효소 촉매/);assert.equal(result[0].partial,true);
  assert.ok(validDocumentTexts(result));assert.equal(documents[0].text,text);assert.equal(documents[0].partial,false);
  assert.ok(JSON.stringify(result).length<JSON.stringify(documents).length);
  const many=requestDocumentTexts(Array.from({length:20},(_,index)=>({...documents[0],id:`doc${index}`})),"효소");
  assert.ok(many.reduce((sum,file)=>sum+file.text.length,0)<=ATTACHMENT_BUDGET);assert.ok(validDocumentTexts(many));
  assert.deepEqual(requestDocumentTexts([]),[]);
});
